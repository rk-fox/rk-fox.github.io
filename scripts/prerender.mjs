// Roda depois do "vite build".
// O site é um app React: sem isto, o Google veria uma página quase vazia em todos os endereços.
// Para cada rota, este script grava dist/<rota>/index.html com título, descrição e o texto
// da página já no HTML. Quando o navegador carrega o React, a página interativa substitui
// esse texto pela mesma página com a ferramenta funcionando.
// Cada página é gravada em português (/farm), inglês (/en/farm) e espanhol (/es/farm), com
// <html lang>, links hreflang entre as três versões e as três no sitemap.
// Também gera dist/404.html, dist/sitemap.xml e dist/robots.txt.

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { SITE } from '../content/site.js';
import { contentFor, localizeNews, localizeHamsters, NIVEIS_CONSTRUTOR, valorNoNivel, faixasDeCarga } from '../content/content.js';
import { LANGS, LANG_INFO, stripLang, withLang, translate } from '../content/i18n.js';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const dist = path.join(root, 'dist');
const template = fs.readFileSync(path.join(dist, 'index.html'), 'utf8');
const readJson = (...p) => JSON.parse(fs.readFileSync(path.join(root, ...p), 'utf8'));

const newsAll = readJson('content', 'novidades.json');
const hamsterBase = readJson('content', 'hamsters.json');
const hamsterOverlay = { pt: null, en: readJson('content', 'hamsters.en.json'), es: readJson('content', 'hamsters.es.json') };

const esc = (s) =>
    String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

const fullUrl = (p) => SITE.url + (p === '/' ? '/' : p + '/');

// Primeiro junta as páginas dos três idiomas; depois grava, quando já se sabe
// em que idiomas cada página existe (para os links hreflang e o sitemap).
const routesByLang = Object.fromEntries(LANGS.map((l) => [l, new Set()]));
const pagesOut = [];

