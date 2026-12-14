import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
    Bell,
    BellOff,
    Download,
    Upload,
    Play,
    Check,
    X,
    Calendar,
    Trash2,
    Plus,
    Smartphone,
    BarChart3,
    Map as MapIcon,
    LayoutList,
    AlertTriangle,
    RotateCcw,
    Copy,
    ClipboardPaste,
    Snowflake,
    Settings,
    SkipForward,
} from 'lucide-react';
import {
    HAMSTERS,
    USOS,
    TEMPORADA,
    STORAGE_KEY,
    Atividade,
    Estado,
    MeuHamster,
    Resultado,
    Expedicao,
    Uso,
    hamsterBySlug,
    estadoVazio,
    normalizarEstado,
    expedicoesAtuais,
    efeitosDe,
    duracaoHoras,
    descansoMs,
    situacaoDe,
    estatisticas,
    novoId,
    fmtDuracao,
    fmtHoras,
    fmtHorario,
    fmtPct,
    setsOf,
} from '../utils/hamsters';
import {
    Evento,
    suportaNotificacao,
    pedirPermissao,
    mostrarAviso,
    ntfyAgendar,
    ntfyCancelar,
    ntfyTeste,
    topicoAleatorio,
    baixarIcs,
} from '../utils/hamsterAvisos';

const HORA = 3600000;

const carregar = (): Estado => {
    try {
        const raw = localStorage.getItem(STORAGE_KEY);
        return raw ? normalizarEstado(JSON.parse(raw)) : estadoVazio();
    } catch {
        return estadoVazio();
    }
};

const nomeDe = (h: MeuHamster) => {
    const info = hamsterBySlug(h.slug);
    return h.apelido ? `${h.apelido} (${info?.nome})` : info?.nome || h.slug;
};

// Eventos futuros que geram aviso (fim de expedição e fim de descanso).
const eventosDe = (e: Estado): Evento[] => {
    const evs: Evento[] = [];
    for (const a of e.atividades) {
        const h = e.inventario.find((x) => x.id === a.hamsterId);
        if (!h) continue;
        const nome = nomeDe(h);
        if (!a.resultado || a.tipo === 'uso') {
            evs.push({
                id: `${a.id}-fim`,
                quando: a.fim,
                titulo: a.tipo === 'uso' ? `${nome} saiu do ${a.alvoNome}` : `${nome} voltou de ${a.alvoNome}`,
                texto: a.tipo === 'uso' ? 'Começou o descanso.' : 'Abra o gerenciador e marque se concluiu ou falhou.',
            });
        }
        if (a.descansoFim && a.descansoFim > a.fim) {
            evs.push({
                id: `${a.id}-desc`,
                quando: a.descansoFim,
                titulo: `${nome} está pronto`,
                texto: h.habitual ? `Descanso terminou. Expedição habitual: ${h.habitual}.` : 'Descanso terminou. Pode mandar de novo.',
            });
        }
    }
    return evs;
};

const card = 'bg-white dark:bg-dark-800 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-sm';
const btn = 'inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg text-sm font-bold transition-colors disabled:opacity-50';
const btnPri = `${btn} bg-amber-500 hover:bg-amber-600 text-white`;
const btnSec = `${btn} bg-slate-100 hover:bg-slate-200 dark:bg-slate-700 dark:hover:bg-slate-600 text-slate-700 dark:text-slate-200`;
const btnOk = `${btn} bg-emerald-600 hover:bg-emerald-700 text-white`;
const btnBad = `${btn} bg-rose-600 hover:bg-rose-700 text-white`;
const input = 'px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-sm';

type Aba = 'painel' | 'hamsters' | 'expedicoes' | 'estatisticas' | 'backup';

