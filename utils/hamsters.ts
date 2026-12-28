// Dados da vitrine de hamsters (lista, sets, glossário e crédito das imagens) e regras
// do gerenciador (duração das expedições, descanso, Freon e estatísticas).
// Os dados do jogo ficam em content/hamsters.json (português).
// As traduções dos textos ficam em content/hamsters.en.json e content/hamsters.es.json.
import hamsterBase from '../content/hamsters.json';
import hamsterEn from '../content/hamsters.en.json';
import hamsterEs from '../content/hamsters.es.json';
import expData from '../content/expedicoes.json';
// @ts-ignore - arquivo JS compartilhado com o script de pré-renderização
import { localizeHamsters, NIVEIS_CONSTRUTOR } from '../content/content.js';
import { getLang, Lang, t, locale, decSep } from '../components/i18n';

export type Mods = { relax?: number; tempo?: number; restRelay?: number; especial?: string };
// niveis: valor inicial e nos níveis 10, 20, 30, 40 e 50, mostrado no formato de modelo (ex.: "+{v}%")
export type BuildOption = { texto: string; modelo?: string; niveis?: number[]; mod?: Mods; modMax?: Mods };
export type HamsterInfo = {
    slug: string;
    nome: string;
    imagem?: string;
    geracao: number;
    vida: number;
    forca: number;
    sorte: number;
    max?: { vida: number; forca: number; sorte: number } | null;
    habilidades: { tipo: string; valor: string; texto: string }[];
    construtor?: { espaco: number; opcoes: BuildOption[] }[];
    ultimate?: { nome: string; carga: number | null; texto: string; niveis?: { pontos: number; efeito: string }[] } | null;
    mods: Mods;
    resumo: string;
    origem: string;
    aviso?: string;
};
export type HamsterSet = {
    id: string;
    nome: string;
    membros: string[];
    niveis: { qtd: number; texto: string }[];
    mods: Mods[];
    aviso?: string;
};
export type HamsterData = {
    atualizadoEm: string;
    imagens: { credito: string; fonte: string };
    geracoes: Record<string, string>;
    sets: HamsterSet[];
    hamsters: HamsterInfo[];
    glossario: { tipo: string; nome: string; texto: string }[];
};

const OVERLAYS: Record<Lang, unknown> = { pt: null, en: hamsterEn, es: hamsterEs };
const cache: Partial<Record<Lang, HamsterData>> = {};

// Dados com os textos no idioma pedido.
export const hamsterDataFor = (lang: Lang): HamsterData => {
    if (!cache[lang]) {
        const data = localizeHamsters(hamsterBase, OVERLAYS[lang]) as HamsterData;
        if (!data.imagens) data.imagens = { credito: 'Imagens: RollerCoin', fonte: 'https://rollercoin.com/blog/hamster-bestiary' };
        cache[lang] = data;
    }
    return cache[lang]!;
};

// Dados no idioma da página aberta.
export const hamsterData = (): HamsterData => hamsterDataFor(getLang());

export const hamsterBySlug = (slug: string) => hamsterData().hamsters.find((h) => h.slug === slug);
export const setsOf = (slug: string) => hamsterData().sets.filter((s) => s.membros.includes(slug));
export const totalStats = (h: Pick<HamsterInfo, 'vida' | 'forca' | 'sorte'>) => h.vida + h.forca + h.sorte;

// ---------------------------------------------------------------------------
// Gerenciador: expedições e Freon (content/expedicoes.json)
// ---------------------------------------------------------------------------
export type Expedicao = { id: string; nome: string; horas: number; dificuldade?: number; ativa: boolean; extra?: boolean };
// Atividade que não é expedição, como o Freon. A duração depende do nível que a pessoa tem.
export type Uso = {
    id: string;
    nome: string;
    niveis: { nivel: number; horas: number }[];
    nivelPadrao: number;
    descansoHoras: number;
    maxSimultaneos: number;
    ativa: boolean;
};

export const EXPEDICOES_PADRAO = expData.expedicoes as Expedicao[];
export const USOS = (expData.usos as Uso[]).filter((u) => u.ativa);
export const TEMPORADA = expData.temporada as string;

