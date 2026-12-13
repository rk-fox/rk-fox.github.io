import React from 'react';
import { Link, useParams } from 'react-router-dom';
import { ContentBlocks, GuideSection, Block } from '../components/ContentBlocks';
// @ts-ignore - arquivo JS compartilhado com o script de pré-renderização
import { home, tools, pages, guidesIndex, guides, newsIndex, notFound } from '../content/site.js';
import news from '../content/novidades.json';

type Page = { path: string; heading: string; blocks: Block[] };
type Guide = Page & { slug: string; summary: string; date: string };
type NewsPost = { slug: string; date: string; title: string; description: string; sourceUrl: string; blocks: Block[] };

const formatDate = (iso: string) => {
    const [y, m, d] = iso.slice(0, 10).split('-');
    return `${d}/${m}/${y}`;
};

const Article: React.FC<{ heading: string; children: React.ReactNode }> = ({ heading, children }) => (
    <article className="max-w-3xl mx-auto">
        <h1 className="text-3xl md:text-4xl font-black text-slate-900 dark:text-white mb-6">{heading}</h1>
        {children}
    </article>
);

// Ferramenta + texto explicativo abaixo dela.
export const ToolPage: React.FC<{ path: string; children: React.ReactNode }> = ({ path, children }) => {
    const tool = (tools as (Page & { guideHeading: string })[]).find((t) => t.path === path);
    return (
        <>
            {children}
            {tool && <GuideSection heading={tool.guideHeading} blocks={tool.blocks} />}
        </>
    );
};

// Página inicial: ferramentas + texto de apresentação.
export const HomeIntro: React.FC = () => (
    <section className="max-w-4xl mx-auto mt-12 p-6 md:p-8 rounded-2xl bg-white dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 shadow-sm">
        <h1 className="text-2xl md:text-3xl font-black text-slate-900 dark:text-white mb-4">{home.heading}</h1>
        <ContentBlocks blocks={home.blocks} />
    </section>
);

export const StaticPage: React.FC<{ path: string }> = ({ path }) => {
    const page = (pages as Page[]).find((p) => p.path === path) || notFound;
    return (
        <Article heading={page.heading}>
            <ContentBlocks blocks={page.blocks} />
        </Article>
    );
};

export const GuidesIndex: React.FC = () => (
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
        <h2 className="text-xl font-bold text-slate-900 dark:text-white mt-10 mb-3">Guias de cada ferramenta</h2>
        <ul className="list-disc pl-6 space-y-1">
            {(tools as (Page & { name: string })[]).map((t) => (
                <li key={t.path}>
                    <Link to={t.path} className="text-blue-600 dark:text-blue-400 hover:underline">{t.name}</Link>
                </li>
            ))}
        </ul>
    </Article>
);

export const GuidePage: React.FC = () => {
    const { slug } = useParams();
    const guide = (guides as Guide[]).find((g) => g.slug === slug);
    if (!guide) return <NotFound />;
    return (
        <Article heading={guide.heading}>
            <ContentBlocks blocks={guide.blocks} />
            <p className="mt-10">
                <Link to="/guias" className="text-blue-600 dark:text-blue-400 font-semibold hover:underline">Ver todos os guias</Link>
            </p>
        </Article>
    );
};

const posts = (news as NewsPost[]).slice().sort((a, b) => b.date.localeCompare(a.date));

export const NewsIndex: React.FC = () => (
    <Article heading={newsIndex.heading}>
        <ContentBlocks blocks={newsIndex.blocks} />
        {posts.length === 0 && <p className="mt-6 text-slate-500">Ainda não há novidades publicadas.</p>}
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

export const NewsPostPage: React.FC = () => {
    const { slug } = useParams();
    const post = posts.find((n) => n.slug === slug);
    if (!post) return <NotFound />;
    return (
        <Article heading={post.title}>
            <p className="text-sm text-slate-500 mb-6">Publicado em {formatDate(post.date)}</p>
            <ContentBlocks blocks={post.blocks} />
            <p className="mt-8 text-sm text-slate-500">
                Texto do RK FOX baseado na publicação original do{' '}
                <a href={post.sourceUrl} target="_blank" rel="noopener noreferrer" className="text-blue-600 dark:text-blue-400 hover:underline">blog do RollerCoin</a>.
            </p>
            <p className="mt-6">
                <Link to="/novidades" className="text-blue-600 dark:text-blue-400 font-semibold hover:underline">Ver todas as novidades</Link>
            </p>
        </Article>
    );
};

export const NotFound: React.FC = () => (
    <Article heading={notFound.heading}>
        <ContentBlocks blocks={notFound.blocks} />
    </Article>
);