const buildPages = (lang) => {
    const c = contentFor(lang);
    const tr = (pt, vars) => translate(lang, pt, vars);
    const L = (p) => withLang(lang, p);
    const news = localizeNews(newsAll, lang);
    const hamsterData = localizeHamsters(hamsterBase, hamsterOverlay[lang]);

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
                        return `<h2>${esc(tr('Perguntas frequentes'))}</h2>${b.items
                            .map((i) => `<h3>${esc(i.q)}</h3><p>${esc(i.a)}</p>`)
                            .join('')}`;
                    case 'note':
                        return `<aside><p><strong>${esc(b.title)}</strong></p><p>${esc(b.text)}</p></aside>`;
                    case 'links':
                        return `<p>${b.items.map((i) => `<a href="${esc(L(i.to))}">${esc(i.label)}</a>`).join(' · ')}</p>`;
                    default:
                        return `<p>${esc(b.text)}</p>`;
                }
            })
            .join('\n');

    const nav = `<nav><a href="${L('/')}">${esc(tr('Início'))}</a> · <a href="${L('/guias')}">${esc(tr('Guias'))}</a> · <a href="${L('/hamsters')}">Hamsters</a> · <a href="${L('/sobre')}">${esc(tr('Sobre'))}</a> · <a href="${L('/contato')}">${esc(tr('Contato'))}</a> · <a href="${L('/privacidade')}">${esc(tr('Política de Privacidade'))}</a></nav>`;

    const page = (opts) => {
        const route = L(opts.route);
        routesByLang[lang].add(route);
        pagesOut.push({ ...opts, lang, nav, route, canonical: opts.canonical ? L(opts.canonical) : undefined });
    };

    // Página inicial
    page({
        route: '/',
        title: c.home.title,
        description: c.home.description,
        body: `<h1>${esc(c.home.heading)}</h1>${blocksToHtml(c.home.blocks)}<h2>${esc(tr('Guias e novidades'))}</h2><ul><li><a href="${L('/guias')}">${esc(tr('Guias'))}</a>: ${esc(tr('como o bônus, os ganhos e as trocas funcionam'))}</li><li><a href="${L('/novidades')}">${esc(tr('Novidades'))}</a>: ${esc(tr('o blog do RollerCoin explicado em português'))}</li></ul><h2>${esc(tr('Ferramentas'))}</h2><ul>${c.tools
            .map((t) => `<li><a href="${L(t.path)}">${esc(t.name)}</a></li>`)
            .join('')}<li><a href="${L('/hamsters')}">${esc(tr('Vitrine de Hamsters'))}</a></li></ul>`,
    });

    // Ferramentas
    for (const t of c.tools) {
        page({
            route: t.path,
            title: t.title,
            description: t.description,
            body: `<h1>${esc(t.heading)}</h1><h2>${esc(t.guideHeading)}</h2>${blocksToHtml(t.blocks)}`,
        });
    }
    // Endereço alternativo do organizador: aponta para o principal.
    const org = c.tools.find((t) => t.path === '/organizer');
    page({ route: '/room-organizer', canonical: '/organizer', title: org.title, description: org.description, body: `<h1>${esc(org.heading)}</h1>`, inSitemap: false });
    // Ferramenta de evento (sem texto próprio ainda): fica fora do Google por enquanto.
    page({ route: '/event', title: c.eventMeta.title, description: c.eventMeta.description, body: `<h1>${esc(c.eventMeta.heading)}</h1>`, noindex: true });

    // Páginas institucionais
    for (const p of c.pages) {
        page({ route: p.path, title: p.title, description: p.description, body: `<h1>${esc(p.heading)}</h1>${blocksToHtml(p.blocks)}` });
    }

    // Guias
    page({
        route: c.guidesIndex.path,
        title: c.guidesIndex.title,
        description: c.guidesIndex.description,
        body: `<h1>${esc(c.guidesIndex.heading)}</h1>${blocksToHtml(c.guidesIndex.blocks)}<ul>${c.guides
            .map((g) => `<li><a href="${L(g.path)}">${esc(g.heading)}</a>: ${esc(g.summary)}</li>`)
            .join('')}</ul>`,
    });
    for (const g of c.guides) {
        page({ route: g.path, title: g.title, description: g.description, lastmod: g.date, body: `<h1>${esc(g.heading)}</h1>${blocksToHtml(g.blocks)}` });
    }

    // Vitrine de hamsters: uma página com todos (indexada) e uma página para cada hamster (fora da busca).
    const glossario = Object.fromEntries(hamsterData.glossario.map((g) => [g.tipo, g.nome]));
    const setsDe = (slug) => hamsterData.sets.filter((s) => s.membros.includes(slug));
    const nomeDe = (slug) => hamsterData.hamsters.find((h) => h.slug === slug)?.nome || slug;
    const geracao = (n) => tr('{n}ª geração', { n });
    const nivel = (n, i) => tr('Nível {nivel} ({qtd} membros):', { nivel: i + 1, qtd: n.qtd });
    page({
        route: c.hamstersIndex.path,
        title: c.hamstersIndex.title,
        description: c.hamstersIndex.description,
        lastmod: hamsterData.atualizadoEm,
        body: `<h1>${esc(c.hamstersIndex.heading)}</h1><p>${esc(
            tr('Todos os {n} hamsters de expedição lançados até agora, com atributos, habilidades explicadas em português e os sets de cada um.', { n: hamsterData.hamsters.length })
        )}</p><p><a href="${L('/hamsters/gerenciador')}">${esc(tr('Abrir o gerenciador de hamsters'))}</a></p><ul>${hamsterData.hamsters
            .map((h) => `<li><a href="${L(`/hamsters/${h.slug}`)}">${esc(h.nome)}</a> (${esc(geracao(h.geracao))}): ${esc(tr('Vida'))} ${h.vida}, ${esc(tr('Força'))} ${h.forca}, ${esc(tr('Sorte'))} ${h.sorte}</li>`)
            .join('')}</ul><h2>${esc(tr('Sets de hamsters'))}</h2>${hamsterData.sets
            .map((s) => `<h3>${esc(s.nome)}</h3><p>${s.membros.map((m) => esc(nomeDe(m))).join(', ')}</p><ul>${s.niveis.map((n, i) => `<li>${esc(nivel(n, i))} ${esc(n.texto)}</li>`).join('')}</ul>`)
            .join('')}<h2>${esc(tr('O que cada habilidade faz'))}</h2>${hamsterData.glossario.map((g) => `<h3>${esc(g.nome)}</h3><p>${esc(g.texto)}</p>`).join('')}<p>${esc(hamsterData.imagens?.credito || 'Imagens: RollerCoin')}</p>`,
    });
    for (const h of hamsterData.hamsters) {
        const meta = c.hamsterMeta(h);
        const partes = [
            `<h1>${esc(h.nome)}</h1>`,
            `<p>${esc(h.resumo)}</p>`,
            `<h2>${esc(tr('Atributos'))}</h2><ul><li>${esc(tr('Vida'))}: ${h.vida}</li><li>${esc(tr('Força'))}: ${h.forca}</li><li>${esc(tr('Sorte'))}: ${h.sorte}</li></ul>`,
        ];
        if (h.habilidades.length)
            partes.push(`<h2>${esc(tr('Habilidades'))}</h2><ul>${h.habilidades.map((x) => `<li><strong>${esc(glossario[x.tipo] || x.tipo)} ${esc(x.valor)}</strong>: ${esc(x.texto)}</li>`).join('')}</ul>`);
        if (h.construtor)
            partes.push(`<h2>${esc(tr('Construtor de Habilidades'))}</h2>${h.construtor.map((s) => `<h3>${esc(tr('Espaço {n}', { n: s.espaco }))}</h3><ul>${s.opcoes.map((o) => `<li>${esc(o.texto)}${o.niveis ? `: ${esc(NIVEIS_CONSTRUTOR.map((n, i) => `${n === 1 ? tr('Inicial') : `${tr('Nível')} ${n}`} ${valorNoNivel(o, i, lang === 'en' ? '.' : ',')}`).join('; '))}` : ''}</li>`).join('')}</ul>`).join('')}`);
        if (h.ultimate) partes.push(`<h2>${esc(tr('Habilidade Suprema:'))} ${esc(h.ultimate.nome)}</h2><p>${esc(h.ultimate.texto)}</p>${faixasDeCarga(h.ultimate).length ? `<h3>${esc(tr('Tempo para carregar'))}</h3><ul>${faixasDeCarga(h.ultimate).map((f) => `<li>${esc(tr('{n} pontos ({n} h)', { n: f.pontos }))}${f.efeito ? `: ${esc(f.efeito)}` : ''}</li>`).join('')}</ul>` : ''}`);
        for (const s of setsDe(h.slug))
            partes.push(`<h2>${esc(s.nome)}</h2><p>${esc(tr('Membros:'))} ${s.membros.map((m) => `<a href="${L(`/hamsters/${m}`)}">${esc(nomeDe(m))}</a>`).join(', ')}</p><ul>${s.niveis.map((n, i) => `<li>${esc(nivel(n, i))} ${esc(n.texto)}</li>`).join('')}</ul>`);
        partes.push(`<h2>${esc(tr('Como conseguir'))}</h2><p>${esc(h.origem)}</p>`);
        if (h.aviso) partes.push(`<p>${esc(tr('Ainda não confirmado:'))} ${esc(h.aviso)}</p>`);
        partes.push(`<p><a href="${L('/hamsters')}">${esc(tr('Todos os hamsters'))}</a></p>`);
        // Páginas de cada hamster ficam fora da busca (noindex e fora do sitemap): são curtas e
        // parecidas entre si, o que pesa na avaliação do AdSense. A vitrine continua indexada.
        page({ route: meta.path, title: meta.title, description: meta.description, lastmod: hamsterData.atualizadoEm, body: partes.join(''), noindex: true });
    }

    // Novidades: só entram no sitemap quando houver publicações.
    page({
        route: c.newsIndex.path,
        title: c.newsIndex.title,
        description: c.newsIndex.description,
        noindex: news.length === 0,
        body: `<h1>${esc(c.newsIndex.heading)}</h1>${blocksToHtml(c.newsIndex.blocks)}<ul>${news
            .map((n) => `<li><a href="${L(`/novidades/${n.slug}`)}">${esc(n.title)}</a></li>`)
            .join('')}</ul>`,
    });
    for (const n of news) {
        const meta = c.newsPostMeta(n);
        // Em inglês e espanhol, a notícia abre avisando que é uma tradução feita por IA.
        const aviso = n.aiTranslated ? `<aside><p>${esc(tr('Este texto é uma tradução gerada por IA a partir do texto original em português.'))}</p></aside>` : '';
        page({
            route: `/novidades/${n.slug}`,
            title: meta.title,
            description: meta.description,
            lastmod: n.date.slice(0, 10),
            body: `<h1>${esc(n.title)}</h1>${aviso}${blocksToHtml(n.blocks)}<p>${esc(tr('Texto do RK FOX baseado na publicação original do'))} <a href="${esc(n.sourceUrl)}" rel="noopener">${esc(tr('blog do RollerCoin'))}</a>.</p>`,
        });
    }

    return { c, blocksToHtml, nav };
};

