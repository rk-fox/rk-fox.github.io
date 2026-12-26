// Idiomas do site.
// O português fica na raiz (/farm), o inglês em /en (/en/farm) e o espanhol em /es (/es/farm).
// Os endereços em inglês e espanhol usam os mesmos nomes de página do português.
// Este arquivo é usado pelo React e pelo scripts/prerender.mjs.

import { UI } from './ui-strings.js';

export const LANGS = ['pt', 'en', 'es'];

export const LANG_INFO = {
    pt: { prefix: '', html: 'pt-BR', hreflang: 'pt-BR', locale: 'pt-BR', ogLocale: 'pt_BR', short: 'PT', label: 'Português', manifest: '/manifest.webmanifest' },
    en: { prefix: '/en', html: 'en', hreflang: 'en', locale: 'en-US', ogLocale: 'en_US', short: 'EN', label: 'English', manifest: '/manifest.en.webmanifest' },
    es: { prefix: '/es', html: 'es', hreflang: 'es', locale: 'es-ES', ogLocale: 'es_ES', short: 'ES', label: 'Español', manifest: '/manifest.es.webmanifest' },
};

const PREFIX_RE = /^\/(en|es)(?=\/|$)/;

// Idioma de um endereço ("/en/farm" -> "en", "/farm" -> "pt").
export const langFromPath = (p) => {
    const m = PREFIX_RE.exec(p || '/');
    return m ? m[1] : 'pt';
};

// Endereço sem o prefixo de idioma ("/en/farm" -> "/farm", "/en" -> "/").
export const stripLang = (p) => {
    const rest = (p || '/').replace(PREFIX_RE, '');
    return rest === '' ? '/' : rest;
};

// Endereço no idioma pedido ("/farm" + "en" -> "/en/farm", "/" + "en" -> "/en").
export const withLang = (lang, p) => {
    const base = stripLang(p || '/');
    const prefix = LANG_INFO[lang]?.prefix || '';
    if (!prefix) return base;
    return base === '/' ? prefix : prefix + base;
};

// Tradução dos textos curtos da interface.
// A chave é o texto em português; se faltar a tradução, o texto em português aparece.
// Variáveis entram como {nome}: translate('en', 'Faltam {n} dias', { n: 3 }).
export const translate = (lang, pt, vars) => {
    let s = pt;
    if (lang !== 'pt') {
        const entry = UI[pt];
        if (entry && entry[lang]) s = entry[lang];
    }
    if (vars) s = s.replace(/\{(\w+)\}/g, (all, k) => (k in vars ? String(vars[k]) : all));
    return s;
};
