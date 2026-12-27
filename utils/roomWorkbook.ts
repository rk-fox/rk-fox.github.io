// Planilha com o passo a passo da mudança de sala: o que tirar, o que colocar, em qual rack,
// e quanto a sala deve ter de poder depois de cada miner retirada ou colocada.
import { locale, t } from '../components/i18n';
import { AccountPower } from './accountPower';
import { buildXlsx, Cell, CellStyle, Sheet } from './xlsxWriter';

export interface PlanMiner {
    name: string;
    level: number;
    size: number; // 1 ou 2 células
    power: number; // GH/s
    bonus_percent: number;
    room_level?: number;
    rack_x?: number;
    rack_y?: number;
    rack_id?: string;
    shelf?: number; // prateleira dentro do rack
}
export interface PlanRack {
    id: string;
    room_level: number;
    x: number;
    y: number;
    width: number; // células por prateleira
    height: number; // prateleiras
}
export interface PlanStep<T extends PlanMiner> {
    miner: T;
    room?: number; // a partir de 1, como aparece para o jogador
    row?: number;
    rack?: number;
    note?: 'fill_half' | 'same_shelf' | 'single' | 'no_space';
    moved?: boolean; // sai e volta só para mudar de lugar
}

const cells = (m: PlanMiner): 1 | 2 => (m.size === 1 ? 1 : 2);

// Ordem das trocas e encaixe de cada miner nova nas prateleiras livres.
// Se faltar prateleira inteira, junta miners de 1 célula que estão sozinhas para abrir espaço.
export const planRoomChanges = <T extends PlanMiner>(kept: T[], removed: T[], added: T[], racks: PlanRack[]): { removals: PlanStep<T>[]; insertions: PlanStep<T>[] } => {
    const shelves = racks
        .flatMap(r => Array.from({ length: r.height }, (_, shelf) => ({ key: `${r.id}|${shelf}`, base: Math.max(0, 2 - r.width), room: r.room_level + 1, row: r.y + 1, rack: r.x + 1, shelf })))
        .sort((a, b) => a.room - b.room || a.row - b.row || a.rack - b.rack || a.shelf - b.shelf);
    const shelfKey = (m: T) => `${m.rack_id}|${m.shelf}`;
    const stay = [...kept];
    const out: PlanStep<T>[] = removed.map(miner => ({ miner }));
    const incoming: PlanStep<T>[] = added.map(miner => ({ miner }));

    let free: typeof shelves = [];
    let half: typeof shelves = [];
    for (;;) {
        const used = new Map<string, number>();
        stay.forEach(m => used.set(shelfKey(m), (used.get(shelfKey(m)) || 0) + cells(m)));
        const taken = (s: typeof shelves[number]) => (used.get(s.key) || 0) + s.base;
        free = shelves.filter(s => taken(s) === 0);
        half = shelves.filter(s => taken(s) === 1);
        const singles = incoming.filter(s => cells(s.miner) === 1).length;
        const doubles = incoming.length - singles;
        if (doubles + Math.ceil(Math.max(0, singles - half.length) / 2) <= free.length) break;
        const alone = half.map(s => stay.findIndex(m => cells(m) === 1 && shelfKey(m) === s.key)).filter(i => i >= 0);
        if (alone.length < 2) break;
        const [miner] = stay.splice(alone[alone.length - 1], 1);
        out.push({ miner, moved: true });
        incoming.push({ miner, moved: true });
    }

    const place = (step: PlanStep<T>, s: typeof shelves[number] | undefined, note?: PlanStep<T>['note']) => {
        if (!s) { step.note = 'no_space'; return; }
        step.room = s.room; step.row = s.row; step.rack = s.rack; step.note = note;
    };
    incoming.sort((a, b) => b.miner.power - a.miner.power || (a.miner.name < b.miner.name ? -1 : a.miner.name > b.miner.name ? 1 : 0));
    // Se o espaço não der para todas, as de 2 células têm prioridade nas prateleiras inteiras
    let doublesLeft = incoming.filter(s => cells(s.miner) === 2).length;
    let open: typeof shelves[number] | undefined;
    incoming.forEach(step => {
        if (cells(step.miner) === 2) { place(step, free.shift()); doublesLeft--; return; }
        if (half.length) { place(step, half.shift(), 'fill_half'); return; }
        if (open) { place(step, open, 'same_shelf'); open = undefined; return; }
        open = free.length > doublesLeft ? free.shift() : undefined;
        place(step, open, 'single');
    });

    out.forEach(s => {
        const m = s.miner;
        if (m.room_level === undefined || m.rack_x === undefined || m.rack_y === undefined) return;
        s.room = m.room_level + 1; s.row = m.rack_y + 1; s.rack = m.rack_x + 1;
    });
    out.sort((a, b) => (a.room || 0) - (b.room || 0) || (a.row || 0) - (b.row || 0) || (a.rack || 0) - (b.rack || 0) || b.miner.power - a.miner.power);
    return { removals: out, insertions: incoming };
};

