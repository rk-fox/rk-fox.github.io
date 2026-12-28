import React, { useMemo, useState } from 'react';
import { useParams } from 'react-router-dom';
import { Link, t, decSep } from '../components/i18n';
import { Search, AlertTriangle, ArrowLeft, Sparkles, Layers, Wrench, ClipboardList } from 'lucide-react';
import { hamsterData, HamsterInfo, setsOf, totalStats, hamsterBySlug } from '../utils/hamsters';
import { NotFound } from './ContentPages';
// @ts-ignore - arquivo JS compartilhado com o script de pré-renderização
import { NIVEIS_CONSTRUTOR, valorNoNivel, faixasDeCarga, expedicoesParaCarregar } from '../content/content.js';

type Faixa = { pontos: number; efeito?: string };
const NIVEL_ROMANO = ['I', 'II', 'III'];

const card = 'bg-white dark:bg-dark-800 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-sm';
const corGeracao: Record<number, string> = {
    1: 'from-amber-400 to-orange-500',
    2: 'from-sky-400 to-indigo-500',
    3: 'from-fuchsia-500 to-purple-600',
};
const nomeTipo = (tipo: string) => hamsterData().glossario.find((g) => g.tipo === tipo)?.nome || tipo;
const geracaoLabel = (n: number) => t('{n}ª geração', { n });

// Imagem oficial do hamster (servida pela própria RollerCoin). Se não houver imagem
// ou ela não carregar, fica o quadrado colorido com as iniciais.
const Avatar: React.FC<{ h: HamsterInfo; grande?: boolean }> = ({ h, grande }) => {
    const [falhou, setFalhou] = useState(false);
    const tamanho = grande ? 'w-28 h-28 text-4xl' : 'w-16 h-16 text-xl';
    const iniciais = h.nome.replace(/[^A-Za-zÀ-ú]/g, '').slice(0, 2).toUpperCase();
    return (
        <div
            className={`relative shrink-0 overflow-hidden rounded-2xl bg-gradient-to-br ${corGeracao[h.geracao]} text-white font-display font-black flex items-center justify-center ${tamanho}`}
        >
            <span aria-hidden="true">{iniciais}</span>
            {h.imagem && !falhou && (
                <img
                    src={h.imagem}
                    alt={t('Imagem do hamster {nome}', { nome: h.nome })}
                    title={hamsterData().imagens.credito}
                    loading="lazy"
                    decoding="async"
                    referrerPolicy="no-referrer"
                    width={grande ? 112 : 64}
                    height={grande ? 112 : 64}
                    className="absolute inset-0 w-full h-full object-contain bg-slate-900"
                    onError={() => setFalhou(true)}
                />
            )}
        </div>
    );
};

const Credito: React.FC = () => (
    <p className="text-xs text-slate-400 dark:text-slate-500">
        {hamsterData().imagens.credito}, {t('do')}{' '}
        <a href={hamsterData().imagens.fonte} target="_blank" rel="noopener noreferrer" className="underline hover:text-amber-500">
            {t('Bestiário oficial')}
        </a>
        . {t('Os hamsters sem imagem oficial publicada aparecem com as iniciais.')}
    </p>
);

const BarraStat: React.FC<{ nome: string; valor: number; max?: number; cor: string }> = ({ nome, valor, max, cor }) => (
    <div className="flex items-center gap-2 text-xs">
        <span className="w-12 text-slate-500 dark:text-slate-400">{nome}</span>
        <div className="flex-1 h-2 rounded-full bg-slate-200 dark:bg-slate-700 overflow-hidden">
            <div className={`h-full ${cor}`} style={{ width: `${Math.min(valor, 100)}%` }} />
        </div>
        <span className="w-14 text-right tabular-nums font-bold text-slate-700 dark:text-slate-200">
            {valor}
            {max ? <span className="font-normal text-slate-400"> /{max}</span> : null}
        </span>
    </div>
);