const built = Object.fromEntries(LANGS.map((l) => [l, buildPages(l)]));

// Versões de uma rota nos idiomas em que ela existe.
const alternatesOf = (route) => {
    const base = stripLang(route);
    return LANGS.filter((l) => routesByLang[l].has(withLang(l, base))).map((l) => ({ lang: l, url: fullUrl(withLang(l, base)) }));
};

const render = ({ lang, route, title, description, body, nav, noindex = false, canonical, alternates = [] }) => {
    const info = LANG_INFO[lang];
    const url = fullUrl(canonical || route);
    const head = [
        `<title>${esc(title)}</title>`,
        `<meta name="description" content="${esc(description)}" />`,
        `<link rel="canonical" href="${esc(url)}" />`,
        `<meta property="og:title" content="${esc(title)}" />`,
        `<meta property="og:description" content="${esc(description)}" />`,
        `<meta property="og:url" content="${esc(url)}" />`,
        `<meta property="og:locale" content="${info.ogLocale}" />`,
        ...(alternates.length > 1
            ? [
                  ...alternates.map((a) => `<link rel="alternate" hreflang="${LANG_INFO[a.lang].hreflang}" href="${esc(a.url)}" />`),
                  ...alternates.filter((a) => a.lang === 'pt').map((a) => `<link rel="alternate" hreflang="x-default" href="${esc(a.url)}" />`),
              ]
            : []),
        noindex ? `<meta name="robots" content="noindex" />` : '',
    ]
        .filter(Boolean)
        .join('\n    ');

    let html = template
        .replace(/<html lang="[^"]*">/, `<html lang="${info.html}">`)
        .replace('href="/manifest.webmanifest"', `href="${info.manifest}"`)
        .replace(/<title>[\s\S]*?<\/title>/, '')
        .replace(/\s*<meta name="description"[^>]*>/, '')
        .replace(/\s*<link rel="canonical"[^>]*>/, '')
        .replace(/\s*<meta property="og:(title|description|url|locale)"[^>]*>/g, '')
        .replace('</head>', `    ${head}\n  </head>`);

    if (!html.includes('<div id="root"></div>')) throw new Error('index.html sem <div id="root"></div>');
    html = html.replace('<div id="root"></div>', `<div id="root"><main>${body}\n${nav}</main></div>`);
    return html;
};