export interface RoomWorkbookInput<T extends PlanMiner> {
    initial: T[];
    kept: T[];
    removed: T[];
    added: T[];
    racks: PlanRack[];
    keyOf: (m: T) => string; // miners com a mesma chave só contam o bônus uma vez
    account?: AccountPower | null; // o que o jogo soma além da sala: freon, hamster, jogos e temporário
    capacity: number;
    ceilingGhs?: number | null;
    player?: string;
    league?: string;
}

const UNITS: [string, number][] = [['EH/s', 1e9], ['PH/s', 1e6], ['TH/s', 1e3], ['GH/s', 1]];
const ROMAN = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X'];
const HEADER: CellStyle = { bold: true, fill: 'F3F3F3' };
const GREEN = 'D9EAD3';
const RED = 'F4CCCC';
const POWER = '#,##0.000###';
const RAW = '#,##0.000';
const REAL = '#,##0.00';
const PCT = '#,##0.00%';

export const buildRoomWorkbook = <T extends PlanMiner>(input: RoomWorkbookInput<T>): Uint8Array => {
    const { initial, keyOf } = input;
    const { removals, insertions } = planRoomChanges(input.kept, input.removed, input.added, input.racks);
    const final = [...input.kept, ...input.added];
    const sum = (list: T[]) => list.reduce((acc, m) => acc + m.power, 0);
    const bonusOf = (list: T[]) => [...new Map(list.map(m => [keyOf(m), m.bonus_percent])).values()].reduce((acc, b) => acc + b, 0) / 100;
    const [unit, div] = UNITS.find(([, d]) => Math.max(sum(initial), sum(final)) >= 10 * d) || UNITS[UNITS.length - 1];
    const account = input.account || null;
    const games = (account?.games || 0) / div;
    const other = (account?.otherTemp || 0) / div;
    const racksPower = (account?.racks || 0) / div;
    const freon = (account?.freonPct || 0) / 100;
    const hamster = (account?.hamsterPct || 0) / 100;
    const setExchange = (account?.setExchangePct || 0) / 100;
    const total = (p: number, b: number) => (p + games) * (1 + b + freon + hamster + setExchange) + p * (account?.remote || 0) + other + racksPower;
    const cleanName = (m: T) => m.name.replace(/\s*\(!\)\s*$/, '').trim();
    const level = (m: T) => ROMAN[m.level] || `${m.level + 1}`;

    const header = (list: string[]): Cell[] => list.map(v => ({ v, s: HEADER }));
    const num = (v: number, format: string, f?: string, fill?: string): Cell => ({ v, f, s: { format, fill } });
    const names = { summary: t('Resumo'), out: t('1 Remover'), in: t('2 Colocar'), final: t('Sala final') };
    const ref = (sheet: string, cell: string) => `'${sheet.replace(/'/g, "''")}'!${cell}`;
    const cell = (c: string) => ref(names.summary, c);

    // Percorre as trocas uma a uma, com o bônus de cada miner contando só uma vez na sala
    const count = new Map<string, number>();
    initial.forEach(m => count.set(keyOf(m), (count.get(keyOf(m)) || 0) + 1));
    let raw = sum(initial) / div;
    let bonus = bonusOf(initial);
    const notes: Record<string, string> = {
        fill_half: t('1 célula, completa uma prateleira pela metade'),
        same_shelf: t('1 célula, mesma prateleira da anterior'),
        single: t('1 célula'),
        no_space: t('Não achei prateleira livre: escolha o lugar na sala')
    };
    const stepSheet = (name: string, steps: PlanStep<T>[], dir: 1 | -1): Sheet => {
        const rows: (Cell | null)[][] = [header([
            t('Feito'), t('Miner'), t('Nível'), t('Poder ({u})', { u: unit }), t('Bônus'), t('Sala'), t('Linha'), t('Rack'), t('Células'),
            t('Poder real após ({u})', { u: unit }), t('Poder bruto após ({u})', { u: unit }), t('Bônus após'),
            dir < 0 ? t('Bônus que sai') : t('Bônus que entra'), ...(account ? [t('Total na conta após ({u})', { u: unit })] : []), t('Observação')
        ])];
        steps.forEach((step, i) => {
            const m = step.miner;
            const r = i + 2;
            const key = keyOf(m);
            const before = count.get(key) || 0;
            count.set(key, before + dir);
            const active = (dir > 0 ? before === 0 : before === 1) ? m.bonus_percent / 100 : 0;
            raw = Math.max(0, raw + dir * m.power / div);
            bonus = Math.max(0, bonus + dir * active);
            const note = [
                step.note ? notes[step.note] : '',
                step.moved ? (dir > 0 ? t('miner que saiu na aba 1 só para mudar de lugar') : t('sai só para mudar de lugar: volta na aba 2')) : ''
            ].filter(Boolean).join('; ');
            // Poder bruto e bônus vão como número fixo: apagar as linhas já feitas não estraga as que faltam
            rows.push([
                { v: false, s: { format: ';;;' } }, { v: cleanName(m) }, { v: level(m) }, num(m.power / div, POWER), num(m.bonus_percent / 100, PCT),
                { v: step.room }, { v: step.row }, { v: step.rack }, { v: cells(m) },
                num(raw * (1 + bonus), REAL, `K${r}*(1+L${r})`), num(raw, RAW), num(bonus, PCT),
                num(active, PCT),
                ...(account ? [num(total(raw, bonus), REAL, `(K${r}+${cell('$B$27')})*(1+L${r}+${cell('$B$24')}+${cell('$B$25')}+${cell('$B$26')})+K${r}*${cell('$B$28')}+${cell('$B$29')}+${cell('$B$30')}`)] : []),
                note ? { v: note } : null
            ]);
        });
        return { name, rows, widths: [7, 25, 7, 13, 9, 6, 7, 6, 8, 22, 23, 12, 15, ...(account ? [25] : []), 48], freeze: { cols: 2, rows: 1 },
            // Marcar a caixa grava VERDADEIRO na célula (escondido pelo formato) e pinta a linha
            ...(steps.length ? {
                checkboxes: { from: 2, to: steps.length + 1 },
                rowHeights: Object.fromEntries(steps.map((_, i) => [i + 2, 18])), // altura fixa mantém a caixa alinhada à linha
                highlights: [{ range: `A2:${account ? 'O' : 'N'}${steps.length + 1}`, formula: '$A2=TRUE', fill: GREEN }]
            } : {})
        };
    };
    const raw0 = raw;
    const bonus0 = bonus;
    const outSheet = stepSheet(names.out, removals, -1);
    const rawMid = raw;
    const bonusMid = bonus;
    const inSheet = stepSheet(names.in, insertions, 1);

    // Sala final, agrupada por miner
    const groups = new Map<string, { m: T; qty: number; had: number }>();
    final.forEach(m => {
        const g = groups.get(keyOf(m)) || { m, qty: 0, had: 0 };
        g.qty++;
        groups.set(keyOf(m), g);
    });
    initial.forEach(m => { const g = groups.get(keyOf(m)); if (g && g.had < g.qty) g.had++; });
    const list = [...groups.values()].sort((a, b) => b.m.power * b.qty - a.m.power * a.qty);
    const finalSheet: Sheet = {
        name: names.final,
        rows: [
            header([t('Miner'), t('Nível'), t('Qtd'), t('Poder unit. ({u})', { u: unit }), t('Bônus (conta 1x)'), t('Poder total ({u})', { u: unit }), t('Células'), t('Já na sala'), t('Do inventário')]),
            ...list.map(({ m, qty, had }, i): Cell[] => [
                { v: cleanName(m) }, { v: level(m) }, { v: qty }, num(m.power / div, POWER), num(m.bonus_percent / 100, PCT),
                num(qty * m.power / div, POWER, `C${i + 2}*D${i + 2}`), { v: qty * cells(m) }, { v: had }, { v: qty - had }
            ])
        ],
        widths: [25, 7, 6, 18, 16, 18, 8, 11, 14],
        freeze: { cols: 1, rows: 1 }
    };

    const rawEnd = sum(final) / div;
    const bonusEnd = bonusOf(final);
    const lastFinal = Math.max(2, list.length + 1);
    const cellsOf = (ms: T[]) => ms.reduce((acc, m) => acc + cells(m), 0);
    const ceiling = input.ceilingGhs ? input.ceilingGhs / div : null;
    const tips = [
        ...(setExchange > 0 ? [t('ATENÇÃO: há bônus de set ou exchange na conta, e ele não entrou no poder da sala. Garanta que não tem bônus de set ativo: ele conta para a liga e pode fazer você passar do teto. O de exchange não conta.')] : []),
        ...(racksPower > 0 ? [t('ATENÇÃO: há poder de racks na conta, e ele não entrou no poder da sala. Remova os racks com bônus antes de começar.')] : []),
        t('Remova todas as miners da aba 1 antes de colocar qualquer uma da aba 2. Assim o poder real não passa do teto no caminho.'),
        t('A cada troca, compare o poder das miners no jogo com a coluna "Poder bruto após". Se não bater, confira a última miner mexida.'),
        t('A aba 2 está em ordem de força: se parar no meio, o que falta é o que menos soma.'),
        t('O nível é o número do inventário + 1 (sem número = I). Na dúvida, identifique a miner pelo poder e pelo bônus.'),
        ...(account ? [t('O poder total na conta é uma projeção: supõe o mesmo freon, os mesmos hamsters em expedição e o mesmo poder de jogos. Se algo mudar, corrija as células da tabela "Dados da conta" e tudo é recalculado.')] : [])
    ];

    // Uma linha do resumo: atual, depois de remover, final e variação
    const lines: (Cell | null)[][] = [];
    const push = (row: (Cell | null)[]) => lines.push(row);
    const stats = (label: string, v: [number, number, number], format: string, f?: [string | undefined, string | undefined, string | undefined], relative = true) => {
        const r = lines.length + 1;
        push([
            { v: label }, num(v[0], format, f?.[0]), num(v[1], format, f?.[1]), num(v[2], format, f?.[2], GREEN),
            num(v[2] - v[0], `+${format};-${format};0`, `D${r}-B${r}`),
            relative && v[0] ? num(v[2] / v[0] - 1, `+${PCT};-${PCT};0%`, `D${r}/B${r}-1`) : null
        ]);
    };
    const each = (fn: (col: string) => string): [string, string, string] => [fn('B'), fn('C'), fn('D')];
    const map3 = (fn: (raw: number, bonus: number) => number): [number, number, number] => [fn(raw0, bonus0), fn(rawMid, bonusMid), fn(rawEnd, bonusEnd)];
    const columns = (first: string) => header([first, t('Atual'), t('Depois de remover {n}', { n: removals.length }), t('Depois de colocar {n}', { n: insertions.length }), t('Variação'), t('Variação (%)')]);

    push([{ v: t('Otimização da sala do RollerCoin'), s: { bold: true, size: 14 } }]);
    push([{ v: [input.player, input.league, new Date().toLocaleString(locale())].filter(Boolean).join(' • ') }]);
    push([]);
    push(columns(t('Poder da sala (conta para a liga)')));
    stats(t('Poder bruto das miners ({u})', { u: unit }), map3(p => p), RAW, [undefined, undefined, `SUM(${ref(names.final, `F2:F${lastFinal}`)})`]);
    stats(t('Bônus das miners (sem repetidas)'), map3((_, b) => b), PCT, [undefined, undefined, `SUM(${ref(names.final, `E2:E${lastFinal}`)})`]);
    stats(t('Poder real da sala ({u})', { u: unit }), map3((p, b) => p * (1 + b)), REAL, each(c => `${c}5*(1+${c}6)`));
    if (ceiling === null) push([]);
    else stats(t('Folga até o teto de {a} {u}', { a: ceiling.toLocaleString(locale(), { maximumFractionDigits: 6 }), u: unit }), map3((p, b) => ceiling - p * (1 + b)), REAL, each(c => `${ceiling}-${c}7`), false);
    stats(t('Células usadas (de {n})', { n: input.capacity }), [cellsOf(initial), cellsOf(initial) - removals.reduce((acc, x) => acc + cells(x.miner), 0), cellsOf(final)], '0',
        [undefined, undefined, `SUM(${ref(names.final, `G2:G${lastFinal}`)})`]);
    push([]);
    if (account) {
        push(columns(t('Poder total na conta (projeção)')));
        stats(t('Miners ({u})', { u: unit }), map3(p => p), RAW, each(c => `${c}5`));
        stats(t('Jogos ({u})', { u: unit }), map3(() => games), RAW, each(() => '$B$27'));
        stats(t('Bônus de miners ({u})', { u: unit }), map3((p, b) => (p + games) * b), REAL, each(c => `(${c}12+${c}13)*${c}6`));
        stats(t('Freon ({u})', { u: unit }), map3(p => (p + games) * freon), REAL, each(c => `(${c}12+${c}13)*$B$24`));
        stats(t('Bônus de hamster ({u})', { u: unit }), map3(p => (p + games) * hamster), REAL, each(c => `(${c}12+${c}13)*$B$25`));
        stats(t('Bônus de set/exchange ({u})', { u: unit }), map3(p => (p + games) * setExchange), REAL, each(c => `(${c}12+${c}13)*$B$26`));
        stats(account.remote > 0 ? t('Poder remoto de hamster, estimado ({u})', { u: unit }) : t('Poder remoto de hamster ({u})', { u: unit }), map3(p => p * account.remote), REAL, each(c => `${c}12*$B$28`));
        stats(account.remote > 0 ? t('Poder temporário, estimado ({u})', { u: unit }) : t('Poder temporário ({u})', { u: unit }), map3(() => other), REAL, each(() => '$B$29'));
        stats(t('Racks ({u})', { u: unit }), map3(() => racksPower), REAL, each(() => '$B$30'));
        stats(t('Total na conta ({u})', { u: unit }), map3(total), REAL, each(c => `SUM(${c}12:${c}20)`));
        push([]);
        push(header([t('Dados da conta (pode corrigir)'), t('Valor')]));
        push([{ v: t('Freon ativo') }, num(freon, PCT)]);
        push([{ v: t('Bônus de hamster em expedição') }, num(hamster, PCT)]);
        push([{ v: t('Bônus de set/exchange (fora da conta da liga)') }, num(setExchange, PCT, undefined, setExchange > 0 ? RED : undefined)]);
        push([{ v: t('Poder de jogos ({u})', { u: unit }) }, num(games, '#,##0.000#####')]);
        push([{ v: t('Poder remoto dos hamsters (vezes o poder das miners)') }, num(account.remote, '0.0"x"')]);
        push([{ v: t('Outro poder temporário ({u})', { u: unit }) }, num(other, '#,##0.000#####')]);
        push([{ v: t('Poder de racks ({u})', { u: unit }) }, num(racksPower, '#,##0.000#####', undefined, racksPower > 0 ? RED : undefined)]);
        push([]);
    }
    push([{ v: t('Como usar'), s: { bold: true } }]);
    const firstTip = lines.length + 1;
    tips.forEach(v => push([{ v, s: { wrap: true } }]));
    const summary: Sheet = {
        name: names.summary,
        rows: lines,
        widths: [52, 18, 24, 24, 18, 14],
        merges: tips.map((_, i) => `A${firstTip + i}:F${firstTip + i}`),
        rowHeights: Object.fromEntries(tips.map((_, i) => [firstTip + i, 32]))
    };
    return buildXlsx([summary, outSheet, inSheet, finalSheet]);
};
