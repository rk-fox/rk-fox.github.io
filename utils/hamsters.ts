// Dados da vitrine de hamsters: lista, sets, glossário e crédito das imagens.
// Os dados do jogo ficam em content/hamsters.json.
import hamsterData from '../content/hamsters.json';

export type Mods = { relax?: number; tempo?: number; restRelay?: number; especial?: string };
export type BuildOption = { texto: string; mod?: Mods; modMax?: Mods };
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
    ultimate?: { nome: string; carga: number | null; texto: string } | null;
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

export const HAMSTERS = hamsterData.hamsters as HamsterInfo[];
export const CREDITO_IMAGENS: { credito: string; fonte: string } = (hamsterData as any).imagens || { credito: 'Imagens: RollerCoin', fonte: 'https://rollercoin.com/blog/hamster-bestiary' };
export const SETS = hamsterData.sets as HamsterSet[];
export const GLOSSARIO = hamsterData.glossario as { tipo: string; nome: string; texto: string }[];
export const GERACOES = hamsterData.geracoes as Record<string, string>;

export const hamsterBySlug = (slug: string) => HAMSTERS.find((h) => h.slug === slug);
export const setsOf = (slug: string) => SETS.filter((s) => s.membros.includes(slug));
export const totalStats = (h: Pick<HamsterInfo, 'vida' | 'forca' | 'sorte'>) => h.vida + h.forca + h.sorte;