const Stats: React.FC<{ h: HamsterInfo }> = ({ h }) => (
    <div className="space-y-1">
        <BarraStat nome={t('Vida')} valor={h.vida} max={h.max?.vida} cor="bg-rose-500" />
        <BarraStat nome={t('Força')} valor={h.forca} max={h.max?.forca} cor="bg-amber-500" />
        <BarraStat nome={t('Sorte')} valor={h.sorte} max={h.max?.sorte} cor="bg-emerald-500" />
    </div>
);

type Ordem = 'soma' | 'vida' | 'forca' | 'sorte' | 'nome';

export const HamsterShowcase: React.FC = () => {
    const [busca, setBusca] = useState('');
    const [geracao, setGeracao] = useState(0);
    const [setId, setSetId] = useState('');
    const [ordem, setOrdem] = useState<Ordem>('soma');

    const { hamsters: HAMSTERS, sets: SETS, glossario: GLOSSARIO, geracoes: GERACOES } = hamsterData();
    const lista = useMemo(() => {
        const q = busca.trim().toLowerCase();
        return HAMSTERS.filter((h) => !geracao || h.geracao === geracao)
            .filter((h) => !setId || setsOf(h.slug).some((s) => s.id === setId))
            .filter(
                (h) =>
                    !q ||
                    h.nome.toLowerCase().includes(q) ||
                    h.habilidades.some((x) => x.texto.toLowerCase().includes(q) || nomeTipo(x.tipo).toLowerCase().includes(q)) ||
                    (h.ultimate?.nome || '').toLowerCase().includes(q)
            )
            .sort((a, b) => {
                if (ordem === 'nome') return a.nome.localeCompare(b.nome);
                if (ordem === 'soma') return totalStats(b) - totalStats(a);
                return b[ordem] - a[ordem];
            });
    }, [busca, geracao, setId, ordem, HAMSTERS]);

    const input = 'px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-sm';

    return (
        <div className="max-w-6xl mx-auto space-y-8">
            <div className="text-center space-y-3">
                <h1 className="font-display text-3xl md:text-4xl font-black text-slate-900 dark:text-white">{t('Vitrine de Hamsters do RollerCoin')}</h1>
                <p className="text-slate-600 dark:text-slate-300 max-w-2xl mx-auto">
                    {t('Todos os {n} hamsters de expedição lançados até agora, com atributos, habilidades explicadas em português e os sets de cada um.', { n: HAMSTERS.length })}
                </p>
                <div className="flex flex-wrap justify-center gap-2">
                    <Link to="/hamsters/gerenciador" className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-600 text-white font-bold text-sm">
                        <ClipboardList size={16} /> {t('Abrir o gerenciador de hamsters')}
                    </Link>
                    <a href="#sets" className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 font-bold text-sm">
                        <Layers size={16} /> {t('Sets')}
                    </a>
                    <a href="#glossario" className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 font-bold text-sm">
                        <Sparkles size={16} /> {t('O que cada habilidade faz')}
                    </a>
                </div>
                <Credito />
            </div>

            <div className={`${card} p-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4`}>
                <label className="text-xs font-bold text-slate-600 dark:text-slate-300 relative">
                    {t('Buscar')}
                    <Search size={14} className="absolute left-3 top-[34px] text-slate-400" />
                    <input className={`${input} w-full mt-1 pl-8`} placeholder={t('Nome ou habilidade')} value={busca} onChange={(e) => setBusca(e.target.value)} />
                </label>
                <label className="text-xs font-bold text-slate-600 dark:text-slate-300">
                    {t('Geração')}
                    <select className={`${input} w-full mt-1`} value={geracao} onChange={(e) => setGeracao(parseInt(e.target.value, 10))}>
                        <option value={0}>{t('Todas')}</option>
                        <option value={1}>{geracaoLabel(1)}</option>
                        <option value={2}>{geracaoLabel(2)}</option>
                        <option value={3}>{geracaoLabel(3)}</option>
                    </select>
                </label>
                <label className="text-xs font-bold text-slate-600 dark:text-slate-300">
                    {t('Set')}
                    <select className={`${input} w-full mt-1`} value={setId} onChange={(e) => setSetId(e.target.value)}>
                        <option value="">{t('Todos')}</option>
                        {SETS.map((s) => (
                            <option key={s.id} value={s.id}>
                                {s.nome}
                            </option>
                        ))}
                    </select>
                </label>
                <label className="text-xs font-bold text-slate-600 dark:text-slate-300">
                    {t('Ordenar por')}
                    <select className={`${input} w-full mt-1`} value={ordem} onChange={(e) => setOrdem(e.target.value as Ordem)}>
                        <option value="soma">{t('Soma dos atributos')}</option>
                        <option value="vida">{t('Vida')}</option>
                        <option value="forca">{t('Força')}</option>
                        <option value="sorte">{t('Sorte')}</option>
                        <option value="nome">{t('Nome')}</option>
                    </select>
                </label>
            </div>

            <p className="text-sm text-slate-500 dark:text-slate-400 -mt-4">{t('{n} hamsters', { n: lista.length })}</p>

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {lista.map((h) => (
                    <Link key={h.slug} to={`/hamsters/${h.slug}`} className={`${card} p-4 space-y-3 hover:border-amber-400 dark:hover:border-amber-500 transition-colors block`}>
                        <div className="flex items-center gap-3">
                            <Avatar h={h} />
                            <div className="min-w-0">
                                <p className="font-display font-bold text-slate-900 dark:text-white truncate">{h.nome}</p>
                                <p className="text-xs text-slate-500">
                                    {geracaoLabel(h.geracao)} · {t('soma')} {totalStats(h)}
                                </p>
                            </div>
                        </div>
                        <Stats h={h} />
                        <ul className="space-y-1 text-xs text-slate-600 dark:text-slate-300">
                            {h.habilidades.slice(0, 3).map((x, i) => (
                                <li key={i}>
                                    <b>{nomeTipo(x.tipo)}</b> {x.valor !== x.tipo ? x.valor : ''}
                                </li>
                            ))}
                            {h.construtor && <li><b>{t('Construtor de Habilidades')}</b> {t('com 3 espaços')}</li>}
                            {h.ultimate && (
                                <li>
                                    <b>{t('Suprema:')}</b> {h.ultimate.nome}
                                    {faixasDeCarga(h.ultimate).length > 0 && <> · {t('carga em {h} h', { h: faixasDeCarga(h.ultimate).map((f: Faixa) => f.pontos).join('/') })}</>}
                                </li>
                            )}
                        </ul>
                        {setsOf(h.slug).length > 0 && (
                            <div className="flex flex-wrap gap-1">
                                {setsOf(h.slug).map((s) => (
                                    <span key={s.id} className="px-2 py-0.5 rounded-full text-[11px] font-bold bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-200">
                                        {s.nome}
                                    </span>
                                ))}
                            </div>
                        )}
                    </Link>
                ))}
            </div>

            <section id="sets" className="space-y-4 scroll-mt-24">
                <h2 className="font-display text-2xl font-black text-slate-900 dark:text-white">{t('Sets de hamsters')}</h2>
                <p className="text-slate-600 dark:text-slate-300 text-sm">
                    {t('Ter hamsters diferentes do mesmo set ativa um bônus para todos os membros. Com 2 membros o set fica no nível 1; com os 3, no nível 2. O bônus vale para os hamsters do set, e nenhum bônus percentual passa de 80% por hamster.')}
                </p>
                <div className="grid gap-4 md:grid-cols-2">
                    {SETS.map((s) => (
                        <div key={s.id} className={`${card} p-4 space-y-2`}>
                            <p className="font-display font-bold text-slate-900 dark:text-white">{s.nome}</p>
                            <p className="text-sm text-slate-600 dark:text-slate-300">
                                {s.membros.map((m, i) => (
                                    <React.Fragment key={m}>
                                        {i > 0 && ', '}
                                        <Link to={`/hamsters/${m}`} className="text-amber-600 dark:text-amber-400 font-semibold hover:underline">
                                            {hamsterBySlug(m)?.nome}
                                        </Link>
                                    </React.Fragment>
                                ))}
                            </p>
                            <ul className="text-sm text-slate-600 dark:text-slate-300 space-y-1">
                                {s.niveis.map((n, i) => (
                                    <li key={i}>
                                        <b>{t('Nível {nivel} ({qtd} membros):', { nivel: i + 1, qtd: n.qtd })}</b> {n.texto}
                                    </li>
                                ))}
                            </ul>
                            {s.aviso && <Aviso texto={s.aviso} />}
                        </div>
                    ))}
                </div>
            </section>

            <section id="glossario" className="space-y-4 scroll-mt-24">
                <h2 className="font-display text-2xl font-black text-slate-900 dark:text-white">{t('O que cada habilidade faz')}</h2>
                <div className="grid gap-3 md:grid-cols-2">
                    {GLOSSARIO.map((g) => (
                        <div key={g.tipo} className={`${card} p-4`}>
                            <p className="font-bold text-slate-900 dark:text-white">{g.nome}</p>
                            <p className="text-sm text-slate-600 dark:text-slate-300 mt-1">{g.texto}</p>
                        </div>
                    ))}
                </div>
                <div className={`${card} p-4 space-y-1`}>
                    <p className="font-bold text-slate-900 dark:text-white">{t('As três gerações')}</p>
                    {Object.entries(GERACOES).map(([k, v]) => (
                        <p key={k} className="text-sm text-slate-600 dark:text-slate-300">
                            {v}
                        </p>
                    ))}
                </div>
            </section>
        </div>
    );
};