// ---------------------------------------------------------------------------
// Estado salvo no aparelho (localStorage). Todos os horários são absolutos
// (milissegundos desde 1970, UTC), para que exportar e importar em outro
// aparelho mostre o tempo restante certo, sem atraso.
// ---------------------------------------------------------------------------
export type MeuHamster = {
    id: string;
    slug: string;
    apelido?: string;
    nivel?: number | null;
    build?: Record<string, number>; // espaço -> opção escolhida (0 ou 1)
    relaxManual?: number | null; // % total de descanso, se a pessoa quiser fixar
    tempoManual?: number | null; // % total de tempo de expedição
    habitual?: string | null; // id da expedição habitual
    criadoEm: number;
};
// 'falha' é a morte sem pagar o resgate; 'falhaPaga' é a morte com o resgate pago;
// 'pulou' é a vitória em que o descanso foi pulado (Hora Extra, Suprema ou item).
export type Resultado = 'sucesso' | 'pulou' | 'falha' | 'falhaPaga';
const RESULTADOS: Resultado[] = ['sucesso', 'pulou', 'falha', 'falhaPaga'];
export const morreu = (r?: Resultado | null) => r === 'falha' || r === 'falhaPaga';

export type Atividade = {
    id: string;
    hamsterId: string;
    tipo: 'expedicao' | 'uso';
    alvoId: string;
    alvoNome: string;
    inicio: number;
    fim: number;
    resultado?: Resultado | null;
    descansoFim?: number | null;
};
export type Estat = { total: number; sucesso: number; morte: number; horas: number };
export type Estado = {
    versao: 1;
    inventario: MeuHamster[];
    atividades: Atividade[];
    acumulado: Record<string, Estat>; // registros antigos, já somados por hamster e destino
    expLocais: { overrides: Record<string, { horas?: number; ativa?: boolean }>; extras: Expedicao[] };
    usoNivel: Record<string, number>; // último nível usado em cada uso (Freon)
    ntfy: { ativo: boolean; servidor: string; topico: string };
    avisados: string[];
};

export const estadoVazio = (): Estado => ({
    versao: 1,
    inventario: [],
    atividades: [],
    acumulado: {},
    expLocais: { overrides: {}, extras: [] },
    usoNivel: {},
    ntfy: { ativo: false, servidor: 'https://ntfy.sh', topico: '' },
    avisados: [],
});

export const STORAGE_KEY = 'rkfox-hamsters-v1';
const HORA = 3600000;

export const novoId = () =>
    (typeof crypto !== 'undefined' && 'randomUUID' in crypto
        ? crypto.randomUUID()
        : Date.now().toString(36) + Math.random().toString(36).slice(2)
    )
        .replace(/-/g, '')
        .slice(0, 16);

const obj = (v: unknown): Record<string, any> => (v && typeof v === 'object' && !Array.isArray(v) ? (v as Record<string, any>) : {});
const num = (v: unknown) => (typeof v === 'number' && isFinite(v) ? v : null);
const idOk = (v: unknown): v is string => typeof v === 'string' && /^[A-Za-z0-9_-]{1,40}$/.test(v);

