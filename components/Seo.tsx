import React, { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
// @ts-ignore - arquivos JS compartilhados com o script de pré-renderização
import { SITE } from '../content/site.js';
// @ts-ignore
import { contentFor, findMeta, normalizePath } from '../content/content.js';
import news from '../content/novidades.json';
import { hamsterDataFor } from '../utils/hamsters';
import { LANGS, LANG_INFO, langFromPath, stripLang, withLang, Lang } from './i18n';

const setMeta = (selector: string, attr: string, value: string) => {
    let el = document.head.querySelector(selector) as HTMLMetaElement | HTMLLinkElement | null;
    if (!el) {
        if (selector.startsWith('link')) {
            el = document.createElement('link');
            (el as HTMLLinkElement).rel = 'canonical';
        } else {
            el = document.createElement('meta');
            const m = selector.match(/\[(name|property)="([^"]+)"\]/);
            if (m) el.setAttribute(m[1], m[2]);
        }
        document.head.appendChild(el);
    }
    el.setAttribute(attr, value);
};

// O GitHub Pages usa barra no fim (/farm/), então os endereços completos também usam.
const fullUrl = (path: string) => SITE.url + (path === '/' ? '/' : path + '/');

// Avisa ao Google que a mesma página existe em português, inglês e espanhol.
const setAlternates = (base: string, langs: Lang[]) => {
    document.head.querySelectorAll('link[rel="alternate"][hreflang]').forEach((el) => el.remove());
    if (langs.length < 2) return;
    const add = (hreflang: string, href: string) => {
        const el = document.createElement('link');
        el.rel = 'alternate';
        el.hreflang = hreflang;
        el.href = href;
        document.head.appendChild(el);
    };
    langs.forEach((l) => add(LANG_INFO[l].hreflang, fullUrl(withLang(l, base))));
    if (langs.includes('pt')) add('x-default', fullUrl(base));
};

// Atualiza título, descrição, idioma e endereço canônico a cada troca de página.
export const Seo: React.FC = () => {
    const { pathname } = useLocation();
    useEffect(() => {
        const lang = langFromPath(pathname) as Lang;
        const base = normalizePath(stripLang(pathname));
        const metaIn = (l: Lang) => findMeta(l, base, news, hamsterDataFor(l).hamsters);
        const meta = metaIn(lang) || contentFor(lang).notFound;
        const url = fullUrl(withLang(lang, base));
        document.documentElement.lang = LANG_INFO[lang].html;
        document.title = meta.title;
        document.head.querySelector('link[rel="manifest"]')?.setAttribute('href', LANG_INFO[lang].manifest);
        setMeta('meta[name="description"]', 'content', meta.description);
        setMeta('meta[property="og:title"]', 'content', meta.title);
        setMeta('meta[property="og:description"]', 'content', meta.description);
        setMeta('meta[property="og:url"]', 'content', url);
        setMeta('meta[property="og:locale"]', 'content', LANG_INFO[lang].ogLocale);
        setMeta('link[rel="canonical"]', 'href', url);
        // Só lista os idiomas em que a página existe (uma notícia pode estar só em português).
        setAlternates(base, (LANGS as Lang[]).filter((l) => metaIn(l)));
        window.scrollTo(0, 0);
    }, [pathname]);
    return null;
};
