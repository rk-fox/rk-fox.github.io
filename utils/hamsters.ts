// Regras de tempo do gerenciador de hamsters: duração das expedições, descanso e bônus de set.
// Os dados do jogo ficam em content/hamsters.json e content/expedicoes.json.
import hamsterData from '../content/hamsters.json';
import expData from '../content/expedicoes.json';

export type Mods = { relax?: number; tempo?: number; restRelay?: number; especial?: string };
export type BuildOption = { texto: string; mod?: Mods; modMax?: Mods };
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
    ultimate?: { nome: string; carga: number | null; texto: string } | null;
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
export type Expedicao = { id: string; nome: string; horas: number; dificuldade?: number; ativa: boolean; extra?: boolean };
export type Uso = { id: string; nome: string; horas: number; descansoHoras: number; maxSimultaneos: number; ignoraHabilidades: boolean; podeFalhar: boolean };

export const HAMSTERS = hamsterData.hamsters as HamsterInfo[];
export const CREDITO_IMAGENS: { credito: string; fonte: string } = (hamsterData as any).imagens || { credito: 'Imagens: RollerCoin', fonte: 'https://rollercoin.com/blog/hamster-bestiary' };
export const SETS = hamsterData.sets as HamsterSet[];
export const GLOSSARIO = hamsterData.glossario as { tipo: string; nome: string; texto: string }[];
export const GERACOES = hamsterData.geracoes as Record<string, string>;
export const EXPEDICOES_PADRAO = expData.expedicoes as Expedicao[];
export const USOS = expData.usos as Uso[];
export const TEMPORADA = expData.temporada as string;

export const hamsterBySlug = (slug: string) => HAMSTERS.find((h) => h.slug === slug);
export const setsOf = (slug: string) => SETS.filter((s) => s.membros.includes(slug));
export const totalStats = (h: Pick<HamsterInfo, 'vida' | 'forca' | 'sorte'>) => h.vida + h.forca + h.sorte;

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
    restRelayManual?: number | null; // minutos por hora
    habitual?: string | null; // id da expedição habitual
    criadoEm: number;
};
export type Resultado = 'sucesso' | 'falha' | 'pulou';
export type Atividade = {
    id: string;
    hamsterId: string;
    tipo: 'expedicao' | 'uso';
    alvoId: string;
    alvoNome: string;
    inicio: number;
    fim: number;
    horasBase: number; // duração original do mapa, sem habilidades
    resultado?: Resultado | null;
    descansoFim?: number | null;
    registradoEm?: number | null;
};
export type Estado = {
    versao: 1;
    inventario: MeuHamster[];
    atividades: Atividade[];
    expLocais: { overrides: Record<string, { horas?: number; ativa?: boolean }>; extras: Expedicao[] };
    ntfy: { ativo: boolean; servidor: string; topico: string };
    avisados: string[];
    exportadoEm?: number;
};

export const estadoVazio = (): Estado => ({
    versao: 1,
    inventario: [],
    atividades: [],
    expLocais: { overrides: {}, extras: [] },
    ntfy: { ativo: false, servidor: 'https://ntfy.sh', topico: '' },
    avisados: [],
});

export const STORAGE_KEY = 'rkfox-hamsters-v1';

export const novoId = () =>
    (typeof crypto !== 'undefined' && 'randomUUID' in crypto
        ? crypto.randomUUID()
        : Date.now().toString(36) + Math.random().toString(36).slice(2)
    ).replace(/-/g, '').slice(0, 16);