// Lê e valida um estado (do localStorage ou de um arquivo importado).
export const normalizarEstado = (raw: unknown): Estado => {
    const base = estadoVazio();
    const r = obj(raw);
    const vistos = new Set<string>();
    const novo = (id: string) => !vistos.has(id) && !!vistos.add(id);

    const inventario: MeuHamster[] = (Array.isArray(r.inventario) ? r.inventario : [])
        .filter((h: any) => h && idOk(h.id) && typeof h.slug === 'string' && hamsterBySlug(h.slug) && novo(h.id))
        .map((h: any) => ({
            id: h.id,
            slug: h.slug,
            apelido: typeof h.apelido === 'string' && h.apelido.trim() ? h.apelido.slice(0, 40) : undefined,
            nivel: num(h.nivel),
            build: Object.fromEntries(Object.entries(obj(h.build)).filter(([, v]) => v === 0 || v === 1)) as Record<string, number>,
            relaxManual: num(h.relaxManual),
            tempoManual: num(h.tempoManual),
            habitual: typeof h.habitual === 'string' ? h.habitual : null,
            criadoEm: num(h.criadoEm) ?? Date.now(),
        }));
    const ids = new Set(inventario.map((h) => h.id));

    const atividades: Atividade[] = (Array.isArray(r.atividades) ? r.atividades : [])
        .filter((a: any) => a && idOk(a.id) && ids.has(a.hamsterId) && num(a.inicio) !== null && num(a.fim) !== null && novo(a.id))
        .map((a: any) => ({
            id: a.id,
            hamsterId: a.hamsterId,
            tipo: a.tipo === 'uso' ? ('uso' as const) : ('expedicao' as const),
            alvoId: String(a.alvoId),
            alvoNome: String(a.alvoNome || a.alvoId).slice(0, 60),
            inicio: a.inicio,
            fim: a.fim,
            resultado: RESULTADOS.includes(a.resultado) ? a.resultado : null,
            descansoFim: num(a.descansoFim),
        }));

    const acumulado: Record<string, Estat> = {};
    for (const [k, v] of Object.entries(obj(r.acumulado))) {
        const e = obj(v);
        if (ids.has(k.split('|')[0])) acumulado[k] = { total: num(e.total) ?? 0, sucesso: num(e.sucesso) ?? 0, morte: num(e.morte) ?? 0, horas: num(e.horas) ?? 0 };
    }

    const exp = obj(r.expLocais);
    const overrides: Estado['expLocais']['overrides'] = {};
    for (const [k, v] of Object.entries(obj(exp.overrides))) {
        const o = obj(v);
        const horas = num(o.horas);
        overrides[k] = { ...(horas && horas > 0 ? { horas } : {}), ...(typeof o.ativa === 'boolean' ? { ativa: o.ativa } : {}) };
    }
    const extras: Expedicao[] = (Array.isArray(exp.extras) ? exp.extras : [])
        .filter((e: any) => e && idOk(e.id) && typeof e.nome === 'string' && (num(e.horas) ?? 0) > 0)
        .map((e: any) => ({ id: e.id, nome: e.nome.slice(0, 40), horas: e.horas, ativa: e.ativa !== false, extra: true }));

    const usoNivel: Record<string, number> = {};
    for (const u of USOS) {
        const n = num(obj(r.usoNivel)[u.id]);
        if (n !== null && u.niveis.some((x) => x.nivel === n)) usoNivel[u.id] = n;
    }

    const ntfy = obj(r.ntfy);
    const topico = typeof ntfy.topico === 'string' ? ntfy.topico.replace(/[^A-Za-z0-9_-]/g, '').slice(0, 64) : '';
    return {
        versao: 1,
        inventario,
        atividades,
        acumulado,
        expLocais: { overrides, extras },
        usoNivel,
        ntfy: {
            ativo: !!ntfy.ativo && topico.length >= 8,
            servidor: typeof ntfy.servidor === 'string' && /^https:\/\//.test(ntfy.servidor) ? ntfy.servidor.replace(/\/+$/, '') : base.ntfy.servidor,
            topico,
        },
        avisados: (Array.isArray(r.avisados) ? r.avisados : []).filter((x: unknown) => typeof x === 'string').slice(-500),
    };
};

// Lista de expedições: arquivo do site + ajustes feitos no aparelho.
export const expedicoesAtuais = (estado: Estado): Expedicao[] => [
    ...EXPEDICOES_PADRAO.map((e) => ({ ...e, ...(estado.expLocais.overrides[e.id] || {}) })),
    ...estado.expLocais.extras,
];

// ---------------------------------------------------------------------------
// Bônus de set: conta os membros diferentes que a pessoa tem.
// ---------------------------------------------------------------------------
export const nivelDoSet = (set: HamsterSet, slugsQueTenho: Set<string>) => {
    const qtd = set.membros.filter((m) => slugsQueTenho.has(m)).length;
    let nivel = 0;
    set.niveis.forEach((n, i) => {
        if (qtd >= n.qtd) nivel = i + 1;
    });
    return { qtd, nivel };
};

// Valor de uma opção do construtor no nível informado. A tabela "niveis" traz os valores nos
// níveis 1, 10, 20, 30, 40 e 50; entre um e outro, vale o do último nível alcançado.
const modNoNivel = (op: BuildOption, nivel?: number | null): Mods => {
    if (!op.mod) return {};
    if (!op.niveis || !nivel) return op.mod;
    const faixa = Math.max((NIVEIS_CONSTRUTOR as number[]).filter((n) => nivel >= n).length - 1, 0);
    const fator = op.niveis[faixa] / op.niveis[0];
    const r: Mods = {};
    for (const k of ['relax', 'tempo'] as const) {
        const v = op.mod[k];
        if (v !== undefined) r[k] = Math.round(v * fator * 100) / 100;
    }
    return r;
};

