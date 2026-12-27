// Dados da vitrine de hamsters: lista, sets, glossário e crédito das imagens.
// Os dados do jogo ficam em content/hamsters.json (português).
// As traduções dos textos ficam em content/hamsters.en.json e content/hamsters.es.json.
import hamsterBase from '../content/hamsters.json';
import hamsterEn from '../content/hamsters.en.json';
import hamsterEs from '../content/hamsters.es.json';
// @ts-ignore - arquivo JS compartilhado com o script de pré-renderização
import { localizeHamsters } from '../content/content.js';
import { getLang, Lang } from '../components/i18n';

export type Mods = { relax?: number; tempo?: number; restRelay?: number; especial?: string };
// niveis: valor inicial e nos níveis 10, 20, 30, 40 e 50, mostrado no formato de modelo (ex.: "+{v}%")
export type BuildOption = { texto: string; modelo?: string; niveis?: number[]; mod?: Mods; modMax?: Mods };
export type HamsterInfo = {
    slug: string;
    nome: string;
    imagem?: string;
    geracao: number;
    vida: number;
    forca: number;
    sorte: number;
    max?: { vida: number; forca: number; sorte: number } | null;
    habilidades: { tipo: string; valor: string; texto: string }[];
    construtor?: { espaco: number; opcoes: BuildOption[] }[];
    ultimate?: { nome: string; carga: number | null; texto: string; niveis?: { pontos: number; efeito: string }[] } | null;
    mods: Mods;
    resumo: string;
    origem: string;
    aviso?: string;
};
export type HamsterSet = {
    id: string;
    nome: string;
    membros: string[];
    niveis: { qtd: number; texto: string }[];
    mods: Mods[];
    aviso?: string;
};
export type HamsterData = {
    atualizadoEm: string;
    imagens: { credito: string; fonte: string };
    geracoes: Record<string, string>;
    sets: HamsterSet[];
    hamsters: HamsterInfo[];
    glossario: { tipo: string; nome: string; texto: string }[];
};

const OVERLAYS: Record<Lang, unknown> = { pt: null, en: hamsterEn, es: hamsterEs };
const cache: Partial<Record<Lang, HamsterData>> = {};

// Dados com os textos no idioma pedido.
export const hamsterDataFor = (lang: Lang): HamsterData => {
    if (!cache[lang]) {
        const data = localizeHamsters(hamsterBase, OVERLAYS[lang]) as HamsterData;
        if (!data.imagens) data.imagens = { credito: 'Imagens: RollerCoin', fonte: 'https://rollercoin.com/blog/hamster-bestiary' };
        cache[lang] = data;
    }
    return cache[lang]!;
};

// Dados no idioma da página aberta.
export const hamsterData = (): HamsterData => hamsterDataFor(getLang());

export const hamsterBySlug = (slug: string) => hamsterData().hamsters.find((h) => h.slug === slug);
export const setsOf = (slug: string) => hamsterData().sets.filter((s) => s.membros.includes(slug));
export const totalStats = (h: Pick<HamsterInfo, 'vida' | 'forca' | 'sorte'>) => h.vida + h.forca + h.sorte;