const sitemap = [];
for (const p of pagesOut) {
    // O endereço alternativo do organizador e as páginas fora do Google não listam versões.
    const listed = p.inSitemap !== false && !p.noindex;
    const alternates = listed ? alternatesOf(p.route) : [];
    const file = p.route === '/' ? path.join(dist, 'index.html') : path.join(dist, p.route.slice(1), 'index.html');
    fs.mkdirSync(path.dirname(file), { recursive: true });
    fs.writeFileSync(file, render({ ...p, alternates }));
    if (listed) sitemap.push({ loc: fullUrl(p.route), lang: p.lang, lastmod: p.lastmod, alternates });
}

// 404: o GitHub Pages serve este arquivo para endereços que não existem.
// Ele carrega o app, que mostra a rota certa ou a página "não encontrada" no idioma do endereço.
const pt = built.pt;
fs.writeFileSync(
    path.join(dist, '404.html'),
    render({
        lang: 'pt',
        route: '/404-pagina',
        title: pt.c.notFound.title,
        description: pt.c.notFound.description,
        body: `<h1>${esc(pt.c.notFound.heading)}</h1>${pt.blocksToHtml(pt.c.notFound.blocks)}`,
        nav: pt.nav,
        noindex: true,
    })
);

// Endereços antigos que o Google ainda conhece: cada um leva para a página atual.
// O GitHub Pages não faz redirecionamento no servidor, então a página faz isso na hora.
const REDIRECTS = { '/impacto': '/whale' };
for (const [from, to] of Object.entries(REDIRECTS)) {
    const target = fullUrl(to);
    const file = path.join(dist, from.slice(1), 'index.html');
    fs.mkdirSync(path.dirname(file), { recursive: true });
    fs.writeFileSync(
        file,
        `<!DOCTYPE html>\n<html lang="pt-BR"><head><meta charset="UTF-8"><title>Redirecionando…</title>` +
            `<link rel="canonical" href="${esc(target)}"><meta http-equiv="refresh" content="0; url=${esc(target)}">` +
            `<script>location.replace(${JSON.stringify(target)});</script></head>` +
            `<body><p>Esta página mudou para <a href="${esc(target)}">${esc(target)}</a>.</p></body></html>\n`
    );
}

// sitemap.xml (cada página com as versões nos outros idiomas) e robots.txt
fs.writeFileSync(
    path.join(dist, 'sitemap.xml'),
    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${sitemap
        .map(
            (u) =>
                `  <url><loc>${esc(u.loc)}</loc>${u.lastmod ? `<lastmod>${u.lastmod}</lastmod>` : ''}${
                    u.alternates.length > 1
                        ? u.alternates.map((a) => `<xhtml:link rel="alternate" hreflang="${LANG_INFO[a.lang].hreflang}" href="${esc(a.url)}"/>`).join('')
                        : ''
                }</url>`
        )
        .join('\n')}\n</urlset>\n`
);
fs.writeFileSync(path.join(dist, 'robots.txt'), `User-agent: *\nAllow: /\n\nSitemap: ${SITE.url}/sitemap.xml\n`);

const per = LANGS.map((l) => `${l} ${sitemap.filter((u) => u.lang === l).length}`).join(', ');
console.log(`Pré-renderização: ${sitemap.length} páginas no sitemap (${per}).`);
