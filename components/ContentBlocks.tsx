import React from 'react';
import { Link, t } from './i18n';

export type Block =
    | { type: 'p'; text: string }
    | { type: 'h2'; text: string }
    | { type: 'ul'; items: string[] }
    | { type: 'ol'; items: string[] }
    | { type: 'faq'; items: { q: string; a: string }[] }
    | { type: 'links'; items: { label: string; to: string }[] }
    | { type: 'note'; title: string; text: string };

// Mostra os blocos de texto definidos em content/site.js e content/novidades.json.
export const ContentBlocks: React.FC<{ blocks: Block[] }> = ({ blocks }) => (
    <div className="space-y-4 text-slate-700 dark:text-slate-300 leading-relaxed">
        {blocks.map((b, i) => {
            switch (b.type) {
                case 'h2':
                    return (
                        <h2 key={i} className="text-xl font-bold text-slate-900 dark:text-white pt-4">
                            {b.text}
                        </h2>
                    );
                case 'ul':
                    return (
                        <ul key={i} className="list-disc pl-6 space-y-1">
                            {b.items.map((it, j) => <li key={j}>{it}</li>)}
                        </ul>
                    );
                case 'ol':
                    return (
                        <ol key={i} className="list-decimal pl-6 space-y-1">
                            {b.items.map((it, j) => <li key={j}>{it}</li>)}
                        </ol>
                    );
                case 'faq':
                    return (
                        <div key={i} className="pt-4 space-y-3">
                            <h2 className="text-xl font-bold text-slate-900 dark:text-white">{t('Perguntas frequentes')}</h2>
                            {b.items.map((it, j) => (
                                <div key={j}>
                                    <h3 className="font-semibold text-slate-900 dark:text-white">{it.q}</h3>
                                    <p>{it.a}</p>
                                </div>
                            ))}
                        </div>
                    );
                case 'note':
                    return (
                        <aside key={i} className="my-2 p-4 rounded-xl border-l-4 border-amber-500 bg-amber-50 dark:bg-amber-950/30 text-slate-800 dark:text-slate-200">
                            <p className="font-bold text-amber-800 dark:text-amber-300 mb-1">{b.title}</p>
                            <p>{b.text}</p>
                        </aside>
                    );
                case 'links':
                    return (
                        <p key={i} className="flex flex-wrap gap-3 pt-2">
                            {b.items.map((it, j) => (
                                <Link key={j} to={it.to} className="text-blue-600 dark:text-blue-400 font-semibold hover:underline">
                                    {it.label}
                                </Link>
                            ))}
                        </p>
                    );
                default:
                    return <p key={i}>{(b as { text: string }).text}</p>;
            }
        })}
    </div>
);

// Caixa de texto que aparece abaixo de cada ferramenta.
export const GuideSection: React.FC<{ heading: string; blocks: Block[] }> = ({ heading, blocks }) => (
    <section className="max-w-4xl mx-auto mt-12 p-6 md:p-8 rounded-2xl bg-white dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 shadow-sm">
        <h2 className="text-2xl font-bold text-slate-900 dark:text-white mb-4">{heading}</h2>
        <ContentBlocks blocks={blocks} />
    </section>
);