export const HamsterManager: React.FC = () => {
    const [estado, setEstado] = useState<Estado>(() => (typeof window === 'undefined' ? estadoVazio() : carregar()));
    const [agora, setAgora] = useState(Date.now());
    const [aba, setAba] = useState<Aba>('painel');
    const [aviso, setAviso] = useState<string | null>(null);
    const [permissao, setPermissao] = useState<string>(suportaNotificacao() ? Notification.permission : 'unsupported');
    const primeiraVez = useRef(true);
    const estadoRef = useRef(estado);
    estadoRef.current = estado;

    // Salva a cada mudança.
    useEffect(() => {
        try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(estado));
        } catch {
            setAviso('Não consegui salvar neste aparelho. Exporte um backup para não perder os dados.');
        }
    }, [estado]);

    // Relógio.
    useEffect(() => {
        const t = setInterval(() => setAgora(Date.now()), 1000);
        return () => clearInterval(t);
    }, []);

    // Outra aba ou o app instalado mudou os dados.
    useEffect(() => {
        const onStorage = (ev: StorageEvent) => {
            if (ev.key === STORAGE_KEY && ev.newValue) setEstado(normalizarEstado(JSON.parse(ev.newValue)));
        };
        window.addEventListener('storage', onStorage);
        return () => window.removeEventListener('storage', onStorage);
    }, []);

    const eventos = useMemo(() => eventosDe(estado), [estado]);

    // Dispara os avisos que venceram. Na primeira carga, só marca os antigos como vistos.
    useEffect(() => {
        const vencidos = eventos.filter((ev) => ev.quando <= agora && !estado.avisados.includes(ev.id));
        if (!vencidos.length) {
            primeiraVez.current = false;
            return;
        }
        if (!primeiraVez.current) vencidos.forEach((ev) => mostrarAviso(ev.titulo, ev.texto, ev.id));
        else {
            // Ao abrir: conta o que aconteceu enquanto o gerenciador estava fechado (últimas 48 h).
            const recentes = vencidos.filter((ev) => agora - ev.quando < 48 * HORA).sort((a, b) => a.quando - b.quando);
            if (recentes.length)
                setAviso(`Enquanto o gerenciador estava fechado: ${recentes.slice(-4).map((ev) => `${ev.titulo} (${fmtHorario(ev.quando)})`).join('; ')}.`);
        }
        primeiraVez.current = false;
        setEstado((e) => ({ ...e, avisados: [...e.avisados, ...vencidos.map((v) => v.id)].slice(-500) }));
    }, [agora, eventos, estado.avisados]);

    const expedicoes = useMemo(() => expedicoesAtuais(estado), [estado]);
    const destinoNome = (id: string) => expedicoes.find((x) => x.id === id)?.nome || USOS.find((u) => u.id === id)?.nome || id;

    // ---------------------------------------------------------------------
    // Ações
    // ---------------------------------------------------------------------
    const agendar = useCallback(
        (novo: Estado, ids: string[]) => {
            if (!novo.ntfy.ativo) return;
            const evs = eventosDe(novo).filter((ev) => ids.some((id) => ev.id.startsWith(id)));
            evs.forEach((ev) => ntfyAgendar(novo, ev).catch(() => setAviso('Não consegui agendar o aviso no ntfy. Confira a internet e o tópico.')));
        },
        []
    );

    // Muda o estado e, se o ntfy estiver ligado, agenda ou cancela os avisos afetados.
    const atualizar = (fn: (e: Estado) => Estado, agendarIds: string[] = [], cancelarIds: string[] = []) => {
        const novo = fn(estadoRef.current);
        estadoRef.current = novo;
        setEstado(novo);
        if (novo.ntfy.ativo) cancelarIds.forEach((id) => ntfyCancelar(novo, id).catch(() => undefined));
        agendar(novo, agendarIds);
    };

    const iniciar = (h: MeuHamster, destino: Expedicao | Uso, horas: number, minutosAtras: number) => {
        const uso = USOS.find((u) => u.id === destino.id);
        const inicio = Date.now() - Math.max(minutosAtras, 0) * 60000;
        const fim = inicio + horas * HORA;
        const a: Atividade = {
            id: novoId(),
            hamsterId: h.id,
            tipo: uso ? 'uso' : 'expedicao',
            alvoId: destino.id,
            alvoNome: destino.nome,
            inicio,
            fim,
            horasBase: destino.horas,
            resultado: uso ? 'sucesso' : null,
            descansoFim: uso ? fim + uso.descansoHoras * HORA : null,
            registradoEm: uso ? Date.now() : null,
        };
        atualizar((e) => ({ ...e, atividades: [...e.atividades, a] }), [a.id]);
    };

    const registrar = (a: Atividade, resultado: Resultado) => {
        const h = estado.inventario.find((x) => x.id === a.hamsterId);
        if (!h) return;
        const ef = efeitosDe(h, estado.inventario);
        const desc = descansoMs(resultado, ef, a.horasBase);
        atualizar(
            (e) => ({
                ...e,
                atividades: e.atividades.map((x) => (x.id === a.id ? { ...x, resultado, descansoFim: a.fim + desc, registradoEm: Date.now() } : x)),
            }),
            [`${a.id}-desc`],
            [`${a.id}-fim`]
        );
    };

    const desfazer = (a: Atividade) =>
        atualizar(
            (e) => ({ ...e, atividades: e.atividades.map((x) => (x.id === a.id ? { ...x, resultado: null, descansoFim: null, registradoEm: null } : x)) }),
            [],
            [`${a.id}-desc`]
        );

    const apagarAtividade = (a: Atividade) =>
        atualizar((e) => ({ ...e, atividades: e.atividades.filter((x) => x.id !== a.id) }), [], [`${a.id}-fim`, `${a.id}-desc`]);

    const ajustarFim = (a: Atividade, novoFim: number) =>
        atualizar(
            (e) => ({
                ...e,
                atividades: e.atividades.map((x) => {
                    if (x.id !== a.id) return x;
                    const delta = novoFim - x.fim;
                    return { ...x, fim: novoFim, descansoFim: x.descansoFim ? x.descansoFim + delta : x.descansoFim };
                }),
                avisados: e.avisados.filter((id) => !id.startsWith(a.id)),
            }),
            [a.id]
        );

    const encerrarDescanso = (a: Atividade) =>
        atualizar((e) => ({ ...e, atividades: e.atividades.map((x) => (x.id === a.id ? { ...x, descansoFim: Date.now() } : x)) }), [], [`${a.id}-desc`]);

    const reagendarTudo = (e: Estado) => {
        if (!e.ntfy.ativo) return 0;
        const futuros = eventosDe(e).filter((ev) => ev.quando > Date.now());
        futuros.forEach((ev) => ntfyAgendar(e, ev).catch(() => undefined));
        return futuros.length;
    };

    // ---------------------------------------------------------------------
    // Painel
    // ---------------------------------------------------------------------
    const ordenados = useMemo(() => {
        const peso = (h: MeuHamster) => {
            const s = situacaoDe(h.id, estado.atividades, agora);
            if (s.tipo === 'voltou') return [0, s.atividade.fim];
            if (s.tipo === 'livre') return [1, 0];
            if (s.tipo === 'descansando') return [2, s.ate];
            return [3, s.atividade.fim];
        };
        return [...estado.inventario].sort((a, b) => {
            const [pa, ta] = peso(a);
            const [pb, tb] = peso(b);
            return pa - pb || ta - tb;
        });
    }, [estado.inventario, estado.atividades, agora]);

    const freonEmUso = (usoId: string) =>
        estado.atividades.filter((a) => a.alvoId === usoId && a.tipo === 'uso' && a.inicio <= agora && agora < a.fim).length;

    const contagem = useMemo(() => {
        const c = { livre: 0, fora: 0, voltou: 0, descansando: 0 };
        estado.inventario.forEach((h) => c[situacaoDe(h.id, estado.atividades, agora).tipo]++);
        return c;
    }, [estado, agora]);

    const abas: { id: Aba; nome: string; icone: React.ReactNode }[] = [
        { id: 'painel', nome: 'Painel', icone: <LayoutList size={16} /> },
        { id: 'hamsters', nome: 'Meus hamsters', icone: <Plus size={16} /> },
        { id: 'expedicoes', nome: 'Expedições', icone: <MapIcon size={16} /> },
        { id: 'estatisticas', nome: 'Estatísticas', icone: <BarChart3 size={16} /> },
        { id: 'backup', nome: 'Avisos e backup', icone: <Settings size={16} /> },
    ];

    return (
        <div className="max-w-5xl mx-auto space-y-6">
            <div className="text-center space-y-2">
                <h1 className="font-display text-3xl md:text-4xl font-black text-slate-900 dark:text-white">Gerenciador de Hamsters</h1>
                <p className="text-slate-500 dark:text-slate-400 text-sm max-w-2xl mx-auto">
                    Cadastre seus hamsters, marque quem saiu em expedição ou no Freon e receba um aviso quando cada um voltar e quando terminar o descanso.
                    Tudo fica salvo neste aparelho. <Link to="/hamsters" className="text-amber-600 dark:text-amber-400 font-semibold hover:underline">Ver a vitrine de hamsters</Link>
                </p>
            </div>

            <AvisosBarra
                permissao={permissao}
                onAtivar={async () => {
                    const p = await pedirPermissao();
                    setPermissao(p);
                    if (p === 'granted') mostrarAviso('Avisos ativados', 'Você vai receber os avisos dos hamsters por aqui.', 'teste');
                }}
                ntfyAtivo={estado.ntfy.ativo}
                irConfig={() => setAba('backup')}
            />

            {aviso && (
                <div className="flex items-start gap-2 p-3 rounded-xl bg-amber-50 dark:bg-amber-900/20 border border-amber-300 dark:border-amber-700 text-sm text-amber-800 dark:text-amber-200">
                    <AlertTriangle size={18} className="shrink-0 mt-0.5" />
                    <span className="flex-1">{aviso}</span>
                    <button onClick={() => setAviso(null)} aria-label="Fechar aviso">
                        <X size={16} />
                    </button>
                </div>
            )}

            <nav className="flex gap-2 overflow-x-auto custom-scrollbar pb-1">
                {abas.map((a) => (
                    <button
                        key={a.id}
                        onClick={() => setAba(a.id)}
                        className={`${btn} whitespace-nowrap ${aba === a.id ? 'bg-amber-500 text-white' : 'bg-white dark:bg-dark-800 border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'}`}
                    >
                        {a.icone} {a.nome}
                    </button>
                ))}
            </nav>

            {aba === 'painel' && (
                <section className="space-y-4">
                    {estado.inventario.length === 0 ? (
                        <div className={`${card} p-8 text-center space-y-3`}>
                            <p className="text-slate-600 dark:text-slate-300">Você ainda não cadastrou nenhum hamster neste aparelho.</p>
                            <div className="flex flex-wrap justify-center gap-2">
                                <button className={btnPri} onClick={() => setAba('hamsters')}>
                                    <Plus size={16} /> Cadastrar meus hamsters
                                </button>
                                <button className={btnSec} onClick={() => setAba('backup')}>
                                    <Upload size={16} /> Importar backup
                                </button>
                            </div>
                        </div>
                    ) : (
                        <>
                            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                                <Resumo cor="text-amber-600" n={contagem.voltou} txt="voltaram e esperam o resultado" />
                                <Resumo cor="text-emerald-600" n={contagem.livre} txt="prontos para sair" />
                                <Resumo cor="text-sky-600" n={contagem.fora} txt="em expedição ou Freon" />
                                <Resumo cor="text-violet-600" n={contagem.descansando} txt="descansando" />
                            </div>
                            <div className="grid gap-3 md:grid-cols-2">
                                {ordenados.map((h) => (
                                    <CartaoHamster
                                        key={h.id}
                                        h={h}
                                        estado={estado}
                                        agora={agora}
                                        expedicoes={expedicoes}
                                        destinoNome={destinoNome}
                                        freonEmUso={freonEmUso}
                                        onIniciar={iniciar}
                                        onRegistrar={registrar}
                                        onDesfazer={desfazer}
                                        onApagar={apagarAtividade}
                                        onAjustarFim={ajustarFim}
                                        onEncerrarDescanso={encerrarDescanso}
                                    />
                                ))}
                            </div>
                        </>
                    )}
                </section>
            )}

            {aba === 'hamsters' && <AbaHamsters estado={estado} expedicoes={expedicoes} setEstado={setEstado} />}
            {aba === 'expedicoes' && <AbaExpedicoes estado={estado} expedicoes={expedicoes} agora={agora} setEstado={setEstado} />}
            {aba === 'estatisticas' && <AbaEstatisticas estado={estado} destinoNome={destinoNome} onApagar={apagarAtividade} />}
            {aba === 'backup' && (
                <AbaBackup
                    estado={estado}
                    setEstado={setEstado}
                    setAviso={setAviso}
                    reagendarTudo={reagendarTudo}
                    permissao={permissao}
                    onAtivar={async () => setPermissao(await pedirPermissao())}
                />
            )}
        </div>
    );
};

