// Junta o conteúdo de cada idioma.
//   site.js     -> português (texto original)
//   site.en.js  -> inglês
//   site.es.js  -> espanhol
// Cada arquivo exporta as mesmas partes: home, tools, pages, guidesIndex, guides,
// newsIndex, notFound, hamstersIndex, hamsterMeta, newsPostMeta e eventMeta.
// Usado pelo React e pelo scripts/prerender.mjs.

import * as pt from './site.js';
import * as en from './site.en.js';
import * as es from './site.es.js';
import { LANGS } from './i18n.js';

export const CONTENT = { pt, en, es };

export const contentFor = (lang) => CONTENT[lang] || pt;

// Normaliza um caminho ("/farm/" -> "/farm").
export const normalizePath = (p) => {
    if (!p) return '/';
    const clean = p.replace(/\/+$/, '');
    return clean === '' ? '/' : clean;
};

// Notícias no idioma pedido.
// Em inglês e espanhol, cada notícia usa os campos "en" ou "es" de content/novidades.json
// (tradução feita por IA a partir do texto em português). Notícia sem tradução não aparece
// naquele idioma.
export const localizeNews = (news, lang) => {
    const list = (news || []).slice().sort((a, b) => b.date.localeCompare(a.date));
    if (lang === 'pt') return list.map((n) => ({ ...n, aiTranslated: false }));
    return list
        .filter((n) => n[lang] && n[lang].title && Array.isArray(n[lang].blocks))
        .map((n) => ({
            slug: n.slug,
            date: n.date,
            sourceUrl: n.sourceUrl,
            sourceTitle: n.sourceTitle,
            title: n[lang].title,
            description: n[lang].description || '',
            blocks: n[lang].blocks,
            aiTranslated: true,
        }));
};

// Hamsters no idioma pedido.
// base: content/hamsters.json (português). overlay: content/hamsters.en.json ou hamsters.es.json,
// que só trazem os textos traduzidos; números, nomes e imagens vêm sempre do arquivo base.
// Texto sem tradução continua em português.
// Níveis do hamster em que as opções do Construtor mudam de valor (1 = valor inicial).
export const NIVEIS_CONSTRUTOR = [1, 10, 20, 30, 40, 50];
export const valorNoNivel = (op, i, decimal = ',') => op.modelo.replace('{v}', String(op.niveis[i]).replace('.', decimal));
// Cada hora da duração original da expedição dá 1 ponto de carga: quantas expedições de cada duração enchem a carga.
export const expedicoesParaCarregar = (pontos) => [30, 24, 18, 12].map((horas) => ({ horas, vezes: Math.ceil(pontos / horas) }));
// Faixas de carga da Suprema. As comuns têm uma só; as sobrecarregadas, três.
export const faixasDeCarga = (ultimate) => ultimate?.niveis || (ultimate?.carga ? [{ pontos: ultimate.carga }] : []);

export const localizeHamsters = (base, overlay) => {
    if (!overlay) return base;
    const pick = (tr, orig) => (typeof tr === 'string' && tr.trim() ? tr : orig);
    const oh = overlay.hamsters || {};
    const os = overlay.sets || {};
    const og = overlay.glossario || {};
    return {
        ...base,
        imagens: base.imagens ? { ...base.imagens, credito: pick(overlay.imagens?.credito, base.imagens.credito) } : base.imagens,
        geracoes: Object.fromEntries(Object.entries(base.geracoes || {}).map(([k, v]) => [k, pick(overlay.geracoes?.[k], v)])),
        sets: (base.sets || []).map((s) => {
            const o = os[s.id] || {};
            return {
                ...s,
                nome: pick(o.nome, s.nome),
                niveis: s.niveis.map((n, i) => ({ ...n, texto: pick(o.niveis?.[i], n.texto) })),
                ...(s.aviso ? { aviso: pick(o.aviso, s.aviso) } : {}),
            };
        }),
        glossario: (base.glossario || []).map((g) => {
            const o = og[g.tipo] || {};
            return { ...g, nome: pick(o.nome, g.nome), texto: pick(o.texto, g.texto) };
        }),
        hamsters: (base.hamsters || []).map((h) => {
            const o = oh[h.slug] || {};
            const out = {
                ...h,
                resumo: pick(o.resumo, h.resumo),
                origem: pick(o.origem, h.origem),
                habilidades: h.habilidades.map((x, i) => ({ ...x, texto: pick(o.habilidades?.[i], x.texto) })),
            };
            if (h.aviso) out.aviso = pick(o.aviso, h.aviso);
            if (h.construtor)
                out.construtor = h.construtor.map((c, i) => ({
                    ...c,
                    opcoes: c.opcoes.map((op, j) => ({ ...op, texto: pick(o.construtor?.[i]?.[j], op.texto) })),
                }));
            if (h.ultimate)
                out.ultimate = { ...h.ultimate, nome: pick(o.ultimate?.nome, h.ultimate.nome), texto: pick(o.ultimate?.texto, h.ultimate.texto),
                    ...(h.ultimate.niveis ? { niveis: h.ultimate.niveis.map((n, i) => ({ ...n, efeito: pick(o.ultimate?.niveis?.[i], n.efeito) })) } : {}) };
            return out;
        }),
    };
};

// Título e descrição de uma rota (sem o prefixo de idioma), para o <head>.
export const findMeta = (lang, path, news = [], hamsters = []) => {
    const c = contentFor(lang);
    const p = normalizePath(path);
    if (p === '/') return c.home;
    if (p === '/room-organizer') return c.tools.find((t) => t.path === '/organizer');
    const all = [...c.tools, ...c.pages, c.guidesIndex, ...c.guides, c.newsIndex];
    const hit = all.find((x) => x.path === p);
    if (hit) return hit;
    if (p === c.hamstersIndex.path) return c.hamstersIndex;
    const h = hamsters.find((x) => `/hamsters/${x.slug}` === p);
    if (h) return c.hamsterMeta(h);
    const n = localizeNews(news, lang).find((x) => `/novidades/${x.slug}` === p);
    if (n) return c.newsPostMeta(n);
    if (p === '/event') return c.eventMeta;
    return null;
};

export { LANGS };
