import React from 'react';
import { Link as RouterLink, LinkProps, useLocation } from 'react-router-dom';
// @ts-ignore - arquivo JS compartilhado com o script de pré-renderização
import { LANGS, LANG_INFO, langFromPath, stripLang, withLang, translate } from '../content/i18n.js';

export type Lang = 'pt' | 'en' | 'es';
export { LANGS, LANG_INFO, langFromPath, stripLang, withLang };

// Idioma da página aberta. O App define o valor a cada renderização, a partir do endereço,
// antes de desenhar qualquer página. Trocar de idioma é trocar de endereço (/farm -> /en/farm),
// e o App monta as páginas de novo, então todos os textos são lidos no idioma certo.
let current: Lang = 'pt';
export const setLang = (lang: Lang) => {
    current = lang;
};
export const getLang = (): Lang => current;

// Texto da interface no idioma atual. A chave é o texto em português.
export const t = (pt: string, vars?: Record<string, string | number>): string => translate(current, pt, vars);

// Formato de números e datas do idioma atual (pt-BR, en-US, es-ES).
export const locale = (): string => LANG_INFO[current].locale;
export const decSep = (): string => (current === 'en' ? '.' : ',');

// Caminho interno no idioma atual ("/farm" -> "/en/farm" quando o site está em inglês).
export const lp = (path: string): string => withLang(current, path);

const isInternal = (to: unknown): to is string => typeof to === 'string' && to.startsWith('/') && !to.startsWith('//');

// Igual ao Link do react-router, mas mantém o idioma atual nos endereços internos.
export const Link: React.FC<LinkProps> = ({ to, ...rest }) => (
    <RouterLink to={isInternal(to) ? lp(to) : to} {...rest} />
);

// Troca de idioma: leva para a mesma página no outro idioma.
export const LanguageSwitcher: React.FC<{ className?: string }> = ({ className }) => {
    const { pathname } = useLocation();
    const active = langFromPath(pathname) as Lang;
    const base = stripLang(pathname);
    return (
        <nav aria-label={t('Idioma')} className={className}>
            <div className="flex items-center gap-1 p-1 rounded-full bg-slate-200 dark:bg-slate-800 shadow-sm">
                {(LANGS as Lang[]).map((l) => (
                    <RouterLink
                        key={l}
                        to={withLang(l, base)}
                        hrefLang={LANG_INFO[l].hreflang}
                        lang={LANG_INFO[l].html}
                        title={LANG_INFO[l].label}
                        aria-current={l === active ? 'true' : undefined}
                        className={`px-2.5 py-1 rounded-full text-xs font-bold transition-colors ${
                            l === active
                                ? 'bg-white dark:bg-slate-600 text-blue-600 dark:text-white'
                                : 'text-slate-600 dark:text-slate-300 hover:text-blue-500'
                        }`}
                    >
                        {LANG_INFO[l].short}
                    </RouterLink>
                ))}
            </div>
        </nav>
    );
};