const Resumo: React.FC<{ n: number; txt: string; cor: string }> = ({ n, txt, cor }) => (
    <div className={`${card} p-3 text-center`}>
        <p className={`text-2xl font-black ${cor}`}>{n}</p>
        <p className="text-xs text-slate-500 dark:text-slate-400">{txt}</p>
    </div>
);

// ---------------------------------------------------------------------------
// Barra de avisos e instalação
// ---------------------------------------------------------------------------
type InstallEvent = Event & { prompt: () => Promise<void> };
declare global {
    interface Window {
        __rkInstallPrompt?: InstallEvent | null;
    }
}

const AvisosBarra: React.FC<{ permissao: string; onAtivar: () => void; ntfyAtivo: boolean; irConfig: () => void }> = ({ permissao, onAtivar, ntfyAtivo, irConfig }) => {
    const [podeInstalar, setPodeInstalar] = useState(typeof window !== 'undefined' && !!window.__rkInstallPrompt);
    const instalado = typeof window !== 'undefined' && (window.matchMedia?.('(display-mode: standalone)').matches || (navigator as Navigator & { standalone?: boolean }).standalone);
    const ios = typeof navigator !== 'undefined' && /iphone|ipad|ipod/i.test(navigator.userAgent);
    useEffect(() => {
        const f = () => setPodeInstalar(true);
        window.addEventListener('rk-install-available', f);
        return () => window.removeEventListener('rk-install-available', f);
    }, []);
    return (
        <div className={`${card} p-4 grid gap-3 md:grid-cols-3 text-sm`}>
            <div className="flex items-center gap-3">
                {permissao === 'granted' ? <Bell className="text-emerald-600 shrink-0" size={20} /> : <BellOff className="text-slate-400 shrink-0" size={20} />}
                <div className="flex-1">
                    <p className="font-bold text-slate-800 dark:text-white">Avisos neste aparelho</p>
                    {permissao === 'granted' && <p className="text-xs text-slate-500">Ativados. Funcionam com o gerenciador aberto.</p>}
                    {permissao === 'denied' && <p className="text-xs text-rose-600">Bloqueados no navegador. Libere nas configurações do site.</p>}
                    {permissao === 'unsupported' && <p className="text-xs text-slate-500">{ios && !instalado ? 'No iPhone, instale o app primeiro (veja ao lado).' : 'Este navegador não mostra avisos.'}</p>}
                    {permissao === 'default' && (
                        <button className={`${btnPri} mt-1 !py-1`} onClick={onAtivar}>
                            Ativar avisos
                        </button>
                    )}
                </div>
            </div>
            <div className="flex items-center gap-3">
                <Smartphone className={ntfyAtivo ? 'text-emerald-600 shrink-0' : 'text-slate-400 shrink-0'} size={20} />
                <div className="flex-1">
                    <p className="font-bold text-slate-800 dark:text-white">Avisos com o app fechado</p>
                    <p className="text-xs text-slate-500">{ntfyAtivo ? 'Ligados pelo ntfy.' : 'Opcional, pelo app gratuito ntfy.'}</p>
                    <button className="text-xs font-bold text-amber-600 dark:text-amber-400 hover:underline" onClick={irConfig}>
                        {ntfyAtivo ? 'Ver configuração' : 'Como ligar'}
                    </button>
                </div>
            </div>
            <div className="flex items-center gap-3">
                <Download className={instalado ? 'text-emerald-600 shrink-0' : 'text-slate-400 shrink-0'} size={20} />
                <div className="flex-1">
                    <p className="font-bold text-slate-800 dark:text-white">App no celular</p>
                    {instalado ? (
                        <p className="text-xs text-slate-500">Você está usando o app instalado.</p>
                    ) : podeInstalar ? (
                        <button
                            className={`${btnPri} mt-1 !py-1`}
                            onClick={async () => {
                                await window.__rkInstallPrompt?.prompt();
                                window.__rkInstallPrompt = null;
                                setPodeInstalar(false);
                            }}
                        >
                            Instalar app
                        </button>
                    ) : ios ? (
                        <p className="text-xs text-slate-500">No Safari: Compartilhar e depois "Adicionar à Tela de Início".</p>
                    ) : (
                        <p className="text-xs text-slate-500">No Chrome: menu ⋮ e depois "Instalar app" ou "Adicionar à tela inicial".</p>
                    )}
                </div>
            </div>
        </div>
    );
};

