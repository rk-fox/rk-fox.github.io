import React, { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
// @ts-ignore - arquivo JS compartilhado com o script de pré-renderização
import { SITE, findMeta, normalizePath, notFound } from '../content/site.js';
import news from '../content/novidades.json';
import hamsterData from '../content/hamsters.json';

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

// Atualiza título, descrição e endereço canônico a cada troca de página.
export const Seo: React.FC = () => {
    const { pathname } = useLocation();
    useEffect(() => {
        const path = normalizePath(pathname);
        const meta = findMeta(path, news, hamsterData.hamsters) || notFound;
        // O GitHub Pages usa barra no fim (/farm/), então o endereço canônico também usa.
        const url = SITE.url + (path === '/' ? '/' : path + '/');
        document.title = meta.title;
        setMeta('meta[name="description"]', 'content', meta.description);
        setMeta('meta[property="og:title"]', 'content', meta.title);
        setMeta('meta[property="og:description"]', 'content', meta.description);
        setMeta('meta[property="og:url"]', 'content', url);
        setMeta('link[rel="canonical"]', 'href', url);
        window.scrollTo(0, 0);
    }, [pathname]);
    return null;
};