// Lê e valida um estado (do localStorage ou de um arquivo importado).
export const normalizarEstado = (raw: unknown): Estado => {
    const base = estadoVazio();
    if (!raw || typeof raw !== 'object') return base;
    const r = raw as Partial<Estado>;
    const num = (v: unknown) => (typeof v === 'number' && isFinite(v) ? v : null);
    const inventario = Array.isArray(r.inventario)
        ? r.inventario
              .filter((h) => h && typeof h.id === 'string' && typeof h.slug === 'string' && hamsterBySlug(h.slug))
              .map((h) => ({
                  id: h.id,
                  slug: h.slug,
                  apelido: typeof h.apelido === 'string' ? h.apelido.slice(0, 40) : undefined,
                  nivel: num(h.nivel),
                  build: h.build && typeof h.build === 'object' ? h.build : {},
                  relaxManual: num(h.relaxManual),
                  tempoManual: num(h.tempoManual),
                  restRelayManual: num(h.restRelayManual),
                  habitual: typeof h.habitual === 'string' ? h.habitual : null,
                  criadoEm: num(h.criadoEm) ?? Date.now(),
              }))
        : [];
    const ids = new Set(inventario.map((h) => h.id));
    const atividades = Array.isArray(r.atividades)
        ? r.atividades
              .filter((a) => a && ids.has(a.hamsterId) && num(a.inicio) !== null && num(a.fim) !== null)
              .map((a) => ({
                  id: String(a.id),
                  hamsterId: a.hamsterId,
                  tipo: a.tipo === 'uso' ? ('uso' as const) : ('expedicao' as const),
                  alvoId: String(a.alvoId),
                  alvoNome: String(a.alvoNome || a.alvoId),
                  inicio: a.inicio,
                  fim: a.fim,
                  horasBase: num(a.horasBase) ?? (a.fim - a.inicio) / 3600000,
                  resultado: a.resultado === 'sucesso' || a.resultado === 'falha' || a.resultado === 'pulou' ? a.resultado : null,
                  descansoFim: num(a.descansoFim),
                  registradoEm: num(a.registradoEm),
              }))
        : [];
    const exp = r.expLocais && typeof r.expLocais === 'object' ? r.expLocais : base.expLocais;
    return {
        versao: 1,
        inventario,
        atividades,
        expLocais: {
            overrides: exp.overrides && typeof exp.overrides === 'object' ? exp.overrides : {},
            extras: Array.isArray(exp.extras)
                ? exp.extras.filter((e) => e && typeof e.id === 'string' && num(e.horas)).map((e) => ({ ...e, extra: true }))
                : [],
        },
        ntfy: {
            ativo: !!r.ntfy?.ativo,
            servidor: typeof r.ntfy?.servidor === 'string' && /^https:\/\//.test(r.ntfy.servidor) ? r.ntfy.servidor.replace(/\/+$/, '') : base.ntfy.servidor,
            topico: typeof r.ntfy?.topico === 'string' ? r.ntfy.topico.replace(/[^A-Za-z0-9_-]/g, '').slice(0, 64) : '',
        },
        avisados: Array.isArray(r.avisados) ? r.avisados.filter((x) => typeof x === 'string').slice(-500) : [],
    };
};

// Lista de expedições ativas: arquivo do site + ajustes feitos no aparelho.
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

const somaMods = (a: Mods, b: Mods | undefined): Mods => ({
    relax: (a.relax || 0) + (b?.relax || 0),
    tempo: (a.tempo || 0) + (b?.tempo || 0),
    restRelay: (a.restRelay || 0) + (b?.restRelay || 0),
    especial: a.especial || b?.especial,
});

// Valor de uma opção do construtor no nível informado (estimativa linear entre o nível 1 e o 50).
const modNoNivel = (op: BuildOption, nivel?: number | null): Mods => {
    if (!op.mod) return {};
    if (!op.modMax || !nivel) return op.mod;
    const t = Math.min(Math.max((nivel - 1) / 49, 0), 1);
    const r: Mods = {};
    for (const k of ['relax', 'tempo', 'restRelay'] as const) {
        const a = op.mod[k];
        const b = op.modMax[k];
        if (a !== undefined) r[k] = Math.round((a + ((b ?? a) - a) * t) * 10) / 10;
    }
    return r;
};

export type Efeitos = { relax: number; tempo: number; restRelay: number; especial?: string; origem: string[] };

// Junta habilidade própria + construtor + sets + ajustes manuais.
export const efeitosDe = (h: MeuHamster, inventario: MeuHamster[]): Efeitos => {
    const info = hamsterBySlug(h.slug);
    const origem: string[] = [];
    let m: Mods = { ...(info?.mods || {}) };
    if (info?.mods && (info.mods.relax || info.mods.tempo || info.mods.especial)) origem.push('habilidade própria');
    for (const slot of info?.construtor || []) {
        const escolha = h.build?.[String(slot.espaco)] ?? 0;
        const op = slot.opcoes[escolha];
        if (op?.mod) {
            m = somaMods(m, modNoNivel(op, h.nivel));
            origem.push(`construtor (espaço ${slot.espaco})`);
        }
    }
    const tenho = new Set(inventario.map((x) => x.slug));
    for (const set of setsOf(h.slug)) {
        const { nivel } = nivelDoSet(set, tenho);
        if (nivel > 0 && set.mods[nivel - 1]) {
            const sm = set.mods[nivel - 1];
            if (sm.relax || sm.tempo || sm.restRelay) {
                m = somaMods(m, sm);
                origem.push(`${set.nome} nível ${nivel}`);
            }
        }
    }
    // Limite do jogo: nenhum bônus percentual passa de 80% por hamster.
    let relax = Math.max(m.relax || 0, -80);
    let tempo = Math.max(m.tempo || 0, -80);
    let restRelay = m.restRelay || 0;
    if (h.relaxManual !== null && h.relaxManual !== undefined) {
        relax = h.relaxManual;
        origem.push('descanso ajustado à mão');
    }
    if (h.tempoManual !== null && h.tempoManual !== undefined) {
        tempo = h.tempoManual;
        origem.push('tempo ajustado à mão');
    }
    if (h.restRelayManual !== null && h.restRelayManual !== undefined) {
        restRelay = h.restRelayManual;
        origem.push('revezamento ajustado à mão');
    }
    return { relax, tempo, restRelay, especial: m.especial, origem };
};

