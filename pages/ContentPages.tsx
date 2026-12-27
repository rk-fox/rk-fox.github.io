import React from 'react';
import { useParams } from 'react-router-dom';
import { ContentBlocks, GuideSection, Block } from '../components/ContentBlocks';
import { MobileAdSlot, meioDoTexto } from '../components/MobileAdSlot';
// @ts-ignore - arquivo JS compartilhado com o script de pré-renderização
import { contentFor, localizeNews } from '../content/content.js';
import news from '../content/novidades.json';
import { Link, t, getLang, locale } from '../components/i18n';

type Page = { path: string; heading: string; blocks: Block[] };
type Guide = Page & { slug: string; summary: string; date: string };
type NewsPost = { slug: string; date: string; title: string; description: string; sourceUrl: string; blocks: Block[]; aiTranslated: boolean };

// Conteúdo de texto no idioma da página aberta (content/site.js, site.en.js ou site.es.js).
const c = () => contentFor(getLang());

const formatDate = (iso: string) => {
    const [y, m, d] = iso.slice(0, 10).split('-').map(Number);
    return new Date(Date.UTC(y, m - 1, d)).toLocaleDateString(locale(), { timeZone: 'UTC', day: '2-digit', month: '2-digit', year: 'numeric' });
};

const Article: React.FC<{ heading: string; children: React.ReactNode }> = ({ heading, children }) => (
    <article className="max-w-3xl mx-auto">
        <h1 className="text-3xl md:text-4xl font-black text-slate-900 dark:text-white mb-6">{heading}</h1>
        {children}
    </article>
);

// Texto em duas partes, com o espaço de anúncio do celular no meio (num subtítulo).
const BlocksWithAd: React.FC<{ blocks: Block[] }> = ({ blocks }) => {
    const i = meioDoTexto(blocks);
    if (i < 0) return <ContentBlocks blocks={blocks} />;
    return (
        <>
            <ContentBlocks blocks={blocks.slice(0, i)} />
            <MobileAdSlot />
            <ContentBlocks blocks={blocks.slice(i)} />
        </>
    );
};

// Ferramenta + texto explicativo abaixo dela.
export const ToolPage: React.FC<{ path: string; children: React.ReactNode }> = ({ path, children }) => {
    const tool = (c().tools as (Page & { guideHeading: string })[]).find((t) => t.path === path);
    return (
        <>
            {children}
            <MobileAdSlot />
            {tool && <GuideSection heading={tool.guideHeading} blocks={tool.blocks} />}
        </>
    );
};

// Página inicial: ferramentas + texto de apresentação.
export const HomeIntro: React.FC = () => {
    const home = c().home;
    return (
        <section className="max-w-4xl mx-auto mt-12 p-6 md:p-8 rounded-2xl bg-white dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 shadow-sm">
            <h1 className="text-2xl md:text-3xl font-black text-slate-900 dark:text-white mb-4">{home.heading}</h1>
            <ContentBlocks blocks={home.blocks} />
        </section>
    );
};

export const StaticPage: React.FC<{ path: string }> = ({ path }) => {
    const page = (c().pages as Page[]).find((p) => p.path === path) || c().notFound;
    return (
        <Article heading={page.heading}>
            <ContentBlocks blocks={page.blocks} />
        </Article>
    );
};

export const GuidesIndex: React.FC = () => {
    const { guidesIndex, guides, tools } = c();
    return (
    <Article heading={guidesIndex.heading}>
        <ContentBlocks blocks={guidesIndex.blocks} />
        <div className="grid gap-4 mt-8">
            {(guides as Guide[]).map((g) => (
                <Link key={g.slug} to={g.path} className="block p-5 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:border-blue-500 transition-colors">
                    <h2 className="text-lg font-bold text-slate-900 dark:text-white">{g.heading}</h2>
                    <p className="text-slate-600 dark:text-slate-400 mt-1">{g.summary}</p>
                </Link>
            ))}
        </div>
        <h2 className="text-xl font-bold text-slate-900 dark:text-white mt-10 mb-3">{t('Guias de cada ferramenta')}</h2>
        <ul className="list-disc pl-6 space-y-1">
            {(tools as (Page & { name: string })[]).map((t) => (
                <li key={t.path}>
                    <Link to={t.path} className="text-blue-600 dark:text-blue-400 hover:underline">{t.name}</Link>
                </li>
            ))}
        </ul>
    </Article>
    );
};

export const GuidePage: React.FC = () => {
    const { slug } = useParams();
    const guide = (c().guides as Guide[]).find((g) => g.slug === slug);
    if (!guide) return <NotFound />;
    return (
        <Article heading={guide.heading}>
            <BlocksWithAd blocks={guide.blocks} />
            <p className="mt-10">
                <Link to="/guias" className="text-blue-600 dark:text-blue-400 font-semibold hover:underline">{t('Ver todos os guias')}</Link>
            </p>
        </Article>
    );
};

// Notícias no idioma da página aberta. Em inglês e espanhol só aparecem as que já têm tradução.
const postsIn = (): NewsPost[] => localizeNews(news, getLang());

// Aviso que abre as notícias em inglês e espanhol (o texto original é o português).
const AiTranslationNote: React.FC = () => (
    <aside className="mb-6 p-4 rounded-xl border-l-4 border-blue-500 bg-blue-50 dark:bg-blue-950/30 text-sm text-slate-700 dark:text-slate-200">
        {t('Este texto é uma tradução gerada por IA a partir do texto original em português.')}
    </aside>
);

export const NewsIndex: React.FC = () => {
    const { newsIndex } = c();
    const posts = postsIn();
    return (
    <Article heading={newsIndex.heading}>
        <ContentBlocks blocks={newsIndex.blocks} />
        {posts.length === 0 && <p className="mt-6 text-slate-500">{t('Ainda não há novidades publicadas.')}</p>}
        <div className="grid gap-4 mt-8">
            {posts.map((n) => (
                <Link key={n.slug} to={`/novidades/${n.slug}`} className="block p-5 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:border-blue-500 transition-colors">
                    <p className="text-xs uppercase tracking-wide text-slate-500">{formatDate(n.date)}</p>
                    <h2 className="text-lg font-bold text-slate-900 dark:text-white">{n.title}</h2>
                    <p className="text-slate-600 dark:text-slate-400 mt-1">{n.description}</p>
                </Link>
            ))}
        </div>
    </Article>
    );
};

export const NewsPostPage: React.FC = () => {
    const { slug } = useParams();
    const post = postsIn().find((n) => n.slug === slug);
    if (!post) return <NotFound />;
    return (
        <Article heading={post.title}>
            <p className="text-sm text-slate-500 mb-6">{t('Publicado em {data}', { data: formatDate(post.date) })}</p>
            {post.aiTranslated && <AiTranslationNote />}
            <BlocksWithAd blocks={post.blocks} />
            <p className="mt-8 text-sm text-slate-500">
                {t('Texto do RK FOX baseado na publicação original do')}{' '}
                <a href={post.sourceUrl} target="_blank" rel="noopener noreferrer" className="text-blue-600 dark:text-blue-400 hover:underline">{t('blog do RollerCoin')}</a>.
            </p>
            <p className="mt-6">
                <Link to="/novidades" className="text-blue-600 dark:text-blue-400 font-semibold hover:underline">{t('Ver todas as novidades')}</Link>
            </p>
        </Article>
    );
};

export const NotFound: React.FC = () => {
    const { notFound } = c();
    return (
        <Article heading={notFound.heading}>
            <ContentBlocks blocks={notFound.blocks} />
        </Article>
    );
};
