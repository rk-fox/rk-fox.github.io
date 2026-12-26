import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link, t } from '../components/i18n';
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
    Clock,
} from 'lucide-react';
import {
    hamsterData,
    USOS,
    TEMPORADA,
    STORAGE_KEY,
    Atividade,
    Estado,
    MeuHamster,
    Resultado,
    Expedicao,
    Uso,
    Situacao,
    hamsterBySlug,
    estadoVazio,
    normalizarEstado,
    compactar,
    expedicoesAtuais,
    efeitosDe,
    duracaoHoras,
    descansoHoras,
    ultimasAtividades,
    situacaoDe,
    estatisticas,
    morreu,
    novoId,
    fmtDuracao,
    fmtHoras,
    fmtHorario,
    fmtNum,
    fmtPct,
    lerNumero,
    lerHoras,
    setsOf,
} from '../utils/hamsters';
import {
    Evento,
    suportaNotificacao,
    pedirPermissao,
    mostrarAviso,
    sincronizarNtfy,
    ntfyTeste,
    topicoAleatorio,
    baixarArquivo,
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

const nomeCurto = (h: MeuHamster) => h.apelido || hamsterBySlug(h.slug)?.nome || h.slug;
const nomeDe = (h: MeuHamster) => (h.apelido ? `${h.apelido} (${hamsterBySlug(h.slug)?.nome})` : nomeCurto(h));

// Avisos da última atividade de cada hamster: fim da expedição (ou do Freon) e fim do descanso.
const eventoFim = (h: MeuHamster, a: Atividade): Evento => ({
    id: `${a.id}-fim`,
    quando: a.fim,
    titulo: a.tipo === 'uso' ? t('{hamster} saiu do {destino}', { hamster: nomeCurto(h), destino: a.alvoNome }) : t('{hamster} voltou de {destino}', { hamster: nomeCurto(h), destino: a.alvoNome }),
    texto: a.tipo === 'uso' ? t('Começou o descanso.') : t('Abra o gerenciador e marque se concluiu ou morreu.'),
});
const eventoPronto = (h: MeuHamster, a: Atividade, habitual?: string): Evento => ({
    id: `${a.id}-desc`,
    quando: a.descansoFim || a.fim,
    titulo: t('{hamster} está pronto', { hamster: nomeCurto(h) }),
    texto: habitual ? t('O descanso terminou. Expedição habitual: {expedicao}.', { expedicao: habitual }) : t('O descanso terminou. Pode mandar de novo.'),
});
const eventosDe = (e: Estado): Evento[] => {
    const ultimas = ultimasAtividades(e.atividades);
    const nomes = new Map(expedicoesAtuais(e).map((x) => [x.id, x.nome]));
    const evs: Evento[] = [];
    for (const h of e.inventario) {
        const a = ultimas.get(h.id);
        if (!a) continue;
        if (!a.resultado || a.tipo === 'uso') evs.push(eventoFim(h, a));
        if (a.descansoFim && a.descansoFim > a.fim) evs.push(eventoPronto(h, a, h.habitual ? nomes.get(h.habitual) : undefined));
    }
    return evs;
};

const card = 'bg-white dark:bg-dark-800 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-sm';
const btn = 'inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg text-sm font-bold transition-colors disabled:opacity-50 disabled:cursor-not-allowed';
const btnPri = `${btn} bg-amber-500 hover:bg-amber-600 text-white`;
const btnSec = `${btn} bg-slate-100 hover:bg-slate-200 dark:bg-slate-700 dark:hover:bg-slate-600 text-slate-700 dark:text-slate-200`;
const btnOk = `${btn} bg-emerald-600 hover:bg-emerald-700 text-white`;
const btnBad = `${btn} bg-rose-600 hover:bg-rose-700 text-white`;
// text-base no celular: com letra menor, o iPhone dá zoom na página ao tocar no campo.
const input = 'px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 text-base md:text-sm font-normal';
const rotulo = 'block text-xs font-bold text-slate-600 dark:text-slate-300';
const titulo = 'font-display font-bold text-lg text-slate-900 dark:text-white';
const nota = 'text-xs text-slate-500 dark:text-slate-400';
const texto = 'text-sm text-slate-600 dark:text-slate-300';

type Aba = 'painel' | 'hamsters' | 'expedicoes' | 'estatisticas' | 'backup';
type TipoSituacao = Situacao['tipo'];
type SetEstado = React.Dispatch<React.SetStateAction<Estado>>;

export const HamsterManager: React.FC = () => {
    const [estado, setEstado] = useState<Estado>(carregar);
    const [agora, setAgora] = useState(() => Date.now());
    const [aba, setAba] = useState<Aba>('painel');
    const [filtro, setFiltro] = useState<TipoSituacao | null>(null);
    const [aviso, setAviso] = useState<string | null>(null);
    const [permissao, setPermissao] = useState<string>(() => (suportaNotificacao() ? Notification.permission : 'unsupported'));
    const primeiraVez = useRef(true);
    const topo = useRef<HTMLDivElement>(null);
    const instalado = useMemo(estaInstalado, []);

    // Salva a cada mudança.
    useEffect(() => {
        try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(compactar(estado)));
        } catch {
            setAviso(t('Não consegui salvar neste aparelho. Baixe um backup para não perder os dados.'));
        }
    }, [estado]);

    // Relógio.
    useEffect(() => {
        const timer = setInterval(() => setAgora(Date.now()), 1000);
        return () => clearInterval(timer);
    }, []);

    // Outra aba ou o app instalado mudou os dados.
    useEffect(() => {
        const onStorage = (ev: StorageEvent) => {
            if (ev.key !== STORAGE_KEY) return;
            try {
                setEstado(ev.newValue ? normalizarEstado(JSON.parse(ev.newValue)) : estadoVazio());
            } catch {
                /* valor inválido: fica com o que já está na tela */
            }
        };
        window.addEventListener('storage', onStorage);
        return () => window.removeEventListener('storage', onStorage);
    }, []);

    // Pede ao navegador para não apagar os dados quando faltar espaço.
    const temHamster = estado.inventario.length > 0;
    useEffect(() => {
        if (temHamster) navigator.storage?.persist?.().catch(() => undefined);
    }, [temHamster]);

    // No app instalado, abre direto no gerenciador, sem precisar rolar o topo do site.
    useEffect(() => {
        if (!instalado || !temHamster) return;
        const timer = setTimeout(() => topo.current?.scrollIntoView(), 50);
        return () => clearTimeout(timer);
        // Só na abertura.
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    const eventos = useMemo(() => eventosDe(estado), [estado]);

    // Dispara os avisos que venceram. Na abertura, só conta o que aconteceu enquanto estava fechado.
    useEffect(() => {
        const vencidos = eventos.filter((ev) => ev.quando <= agora && !estado.avisados.includes(ev.id));
        // Aviso que já tocou e foi remarcado para depois volta a valer.
        const remarcados = eventos.filter((ev) => ev.quando > agora && estado.avisados.includes(ev.id)).map((ev) => ev.id);
        if (vencidos.length) {
            if (!primeiraVez.current) vencidos.forEach((ev) => mostrarAviso(ev.titulo, ev.texto, ev.id));
            else {
                const recentes = vencidos.filter((ev) => agora - ev.quando < 48 * HORA).sort((a, b) => a.quando - b.quando);
                if (recentes.length)
                    setAviso(`${t('Enquanto o gerenciador estava fechado:')} ${recentes.slice(-4).map((ev) => `${ev.titulo} (${fmtHorario(ev.quando)})`).join('; ')}.`);
            }
        }
        primeiraVez.current = false;
        if (vencidos.length || remarcados.length)
            setEstado((e) => ({ ...e, avisados: [...e.avisados.filter((id) => !remarcados.includes(id)), ...vencidos.map((v) => v.id)].slice(-500) }));
    }, [agora, eventos, estado.avisados]);

    // Mantém o ntfy igual ao gerenciador. Confere de novo a cada 10 minutos, para tentar o que
    // falhou e agendar o que estava a mais de 3 dias.
    const dezMinutos = Math.floor(agora / 600000);
    useEffect(() => {
        sincronizarNtfy(estado, eventos).then((erro) => {
            if (erro && estado.ntfy.ativo) setAviso(t('Não consegui agendar os avisos no ntfy ({erro}). Vou tentar de novo sozinho.', { erro }));
        });
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [eventos, estado.ntfy, dezMinutos]);

    const expedicoes = useMemo(() => expedicoesAtuais(estado), [estado]);
    const destinoNome = (id: string) =>
        expedicoes.find((x) => x.id === id)?.nome || USOS.find((u) => u.id === id)?.nome || estado.atividades.find((a) => a.alvoId === id)?.alvoNome || id;

    // ---------------------------------------------------------------------
    // Ações
    // ---------------------------------------------------------------------
    const mudarAtividade = (id: string, patch: Partial<Atividade>, jaVistos: string[] = []) =>
        setEstado((e) => ({ ...e, atividades: e.atividades.map((x) => (x.id === id ? { ...x, ...patch } : x)), avisados: [...e.avisados, ...jaVistos] }));

    const iniciar = (h: MeuHamster, destino: Expedicao | Uso, horas: number, minutosAtras: number, nivelUso?: number) => {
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
            resultado: uso ? 'sucesso' : null,
            descansoFim: uso ? fim + uso.descansoHoras * HORA : null,
        };
        setEstado((e) => ({ ...e, atividades: [...e.atividades, a], usoNivel: uso && nivelUso !== undefined ? { ...e.usoNivel, [uso.id]: nivelUso } : e.usoNivel }));
    };

    const registrar = (h: MeuHamster, a: Atividade, resultado: Resultado) => {
        const descansoFim = a.fim + descansoHoras(resultado, efeitosDe(h, estado.inventario)) * HORA;
        mudarAtividade(a.id, { resultado, descansoFim }, descansoFim <= Date.now() ? [`${a.id}-desc`] : []);
    };

    const apagarAtividade = (a: Atividade) => setEstado((e) => ({ ...e, atividades: e.atividades.filter((x) => x.id !== a.id) }));

    const ajustarFim = (a: Atividade, novoFim: number) =>
        mudarAtividade(a.id, { fim: novoFim, descansoFim: a.descansoFim ? a.descansoFim + novoFim - a.fim : a.descansoFim });

    const acoes: Acoes = {
        iniciar,
        registrar,
        desfazer: (a) => mudarAtividade(a.id, { resultado: null, descansoFim: null }, [`${a.id}-fim`]),
        apagar: apagarAtividade,
        ajustarFim,
        ajustarDescanso: (a, ate) => mudarAtividade(a.id, { descansoFim: ate }, ate <= Date.now() ? [`${a.id}-desc`] : []),
    };

    // ---------------------------------------------------------------------
    // Painel
    // ---------------------------------------------------------------------
    const ultimas = useMemo(() => ultimasAtividades(estado.atividades), [estado.atividades]);
    const situacoes = estado.inventario.map((h) => ({ h, sit: situacaoDe(ultimas.get(h.id), agora) }));
    const contagem = { livre: 0, fora: 0, voltou: 0, descansando: 0 };
    situacoes.forEach(({ sit }) => contagem[sit.tipo]++);
    const ordem: Record<TipoSituacao, number> = { voltou: 0, livre: 1, descansando: 2, fora: 3 };
    const quando = (s: Situacao) => (s.tipo === 'livre' ? 0 : s.tipo === 'descansando' ? s.ate : s.atividade.fim);
    const visiveis = situacoes
        .filter(({ sit }) => !filtro || !contagem[filtro] || sit.tipo === filtro)
        .sort((a, b) => ordem[a.sit.tipo] - ordem[b.sit.tipo] || quando(a.sit) - quando(b.sit) || nomeCurto(a.h).localeCompare(nomeCurto(b.h)));

    const emUso = (usoId: string) => estado.atividades.filter((a) => a.alvoId === usoId && a.tipo === 'uso' && agora < a.fim).length;

    const abas: { id: Aba; nome: string; icone: React.ReactNode }[] = [
        { id: 'painel', nome: t('Painel'), icone: <LayoutList size={16} /> },
        { id: 'hamsters', nome: t('Meus hamsters'), icone: <Plus size={16} /> },
        { id: 'expedicoes', nome: t('Expedições'), icone: <MapIcon size={16} /> },
        { id: 'estatisticas', nome: t('Estatísticas'), icone: <BarChart3 size={16} /> },
        { id: 'backup', nome: t('Avisos e backup'), icone: <Settings size={16} /> },
    ];

    const ativar = async () => {
        const p = await pedirPermissao();
        setPermissao(p);
        if (p === 'granted') mostrarAviso(t('Avisos ativados'), t('Você vai receber os avisos dos hamsters por aqui.'), 'teste');
    };

    return (
        <div ref={topo} className="max-w-5xl mx-auto space-y-6 scroll-mt-2">
            <div className="text-center space-y-2">
                <h1 className="font-display text-3xl md:text-4xl font-black text-slate-900 dark:text-white">{t('Gerenciador de Hamsters')}</h1>
                <p className="text-slate-500 dark:text-slate-400 text-sm max-w-2xl mx-auto">
                    {t('Marque quem saiu em expedição ou foi para o Freon e veja quando cada um volta e quando termina o descanso. Tudo fica salvo neste aparelho.')}{' '}
                    <Link to="/hamsters" className="text-amber-600 dark:text-amber-400 font-semibold hover:underline">
                        {t('Ver a vitrine de hamsters')}
                    </Link>
                </p>
            </div>

            {aviso && (
                <div role="status" className="flex items-start gap-2 p-3 rounded-xl bg-amber-50 dark:bg-amber-900/20 border border-amber-300 dark:border-amber-700 text-sm text-amber-800 dark:text-amber-200">
                    <AlertTriangle size={18} className="shrink-0 mt-0.5" />
                    <span className="flex-1">{aviso}</span>
                    <button onClick={() => setAviso(null)} aria-label={t('Fechar')}>
                        <X size={16} />
                    </button>
                </div>
            )}

            <nav aria-label={t('Partes do gerenciador')} className="flex flex-wrap gap-2">
                {abas.map((a) => (
                    <button
                        key={a.id}
                        onClick={() => setAba(a.id)}
                        aria-current={aba === a.id ? 'page' : undefined}
                        className={`${btn} ${aba === a.id ? 'bg-amber-500 text-white' : 'bg-white dark:bg-dark-800 border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'}`}
                    >
                        {a.icone} {a.nome}
                    </button>
                ))}
            </nav>

            {aba === 'painel' && !temHamster && (
                <section className={`${card} p-8 text-center space-y-3`}>
                    <p className="text-slate-600 dark:text-slate-300">{t('Você ainda não cadastrou nenhum hamster neste aparelho.')}</p>
                    <div className="flex flex-wrap justify-center gap-2">
                        <button className={btnPri} onClick={() => setAba('hamsters')}>
                            <Plus size={16} /> {t('Cadastrar meus hamsters')}
                        </button>
                        <button className={btnSec} onClick={() => setAba('backup')}>
                            <Upload size={16} /> {t('Importar backup')}
                        </button>
                    </div>
                </section>
            )}

            {aba === 'painel' && temHamster && (
                <section className="space-y-4">
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                        {(
                            [
                                ['voltou', 'text-amber-600', t('esperam o resultado')],
                                ['livre', 'text-emerald-600', t('prontos para sair')],
                                ['fora', 'text-sky-600', t('em expedição ou no Freon')],
                                ['descansando', 'text-violet-600', t('descansando')],
                            ] as const
                        ).map(([tipo, cor, txt]) => (
                            <button
                                key={tipo}
                                aria-pressed={filtro === tipo}
                                disabled={!contagem[tipo]}
                                onClick={() => setFiltro(filtro === tipo ? null : tipo)}
                                className={`${card} p-3 text-center disabled:opacity-60 ${filtro === tipo && contagem[tipo] ? 'ring-2 ring-amber-500' : ''}`}
                            >
                                <p className={`text-2xl font-black ${cor}`}>{contagem[tipo]}</p>
                                <p className={nota}>{txt}</p>
                            </button>
                        ))}
                    </div>
                    <div className="grid gap-3 md:grid-cols-2 items-start">
                        {visiveis.map(({ h, sit }) => (
                            <CartaoHamster key={h.id} h={h} sit={sit} ultima={ultimas.get(h.id)} estado={estado} agora={agora} expedicoes={expedicoes} emUso={emUso} acoes={acoes} />
                        ))}
                    </div>
                    {permissao === 'default' && !estado.ntfy.ativo && (
                        <p className={`${card} p-4 flex flex-wrap items-center justify-between gap-2 ${texto}`}>
                            {t('Quer ser avisado quando um hamster voltar?')}
                            <button className={btnSec} onClick={() => setAba('backup')}>
                                <Bell size={16} /> {t('Configurar avisos')}
                            </button>
                        </p>
                    )}
                </section>
            )}

            {aba === 'hamsters' && <AbaHamsters estado={estado} expedicoes={expedicoes} setEstado={setEstado} />}
            {aba === 'expedicoes' && <AbaExpedicoes estado={estado} expedicoes={expedicoes} agora={agora} setEstado={setEstado} />}
            {aba === 'estatisticas' && <AbaEstatisticas estado={estado} destinoNome={destinoNome} onApagar={apagarAtividade} />}
            {aba === 'backup' && <AbaBackup estado={estado} eventos={eventos} setEstado={setEstado} setAviso={setAviso} permissao={permissao} onAtivar={ativar} instalado={instalado} />}
        </div>
    );
};

// ---------------------------------------------------------------------------
// Campo de número: guarda o texto digitado e só avisa quando ele faz sentido,
// para dar para digitar "7,5" ou apagar tudo sem o campo pular.
// ---------------------------------------------------------------------------
const CampoNumero: React.FC<{ rotuloTxt: string; valor: number | null | undefined; onMudar: (v: number | null) => void; placeholder?: string; sinalTrocado?: boolean }> = ({
    rotuloTxt,
    valor,
    onMudar,
    placeholder,
    sinalTrocado,
}) => {
    const sinal = sinalTrocado ? -1 : 1;
    const [txt, setTxt] = useState(typeof valor === 'number' ? fmtNum(valor * sinal) : '');
    return (
        <label className={rotulo}>
            {rotuloTxt}
            <input
                className={`${input} w-full mt-1`}
                inputMode="decimal"
                placeholder={placeholder}
                value={txt}
                onChange={(e) => {
                    setTxt(e.target.value);
                    const v = lerNumero(e.target.value);
                    if (v !== null) onMudar(v * sinal);
                    else if (!e.target.value.trim()) onMudar(null);
                }}
            />
        </label>
    );
};

// ---------------------------------------------------------------------------
// Cartão de cada hamster no painel
// ---------------------------------------------------------------------------
type Acoes = {
    iniciar: (h: MeuHamster, d: Expedicao | Uso, horas: number, minutosAtras: number, nivelUso?: number) => void;
    registrar: (h: MeuHamster, a: Atividade, r: Resultado) => void;
    desfazer: (a: Atividade) => void;
    apagar: (a: Atividade) => void;
    ajustarFim: (a: Atividade, fim: number) => void;
    ajustarDescanso: (a: Atividade, ate: number) => void;
};

const Etiqueta: React.FC<{ tipo: TipoSituacao }> = ({ tipo }) => {
    const [cor, txt] = {
        livre: ['bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300', t('Pronto')],
        fora: ['bg-sky-100 text-sky-700 dark:bg-sky-900/40 dark:text-sky-300', t('Fora')],
        voltou: ['bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-300', t('Voltou')],
        descansando: ['bg-violet-100 text-violet-700 dark:bg-violet-900/40 dark:text-violet-300', t('Descansando')],
    }[tipo];
    return <span className={`shrink-0 px-2 py-0.5 rounded-full text-xs font-bold ${cor}`}>{txt}</span>;
};

const CartaoHamster: React.FC<{
    h: MeuHamster;
    sit: Situacao;
    ultima?: Atividade;
    estado: Estado;
    agora: number;
    expedicoes: Expedicao[];
    emUso: (id: string) => number;
    acoes: Acoes;
}> = ({ h, sit, ultima, estado, agora, expedicoes, emUso, acoes }) => {
    const info = hamsterBySlug(h.slug)!;
    const [enviando, setEnviando] = useState(false);
    const habitual = expedicoes.find((e) => e.id === h.habitual);

    return (
        <div className={`${card} p-4 space-y-3`}>
            <div className="flex items-start justify-between gap-2">
                <div>
                    <p className={`${titulo} leading-tight`}>{nomeCurto(h)}</p>
                    <p className={nota}>
                        {[h.apelido && info.nome, t('{n}ª geração', { n: info.geracao }), habitual && t('habitual: {expedicao}', { expedicao: habitual.nome })].filter(Boolean).join(' · ')}
                    </p>
                </div>
                <Etiqueta tipo={sit.tipo} />
            </div>

            {sit.tipo === 'livre' && !enviando && (
                <div className="space-y-2">
                    <button className={`${btnPri} w-full`} onClick={() => setEnviando(true)}>
                        <Play size={16} /> {t('Enviar')}
                    </button>
                    {ultima?.tipo === 'expedicao' && agora - ultima.fim < 12 * HORA && (
                        <button className={`${nota} underline`} onClick={() => acoes.desfazer(ultima)}>
                            {t('Corrigir o último resultado ({destino})', { destino: ultima.alvoNome })}
                        </button>
                    )}
                </div>
            )}
            {sit.tipo === 'livre' && enviando && (
                <FormEnvio
                    h={h}
                    estado={estado}
                    expedicoes={expedicoes}
                    emUso={emUso}
                    onCancelar={() => setEnviando(false)}
                    onEnviar={(...args) => {
                        acoes.iniciar(h, ...args);
                        setEnviando(false);
                    }}
                />
            )}

            {sit.tipo === 'fora' && (
                <Contagem
                    texto={t('{destino} até {horario}', { destino: sit.atividade.alvoNome, horario: fmtHorario(sit.atividade.fim) })}
                    de={sit.atividade.inicio}
                    ate={sit.atividade.fim}
                    agora={agora}
                    cor="bg-sky-500"
                    corTexto="text-sky-600 dark:text-sky-400"
                    onAjustar={(ate) => acoes.ajustarFim(sit.atividade, ate)}
                    onCalendario={() => baixarIcs(eventoFim(h, sit.atividade))}
                >
                    <button className={btnSec} onClick={() => confirm(t('Apagar este envio? Use se você registrou por engano.')) && acoes.apagar(sit.atividade)}>
                        <Trash2 size={14} /> {t('Apagar envio')}
                    </button>
                </Contagem>
            )}

            {sit.tipo === 'voltou' && <Resultados h={h} a={sit.atividade} estado={estado} onRegistrar={(r) => acoes.registrar(h, sit.atividade, r)} />}

            {sit.tipo === 'descansando' && (
                <Contagem
                    texto={`${
                        sit.atividade.tipo === 'uso'
                            ? t('Saiu do {destino}.', { destino: sit.atividade.alvoNome })
                            : morreu(sit.atividade.resultado)
                              ? t('Morreu em {destino}.', { destino: sit.atividade.alvoNome })
                              : t('Concluiu {destino}.', { destino: sit.atividade.alvoNome })
                    } ${t('Pronto em {horario}', { horario: fmtHorario(sit.ate) })}`}
                    de={sit.atividade.fim}
                    ate={sit.ate}
                    agora={agora}
                    cor="bg-violet-500"
                    corTexto="text-violet-600 dark:text-violet-400"
                    onAjustar={(ate) => acoes.ajustarDescanso(sit.atividade, ate)}
                    onCalendario={() => baixarIcs(eventoPronto(h, sit.atividade, habitual?.nome))}
                >
                    <button className={btnSec} onClick={() => acoes.ajustarDescanso(sit.atividade, Date.now())}>
                        <Check size={14} /> {t('Já está pronto')}
                    </button>
                    {sit.atividade.tipo === 'expedicao' && (
                        <button className={btnSec} onClick={() => acoes.desfazer(sit.atividade)}>
                            <RotateCcw size={14} /> {t('Corrigir resultado')}
                        </button>
                    )}
                </Contagem>
            )}
        </div>
    );
};

// Contagem regressiva com barra, ajuste de tempo e lembrete no calendário.
const Contagem: React.FC<{
    texto: string;
    de: number;
    ate: number;
    agora: number;
    cor: string;
    corTexto: string;
    onAjustar: (ate: number) => void;
    onCalendario: () => void;
    children?: React.ReactNode;
}> = ({ texto: txt, de, ate, agora, cor, corTexto, onAjustar, onCalendario, children }) => {
    const [ajuste, setAjuste] = useState<string | null>(null);
    const horas = lerHoras(ajuste || '');
    const p = ate > de ? Math.min(Math.max((agora - de) / (ate - de), 0), 1) : 1;
    return (
        <div className="space-y-2">
            <p className={texto}>{txt}</p>
            <div className="h-2 rounded-full bg-slate-200 dark:bg-slate-700 overflow-hidden">
                <div className={`h-full ${cor}`} style={{ width: `${p * 100}%` }} />
            </div>
            <p className={`text-2xl font-black tabular-nums ${corTexto}`}>{fmtDuracao(ate - agora)}</p>
            {ajuste !== null ? (
                <form
                    className="space-y-2"
                    onSubmit={(e) => {
                        e.preventDefault();
                        if (horas === null) return;
                        onAjustar(Date.now() + horas * HORA);
                        setAjuste(null);
                    }}
                >
                    <label className={rotulo}>
                        {t('Quanto falta no jogo? (ex.: 2h30 ou 45min)')}
                        <input autoFocus className={`${input} w-full mt-1`} value={ajuste} onChange={(e) => setAjuste(e.target.value)} />
                    </label>
                    <div className="flex gap-2">
                        <button type="submit" className={btnPri} disabled={horas === null}>
                            {t('Salvar')}
                        </button>
                        <button type="button" className={btnSec} onClick={() => setAjuste(null)}>
                            {t('Cancelar')}
                        </button>
                    </div>
                </form>
            ) : (
                <div className="flex flex-wrap gap-2">
                    <button className={btnSec} onClick={() => setAjuste('')}>
                        <Clock size={14} /> {t('Ajustar tempo')}
                    </button>
                    <button className={btnSec} onClick={onCalendario}>
                        <Calendar size={14} /> {t('Calendário')}
                    </button>
                    {children}
                </div>
            )}
        </div>
    );
};

const FormEnvio: React.FC<{
    h: MeuHamster;
    estado: Estado;
    expedicoes: Expedicao[];
    emUso: (id: string) => number;
    onCancelar: () => void;
    onEnviar: (d: Expedicao | Uso, horas: number, minutosAtras: number, nivelUso?: number) => void;
}> = ({ h, estado, expedicoes, emUso, onCancelar, onEnviar }) => {
    const ef = efeitosDe(h, estado.inventario);
    const ativas = expedicoes.filter((e) => e.ativa);
    const [destinoId, setDestinoId] = useState(() => (ativas.some((e) => e.id === h.habitual) ? h.habitual! : ativas[0]?.id || USOS[0]?.id || ''));
    const [horasTxt, setHorasTxt] = useState('');
    const [minAtras, setMinAtras] = useState('');
    const [niveis, setNiveis] = useState(estado.usoNivel);

    const exp = ativas.find((d) => d.id === destinoId);
    const uso = USOS.find((u) => u.id === destinoId);
    const nivelUso = uso ? (niveis[uso.id] ?? uso.nivelPadrao) : undefined;
    const horasCalc = exp ? duracaoHoras(exp.horas, ef) : uso?.niveis.find((n) => n.nivel === nivelUso)?.horas || 0;
    const horas = horasTxt.trim() ? lerHoras(horasTxt) : horasCalc;
    const minutos = minAtras.trim() ? lerNumero(minAtras) : 0;
    const lotado = !!uso && emUso(uso.id) >= uso.maxSimultaneos;
    const habitual = expedicoes.find((e) => e.id === h.habitual);
    const foraDoHabitual = !!habitual && !!exp && exp.id !== habitual.id;
    const valido = (exp || uso) && !lotado && horas !== null && horas > 0 && minutos !== null && minutos >= 0;

    return (
        <form
            className="space-y-3 p-3 rounded-xl bg-slate-50 dark:bg-slate-900/50"
            onSubmit={(e) => {
                e.preventDefault();
                if (valido) onEnviar((exp || uso)!, horas!, minutos!, nivelUso);
            }}
        >
            <label className={rotulo}>
                {t('Para onde?')}
                <select
                    className={`${input} w-full mt-1`}
                    value={destinoId}
                    onChange={(e) => {
                        setDestinoId(e.target.value);
                        setHorasTxt('');
                    }}
                >
                    {ativas.map((e) => (
                        <option key={e.id} value={e.id}>
                            {e.nome} ({fmtHoras(e.horas)}){e.id === h.habitual ? ` · ${t('habitual')}` : ''}
                        </option>
                    ))}
                    {USOS.map((u) => (
                        <option key={u.id} value={u.id}>
                            {u.nome} ({t('{n} de {max} vagas em uso', { n: emUso(u.id), max: u.maxSimultaneos })})
                        </option>
                    ))}
                </select>
            </label>
            {uso && (
                <label className={rotulo}>
                    {t('Seu nível no {uso}', { uso: uso.nome })}
                    <select className={`${input} w-full mt-1`} value={nivelUso} onChange={(e) => setNiveis({ ...niveis, [uso.id]: Number(e.target.value) })}>
                        {uso.niveis.map((n) => (
                            <option key={n.nivel} value={n.nivel}>
                                {n.nivel ? t('Nível {n}: {horas}', { n: n.nivel, horas: fmtHoras(n.horas) }) : t('Sem melhoria: {horas}', { horas: fmtHoras(n.horas) })}
                            </option>
                        ))}
                    </select>
                </label>
            )}
            {exp && !!ef.tempo && (
                <p className={nota}>{t('Para este hamster: {horas} (o mapa leva {mapa} e ele tem {pct} de tempo).', { horas: fmtHoras(horasCalc), mapa: fmtHoras(exp.horas), pct: fmtPct(ef.tempo) })}</p>
            )}
            {uso && <p className={nota}>{t('Nunca falha, e o descanso é sempre de {n} horas, sem efeito das habilidades.', { n: uso.descansoHoras })}</p>}
            <div className="grid grid-cols-2 gap-2 items-end">
                <label className={rotulo}>
                    {t('Duração')}
                    <input className={`${input} w-full mt-1`} placeholder={fmtHoras(horasCalc)} value={horasTxt} onChange={(e) => setHorasTxt(e.target.value)} />
                </label>
                <label className={rotulo}>
                    {t('Saiu há quantos minutos?')}
                    <input className={`${input} w-full mt-1`} inputMode="numeric" placeholder="0" value={minAtras} onChange={(e) => setMinAtras(e.target.value)} />
                </label>
            </div>
            {foraDoHabitual && (
                <p className="flex gap-1.5 text-xs font-semibold text-amber-700 dark:text-amber-300">
                    <AlertTriangle size={14} className="shrink-0" /> {t('Este hamster costuma ir para {expedicao}. Confira antes de mandar.', { expedicao: habitual!.nome })}
                </p>
            )}
            {lotado && <p className="text-xs font-semibold text-rose-600">{t('O {uso} já está com {n} hamsters. Espere um sair.', { uso: uso!.nome, n: uso!.maxSimultaneos })}</p>}
            {horas === null && <p className="text-xs font-semibold text-rose-600">{t('Escreva a duração assim: 2h30, 2,5 ou 45min.')}</p>}
            <div className="flex gap-2">
                <button type="submit" className={btnPri} disabled={!valido}>
                    <Play size={16} /> {foraDoHabitual ? t('Enviar mesmo assim') : t('Confirmar')}
                </button>
                <button type="button" className={btnSec} onClick={onCancelar}>
                    {t('Cancelar')}
                </button>
            </div>
        </form>
    );
};

// Concluiu ou Morreu, com as marcações que mudam o descanso.
const Resultados: React.FC<{ h: MeuHamster; a: Atividade; estado: Estado; onRegistrar: (r: Resultado) => void }> = ({ h, a, estado, onRegistrar }) => {
    const [pulou, setPulou] = useState(false);
    const [pagou, setPagou] = useState(false);
    const ef = efeitosDe(h, estado.inventario);
    const nuncaDescansa = ef.especial === 'semDescanso';
    const seConcluiu: Resultado = pulou ? 'pulou' : 'sucesso';
    const seMorreu: Resultado = pagou ? 'falhaPaga' : 'falha';
    const descanso = (r: Resultado) => {
        const n = descansoHoras(r, ef);
        return n > 0 ? t('descansa {horas}', { horas: fmtHoras(n) }) : t('sem descanso');
    };
    const chance = hamsterBySlug(h.slug)?.habilidades.find((x) => x.tipo === 'overtime')?.valor;
    const caixa = 'flex items-start gap-2 text-xs font-semibold text-slate-600 dark:text-slate-300 min-h-[2rem]';
    return (
        <div className="space-y-3">
            <p className={texto}>{t('Voltou de {destino} em {horario}. Como foi?', { destino: a.alvoNome, horario: fmtHorario(a.fim) })}</p>
            <div className="grid grid-cols-2 gap-3 items-end">
                {!nuncaDescansa && (
                    <>
                        {ef.especial === 'keepItGoing' ? (
                            <span />
                        ) : (
                            <label className={caixa}>
                                <input type="checkbox" className="mt-0.5 h-4 w-4 shrink-0" checked={pulou} onChange={(e) => setPulou(e.target.checked)} />
                                <span>
                                    {t('Pulou o descanso')}
                                    {chance ? ` (${t('{pct} de chance', { pct: chance })})` : ''}
                                </span>
                            </label>
                        )}
                        <label className={caixa}>
                            <input type="checkbox" className="mt-0.5 h-4 w-4 shrink-0" checked={pagou} onChange={(e) => setPagou(e.target.checked)} />
                            {t('Paguei o resgate')}
                        </label>
                    </>
                )}
                <button className={`${btnOk} flex-col !gap-0`} onClick={() => onRegistrar(seConcluiu)}>
                    <span className="inline-flex items-center gap-1.5">
                        <Check size={16} /> {t('Concluiu')}
                    </span>
                    <span className="text-xs font-normal">{descanso(seConcluiu)}</span>
                </button>
                <button className={`${btnBad} flex-col !gap-0`} onClick={() => onRegistrar(seMorreu)}>
                    <span className="inline-flex items-center gap-1.5">
                        <X size={16} /> {t('Morreu')}
                    </span>
                    <span className="text-xs font-normal">{descanso(seMorreu)}</span>
                </button>
            </div>
            <p className={nota}>{t('O descanso conta do fim da expedição.')}</p>
        </div>
    );
};

// ---------------------------------------------------------------------------
// Meus hamsters
// ---------------------------------------------------------------------------
const AbaHamsters: React.FC<{ estado: Estado; expedicoes: Expedicao[]; setEstado: SetEstado }> = ({ estado, expedicoes, setEstado }) => {
    const { hamsters } = hamsterData();
    const porGeracao = [1, 2, 3].map((g) => hamsters.filter((h) => h.geracao === g).sort((a, b) => a.nome.localeCompare(b.nome)));
    const [slug, setSlug] = useState(porGeracao[0][0].slug);
    const [qtd, setQtd] = useState('1');

    const mudar = (id: string, patch: Partial<MeuHamster>) => setEstado((e) => ({ ...e, inventario: e.inventario.map((h) => (h.id === id ? { ...h, ...patch } : h)) }));

    return (
        <section className="space-y-4">
            <form
                className={`${card} p-4 space-y-3`}
                onSubmit={(ev) => {
                    ev.preventDefault();
                    const n = Math.min(Math.max(parseInt(qtd, 10) || 1, 1), 20);
                    const novos: MeuHamster[] = Array.from({ length: n }, () => ({ id: novoId(), slug, build: {}, criadoEm: Date.now() }));
                    // Os novos entram no começo da lista, logo abaixo do formulário.
                    setEstado((e) => ({ ...e, inventario: [...novos, ...e.inventario] }));
                    setQtd('1');
                }}
            >
                <h2 className={titulo}>{t('Adicionar hamster')}</h2>
                <div className="flex flex-wrap gap-2 items-end">
                    <label className={`${rotulo} flex-1 min-w-[180px]`}>
                        {t('Hamster')}
                        <select className={`${input} w-full mt-1`} value={slug} onChange={(e) => setSlug(e.target.value)}>
                            {porGeracao.map((lista, i) => (
                                <optgroup key={i} label={t('{n}ª geração', { n: i + 1 })}>
                                    {lista.map((h) => (
                                        <option key={h.slug} value={h.slug}>
                                            {h.nome}
                                        </option>
                                    ))}
                                </optgroup>
                            ))}
                        </select>
                    </label>
                    <label className={`${rotulo} w-20`}>
                        {t('Quantos')}
                        <input className={`${input} w-full mt-1`} inputMode="numeric" value={qtd} onChange={(e) => setQtd(e.target.value)} />
                    </label>
                    <button type="submit" className={btnPri}>
                        <Plus size={16} /> {t('Adicionar')}
                    </button>
                </div>
                <p className={nota}>
                    {estado.inventario.length > 0 && <b>{t('Você tem {n} cadastrados.', { n: estado.inventario.length })} </b>}
                    {t('Tem dois iguais? Adicione os dois e dê um apelido para cada um.')}
                </p>
            </form>

            {estado.inventario.map((h) => {
                const info = hamsterBySlug(h.slug)!;
                const ef = efeitosDe(h, estado.inventario);
                return (
                    <div key={h.id} className={`${card} p-4 space-y-3`}>
                        <div className="flex justify-between items-start gap-2">
                            <div>
                                <p className={titulo}>{info.nome}</p>
                                <p className={nota}>
                                    {[
                                        t('{n}ª geração', { n: info.geracao }),
                                        `${t('Vida')} ${info.vida}`,
                                        `${t('Força')} ${info.forca}`,
                                        `${t('Sorte')} ${info.sorte}`,
                                        ...setsOf(h.slug).map((s) => s.nome),
                                    ].join(' · ')}
                                </p>
                            </div>
                            <button
                                className={btnSec}
                                aria-label={t('Remover {hamster}', { hamster: nomeCurto(h) })}
                                onClick={() =>
                                    confirm(t('Remover {hamster} e todo o histórico dele?', { hamster: nomeCurto(h) })) &&
                                    setEstado((e) => ({
                                        ...e,
                                        inventario: e.inventario.filter((x) => x.id !== h.id),
                                        atividades: e.atividades.filter((a) => a.hamsterId !== h.id),
                                        acumulado: Object.fromEntries(Object.entries(e.acumulado).filter(([k]) => !k.startsWith(`${h.id}|`))),
                                    }))
                                }
                            >
                                <Trash2 size={14} />
                            </button>
                        </div>
                        <div className="grid gap-2 grid-cols-2 sm:grid-cols-3">
                            <label className={rotulo}>
                                {t('Apelido (opcional)')}
                                <input className={`${input} w-full mt-1`} value={h.apelido || ''} maxLength={40} onChange={(e) => mudar(h.id, { apelido: e.target.value || undefined })} />
                            </label>
                            <CampoNumero rotuloTxt={t('Nível')} valor={h.nivel} onMudar={(nivel) => mudar(h.id, { nivel })} />
                            <label className={`${rotulo} col-span-2 sm:col-span-1`}>
                                {t('Expedição habitual')}
                                <select className={`${input} w-full mt-1`} value={h.habitual || ''} onChange={(e) => mudar(h.id, { habitual: e.target.value || null })}>
                                    <option value="">{t('Nenhuma')}</option>
                                    {expedicoes
                                        .filter((x) => x.ativa || x.id === h.habitual)
                                        .map((x) => (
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
                                    <label key={slot.espaco} className={rotulo}>
                                        {t('Construtor, espaço {n}', { n: slot.espaco })}
                                        <select
                                            className={`${input} w-full mt-1`}
                                            value={h.build?.[String(slot.espaco)] ?? 0}
                                            onChange={(e) => mudar(h.id, { build: { ...(h.build || {}), [String(slot.espaco)]: Number(e.target.value) } })}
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
                                {t('Tempos usados: descanso {relax}, expedição {tempo}', { relax: fmtPct(ef.relax), tempo: fmtPct(ef.tempo) })}
                                {ef.especial === 'semDescanso' && `. ${t('Nunca descansa.')}`}
                                {ef.especial === 'keepItGoing' && `. ${t('Não descansa quando conclui.')}`}
                            </summary>
                            <div className="mt-2 space-y-2">
                                <p className={nota}>
                                    {ef.origem.length ? t('Vem de: {origem}.', { origem: ef.origem.join(', ') }) : t('Nenhuma habilidade dele mexe no tempo.')}{' '}
                                    {t('Se o jogo mostrar outro valor, escreva o total aqui.')}
                                </p>
                                <div className="grid gap-2 sm:grid-cols-2">
                                    <CampoNumero
                                        sinalTrocado
                                        rotuloTxt={t('Descanso: quantos % a menos')}
                                        placeholder={t('automático')}
                                        valor={h.relaxManual}
                                        onMudar={(relaxManual) => mudar(h.id, { relaxManual })}
                                    />
                                    <CampoNumero
                                        sinalTrocado
                                        rotuloTxt={t('Tempo de expedição: quantos % a menos')}
                                        placeholder={t('automático')}
                                        valor={h.tempoManual}
                                        onMudar={(tempoManual) => mudar(h.id, { tempoManual })}
                                    />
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
const AbaExpedicoes: React.FC<{ estado: Estado; expedicoes: Expedicao[]; agora: number; setEstado: SetEstado }> = ({ estado, expedicoes, agora, setEstado }) => {
    const [nome, setNome] = useState('');
    const [horasTxt, setHorasTxt] = useState('');
    const horas = lerHoras(horasTxt);
    const mudarLocais = (fn: (x: Estado['expLocais']) => Estado['expLocais']) => setEstado((e) => ({ ...e, expLocais: fn(e.expLocais) }));
    const override = (id: string, patch: { horas?: number; ativa?: boolean }) =>
        mudarLocais((l) => ({ ...l, overrides: { ...l.overrides, [id]: { ...(l.overrides[id] || {}), ...patch } } }));
    return (
        <section className="space-y-4">
            <div className={`${card} p-4 space-y-3`}>
                <h2 className={titulo}>{t('Expedições da temporada')}</h2>
                <p className={nota}>
                    {t('Lista do site: {temporada}. Se o jogo mudar antes do site, ajuste as horas aqui. A mudança vale só para este aparelho e vai junto no backup.', { temporada: TEMPORADA })}
                </p>
                <div className="space-y-2">
                    {expedicoes.map((x) => {
                        const habituais = estado.inventario.filter((h) => h.habitual === x.id);
                        return (
                            <div key={x.id} className={`p-3 rounded-xl border ${x.ativa ? 'border-slate-200 dark:border-slate-700' : 'border-dashed border-slate-300 dark:border-slate-700 opacity-60'}`}>
                                <div className="flex flex-wrap items-center gap-2 justify-between">
                                    <p className="font-bold text-slate-800 dark:text-white">
                                        {x.nome}
                                        {x.dificuldade ? <span className={`${nota} font-normal`}> · {t('dificuldade {n}', { n: x.dificuldade })}</span> : null}
                                    </p>
                                    <div className="flex items-center gap-2">
                                        <label className={`${nota} flex items-center gap-1`}>
                                            {t('Duração')}
                                            <input
                                                key={x.horas}
                                                className={`${input} w-20 !py-1`}
                                                defaultValue={fmtHoras(x.horas)}
                                                onBlur={(e) => {
                                                    const v = lerHoras(e.target.value);
                                                    if (!v || v === x.horas) e.target.value = fmtHoras(x.horas);
                                                    else if (x.extra) mudarLocais((l) => ({ ...l, extras: l.extras.map((y) => (y.id === x.id ? { ...y, horas: v } : y)) }));
                                                    else override(x.id, { horas: v });
                                                }}
                                            />
                                        </label>
                                        {x.extra ? (
                                            <button className={btnSec} aria-label={t('Apagar {expedicao}', { expedicao: x.nome })} onClick={() => mudarLocais((l) => ({ ...l, extras: l.extras.filter((y) => y.id !== x.id) }))}>
                                                <Trash2 size={14} />
                                            </button>
                                        ) : (
                                            <button className={btnSec} onClick={() => override(x.id, { ativa: !x.ativa })}>
                                                {x.ativa ? t('Esconder') : t('Mostrar')}
                                            </button>
                                        )}
                                    </div>
                                </div>
                                <p className={`${nota} mt-1`}>{habituais.length ? t('Costumam ir: {hamsters}', { hamsters: habituais.map(nomeDe).join(', ') }) : t('Nenhum hamster tem esta como habitual.')}</p>
                            </div>
                        );
                    })}
                </div>
                <form
                    className="flex flex-wrap gap-2 items-end pt-2"
                    onSubmit={(e) => {
                        e.preventDefault();
                        if (!nome.trim() || !horas) return;
                        mudarLocais((l) => ({ ...l, extras: [...l.extras, { id: 'x-' + novoId().slice(0, 8), nome: nome.trim().slice(0, 40), horas, ativa: true, extra: true }] }));
                        setNome('');
                        setHorasTxt('');
                    }}
                >
                    <label className={`${rotulo} flex-1 min-w-[160px]`}>
                        {t('Nova expedição')}
                        <input className={`${input} w-full mt-1`} value={nome} onChange={(e) => setNome(e.target.value)} placeholder={t('Nome')} />
                    </label>
                    <label className={`${rotulo} w-24`}>
                        {t('Duração')}
                        <input className={`${input} w-full mt-1`} value={horasTxt} onChange={(e) => setHorasTxt(e.target.value)} placeholder="24h" />
                    </label>
                    <button type="submit" className={btnPri} disabled={!nome.trim() || !horas}>
                        <Plus size={16} /> {t('Adicionar')}
                    </button>
                </form>
                {(Object.keys(estado.expLocais.overrides).length > 0 || estado.expLocais.extras.length > 0) && (
                    <button className={btnSec} onClick={() => confirm(t('Voltar para a lista de expedições do site?')) && mudarLocais(() => ({ overrides: {}, extras: [] }))}>
                        <RotateCcw size={14} /> {t('Restaurar lista do site')}
                    </button>
                )}
            </div>

            {USOS.map((u) => {
                const dentro = estado.atividades.filter((a) => a.alvoId === u.id && agora < a.fim);
                return (
                    <div key={u.id} className={`${card} p-4 space-y-2`}>
                        <h2 className={`${titulo} flex items-center gap-2`}>
                            <Snowflake size={18} className="text-sky-500" /> {u.nome}: {t('{n} de {max} vagas em uso', { n: dentro.length, max: u.maxSimultaneos })}
                        </h2>
                        <p className={nota}>
                            {t('A duração depende do nível que você comprou no evento: {niveis}. O descanso é sempre de {n} horas.', {
                                niveis: u.niveis.map((n) => (n.nivel ? t('nível {n}, {horas}', { n: n.nivel, horas: fmtHoras(n.horas) }) : t('sem melhoria, {horas}', { horas: fmtHoras(n.horas) }))).join('; '),
                                n: u.descansoHoras,
                            })}
                        </p>
                        {dentro.map((a) => {
                            const h = estado.inventario.find((x) => x.id === a.hamsterId);
                            return (
                                <p key={a.id} className={texto}>
                                    {t('{hamster} sai em {tempo}', { hamster: h ? nomeDe(h) : '?', tempo: fmtDuracao(a.fim - agora) })}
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
    const linhas = useMemo(
        () =>
            Object.entries(estatisticas(estado))
                .map(([k, v]) => ({ h: estado.inventario.find((x) => x.id === k.split('|')[0])!, alvo: k.split('|')[1], ...v }))
                .filter((l) => l.h)
                .sort((a, b) => nomeDe(a.h).localeCompare(nomeDe(b.h)) || b.total - a.total),
        [estado]
    );
    const historico = useMemo(() => [...estado.atividades].sort((a, b) => b.inicio - a.inicio).slice(0, 40), [estado.atividades]);
    const th = 'py-2 pr-3 text-right';
    const rotuloResultado = (r?: Resultado | null) =>
        r === 'sucesso' ? t('concluiu') : r === 'pulou' ? t('concluiu, sem descanso') : r === 'falha' ? t('morreu') : r === 'falhaPaga' ? t('morreu, com resgate') : t('em andamento');
    return (
        <section className="space-y-4">
            <div className={`${card} p-4 space-y-3`}>
                <h2 className={titulo}>{t('Resultados por hamster e destino')}</h2>
                {linhas.length === 0 ? (
                    <p className={texto}>{t('As estatísticas aparecem depois que você marcar os primeiros resultados.')}</p>
                ) : (
                    <div className="overflow-x-auto custom-scrollbar">
                        <table className="w-full text-sm">
                            <thead>
                                <tr className="text-left text-xs uppercase text-slate-500 dark:text-slate-400">
                                    <th className="py-2 pr-3">{t('Hamster')}</th>
                                    <th className="py-2 pr-3">{t('Destino')}</th>
                                    <th className={th}>{t('Vezes')}</th>
                                    <th className={th}>{t('Concluiu')}</th>
                                    <th className={th}>{t('Morreu')}</th>
                                    <th className={th}>{t('Sucesso')}</th>
                                    <th className="py-2 text-right">{t('Horas fora')}</th>
                                </tr>
                            </thead>
                            <tbody>
                                {linhas.map((l) => (
                                    <tr key={`${l.h.id}|${l.alvo}`} className="border-t border-slate-100 dark:border-slate-700">
                                        <td className="py-2 pr-3 font-semibold">{nomeDe(l.h)}</td>
                                        <td className="py-2 pr-3">{destinoNome(l.alvo)}</td>
                                        <td className={`${th} tabular-nums`}>{l.total}</td>
                                        <td className={`${th} tabular-nums text-emerald-600`}>{l.sucesso}</td>
                                        <td className={`${th} tabular-nums text-rose-600`}>{l.morte}</td>
                                        <td className={`${th} tabular-nums font-bold`}>{l.total ? `${Math.round((l.sucesso / l.total) * 100)}%` : '-'}</td>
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
                    <h2 className={titulo}>{t('Últimos envios')}</h2>
                    {historico.map((a) => {
                        const h = estado.inventario.find((x) => x.id === a.hamsterId);
                        return (
                            <div key={a.id} className="flex items-center justify-between gap-2 border-t border-slate-100 dark:border-slate-700 pt-2">
                                <span className={texto}>
                                    {fmtHorario(a.inicio)} · <b>{h ? nomeDe(h) : '?'}</b> · {a.alvoNome} · {rotuloResultado(a.tipo === 'uso' ? null : a.resultado)}
                                </span>
                                <button className="p-2 text-slate-400 hover:text-rose-600" aria-label={t('Apagar registro')} onClick={() => confirm(t('Apagar este registro?')) && onApagar(a)}>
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
// Avisos, instalação e backup
// ---------------------------------------------------------------------------
type InstallEvent = Event & { prompt: () => Promise<unknown> };
declare global {
    interface Window {
        __rkInstallPrompt?: InstallEvent | null;
    }
}
const estaInstalado = () => !!(window.matchMedia?.('(display-mode: standalone)').matches || (navigator as Navigator & { standalone?: boolean }).standalone);

const AbaBackup: React.FC<{
    estado: Estado;
    eventos: Evento[];
    setEstado: SetEstado;
    setAviso: (s: string | null) => void;
    permissao: string;
    onAtivar: () => void;
    instalado: boolean;
}> = ({ estado, eventos, setEstado, setAviso, permissao, onAtivar, instalado }) => {
    const [colado, setColado] = useState('');
    const [testando, setTestando] = useState(false);
    const [podeInstalar, setPodeInstalar] = useState(!!window.__rkInstallPrompt);
    const arquivo = useRef<HTMLInputElement>(null);
    const ios = /iphone|ipad|ipod/i.test(navigator.userAgent) || (/macintosh/i.test(navigator.userAgent) && navigator.maxTouchPoints > 1);

    useEffect(() => {
        const f = () => setPodeInstalar(true);
        window.addEventListener('rk-install-available', f);
        return () => window.removeEventListener('rk-install-available', f);
    }, []);

    const exportar = () => JSON.stringify(estado);

    const importar = (raw: string) => {
        let novo: Estado;
        try {
            novo = normalizarEstado(JSON.parse(raw));
        } catch {
            setAviso(t('Isso não é um backup do gerenciador. Nada foi alterado.'));
            return;
        }
        if (!novo.inventario.length) {
            setAviso(t('O backup não tem nenhum hamster. Nada foi alterado.'));
            return;
        }
        if (estado.inventario.length && !confirm(t('Trocar os dados deste aparelho pelos do backup ({n} hamsters)?', { n: novo.inventario.length }))) return;
        // Avisos que já passaram não tocam de novo neste aparelho.
        novo.avisados = eventosDe(novo)
            .filter((ev) => ev.quando <= Date.now())
            .map((ev) => ev.id);
        setEstado(novo);
        setColado('');
        setAviso(t('Backup importado: {n} hamsters. O tempo que falta já está certo.', { n: novo.inventario.length }));
    };

    const statusAvisos =
        permissao === 'granted'
            ? t('Ativados. Tocam com o gerenciador aberto.')
            : permissao === 'denied'
              ? t('Bloqueados no navegador. Libere as notificações nas configurações do site.')
              : permissao === 'unsupported'
                ? ios && !instalado
                    ? t('No iPhone, instale o app primeiro e abra pelo ícone.')
                    : t('Este navegador não mostra avisos.')
                : t('Desativados.');

    return (
        <section className="space-y-4">
            <div className={`${card} p-4 grid gap-4 md:grid-cols-2`}>
                <div className="flex gap-3">
                    {permissao === 'granted' ? <Bell className="text-emerald-600 shrink-0" size={20} /> : <BellOff className="text-slate-400 shrink-0" size={20} />}
                    <div className="space-y-2">
                        <h2 className={titulo}>{t('Avisos neste aparelho')}</h2>
                        <p className={texto}>{statusAvisos}</p>
                        {permissao === 'default' && (
                            <button className={btnPri} onClick={onAtivar}>
                                <Bell size={16} /> {t('Ativar avisos')}
                            </button>
                        )}
                        {permissao === 'granted' && (
                            <button className={btnSec} onClick={() => mostrarAviso(t('Teste do RK FOX'), t('Os avisos dos hamsters estão funcionando.'), 'teste')}>
                                <Bell size={16} /> {t('Testar aviso')}
                            </button>
                        )}
                    </div>
                </div>
                <div className="flex gap-3">
                    <Download className={`shrink-0 ${instalado ? 'text-emerald-600' : 'text-slate-400'}`} size={20} />
                    <div className="space-y-2">
                        <h2 className={titulo}>{t('App na tela inicial')}</h2>
                        {instalado ? (
                            <p className={texto}>{t('Você está usando o app instalado.')}</p>
                        ) : podeInstalar ? (
                            <button
                                className={btnPri}
                                onClick={async () => {
                                    await window.__rkInstallPrompt?.prompt();
                                    window.__rkInstallPrompt = null;
                                    setPodeInstalar(false);
                                }}
                            >
                                <Download size={16} /> {t('Instalar app')}
                            </button>
                        ) : (
                            <p className={texto}>
                                {ios
                                    ? t('No Safari, toque em Compartilhar e em "Adicionar à Tela de Início".')
                                    : t('No Chrome, abra o menu ⋮ e toque em "Instalar app" ou "Adicionar à tela inicial".')}
                            </p>
                        )}
                    </div>
                </div>
            </div>

            <div className={`${card} p-4 space-y-3`}>
                <h2 className={`${titulo} flex items-center gap-2`}>
                    <Smartphone size={20} className={estado.ntfy.ativo ? 'text-emerald-600' : 'text-slate-400'} /> {t('Avisos com o app fechado')}
                </h2>
                <p className={texto}>
                    {t('No celular, o sistema pausa o app fechado. Para ser avisado assim mesmo, use o ntfy, um app gratuito e sem cadastro que recebe o aviso na hora certa. Também dá para usar o botão Calendário de cada hamster.')}
                </p>
                <ol className={`list-decimal pl-5 space-y-1 ${texto}`}>
                    <li>{t('Instale o app ntfy pela loja do seu celular.')}</li>
                    <li>{t('Toque em "Gerar tópico" e copie o nome.')}</li>
                    <li>{t('No app ntfy, toque em + e assine esse tópico.')}</li>
                    <li>{t('Volte aqui, ligue a opção e toque em "Enviar teste".')}</li>
                </ol>
                <div className="flex flex-wrap gap-2 items-end">
                    <label className={`${rotulo} flex-1 min-w-[200px]`}>
                        {t('Tópico')}
                        <input
                            className={`${input} w-full mt-1 font-mono`}
                            autoCapitalize="none"
                            autoCorrect="off"
                            spellCheck={false}
                            value={estado.ntfy.topico}
                            onChange={(e) => {
                                const topico = e.target.value.replace(/[^A-Za-z0-9_-]/g, '').slice(0, 64);
                                setEstado((s) => ({ ...s, ntfy: { ...s.ntfy, topico, ativo: false } }));
                            }}
                        />
                    </label>
                    <button
                        className={btnSec}
                        onClick={() =>
                            (!estado.ntfy.topico || confirm(t('Trocar o tópico? Você vai precisar assinar o novo no app ntfy.'))) &&
                            setEstado((s) => ({ ...s, ntfy: { ...s.ntfy, topico: topicoAleatorio(), ativo: false } }))
                        }
                    >
                        {t('Gerar tópico')}
                    </button>
                    <button
                        className={btnSec}
                        disabled={!estado.ntfy.topico}
                        onClick={() =>
                            navigator.clipboard
                                ?.writeText(estado.ntfy.topico)
                                .then(() => setAviso(t('Tópico copiado.')))
                                .catch(() => undefined)
                        }
                    >
                        <Copy size={14} /> {t('Copiar')}
                    </button>
                </div>
                <label className="flex items-center gap-2 text-sm font-semibold text-slate-700 dark:text-slate-200">
                    <input
                        type="checkbox"
                        className="h-4 w-4"
                        checked={estado.ntfy.ativo}
                        disabled={estado.ntfy.topico.length < 8}
                        onChange={(e) => {
                            const ativo = e.target.checked;
                            setEstado((s) => ({ ...s, ntfy: { ...s.ntfy, ativo } }));
                        }}
                    />
                    {t('Mandar os avisos para o ntfy')}
                </label>
                <div className="flex flex-wrap gap-2">
                    <button
                        className={btnSec}
                        disabled={estado.ntfy.topico.length < 8 || testando}
                        onClick={async () => {
                            setTestando(true);
                            try {
                                await ntfyTeste(estado);
                                setAviso(t('Teste enviado. Se não chegou no celular, confira se o tópico assinado é igual a este.'));
                            } catch {
                                setAviso(t('Não consegui enviar o teste. Confira a internet e tente de novo.'));
                            }
                            setTestando(false);
                        }}
                    >
                        <Bell size={16} /> {t('Enviar teste')}
                    </button>
                    {estado.ntfy.ativo && (
                        <button
                            className={btnSec}
                            onClick={async () => {
                                const erro = await sincronizarNtfy(estado, eventos, true);
                                setAviso(erro ? t('Não consegui agendar os avisos no ntfy ({erro}). Vou tentar de novo sozinho.', { erro }) : t('Os avisos foram agendados de novo no ntfy.'));
                            }}
                        >
                            <RotateCcw size={14} /> {t('Agendar tudo de novo')}
                        </button>
                    )}
                </div>
                <p className={nota}>
                    {t('Quem souber o nome do tópico consegue ler os avisos, por isso use o nome aleatório e não compartilhe. O aviso só leva o nome do hamster e da expedição. O ntfy agenda até 3 dias à frente; o que passar disso é agendado quando você abrir o gerenciador mais perto da hora.')}
                </p>
            </div>

            <div className={`${card} p-4 space-y-3`}>
                <h2 className={titulo}>{t('Levar os dados para outro aparelho')}</h2>
                <p className={texto}>{t('O backup leva os hamsters, o histórico e quem está fora agora, com os horários exatos. No outro aparelho, o tempo que falta já aparece certo.')}</p>
                <div className="flex flex-wrap gap-2">
                    <button
                        className={btnPri}
                        disabled={!estado.inventario.length}
                        onClick={() => baixarArquivo(exportar(), 'application/json', `hamsters-rkfox-${new Date().toISOString().slice(0, 16).replace(/[:T]/g, '-')}.json`)}
                    >
                        <Download size={16} /> {t('Baixar backup')}
                    </button>
                    <button className={btnSec} onClick={() => arquivo.current?.click()}>
                        <Upload size={16} /> {t('Importar arquivo')}
                    </button>
                    <input
                        ref={arquivo}
                        type="file"
                        accept="application/json,.json"
                        className="hidden"
                        aria-label={t('Importar arquivo')}
                        onChange={async (e) => {
                            const campo = e.target;
                            const f = campo.files?.[0];
                            if (f) importar(await f.text());
                            campo.value = '';
                        }}
                    />
                    <button
                        className={btnSec}
                        disabled={!estado.inventario.length}
                        onClick={async () => {
                            try {
                                await navigator.clipboard.writeText(exportar());
                                setAviso(t('Backup copiado. No outro aparelho, cole em "Colar texto do backup".'));
                            } catch {
                                setColado(exportar());
                            }
                        }}
                    >
                        <Copy size={16} /> {t('Copiar como texto')}
                    </button>
                </div>
                <label className={rotulo}>
                    {t('Colar texto do backup')}
                    <textarea className={`${input} w-full mt-1 h-20 !font-mono !text-xs`} value={colado} onChange={(e) => setColado(e.target.value)} />
                </label>
                <button className={btnSec} disabled={!colado.trim()} onClick={() => importar(colado)}>
                    <ClipboardPaste size={16} /> {t('Importar texto colado')}
                </button>
            </div>

            <div className={`${card} p-4 space-y-2`}>
                <h2 className={titulo}>{t('Apagar tudo')}</h2>
                <p className={texto}>{t('Remove os hamsters, o histórico e as configurações deste aparelho. Se quiser guardar, baixe um backup antes.')}</p>
                <button className={btnBad} onClick={() => confirm(t('Apagar todos os dados do gerenciador neste aparelho?')) && setEstado(estadoVazio())}>
                    <Trash2 size={16} /> {t('Apagar dados deste aparelho')}
                </button>
            </div>
        </section>
    );
};