const HORA = 3600000;

// Duração da expedição para este hamster, em horas.
export const duracaoHoras = (horasBase: number, ef: Efeitos) => Math.max(horasBase * (1 + ef.tempo / 100), 0);

// Descanso depois da expedição, em milissegundos.
// Regra: 24 h depois de uma vitória e 48 h depois de uma falha, mudando conforme
// o % de descanso. O revezamento de descanso tira minutos por hora completa da
// duração original do mapa.
export const descansoMs = (resultado: Resultado, ef: Efeitos, horasBase: number, uso?: Uso) => {
    if (uso) return uso.descansoHoras * HORA;
    if (resultado === 'pulou') return 0;
    if (ef.especial === 'semDescanso') return 0;
    if (ef.especial === 'keepItGoing') return resultado === 'sucesso' ? 0 : 72 * HORA;
    const base = resultado === 'sucesso' ? 24 : 48;
    const horas = base * (1 + ef.relax / 100);
    const relayMin = ef.restRelay * Math.floor(horasBase);
    return Math.max(horas * HORA - relayMin * 60000, 0);
};

// ---------------------------------------------------------------------------
// Situação de cada hamster agora.
// ---------------------------------------------------------------------------
export type Situacao =
    | { tipo: 'livre' }
    | { tipo: 'fora'; atividade: Atividade }
    | { tipo: 'voltou'; atividade: Atividade }
    | { tipo: 'descansando'; atividade: Atividade; ate: number };

export const ultimaAtividade = (hamsterId: string, atividades: Atividade[]) =>
    atividades.filter((a) => a.hamsterId === hamsterId).sort((a, b) => b.inicio - a.inicio)[0];

export const situacaoDe = (hamsterId: string, atividades: Atividade[], agora: number): Situacao => {
    const a = ultimaAtividade(hamsterId, atividades);
    if (!a) return { tipo: 'livre' };
    if (agora < a.fim) return { tipo: 'fora', atividade: a };
    if (!a.resultado) return { tipo: 'voltou', atividade: a };
    if (a.descansoFim && agora < a.descansoFim) return { tipo: 'descansando', atividade: a, ate: a.descansoFim };
    return { tipo: 'livre' };
};

// Estatísticas por hamster e expedição.
export type Estat = { total: number; sucesso: number; falha: number; pulou: number; horas: number };
export const estatisticas = (atividades: Atividade[]) => {
    const mapa = new Map<string, Estat>();
    for (const a of atividades) {
        if (!a.resultado) continue;
        const k = `${a.hamsterId}|${a.alvoId}`;
        const e = mapa.get(k) || { total: 0, sucesso: 0, falha: 0, pulou: 0, horas: 0 };
        e.total++;
        if (a.resultado === 'falha') e.falha++;
        else e.sucesso++;
        if (a.resultado === 'pulou') e.pulou++;
        e.horas += (a.fim - a.inicio) / HORA;
        mapa.set(k, e);
    }
    return mapa;
};

// Formatação
export const fmtDuracao = (ms: number) => {
    const neg = ms < 0;
    let s = Math.round(Math.abs(ms) / 1000);
    const d = Math.floor(s / 86400);
    s -= d * 86400;
    const h = Math.floor(s / 3600);
    s -= h * 3600;
    const m = Math.floor(s / 60);
    s -= m * 60;
    const txt = d > 0 ? `${d}d ${h}h ${String(m).padStart(2, '0')}min` : h > 0 ? `${h}h ${String(m).padStart(2, '0')}min` : `${m}min ${String(s).padStart(2, '0')}s`;
    return neg ? `-${txt}` : txt;
};
export const fmtHoras = (h: number) => {
    const total = Math.round(h * 60);
    const hh = Math.floor(total / 60);
    const mm = total % 60;
    return mm ? `${hh}h${String(mm).padStart(2, '0')}` : `${hh}h`;
};
export const fmtHorario = (ms: number) =>
    new Date(ms).toLocaleString('pt-BR', { weekday: 'short', day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' });
export const fmtPct = (n: number) => `${n > 0 ? '+' : ''}${String(n).replace('.', ',')}%`;