const Aviso: React.FC<{ texto: string }> = ({ texto }) => (
    <p className="flex gap-1.5 text-xs text-amber-700 dark:text-amber-300">
        <AlertTriangle size={14} className="shrink-0 mt-0.5" />
        <span>{texto}</span>
    </p>
);

export const HamsterDetail: React.FC = () => {
    const { slug } = useParams();
    const h = slug ? hamsterBySlug(slug) : undefined;
    const HAMSTERS = hamsterData().hamsters;
    const CREDITO_IMAGENS = hamsterData().imagens;
    if (!h) return <NotFound />;
    const sets = setsOf(h.slug);
    const idx = HAMSTERS.findIndex((x) => x.slug === h.slug);
    const anterior = HAMSTERS[(idx - 1 + HAMSTERS.length) % HAMSTERS.length];
    const proximo = HAMSTERS[(idx + 1) % HAMSTERS.length];

    return (
        <article className="max-w-3xl mx-auto space-y-6">
            <Link to="/hamsters" className="inline-flex items-center gap-1 text-sm font-semibold text-amber-600 dark:text-amber-400 hover:underline">
                <ArrowLeft size={16} /> {t('Todos os hamsters')}
            </Link>
            <div className="flex items-center gap-4">
                <Avatar key={h.slug} h={h} grande />
                <div>
                    <h1 className="font-display text-3xl md:text-4xl font-black text-slate-900 dark:text-white">{h.nome}</h1>
                    <p className="text-slate-500 dark:text-slate-400">
                        {geracaoLabel(h.geracao)} · {t('soma dos atributos')} {totalStats(h)}
                    </p>
                </div>
            </div>
            <p className="text-slate-700 dark:text-slate-300">{h.resumo}</p>
            {h.imagem && (
                <p className="text-xs text-slate-400 dark:text-slate-500">
                    {CREDITO_IMAGENS.credito}.{' '}
                    <a href={CREDITO_IMAGENS.fonte} target="_blank" rel="noopener noreferrer" className="underline hover:text-amber-500">
                        {t('Ver no Bestiário oficial')}
                    </a>
                </p>
            )}

            <div className={`${card} p-4 space-y-2`}>
                <h2 className="font-bold text-slate-900 dark:text-white">{t('Atributos')}</h2>
                <Stats h={h} />
                {h.max && <p className="text-xs text-slate-500">{t('O segundo número é o máximo que o atributo alcança com treino.')}</p>}
            </div>

            {h.habilidades.length > 0 && (
                <div className={`${card} p-4 space-y-3`}>
                    <h2 className="font-bold text-slate-900 dark:text-white">{t('Habilidades')}</h2>
                    {h.habilidades.map((x, i) => (
                        <div key={i}>
                            <p className="font-semibold text-slate-800 dark:text-slate-100">
                                {nomeTipo(x.tipo)} <span className="text-amber-600 dark:text-amber-400">{x.valor}</span>
                            </p>
                            <p className="text-sm text-slate-600 dark:text-slate-300">{x.texto}</p>
                        </div>
                    ))}
                </div>
            )}

            {h.construtor && (
                <div className={`${card} p-4 space-y-3`}>
                    <h2 className="font-bold text-slate-900 dark:text-white flex items-center gap-2">
                        <Wrench size={18} /> {t('Construtor de Habilidades')}
                    </h2>
                    <p className="text-sm text-slate-600 dark:text-slate-300">{t('Em cada espaço você escolhe uma das duas opções. A troca só pode ser feita com o hamster parado.')}{h.construtor.some((s) => s.opcoes.some((o) => o.niveis)) && <> {t('Os valores param de subir no nível 50.')}</>}</p>
                    {h.construtor.map((s) => (
                        <div key={s.espaco}>
                            <p className="font-semibold text-slate-800 dark:text-slate-100">{t('Espaço {n}', { n: s.espaco })}</p>
                            <ul className="list-disc pl-5 text-sm text-slate-600 dark:text-slate-300">
                                {s.opcoes.map((o, i) => (
                                    <li key={i}>{o.texto}</li>
                                ))}
                            </ul>
                            {s.opcoes.some((o) => o.niveis) && (
                                <div className="overflow-x-auto mt-2">
                                    <table className="w-full text-xs text-left text-slate-600 dark:text-slate-300">
                                        <thead>
                                            <tr className="border-b border-slate-200 dark:border-slate-700">
                                                <th className="py-1.5 pr-3 font-bold">{t('Nível do hamster')}</th>
                                                {s.opcoes.map((o, i) => (
                                                    <th key={i} className="py-1.5 pr-3 font-bold">{o.texto.split(/[:+\-]/)[0].replace(/\s+(de|of)\s*$/, '').trim()}</th>
                                                ))}
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {(NIVEIS_CONSTRUTOR as number[]).map((nivel, n) => (
                                                <tr key={nivel} className="border-b border-slate-100 dark:border-slate-800 last:border-0">
                                                    <td className="py-1.5 pr-3">{nivel === 1 ? t('Inicial') : nivel}</td>
                                                    {s.opcoes.map((o, i) => (
                                                        <td key={i} className="py-1.5 pr-3 font-semibold tabular-nums">{o.niveis ? valorNoNivel(o, n, decSep()) : ''}</td>
                                                    ))}
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            )}
                        </div>
                    ))}
                </div>
            )}

            {h.ultimate && (
                <div className={`${card} p-4 space-y-1`}>
                    <h2 className="font-bold text-slate-900 dark:text-white flex items-center gap-2">
                        <Sparkles size={18} /> {t('Habilidade Suprema:')} {h.ultimate.nome}
                    </h2>
                    <p className="text-sm text-slate-600 dark:text-slate-300">{h.ultimate.texto}</p>
                    {faixasDeCarga(h.ultimate).length > 0 && (
                        <div className="pt-2 space-y-2">
                            <h3 className="font-semibold text-slate-800 dark:text-slate-100">{t('Tempo para carregar')}</h3>
                            <div className="overflow-x-auto">
                                <table className="w-full text-xs text-left text-slate-600 dark:text-slate-300">
                                    <thead>
                                        <tr className="border-b border-slate-200 dark:border-slate-700">
                                            {h.ultimate.niveis && <th className="py-1.5 pr-3 font-bold">{t('Nível')}</th>}
                                            <th className="py-1.5 pr-3 font-bold">{t('Carga')}</th>
                                            <th className="py-1.5 pr-3 font-bold">{t('Em expedições')}</th>
                                            {h.ultimate.niveis && <th className="py-1.5 pr-3 font-bold">{t('Efeito')}</th>}
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {faixasDeCarga(h.ultimate).map((f: Faixa, i: number) => (
                                            <tr key={f.pontos} className="border-b border-slate-100 dark:border-slate-800 last:border-0">
                                                {h.ultimate!.niveis && <td className="py-1.5 pr-3 font-semibold">{NIVEL_ROMANO[i]}</td>}
                                                <td className="py-1.5 pr-3 font-semibold whitespace-nowrap">{t('{n} pontos ({n} h)', { n: f.pontos })}</td>
                                                <td className="py-1.5 pr-3">
                                                    {expedicoesParaCarregar(f.pontos).map((e: { horas: number; vezes: number }) => t('{n} de {h} h', { n: e.vezes, h: e.horas })).join(` ${t('ou')} `)}
                                                </td>
                                                {h.ultimate!.niveis && <td className="py-1.5 pr-3">{f.efeito}</td>}
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                            <p className="text-xs text-slate-500 dark:text-slate-400">
                                {t('Cada hora da duração original da expedição dá 1 ponto. Speed Ups e habilidades que encurtam a expedição não diminuem os pontos ganhos.')}
                            </p>
                        </div>
                    )}
                </div>
            )}

            {sets.map((s) => (
                <div key={s.id} className={`${card} p-4 space-y-2`}>
                    <h2 className="font-bold text-slate-900 dark:text-white flex items-center gap-2">
                        <Layers size={18} /> {s.nome}
                    </h2>
                    <p className="text-sm text-slate-600 dark:text-slate-300">
                        {t('Membros:')}{' '}
                        {s.membros.map((m, i) => (
                            <React.Fragment key={m}>
                                {i > 0 && ', '}
                                {m === h.slug ? (
                                    <b>{hamsterBySlug(m)?.nome}</b>
                                ) : (
                                    <Link to={`/hamsters/${m}`} className="text-amber-600 dark:text-amber-400 font-semibold hover:underline">
                                        {hamsterBySlug(m)?.nome}
                                    </Link>
                                )}
                            </React.Fragment>
                        ))}
                    </p>
                    <ul className="text-sm text-slate-600 dark:text-slate-300 space-y-1">
                        {s.niveis.map((n, i) => (
                            <li key={i}>
                                <b>{t('Nível {nivel} ({qtd} membros):', { nivel: i + 1, qtd: n.qtd })}</b> {n.texto}
                            </li>
                        ))}
                    </ul>
                    {s.aviso && <Aviso texto={s.aviso} />}
                </div>
            ))}

            <div className={`${card} p-4 space-y-1`}>
                <h2 className="font-bold text-slate-900 dark:text-white">{t('Como conseguir')}</h2>
                <p className="text-sm text-slate-600 dark:text-slate-300">{h.origem}</p>
            </div>

            {h.aviso && (
                <div className="p-4 rounded-2xl bg-amber-50 dark:bg-amber-900/20 border border-amber-300 dark:border-amber-700">
                    <Aviso texto={`${t('Ainda não confirmado:')} ${h.aviso}`} />
                </div>
            )}

            <div className="flex justify-between gap-2 text-sm font-semibold">
                <Link to={`/hamsters/${anterior.slug}`} className="text-amber-600 dark:text-amber-400 hover:underline">
                    ← {anterior.nome}
                </Link>
                <Link to="/hamsters" className="text-slate-600 dark:text-slate-300 hover:underline">
                    {t('Todos os hamsters')}
                </Link>
                <Link to={`/hamsters/${proximo.slug}`} className="text-amber-600 dark:text-amber-400 hover:underline">
                    {proximo.nome} →
                </Link>
            </div>
        </article>
    );
};