export type Efeitos = { relax: number; tempo: number; especial?: string; origem: string[] };

// Junta habilidade própria + construtor + sets + ajustes manuais.
// O revezamento de descanso (Rest Relay) fica de fora: ele ajuda os outros hamsters,
// e não quem está na expedição. Quem usa ajusta o descanso pelo tempo que o jogo mostra.
export const efeitosDe = (h: MeuHamster, inventario: MeuHamster[]): Efeitos => {
    const info = hamsterBySlug(h.slug);
    const origem: string[] = [];
    let relax = 0;
    let tempo = 0;
    const soma = (m: Mods | undefined, de: string) => {
        if (!m || (!m.relax && !m.tempo && !m.especial)) return;
        relax += m.relax || 0;
        tempo += m.tempo || 0;
        origem.push(de);
    };
    soma(info?.mods, t('habilidade própria'));
    for (const slot of info?.construtor || []) {
        const op = slot.opcoes[h.build?.[String(slot.espaco)] ?? 0];
        if (op) soma(modNoNivel(op, h.nivel), t('construtor (espaço {n})', { n: slot.espaco }));
    }
    const tenho = new Set(inventario.map((x) => x.slug));
    for (const set of setsOf(h.slug)) {
        const { nivel } = nivelDoSet(set, tenho);
        if (nivel > 0) soma(set.mods[nivel - 1], t('{set}, nível {n}', { set: set.nome, n: nivel }));
    }
    // Limite do jogo: nenhum bônus percentual passa de 80% por hamster.
    relax = Math.max(relax, -80);
    tempo = Math.max(tempo, -80);
    if (typeof h.relaxManual === 'number') {
        relax = Math.max(h.relaxManual, -100);
        origem.push(t('descanso ajustado à mão'));
    }
    if (typeof h.tempoManual === 'number') {
        tempo = Math.max(h.tempoManual, -99);
        origem.push(t('tempo ajustado à mão'));
    }
    return { relax, tempo, especial: info?.mods?.especial, origem };
};

// Duração da expedição para este hamster, em horas.
export const duracaoHoras = (horasBase: number, ef: Efeitos) => Math.max(horasBase * (1 + ef.tempo / 100), 0);

// Descanso depois da expedição, em horas.
// Concluiu: 24 h. Morreu e pagou o resgate: o mesmo que se tivesse concluído.
// Morreu e não pagou: o dobro. O % de descanso do hamster muda esses valores.
// Exceções: a Kitsumi nunca descansa; a Lady Minerra não descansa quando conclui
// e descansa 72 h (com resgate) ou 144 h (sem resgate) quando morre.
export const descansoHoras = (resultado: Resultado, ef: Efeitos): number => {
    if (resultado === 'pulou' || ef.especial === 'semDescanso') return 0;
    const fator = Math.max(1 + ef.relax / 100, 0);
    if (ef.especial === 'keepItGoing') return resultado === 'sucesso' ? 0 : (resultado === 'falhaPaga' ? 72 : 144) * fator;
    return (resultado === 'falha' ? 48 : 24) * fator;
};

// ---------------------------------------------------------------------------
// Situação de cada hamster agora.
// ---------------------------------------------------------------------------
export type Situacao =
    | { tipo: 'livre' }
    | { tipo: 'fora'; atividade: Atividade }
    | { tipo: 'voltou'; atividade: Atividade }
    | { tipo: 'descansando'; atividade: Atividade; ate: number };

// Última atividade de cada hamster.
export const ultimasAtividades = (atividades: Atividade[]) => {
    const m = new Map<string, Atividade>();
    for (const a of atividades) {
        const x = m.get(a.hamsterId);
        if (!x || a.inicio >= x.inicio) m.set(a.hamsterId, a);
    }
    return m;
};

