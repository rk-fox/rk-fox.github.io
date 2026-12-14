// Roda depois do "vite build".
// O site é um app React: sem isto, o Google veria uma página quase vazia em todos os endereços.
// Para cada rota, este script grava dist/<rota>/index.html com título, descrição e o texto
// da página já no HTML. Quando o navegador carrega o React, a página interativa substitui
// esse texto pela mesma página com a ferramenta funcionando.
// Também gera dist/404.html, dist/sitemap.xml e dist/robots.txt.

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { SITE, home, tools, pages, guidesIndex, guides, newsIndex, notFound } from '../content/site.js';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const dist = path.join(root, 'dist');
const template = fs.readFileSync(path.join(dist, 'index.html'), 'utf8');
const news = JSON.parse(fs.readFileSync(path.join(root, 'content', 'novidades.json'), 'utf8'))
    .slice()
    .sort((a, b) => b.date.localeCompare(a.date));

const esc = (s) =>
    String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

const blocksToHtml = (blocks) =>
    blocks
        .map((b) => {
            switch (b.type) {
                case 'h2':
                    return `<h2>${esc(b.text)}</h2>`;
                case 'ul':
                    return `<ul>${b.items.map((i) => `<li>${esc(i)}</li>`).join('')}</ul>`;
                case 'ol':
                    return `<ol>${b.items.map((i) => `<li>${esc(i)}</li>`).join('')}</ol>`;
                case 'faq':
                    return `<h2>Perguntas frequentes</h2>${b.items
                        .map((i) => `<h3>${esc(i.q)}</h3><p>${esc(i.a)}</p>`)
                        .join('')}`;
                case 'note':
                    return `<aside><p><strong>${esc(b.title)}</strong></p><p>${esc(b.text)}</p></aside>`;
                case 'links':
                    return `<p>${b.items.map((i) => `<a href="${esc(i.to)}">${esc(i.label)}</a>`).join(' · ')}</p>`;
                default:
                    return `<p>${esc(b.text)}</p>`;
            }
        })
        .join('\n');

const nav = `<nav><a href="/">Início</a> · <a href="/guias">Guias</a> · <a href="/sobre">Sobre</a> · <a href="/contato">Contato</a> · <a href="/privacidade">Política de Privacidade</a></nav>`;

const render = ({ route, title, description, body, noindex = false, canonical }) => {
    const c = canonical || route;
    const url = SITE.url + (c === '/' ? '/' : c + '/');
    const head = [
        `<title>${esc(title)}</title>`,
        `<meta name="description" content="${esc(description)}" />`,
        `<link rel="canonical" href="${esc(url)}" />`,
        `<meta property="og:title" content="${esc(title)}" />`,
        `<meta property="og:description" content="${esc(description)}" />`,
        `<meta property="og:url" content="${esc(url)}" />`,
        noindex ? `<meta name="robots" content="noindex" />` : '',
    ]
        .filter(Boolean)
        .join('\n    ');

    let html = template
        .replace(/<title>[\s\S]*?<\/title>/, '')
        .replace(/\s*<meta name="description"[^>]*>/, '')
        .replace(/\s*<link rel="canonical"[^>]*>/, '')
        .replace(/\s*<meta property="og:(title|description|url)"[^>]*>/g, '')
        .replace('</head>', `    ${head}\n  </head>`);

    if (!html.includes('<div id="root"></div>')) throw new Error('index.html sem <div id="root"></div>');
    html = html.replace('<div id="root"></div>', `<div id="root"><main>${body}\n${nav}</main></div>`);

    const file = route === '/' ? path.join(dist, 'index.html') : path.join(dist, route.slice(1), 'index.html');
    fs.mkdirSync(path.dirname(file), { recursive: true });
    fs.writeFileSync(file, html);
    return html;
};

const sitemap = [];
const add = (opts, inSitemap = true) => {
    render(opts);
    if (inSitemap && !opts.noindex) sitemap.push({ loc: SITE.url + (opts.route === '/' ? '/' : opts.route + '/'), lastmod: opts.lastmod });
};