// ---------------------------------------------------------------------------
// Cartão de cada hamster no painel
// ---------------------------------------------------------------------------
const CartaoHamster: React.FC<{
    h: MeuHamster;
    estado: Estado;
    agora: number;
    expedicoes: Expedicao[];
    destinoNome: (id: string) => string;
    freonEmUso: (id: string) => number;
    onIniciar: (h: MeuHamster, d: Expedicao | Uso, horas: number, minutosAtras: number) => void;
    onRegistrar: (a: Atividade, r: Resultado) => void;
    onDesfazer: (a: Atividade) => void;
    onApagar: (a: Atividade) => void;
    onAjustarFim: (a: Atividade, fim: number) => void;
    onEncerrarDescanso: (a: Atividade) => void;
}> = ({ h, estado, agora, expedicoes, destinoNome, freonEmUso, onIniciar, onRegistrar, onDesfazer, onApagar, onAjustarFim, onEncerrarDescanso }) => {
    const info = hamsterBySlug(h.slug)!;
    const sit = situacaoDe(h.id, estado.atividades, agora);
    const ef = efeitosDe(h, estado.inventario);
    const [enviando, setEnviando] = useState(false);
    const [ajustando, setAjustando] = useState(false);
    const [destinoId, setDestinoId] = useState(h.habitual || expedicoes.find((e) => e.ativa)?.id || '');
    const [horasTxt, setHorasTxt] = useState('');
    const [minAtras, setMinAtras] = useState('0');
    const [restanteTxt, setRestanteTxt] = useState('');

    const destinos: (Expedicao | Uso)[] = [...expedicoes.filter((e) => e.ativa), ...USOS];
    const destino = destinos.find((d) => d.id === destinoId);
    const uso = USOS.find((u) => u.id === destinoId);
    const horasCalc = destino ? (uso ? uso.horas : duracaoHoras(destino.horas, ef)) : 0;
    const horas = horasTxt ? parseFloat(horasTxt.replace(',', '.')) : horasCalc;
    const lotado = uso ? freonEmUso(uso.id) >= uso.maxSimultaneos : false;
    const foraDoHabitual = !!h.habitual && destinoId !== h.habitual && !uso;

    const badge = {
        livre: <span className="px-2 py-0.5 rounded-full text-xs font-bold bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300">Pronto</span>,
        fora: <span className="px-2 py-0.5 rounded-full text-xs font-bold bg-sky-100 text-sky-700 dark:bg-sky-900/40 dark:text-sky-300">Fora</span>,
        voltou: <span className="px-2 py-0.5 rounded-full text-xs font-bold bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-300 animate-pulse">Voltou</span>,
        descansando: <span className="px-2 py-0.5 rounded-full text-xs font-bold bg-violet-100 text-violet-700 dark:bg-violet-900/40 dark:text-violet-300">Descansando</span>,
    }[sit.tipo];

    const prever = (r: Resultado, a: Atividade) => fmtHoras(descansoMs(r, ef, a.horasBase) / HORA);

    return (
        <div className={`${card} p-4 space-y-3`}>
            <div className="flex items-start justify-between gap-2">
                <div>
                    <p className="font-display font-bold text-lg text-slate-900 dark:text-white leading-tight">{h.apelido || info.nome}</p>
                    <p className="text-xs text-slate-500">
                        {h.apelido ? `${info.nome} · ` : ''}
                        {info.geracao}ª geração{h.habitual ? ` · habitual: ${destinoNome(h.habitual)}` : ''}
                    </p>
                </div>
                {badge}
            </div>

            {sit.tipo === 'livre' && !enviando && (
                <button className={`${btnPri} w-full`} onClick={() => setEnviando(true)}>
                    <Play size={16} /> Enviar
                </button>
            )}

            {sit.tipo === 'livre' && enviando && (
                <div className="space-y-2 p-3 rounded-xl bg-slate-50 dark:bg-slate-900/50">
                    <label className="block text-xs font-bold text-slate-600 dark:text-slate-300">
                        Para onde?
                        <select className={`${input} w-full mt-1`} value={destinoId} onChange={(e) => { setDestinoId(e.target.value); setHorasTxt(''); }}>
                            {expedicoes.filter((e) => e.ativa).map((e) => (
                                <option key={e.id} value={e.id}>
                                    {e.nome} ({fmtHoras(e.horas)}){e.id === h.habitual ? ' · habitual' : ''}
                                </option>
                            ))}
                            {USOS.map((u) => (
                                <option key={u.id} value={u.id}>
                                    {u.nome} ({freonEmUso(u.id)}/{u.maxSimultaneos} em uso)
                                </option>
                            ))}
                        </select>
                    </label>
                    {destino && (
                        <p className="text-xs text-slate-500">
                            {uso
                                ? `${uso.nome}: ${uso.horas} h rodando e ${uso.descansoHoras} h de descanso, sem efeito das habilidades.`
                                : ef.tempo
                                ? `Duração para este hamster: ${fmtHoras(horasCalc)} (mapa de ${fmtHoras(destino.horas)}, tempo ${fmtPct(ef.tempo)}).`
                                : `Duração: ${fmtHoras(horasCalc)}.`}
                        </p>
                    )}
                    <div className="grid grid-cols-2 gap-2">
                        <label className="text-xs font-bold text-slate-600 dark:text-slate-300">
                            Duração (horas)
                            <input className={`${input} w-full mt-1`} inputMode="decimal" placeholder={String(Math.round(horasCalc * 100) / 100).replace('.', ',')} value={horasTxt} onChange={(e) => setHorasTxt(e.target.value)} />
                        </label>
                        <label className="text-xs font-bold text-slate-600 dark:text-slate-300">
                            Saiu há (minutos)
                            <input className={`${input} w-full mt-1`} inputMode="numeric" value={minAtras} onChange={(e) => setMinAtras(e.target.value)} />
                        </label>
                    </div>
                    {foraDoHabitual && (
                        <p className="flex gap-1.5 text-xs font-semibold text-amber-700 dark:text-amber-300">
                            <AlertTriangle size={14} className="shrink-0" /> Este hamster costuma ir para {destinoNome(h.habitual!)}. Confira antes de mandar.
                        </p>
                    )}
                    {lotado && <p className="text-xs font-semibold text-rose-600">O {uso!.nome} já está com {uso!.maxSimultaneos} hamsters. Espere um sair.</p>}
                    <div className="flex gap-2">
                        <button
                            className={btnPri}
                            disabled={!destino || lotado || !(horas > 0)}
                            onClick={() => {
                                onIniciar(h, destino!, horas, parseInt(minAtras, 10) || 0);
                                setEnviando(false);
                                setHorasTxt('');
                                setMinAtras('0');
                            }}
                        >
                            <Play size={16} /> {foraDoHabitual ? 'Enviar mesmo assim' : 'Confirmar'}
                        </button>
                        <button className={btnSec} onClick={() => setEnviando(false)}>
                            Cancelar
                        </button>
                    </div>
                </div>
            )}

            {sit.tipo === 'fora' && (
                <div className="space-y-2">
                    <p className="text-sm text-slate-600 dark:text-slate-300">
                        Em <b>{sit.atividade.alvoNome}</b> até {fmtHorario(sit.atividade.fim)}
                    </p>
                    <Barra de={sit.atividade.inicio} ate={sit.atividade.fim} agora={agora} cor="bg-sky-500" />
                    <p className="text-2xl font-black text-sky-600 tabular-nums">{fmtDuracao(sit.atividade.fim - agora)}</p>
                    {ajustando ? (
                        <div className="flex gap-2 items-end">
                            <label className="text-xs font-bold text-slate-600 dark:text-slate-300 flex-1">
                                Quanto falta? (horas, ex.: 2,5)
                                <input className={`${input} w-full mt-1`} inputMode="decimal" value={restanteTxt} onChange={(e) => setRestanteTxt(e.target.value)} />
                            </label>
                            <button
                                className={btnPri}
                                onClick={() => {
                                    const v = parseFloat(restanteTxt.replace(',', '.'));
                                    if (v >= 0) onAjustarFim(sit.atividade, Date.now() + v * HORA);
                                    setAjustando(false);
                                    setRestanteTxt('');
                                }}
                            >
                                Salvar
                            </button>
                        </div>
                    ) : (
                        <div className="flex flex-wrap gap-2">
                            <button className={btnSec} onClick={() => setAjustando(true)} title="Use depois de um Speed Up">
                                <SkipForward size={14} /> Ajustar tempo
                            </button>
                            <button className={btnSec} onClick={() => baixarIcs({ id: `${sit.atividade.id}-fim`, quando: sit.atividade.fim, titulo: `${h.apelido || info.nome} voltou de ${sit.atividade.alvoNome}`, texto: 'Marque o resultado no gerenciador do RK FOX.' })}>
                                <Calendar size={14} /> Calendário
                            </button>
                            <button className={btnSec} onClick={() => confirm('Apagar este envio? Use se você registrou por engano.') && onApagar(sit.atividade)}>
                                <Trash2 size={14} /> Apagar envio
                            </button>
                        </div>
                    )}
                </div>
            )}

            {sit.tipo === 'voltou' && (
                <div className="space-y-2">
                    <p className="text-sm text-slate-600 dark:text-slate-300">
                        Voltou de <b>{sit.atividade.alvoNome}</b> em {fmtHorario(sit.atividade.fim)}. Como foi?
                    </p>
                    <div className="grid grid-cols-2 gap-2">
                        <button className={btnOk} onClick={() => onRegistrar(sit.atividade, 'sucesso')}>
                            <Check size={16} /> Concluiu
                        </button>
                        <button className={btnBad} onClick={() => onRegistrar(sit.atividade, 'falha')}>
                            <X size={16} /> Falhou
                        </button>
                    </div>
                    <p className="text-xs text-slate-500">
                        Descanso: {prever('sucesso', sit.atividade)} se concluiu, {prever('falha', sit.atividade)} se falhou (contando do fim da expedição).
                    </p>
                    <button className={`${btnSec} w-full`} onClick={() => onRegistrar(sit.atividade, 'pulou')}>
                        <SkipForward size={14} /> Concluiu e pulou o descanso
                    </button>
                </div>
            )}

            {sit.tipo === 'descansando' && (
                <div className="space-y-2">
                    <p className="text-sm text-slate-600 dark:text-slate-300">
                        {sit.atividade.resultado === 'falha' ? 'Falhou em' : sit.atividade.tipo === 'uso' ? 'Saiu do' : 'Concluiu'} <b>{sit.atividade.alvoNome}</b>. Pronto em {fmtHorario(sit.ate)}
                    </p>
                    <Barra de={sit.atividade.fim} ate={sit.ate} agora={agora} cor="bg-violet-500" />
                    <p className="text-2xl font-black text-violet-600 tabular-nums">{fmtDuracao(sit.ate - agora)}</p>
                    <div className="flex flex-wrap gap-2">
                        <button className={btnSec} onClick={() => baixarIcs({ id: `${sit.atividade.id}-desc`, quando: sit.ate, titulo: `${h.apelido || info.nome} está pronto`, texto: 'O descanso terminou. Pode mandar de novo.' })}>
                            <Calendar size={14} /> Calendário
                        </button>
                        <button className={btnSec} onClick={() => onEncerrarDescanso(sit.atividade)} title="Use se pulou o descanso com itens ou habilidade">
                            <Check size={14} /> Já está pronto
                        </button>
                        {sit.atividade.tipo === 'expedicao' && (
                            <button className={btnSec} onClick={() => onDesfazer(sit.atividade)}>
                                <RotateCcw size={14} /> Corrigir resultado
                            </button>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
};

const Barra: React.FC<{ de: number; ate: number; agora: number; cor: string }> = ({ de, ate, agora, cor }) => {
    const p = ate > de ? Math.min(Math.max((agora - de) / (ate - de), 0), 1) : 1;
    return (
        <div className="h-2 rounded-full bg-slate-200 dark:bg-slate-700 overflow-hidden">
            <div className={`h-full ${cor}`} style={{ width: `${p * 100}%` }} />
        </div>
    );
};

// ---------------------------------------------------------------------------
// Meus hamsters
// ---------------------------------------------------------------------------
const AbaHamsters: React.FC<{ estado: Estado; expedicoes: Expedicao[]; setEstado: React.Dispatch<React.SetStateAction<Estado>> }> = ({ estado, expedicoes, setEstado }) => {
    const [slug, setSlug] = useState(HAMSTERS[0].slug);
    const [qtd, setQtd] = useState('1');
    const porGeracao = [1, 2, 3].map((g) => HAMSTERS.filter((h) => h.geracao === g).sort((a, b) => a.nome.localeCompare(b.nome)));

    const mudar = (id: string, patch: Partial<MeuHamster>) =>
        setEstado((e) => ({ ...e, inventario: e.inventario.map((h) => (h.id === id ? { ...h, ...patch } : h)) }));
    const num = (v: string) => (v.trim() === '' ? null : parseFloat(v.replace(',', '.')));

    return (
        <section className="space-y-4">
            <div className={`${card} p-4 space-y-3`}>
                <h2 className="font-display font-bold text-lg text-slate-900 dark:text-white">Adicionar hamster</h2>
                <div className="flex flex-wrap gap-2 items-end">
                    <label className="text-xs font-bold text-slate-600 dark:text-slate-300 flex-1 min-w-[200px]">
                        Hamster
                        <select className={`${input} w-full mt-1`} value={slug} onChange={(e) => setSlug(e.target.value)}>
                            {porGeracao.map((lista, i) => (
                                <optgroup key={i} label={`${i + 1}ª geração`}>
                                    {lista.map((h) => (
                                        <option key={h.slug} value={h.slug}>
                                            {h.nome}
                                        </option>
                                    ))}
                                </optgroup>
                            ))}
                        </select>
                    </label>
                    <label className="text-xs font-bold text-slate-600 dark:text-slate-300 w-24">
                        Quantos
                        <input className={`${input} w-full mt-1`} inputMode="numeric" value={qtd} onChange={(e) => setQtd(e.target.value)} />
                    </label>
                    <button
                        className={btnPri}
                        onClick={() => {
                            const n = Math.min(Math.max(parseInt(qtd, 10) || 1, 1), 20);
                            const novos: MeuHamster[] = Array.from({ length: n }, () => ({ id: novoId(), slug, build: {}, criadoEm: Date.now() }));
                            setEstado((e) => ({ ...e, inventario: [...e.inventario, ...novos] }));
                        }}
                    >
                        <Plus size={16} /> Adicionar
                    </button>
                </div>
                <p className="text-xs text-slate-500">Tem dois iguais? Adicione os dois e dê um apelido para cada um, assim o painel mostra qual está em qual expedição.</p>
            </div>

            {estado.inventario.map((h) => {
                const info = hamsterBySlug(h.slug)!;
                const ef = efeitosDe(h, estado.inventario);
                const sets = setsOf(h.slug);
                return (
                    <div key={h.id} className={`${card} p-4 space-y-3`}>
                        <div className="flex justify-between items-start gap-2">
                            <div>
                                <p className="font-display font-bold text-lg text-slate-900 dark:text-white">{info.nome}</p>
                                <p className="text-xs text-slate-500">
                                    {info.geracao}ª geração · Vida {info.vida} · Força {info.forca} · Sorte {info.sorte}
                                    {sets.length > 0 && ` · ${sets.map((s) => s.nome).join(', ')}`}
                                </p>
                            </div>
                            <button
                                className={btnSec}
                                aria-label={`Remover ${info.nome}`}
                                onClick={() =>
                                    confirm(`Remover ${h.apelido || info.nome} e todo o histórico dele?`) &&
                                    setEstado((e) => ({ ...e, inventario: e.inventario.filter((x) => x.id !== h.id), atividades: e.atividades.filter((a) => a.hamsterId !== h.id) }))
                                }
                            >
                                <Trash2 size={14} />
                            </button>
                        </div>
                        <div className="grid gap-2 sm:grid-cols-3">
                            <label className="text-xs font-bold text-slate-600 dark:text-slate-300">
                                Apelido (opcional)
                                <input className={`${input} w-full mt-1`} value={h.apelido || ''} maxLength={40} onChange={(e) => mudar(h.id, { apelido: e.target.value || undefined })} />
                            </label>
                            <label className="text-xs font-bold text-slate-600 dark:text-slate-300">
                                Nível
                                <input className={`${input} w-full mt-1`} inputMode="numeric" value={h.nivel ?? ''} onChange={(e) => mudar(h.id, { nivel: num(e.target.value) })} />
                            </label>
                            <label className="text-xs font-bold text-slate-600 dark:text-slate-300">
                                Expedição habitual
                                <select className={`${input} w-full mt-1`} value={h.habitual || ''} onChange={(e) => mudar(h.id, { habitual: e.target.value || null })}>
                                    <option value="">Nenhuma</option>
                                    {expedicoes.map((x) => (
                                        <option key={x.id} value={x.id}>
                                            {x.nome} ({fmtHoras(x.horas)})
                                        </option>
                                    ))}
                                </select>
                            </label>
                        </div>
                        {info.construtor && (
                            <div className="grid gap-2 sm:grid-cols-3">
                                {info.construtor.map((slot) => (
                                    <label key={slot.espaco} className="text-xs font-bold text-slate-600 dark:text-slate-300">
                                        Construtor, espaço {slot.espaco}
                                        <select
                                            className={`${input} w-full mt-1`}
                                            value={h.build?.[String(slot.espaco)] ?? 0}
                                            onChange={(e) => mudar(h.id, { build: { ...(h.build || {}), [String(slot.espaco)]: parseInt(e.target.value, 10) } })}
                                        >
                                            {slot.opcoes.map((o, i) => (
                                                <option key={i} value={i}>
                                                    {o.texto}
                                                </option>
                                            ))}
                                        </select>
                                    </label>
                                ))}
                            </div>
                        )}
                        <details className="text-sm">
                            <summary className="cursor-pointer text-xs font-bold text-slate-600 dark:text-slate-300">
                                Tempos usados: descanso {fmtPct(ef.relax)}, expedição {fmtPct(ef.tempo)}
                                {ef.restRelay ? `, revezamento ${ef.restRelay} min/h` : ''}
                                {ef.especial === 'semDescanso' ? ', sem descanso' : ef.especial === 'keepItGoing' ? ', sem descanso após vitória e triplo após falha' : ''}
                            </summary>
                            <div className="mt-2 space-y-2">
                                <p className="text-xs text-slate-500">
                                    Calculado a partir de: {ef.origem.length ? ef.origem.join(', ') : 'nenhuma habilidade que mexa no tempo'}. Se no jogo aparecer outro valor, escreva o total aqui.
                                </p>
                                <div className="grid gap-2 sm:grid-cols-3">
                                    <label className="text-xs font-bold text-slate-600 dark:text-slate-300">
                                        Descanso total (%)
                                        <input className={`${input} w-full mt-1`} inputMode="decimal" placeholder="automático" value={h.relaxManual ?? ''} onChange={(e) => mudar(h.id, { relaxManual: num(e.target.value) })} />
                                    </label>
                                    <label className="text-xs font-bold text-slate-600 dark:text-slate-300">
                                        Tempo de expedição total (%)
                                        <input className={`${input} w-full mt-1`} inputMode="decimal" placeholder="automático" value={h.tempoManual ?? ''} onChange={(e) => mudar(h.id, { tempoManual: num(e.target.value) })} />
                                    </label>
                                    <label className="text-xs font-bold text-slate-600 dark:text-slate-300">
                                        Revezamento (min por hora)
                                        <input className={`${input} w-full mt-1`} inputMode="decimal" placeholder="automático" value={h.restRelayManual ?? ''} onChange={(e) => mudar(h.id, { restRelayManual: num(e.target.value) })} />
                                    </label>
                                </div>
                            </div>
                        </details>
                    </div>
                );
            })}
        </section>
    );
};

// ---------------------------------------------------------------------------
// Expedições
// ---------------------------------------------------------------------------
const AbaExpedicoes: React.FC<{ estado: Estado; expedicoes: Expedicao[]; agora: number; setEstado: React.Dispatch<React.SetStateAction<Estado>> }> = ({ estado, expedicoes, agora, setEstado }) => {
    const [nome, setNome] = useState('');
    const [horas, setHoras] = useState('');
    const override = (id: string, patch: { horas?: number; ativa?: boolean }) =>
        setEstado((e) => ({ ...e, expLocais: { ...e.expLocais, overrides: { ...e.expLocais.overrides, [id]: { ...(e.expLocais.overrides[id] || {}), ...patch } } } }));
    return (
        <section className="space-y-4">
            <div className={`${card} p-4 space-y-3`}>
                <h2 className="font-display font-bold text-lg text-slate-900 dark:text-white">Expedições da temporada</h2>
                <p className="text-xs text-slate-500">
                    Lista do site: {TEMPORADA}. Se o jogo mudar antes de o site ser atualizado, ajuste as horas aqui. A mudança vale só para este aparelho (e vai junto no backup).
                </p>
                <div className="space-y-2">
                    {expedicoes.map((x) => {
                        const habituais = estado.inventario.filter((h) => h.habitual === x.id);
                        return (
                            <div key={x.id} className={`p-3 rounded-xl border ${x.ativa ? 'border-slate-200 dark:border-slate-700' : 'border-dashed border-slate-300 dark:border-slate-700 opacity-60'}`}>
                                <div className="flex flex-wrap items-center gap-2 justify-between">
                                    <p className="font-bold text-slate-800 dark:text-white">
                                        {x.nome}
                                        {x.dificuldade ? <span className="text-xs font-normal text-slate-500"> · dificuldade {x.dificuldade}</span> : null}
                                    </p>
                                    <div className="flex items-center gap-2">
                                        <label className="text-xs text-slate-500 flex items-center gap-1">
                                            horas
                                            <input
                                                className={`${input} w-20 !py-1`}
                                                inputMode="decimal"
                                                defaultValue={String(x.horas).replace('.', ',')}
                                                onBlur={(e) => {
                                                    const v = parseFloat(e.target.value.replace(',', '.'));
                                                    if (v > 0 && v !== x.horas) {
                                                        if (x.extra) setEstado((s) => ({ ...s, expLocais: { ...s.expLocais, extras: s.expLocais.extras.map((y) => (y.id === x.id ? { ...y, horas: v } : y)) } }));
                                                        else override(x.id, { horas: v });
                                                    }
                                                }}
                                            />
                                        </label>
                                        {x.extra ? (
                                            <button className={btnSec} onClick={() => setEstado((s) => ({ ...s, expLocais: { ...s.expLocais, extras: s.expLocais.extras.filter((y) => y.id !== x.id) } }))}>
                                                <Trash2 size={14} />
                                            </button>
                                        ) : (
                                            <button className={btnSec} onClick={() => override(x.id, { ativa: !x.ativa })}>
                                                {x.ativa ? 'Esconder' : 'Mostrar'}
                                            </button>
                                        )}
                                    </div>
                                </div>
                                <p className="text-xs text-slate-500 mt-1">
                                    {habituais.length ? `Habituais: ${habituais.map((h) => nomeDe(h)).join(', ')}` : 'Nenhum hamster com esta expedição como habitual.'}
                                </p>
                            </div>
                        );
                    })}
                </div>
                <div className="flex flex-wrap gap-2 items-end pt-2">
                    <label className="text-xs font-bold text-slate-600 dark:text-slate-300 flex-1 min-w-[160px]">
                        Nova expedição
                        <input className={`${input} w-full mt-1`} value={nome} onChange={(e) => setNome(e.target.value)} placeholder="Nome" />
                    </label>
                    <label className="text-xs font-bold text-slate-600 dark:text-slate-300 w-24">
                        Horas
                        <input className={`${input} w-full mt-1`} inputMode="decimal" value={horas} onChange={(e) => setHoras(e.target.value)} />
                    </label>
                    <button
                        className={btnPri}
                        disabled={!nome.trim() || !(parseFloat(horas.replace(',', '.')) > 0)}
                        onClick={() => {
                            const ex: Expedicao = { id: 'x-' + novoId().slice(0, 8), nome: nome.trim().slice(0, 40), horas: parseFloat(horas.replace(',', '.')), ativa: true, extra: true };
                            setEstado((s) => ({ ...s, expLocais: { ...s.expLocais, extras: [...s.expLocais.extras, ex] } }));
                            setNome('');
                            setHoras('');
                        }}
                    >
                        <Plus size={16} /> Adicionar
                    </button>
                    {(Object.keys(estado.expLocais.overrides).length > 0 || estado.expLocais.extras.length > 0) && (
                        <button className={btnSec} onClick={() => confirm('Voltar para a lista de expedições do site?') && setEstado((s) => ({ ...s, expLocais: { overrides: {}, extras: [] } }))}>
                            <RotateCcw size={14} /> Restaurar lista do site
                        </button>
                    )}
                </div>
            </div>

            {USOS.map((u) => {
                const dentro = estado.atividades.filter((a) => a.alvoId === u.id && a.inicio <= agora && agora < a.fim);
                return (
                    <div key={u.id} className={`${card} p-4 space-y-2`}>
                        <h2 className="font-display font-bold text-lg text-slate-900 dark:text-white flex items-center gap-2">
                            <Snowflake size={18} className="text-sky-500" /> {u.nome}: {dentro.length}/{u.maxSimultaneos} vagas em uso
                        </h2>
                        <p className="text-xs text-slate-500">
                            {u.horas} h rodando e {u.descansoHoras} h de descanso, sempre, sem efeito das habilidades. Até {u.maxSimultaneos} hamsters ao mesmo tempo.
                        </p>
                        {dentro.map((a) => {
                            const h = estado.inventario.find((x) => x.id === a.hamsterId);
                            return (
                                <p key={a.id} className="text-sm text-slate-600 dark:text-slate-300">
                                    {h ? nomeDe(h) : '?'}: sai em {fmtDuracao(a.fim - agora)}
                                </p>
                            );
                        })}
                    </div>
                );
            })}
        </section>
    );
};

// ---------------------------------------------------------------------------
// Estatísticas
// ---------------------------------------------------------------------------
const AbaEstatisticas: React.FC<{ estado: Estado; destinoNome: (id: string) => string; onApagar: (a: Atividade) => void }> = ({ estado, destinoNome, onApagar }) => {
    const mapa = useMemo(() => estatisticas(estado.atividades), [estado.atividades]);
    const linhas = [...mapa.entries()]
        .map(([k, v]) => {
            const [hid, alvo] = k.split('|');
            const h = estado.inventario.find((x) => x.id === hid);
            return { h, alvo, ...v };
        })
        .filter((l) => l.h)
        .sort((a, b) => nomeDe(a.h!).localeCompare(nomeDe(b.h!)) || b.total - a.total);
    const historico = [...estado.atividades].sort((a, b) => b.inicio - a.inicio).slice(0, 40);
    const taxa = (s: number, t: number) => (t ? `${Math.round((s / t) * 100)}%` : '-');

    return (
        <section className="space-y-4">
            <div className={`${card} p-4 space-y-3`}>
                <h2 className="font-display font-bold text-lg text-slate-900 dark:text-white">Resultados por hamster e destino</h2>
                {linhas.length === 0 ? (
                    <p className="text-sm text-slate-500">As estatísticas aparecem depois que você marcar os primeiros resultados.</p>
                ) : (
                    <div className="overflow-x-auto custom-scrollbar">
                        <table className="w-full text-sm">
                            <thead>
                                <tr className="text-left text-xs uppercase text-slate-500">
                                    <th className="py-2 pr-3">Hamster</th>
                                    <th className="py-2 pr-3">Destino</th>
                                    <th className="py-2 pr-3 text-right">Vezes</th>
                                    <th className="py-2 pr-3 text-right">Concluiu</th>
                                    <th className="py-2 pr-3 text-right">Falhou</th>
                                    <th className="py-2 pr-3 text-right">Taxa de sucesso</th>
                                    <th className="py-2 text-right">Horas fora</th>
                                </tr>
                            </thead>
                            <tbody>
                                {linhas.map((l, i) => (
                                    <tr key={i} className="border-t border-slate-100 dark:border-slate-700">
                                        <td className="py-2 pr-3 font-semibold">{nomeDe(l.h!)}</td>
                                        <td className="py-2 pr-3">{destinoNome(l.alvo)}</td>
                                        <td className="py-2 pr-3 text-right tabular-nums">{l.total}</td>
                                        <td className="py-2 pr-3 text-right tabular-nums text-emerald-600">{l.sucesso}</td>
                                        <td className="py-2 pr-3 text-right tabular-nums text-rose-600">{l.falha}</td>
                                        <td className="py-2 pr-3 text-right tabular-nums font-bold">{taxa(l.sucesso, l.total)}</td>
                                        <td className="py-2 text-right tabular-nums">{fmtHoras(l.horas)}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>
            {historico.length > 0 && (
                <div className={`${card} p-4 space-y-2`}>
                    <h2 className="font-display font-bold text-lg text-slate-900 dark:text-white">Últimos envios</h2>
                    {historico.map((a) => {
                        const h = estado.inventario.find((x) => x.id === a.hamsterId);
                        const r = a.resultado === 'falha' ? 'falhou' : a.resultado === 'pulou' ? 'concluiu, sem descanso' : a.resultado ? 'concluiu' : 'em andamento';
                        return (
                            <div key={a.id} className="flex items-center justify-between gap-2 text-sm border-t border-slate-100 dark:border-slate-700 pt-2">
                                <span className="text-slate-600 dark:text-slate-300">
                                    {fmtHorario(a.inicio)} · <b>{h ? nomeDe(h) : '?'}</b> · {a.alvoNome} · {r}
                                </span>
                                <button className="text-slate-400 hover:text-rose-600" aria-label="Apagar registro" onClick={() => confirm('Apagar este registro?') && onApagar(a)}>
                                    <Trash2 size={14} />
                                </button>
                            </div>
                        );
                    })}
                </div>
            )}
        </section>
    );
};

// ---------------------------------------------------------------------------
// Avisos e backup
// ---------------------------------------------------------------------------
const AbaBackup: React.FC<{
    estado: Estado;
    setEstado: React.Dispatch<React.SetStateAction<Estado>>;
    setAviso: (s: string | null) => void;
    reagendarTudo: (e: Estado) => number;
    permissao: string;
    onAtivar: () => void;
}> = ({ estado, setEstado, setAviso, reagendarTudo, permissao, onAtivar }) => {
    const [texto, setTexto] = useState('');
    const [testando, setTestando] = useState(false);
    const arquivo = useRef<HTMLInputElement>(null);

    const exportar = () => JSON.stringify({ ...estado, exportadoEm: Date.now() });

    const importar = (raw: string) => {
        let dados: unknown;
        try {
            dados = JSON.parse(raw);
        } catch {
            setAviso('Esse arquivo ou texto não é um backup válido do gerenciador.');
            return;
        }
        const novo = normalizarEstado(dados);
        if (!novo.inventario.length) {
            setAviso('O backup não tem nenhum hamster. Nada foi alterado.');
            return;
        }
        if (!confirm(`Trocar os dados deste aparelho pelo backup (${novo.inventario.length} hamsters, ${novo.atividades.length} registros)?`)) return;
        // Avisos que já passaram não tocam de novo neste aparelho.
        novo.avisados = eventosDe(novo).filter((ev) => ev.quando <= Date.now()).map((ev) => ev.id);
        setEstado(novo);
        const n = reagendarTudo(novo);
        setAviso(`Backup importado. Os tempos foram recalculados pelo horário de agora.${n ? ` ${n} avisos foram reagendados no ntfy.` : ''}`);
    };

    return (
        <section className="space-y-4">
            <div className={`${card} p-4 space-y-3`}>
                <h2 className="font-display font-bold text-lg text-slate-900 dark:text-white">Levar os dados para outro aparelho</h2>
                <p className="text-sm text-slate-600 dark:text-slate-300">
                    O backup leva os hamsters, as expedições habituais, quem está fora agora e o histórico. Os horários vão como data e hora exatas, então ao importar no outro aparelho o tempo que falta já aparece certo.
                </p>
                <div className="flex flex-wrap gap-2">
                    <button
                        className={btnPri}
                        onClick={() => {
                            const url = URL.createObjectURL(new Blob([exportar()], { type: 'application/json' }));
                            const a = document.createElement('a');
                            a.href = url;
                            a.download = `hamsters-rkfox-${new Date().toISOString().slice(0, 16).replace(/[:T]/g, '-')}.json`;
                            a.click();
                            setTimeout(() => URL.revokeObjectURL(url), 5000);
                        }}
                    >
                        <Download size={16} /> Baixar backup
                    </button>
                    <button className={btnSec} onClick={() => arquivo.current?.click()}>
                        <Upload size={16} /> Importar arquivo
                    </button>
                    <input
                        ref={arquivo}
                        type="file"
                        accept="application/json,.json"
                        className="hidden"
                        onChange={async (e) => {
                            const f = e.target.files?.[0];
                            if (f) importar(await f.text());
                            e.target.value = '';
                        }}
                    />
                    <button
                        className={btnSec}
                        onClick={async () => {
                            try {
                                await navigator.clipboard.writeText(exportar());
                                setAviso('Backup copiado. Cole no outro aparelho em "Colar texto".');
                            } catch {
                                setTexto(exportar());
                            }
                        }}
                    >
                        <Copy size={16} /> Copiar como texto
                    </button>
                </div>
                <label className="block text-xs font-bold text-slate-600 dark:text-slate-300">
                    Colar texto do backup
                    <textarea className={`${input} w-full mt-1 h-20 font-mono text-xs`} value={texto} onChange={(e) => setTexto(e.target.value)} />
                </label>
                <button className={btnSec} disabled={!texto.trim()} onClick={() => importar(texto)}>
                    <ClipboardPaste size={16} /> Importar texto colado
                </button>
            </div>

            <div className={`${card} p-4 space-y-3`}>
                <h2 className="font-display font-bold text-lg text-slate-900 dark:text-white">Avisos</h2>
                <p className="text-sm text-slate-600 dark:text-slate-300">
                    <b>Neste aparelho:</b> {permissao === 'granted' ? 'ativados.' : permissao === 'denied' ? 'bloqueados nas configurações do navegador.' : permissao === 'unsupported' ? 'este navegador não mostra avisos.' : 'desativados.'} Eles tocam enquanto o gerenciador está aberto, mesmo em outra aba ou com o app minimizado no computador. No celular, o sistema costuma pausar o app fechado, então use também o ntfy ou o botão Calendário.
                </p>
                <div className="flex flex-wrap gap-2">
                    {permissao === 'default' && (
                        <button className={btnPri} onClick={onAtivar}>
                            <Bell size={16} /> Ativar avisos
                        </button>
                    )}
                    {permissao === 'granted' && (
                        <button className={btnSec} onClick={() => mostrarAviso('Teste do RK FOX', 'Os avisos dos hamsters estão funcionando.', 'teste')}>
                            <Bell size={16} /> Testar aviso
                        </button>
                    )}
                </div>

                <div className="pt-3 border-t border-slate-100 dark:border-slate-700 space-y-2">
                    <p className="text-sm text-slate-600 dark:text-slate-300">
                        <b>Com o app fechado (opcional):</b> o ntfy é um serviço gratuito e de código aberto. Você instala o app ntfy (Android ou iPhone), assina um tópico e o gerenciador agenda o aviso lá na hora em que manda o hamster. Não precisa criar conta.
                    </p>
                    <ol className="list-decimal pl-5 text-sm text-slate-600 dark:text-slate-300 space-y-1">
                        <li>Instale o app ntfy pela loja do seu celular.</li>
                        <li>Clique em "Gerar tópico" abaixo e copie o nome.</li>
                        <li>No app ntfy, toque em + e assine esse tópico (servidor ntfy.sh).</li>
                        <li>Ligue a opção e toque em "Enviar teste".</li>
                    </ol>
                    <p className="text-xs text-slate-500">
                        Quem souber o nome do tópico consegue ler os avisos, por isso use o nome aleatório e não compartilhe. As mensagens só dizem o nome do hamster e da expedição. O ntfy.sh agenda até 3 dias à frente.
                    </p>
                    <div className="flex flex-wrap gap-2 items-end">
                        <label className="text-xs font-bold text-slate-600 dark:text-slate-300 flex-1 min-w-[200px]">
                            Tópico
                            <input
                                className={`${input} w-full mt-1 font-mono`}
                                value={estado.ntfy.topico}
                                onChange={(e) => setEstado((s) => ({ ...s, ntfy: { ...s.ntfy, topico: e.target.value.replace(/[^A-Za-z0-9_-]/g, '').slice(0, 64) } }))}
                            />
                        </label>
                        <button className={btnSec} onClick={() => setEstado((s) => ({ ...s, ntfy: { ...s.ntfy, topico: topicoAleatorio() } }))}>
                            Gerar tópico
                        </button>
                        <button className={btnSec} disabled={!estado.ntfy.topico} onClick={() => navigator.clipboard?.writeText(estado.ntfy.topico)}>
                            <Copy size={14} />
                        </button>
                    </div>
                    <label className="flex items-center gap-2 text-sm font-semibold text-slate-700 dark:text-slate-200">
                        <input
                            type="checkbox"
                            checked={estado.ntfy.ativo}
                            disabled={estado.ntfy.topico.length < 8}
                            onChange={(e) => {
                                const ativo = e.target.checked;
                                const novo = { ...estado, ntfy: { ...estado.ntfy, ativo } };
                                setEstado(novo);
                                if (ativo) reagendarTudo(novo);
                            }}
                        />
                        Mandar os avisos para o ntfy
                    </label>
                    <div className="flex flex-wrap gap-2">
                        <button
                            className={btnSec}
                            disabled={estado.ntfy.topico.length < 8 || testando}
                            onClick={async () => {
                                setTestando(true);
                                try {
                                    await ntfyTeste(estado);
                                    setAviso('Teste enviado. Se não chegou no celular, confira se o tópico assinado é exatamente o mesmo.');
                                } catch (err) {
                                    setAviso(`O teste não foi enviado: ${(err as Error).message || 'sem conexão'}.`);
                                }
                                setTestando(false);
                            }}
                        >
                            Enviar teste
                        </button>
                        {estado.ntfy.ativo && (
                            <button className={btnSec} onClick={() => setAviso(`${reagendarTudo(estado)} avisos futuros foram agendados de novo no ntfy.`)}>
                                <RotateCcw size={14} /> Reagendar avisos
                            </button>
                        )}
                    </div>
                </div>
            </div>

            <div className={`${card} p-4 space-y-2`}>
                <h2 className="font-display font-bold text-lg text-slate-900 dark:text-white">Apagar tudo</h2>
                <p className="text-sm text-slate-600 dark:text-slate-300">Remove os hamsters, o histórico e as configurações deste aparelho. Baixe um backup antes, se quiser guardar.</p>
                <button className={btnBad} onClick={() => confirm('Apagar todos os dados do gerenciador neste aparelho?') && setEstado(estadoVazio())}>
                    <Trash2 size={16} /> Apagar dados deste aparelho
                </button>
            </div>
        </section>
    );
};