export const situacaoDe = (a: Atividade | undefined, agora: number): Situacao => {
    if (!a) return { tipo: 'livre' };
    if (agora < a.fim) return { tipo: 'fora', atividade: a };
    if (!a.resultado) return { tipo: 'voltou', atividade: a };
    if (a.descansoFim && agora < a.descansoFim) return { tipo: 'descansando', atividade: a, ate: a.descansoFim };
    return { tipo: 'livre' };
};

// Estatísticas por hamster e destino ("idDoHamster|idDoDestino").
const somarEm = (mapa: Record<string, Estat>, a: Atividade) => {
    if (!a.resultado) return;
    const k = `${a.hamsterId}|${a.alvoId}`;
    const e = mapa[k] ? { ...mapa[k] } : { total: 0, sucesso: 0, morte: 0, horas: 0 };
    e.total++;
    if (morreu(a.resultado)) e.morte++;
    else e.sucesso++;
    e.horas += (a.fim - a.inicio) / HORA;
    mapa[k] = e;
};
export const estatisticas = (estado: Pick<Estado, 'atividades' | 'acumulado'>) => {
    const mapa: Record<string, Estat> = { ...estado.acumulado };
    estado.atividades.forEach((a) => somarEm(mapa, a));
    return mapa;
};

// O navegador guarda poucos megabytes por site. Quando o histórico passa do limite,
// os registros mais antigos viram só soma nas estatísticas.
const MAX_ATIVIDADES = 2000;
export const compactar = (e: Estado): Estado => {
    if (e.atividades.length <= MAX_ATIVIDADES) return e;
    const ordem = [...e.atividades].sort((a, b) => a.inicio - b.inicio);
    const ultimas = new Set([...ultimasAtividades(ordem).values()].map((a) => a.id));
    const acumulado = { ...e.acumulado };
    const cortar = ordem.length - MAX_ATIVIDADES / 2;
    const atividades = ordem.filter((a, i) => {
        if (i >= cortar || ultimas.has(a.id)) return true;
        somarEm(acumulado, a);
        return false;
    });
    return { ...e, atividades, acumulado };
};

// ---------------------------------------------------------------------------
// Formatação e leitura de tempos
// ---------------------------------------------------------------------------
export const fmtDuracao = (ms: number) => {
    let s = Math.max(Math.round(ms / 1000), 0);
    const d = Math.floor(s / 86400);
    s -= d * 86400;
    const h = Math.floor(s / 3600);
    s -= h * 3600;
    const m = Math.floor(s / 60);
    s -= m * 60;
    const mm = String(m).padStart(2, '0');
    return d > 0 ? `${d}d ${h}h ${mm}min` : h > 0 ? `${h}h ${mm}min` : `${m}min ${String(s).padStart(2, '0')}s`;
};
export const fmtHoras = (h: number) => {
    const total = Math.round(h * 60);
    const mm = total % 60;
    return mm ? `${Math.floor(total / 60)}h${String(mm).padStart(2, '0')}` : `${Math.floor(total / 60)}h`;
};
export const fmtHorario = (ms: number) =>
    new Date(ms).toLocaleString(locale(), { weekday: 'short', day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' });
export const fmtNum = (n: number) => String(Math.round(n * 100) / 100).replace('.', decSep());
export const fmtPct = (n: number) => `${n > 0 ? '+' : ''}${fmtNum(n)}%`;

// Lê um número digitado com vírgula ou ponto. Devolve null se não for um número.
export const lerNumero = (txt: string): number | null => {
    const s = txt.trim().replace(',', '.');
    return /^[+-]?(\d+\.?\d*|\.\d+)$/.test(s) ? parseFloat(s) : null;
};
// Lê um tempo em horas: "2,5", "2:30", "2h30", "2h", "45min". Devolve null se não entender.
export const lerHoras = (txt: string): number | null => {
    const s = txt.trim().toLowerCase().replace(/\s+/g, '');
    if (!s) return null;
    const so = lerNumero(s);
    if (so !== null) return so >= 0 ? so : null;
    let m = /^(\d+)min?$/.exec(s);
    if (m) return parseInt(m[1], 10) / 60;
    m = /^(\d+)(?:h|:)(?:(\d{1,2})(?:min?)?)?$/.exec(s);
    if (m) return parseInt(m[1], 10) + (m[2] ? parseInt(m[2], 10) / 60 : 0);
    return null;
};