// Página inicial
add({
    route: '/',
    title: home.title,
    description: home.description,
    body: `<h1>${esc(home.heading)}</h1>${blocksToHtml(home.blocks)}<h2>Guias e novidades</h2><ul><li><a href="/guias">Guias</a>: como o bônus, os ganhos e as trocas funcionam</li><li><a href="/novidades">Novidades</a>: o blog do RollerCoin explicado em português</li></ul><h2>Ferramentas</h2><ul>${tools
        .map((t) => `<li><a href="${t.path}">${esc(t.name)}</a></li>`)
        .join('')}</ul>`,
});

// Ferramentas
for (const t of tools) {
    add({
        route: t.path,
        title: t.title,
        description: t.description,
        body: `<h1>${esc(t.heading)}</h1><h2>${esc(t.guideHeading)}</h2>${blocksToHtml(t.blocks)}`,
    });
}
// Endereço alternativo do organizador: aponta para o principal.
const org = tools.find((t) => t.path === '/organizer');
add(
    { route: '/room-organizer', canonical: '/organizer', title: org.title, description: org.description, body: `<h1>${esc(org.heading)}</h1>` },
    false
);
// Ferramenta de evento (sem texto próprio ainda): fica fora do Google por enquanto.
add({ route: '/event', title: 'Passe de Evento | RK FOX', description: SITE.defaultDescription, body: '<h1>Passe de Evento</h1>', noindex: true });

// Páginas institucionais
for (const p of pages) {
    add({ route: p.path, title: p.title, description: p.description, body: `<h1>${esc(p.heading)}</h1>${blocksToHtml(p.blocks)}` });
}

// Guias
add({
    route: guidesIndex.path,
    title: guidesIndex.title,
    description: guidesIndex.description,
    body: `<h1>${esc(guidesIndex.heading)}</h1>${blocksToHtml(guidesIndex.blocks)}<ul>${guides
        .map((g) => `<li><a href="${g.path}">${esc(g.heading)}</a>: ${esc(g.summary)}</li>`)
        .join('')}</ul>`,
});
for (const g of guides) {
    add({ route: g.path, title: g.title, description: g.description, lastmod: g.date, body: `<h1>${esc(g.heading)}</h1>${blocksToHtml(g.blocks)}` });
}

// Novidades: só entram no sitemap quando houver publicações.
add({
    route: newsIndex.path,
    title: newsIndex.title,
    description: newsIndex.description,
    noindex: news.length === 0,
    body: `<h1>${esc(newsIndex.heading)}</h1>${blocksToHtml(newsIndex.blocks)}<ul>${news
        .map((n) => `<li><a href="/novidades/${esc(n.slug)}">${esc(n.title)}</a></li>`)
        .join('')}</ul>`,
});
for (const n of news) {
    add({
        route: `/novidades/${n.slug}`,
        title: `${n.title} | RK FOX`,
        description: n.description,
        lastmod: n.date.slice(0, 10),
        body: `<h1>${esc(n.title)}</h1>${blocksToHtml(n.blocks)}<p>Texto do RK FOX baseado na publicação original do <a href="${esc(n.sourceUrl)}" rel="noopener">blog do RollerCoin</a>.</p>`,
    });
}

// 404: o GitHub Pages serve este arquivo para endereços que não existem.
// Ele carrega o app, que mostra a rota certa ou a página "não encontrada".
const notFoundHtml = render({ route: '/404-pagina', title: notFound.title, description: notFound.description, body: `<h1>${esc(notFound.heading)}</h1>${blocksToHtml(notFound.blocks)}`, noindex: true });
fs.writeFileSync(path.join(dist, '404.html'), notFoundHtml);
fs.rmSync(path.join(dist, '404-pagina'), { recursive: true, force: true });

// sitemap.xml e robots.txt
fs.writeFileSync(
    path.join(dist, 'sitemap.xml'),
    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${sitemap
        .map((u) => `  <url><loc>${esc(u.loc)}</loc>${u.lastmod ? `<lastmod>${u.lastmod}</lastmod>` : ''}</url>`)
        .join('\n')}\n</urlset>\n`
);
fs.writeFileSync(path.join(dist, 'robots.txt'), `User-agent: *\nAllow: /\n\nSitemap: ${SITE.url}/sitemap.xml\n`);

console.log(`Pré-renderização: ${sitemap.length} páginas no sitemap.`);
