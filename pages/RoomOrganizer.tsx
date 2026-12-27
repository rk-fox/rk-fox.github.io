import React, { useState, useEffect, useMemo, useRef } from 'react';
import { t, getLang, locale, decSep } from '../components/i18n';
import {
    SheetMinerTier,
    SheetMinerData,
    useSheetDatabase,
    isMinerSellable,
    findSheetMiner,
    isSellableStatus
} from '../utils/sheetDatabase';
import { SheetStatusNotice } from '../components/SheetStatusNotice';
import { buildRoomWorkbook, PlanRack } from '../utils/roomWorkbook';
import { AccountPower, accountTotals, splitAccountPower } from '../utils/accountPower';

export type { SheetMinerTier, SheetMinerData };
import {
    LayoutGrid,
    Package,
    Trash2,
    Search,
    ArrowUpDown,
    RotateCcw,
    CheckSquare,
    Square,
    Calculator,
    TrendingUp,
    TrendingDown,
    Zap,
    Award,
    Sparkles,
    Info,
    Download,
    Upload,
    Copy,
    Check,
    RefreshCw,
    Lock,
    ShoppingBag,
    Grid3X3,
    AlertCircle,
    CheckCircle2,
    AlertTriangle,
    FileSpreadsheet,
    FileText,
    MapPin,
    X,
    Wand2
} from 'lucide-react';
// @ts-ignore - tetos das ligas compartilhados com o guia de ligas
import { leagueCapTiers, leagueNameIn, LEAGUES } from '../content/ligas.js';

export interface OrganizerMiner {
    id: string; // ID único da instância
    miner_id?: string; // ID RollerCoin se disponível
    name: string;
    level: number; // 0 = básico/comum, 1 = incomum/I, 2 = raro/II, 3 = épico/III, etc.
    size: number; // 1 ou 2 células
    power: number; // Em GH/s
    bonus_percent: number; // Bônus individual %
    filename: string;
    canBeSold?: boolean;
    source: 'room' | 'inventory' | 'custom';
    quantity?: number;
    isFirstInRoom?: boolean; // Se fornece bônus ativo na sala
    activeBonus?: number;
    realPower?: number;
    marginalImpact?: number; // Impacto real na conta (GH/s)
    rack_info?: string;
    hasEstimatedLevel?: boolean; // Nível estimado via parser (não catalogado na planilha)
    isLegacyStar?: boolean; // Minerador antigo de nível único com badge de estrela
    room_level?: number;
    rack_x?: number;
    rack_y?: number;
    rack_id?: string;
    shelf?: number; // prateleira dentro do rack
    location_label?: string;
}

// SheetMinerTier & SheetMinerData imported from utils/sheetDatabase

export type SalaSortOption =
    | 'real_power_desc'
    | 'real_power_asc'
    | 'mais_poder_menos_bonus'
    | 'mais_bonus_menos_poder'
    | 'power_desc'
    | 'power_asc'
    | 'bonus_desc'
    | 'bonus_asc'
    | 'name_asc';

export type InvSortOption = SalaSortOption;

export type AutoOptimizationTarget = 'power' | 'real_power';

export interface LeagueCapTier {
    name: string;
    numeral: string;
    value: string;
    display: string;
    unit: 'PH' | 'EH' | 'ZH';
    tooltip: string;
}

export interface LeagueCapPreset {
    id: string;
    leagueName: string;
    badgeBg: string;
    containerBg: string;
    activeBtn: string;
    idleBtn: string;
    tiers: LeagueCapTier[];
}

export const LEAGUE_CAP_PRESETS: LeagueCapPreset[] = [
    {
        id: 'bronze',
        leagueName: 'Bronze',
        badgeBg: 'bg-amber-900/15 text-amber-800 dark:text-amber-300 border-amber-700/40',
        containerBg: 'bg-amber-950/5 dark:bg-amber-950/25 border-amber-800/25 dark:border-amber-800/40',
        activeBtn: 'bg-gradient-to-r from-amber-700 to-amber-600 text-white shadow-xs ring-1 ring-amber-400 font-black',
        idleBtn: 'bg-white/90 dark:bg-amber-950/30 text-amber-900 dark:text-amber-200 border-amber-300/60 dark:border-amber-800/60 hover:bg-amber-100/70 dark:hover:bg-amber-900/40',
        tiers: leagueCapTiers('bronze') as LeagueCapTier[]
    },
    {
        id: 'prata',
        leagueName: 'Prata',
        badgeBg: 'bg-slate-200/80 dark:bg-slate-700/60 text-slate-700 dark:text-slate-200 border-slate-400/50 dark:border-slate-600',
        containerBg: 'bg-slate-100/60 dark:bg-slate-800/30 border-slate-300/70 dark:border-slate-700/50',
        activeBtn: 'bg-gradient-to-r from-slate-600 to-slate-500 text-white shadow-xs ring-1 ring-slate-300 font-black',
        idleBtn: 'bg-white/90 dark:bg-slate-800/70 text-slate-700 dark:text-slate-200 border-slate-300 dark:border-slate-600 hover:bg-slate-200/60 dark:hover:bg-slate-700/70',
        tiers: leagueCapTiers('prata') as LeagueCapTier[]
    },
    {
        id: 'ouro',
        leagueName: 'Ouro',
        badgeBg: 'bg-yellow-500/20 text-yellow-800 dark:text-yellow-300 border-yellow-500/40',
        containerBg: 'bg-yellow-500/5 dark:bg-yellow-950/20 border-yellow-500/25 dark:border-yellow-700/30',
        activeBtn: 'bg-gradient-to-r from-yellow-500 to-amber-500 text-slate-950 shadow-xs ring-1 ring-yellow-300 font-black',
        idleBtn: 'bg-white/90 dark:bg-yellow-950/30 text-yellow-900 dark:text-yellow-200 border-yellow-400/60 dark:border-yellow-800/60 hover:bg-yellow-100/70 dark:hover:bg-yellow-900/40',
        tiers: leagueCapTiers('ouro') as LeagueCapTier[]
    },
    {
        id: 'platina',
        leagueName: 'Platina',
        badgeBg: 'bg-cyan-100/80 dark:bg-cyan-950/40 text-cyan-800 dark:text-cyan-200 border-cyan-300/70 dark:border-cyan-700/60',
        containerBg: 'bg-cyan-50/50 dark:bg-cyan-950/20 border-cyan-200/60 dark:border-cyan-800/30',
        activeBtn: 'bg-gradient-to-r from-cyan-600 to-slate-600 text-white shadow-xs ring-1 ring-cyan-300 font-black',
        idleBtn: 'bg-white/90 dark:bg-slate-800/60 text-cyan-900 dark:text-cyan-200 border-cyan-300/60 dark:border-cyan-800/60 hover:bg-cyan-100/60 dark:hover:bg-cyan-900/30',
        tiers: leagueCapTiers('platina') as LeagueCapTier[]
    },
    {
        id: 'diamante',
        leagueName: 'Diamante',
        badgeBg: 'bg-sky-500/15 text-sky-800 dark:text-sky-300 border-sky-400/40',
        containerBg: 'bg-sky-500/5 dark:bg-sky-950/20 border-sky-400/25 dark:border-sky-700/30',
        activeBtn: 'bg-gradient-to-r from-sky-500 to-cyan-500 text-slate-950 shadow-xs ring-1 ring-sky-300 font-black',
        idleBtn: 'bg-white/90 dark:bg-sky-950/30 text-sky-900 dark:text-sky-200 border-sky-300/60 dark:border-sky-800/60 hover:bg-sky-100/60 dark:hover:bg-sky-900/40',
        tiers: leagueCapTiers('diamante') as LeagueCapTier[]
    },
    {
        id: 'titan',
        leagueName: 'Titan',
        badgeBg: 'bg-rose-500/15 text-rose-800 dark:text-rose-300 border-rose-500/40',
        containerBg: 'bg-rose-500/5 dark:bg-rose-950/20 border-rose-500/25 dark:border-rose-700/30',
        activeBtn: 'bg-gradient-to-r from-rose-600 to-orange-500 text-white shadow-xs ring-1 ring-rose-300 font-black',
        idleBtn: 'bg-white/90 dark:bg-rose-950/30 text-rose-900 dark:text-rose-200 border-rose-300/60 dark:border-rose-800/60 hover:bg-rose-100/60 dark:hover:bg-rose-900/40',
        tiers: leagueCapTiers('titan') as LeagueCapTier[]
    },
    {
        id: 'esmeralda',
        leagueName: 'Esmeralda',
        badgeBg: 'bg-emerald-500/15 text-emerald-800 dark:text-emerald-300 border-emerald-500/40',
        containerBg: 'bg-emerald-500/5 dark:bg-emerald-950/20 border-emerald-500/25 dark:border-emerald-700/30',
        activeBtn: 'bg-gradient-to-r from-emerald-600 to-teal-500 text-white shadow-xs ring-1 ring-emerald-300 font-black',
        idleBtn: 'bg-white/90 dark:bg-emerald-950/30 text-emerald-900 dark:text-emerald-200 border-emerald-300/60 dark:border-emerald-800/60 hover:bg-emerald-100/60 dark:hover:bg-emerald-900/40',
        tiers: leagueCapTiers('esmeralda') as LeagueCapTier[]
    }
];

// Nome da liga e valores dos tetos no idioma da página.
const localizedPreset = (p: LeagueCapPreset): LeagueCapPreset => {
    const league = LEAGUES.find((l: any) => l.id === p.id);
    return {
        ...p,
        leagueName: league ? leagueNameIn(league, getLang()) : p.leagueName,
        tiers: leagueCapTiers(p.id, getLang()) as LeagueCapTier[]
    };
};

export const resolveLeagueCap = (leagueInput: any): { value: string; unit: 'GH' | 'TH' | 'PH' | 'EH' | 'ZH'; tierName: string } | null => {
    if (!leagueInput) return null;
    let raw = '';
    if (typeof leagueInput === 'string') {
        raw = leagueInput;
    } else if (leagueInput?.title) {
        if (typeof leagueInput.title === 'string') {
            raw = leagueInput.title;
        } else if (typeof leagueInput.title === 'object') {
            raw = leagueInput.title.en || leagueInput.title.pt || leagueInput.title.es || Object.values(leagueInput.title)[0] || '';
        }
    } else if (leagueInput?.name) {
        raw = String(leagueInput.name);
    }

    if (!raw) return null;
    const str = raw.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim();

    let leaguePresetId = '';
    if (str.includes('bronze')) leaguePresetId = 'bronze';
    else if (str.includes('prata') || str.includes('silver') || str.includes('plata')) leaguePresetId = 'prata';
    else if (str.includes('ouro') || str.includes('gold') || str.includes('oro')) leaguePresetId = 'ouro';
    else if (str.includes('platina') || str.includes('platinum')) leaguePresetId = 'platina';
    else if (str.includes('diamante') || str.includes('diamond')) leaguePresetId = 'diamante';
    else if (str.includes('titan') || str.includes('tita')) leaguePresetId = 'titan';
    else if (str.includes('esmeralda') || str.includes('emerald')) leaguePresetId = 'esmeralda';
    else if (str.includes('lenda') || str.includes('legend') || str.includes('leyenda')) leaguePresetId = 'esmeralda';

    if (!leaguePresetId) return null;

    const basePreset = LEAGUE_CAP_PRESETS.find(p => p.id === leaguePresetId);
    const preset = basePreset ? localizedPreset(basePreset) : undefined;
    if (!preset || !preset.tiers || preset.tiers.length === 0) return null;

    let tierIndex = 0; // 0 = I, 1 = II, 2 = III
    if (str.includes('lenda') || str.includes('legend') || str.includes('leyenda')) {
        tierIndex = 2; // Teto pré-lenda (Esmeralda III)
    } else if (/\b(iii|3)\b/.test(str) || str.endsWith('3') || str.includes('_3')) {
        tierIndex = 2;
    } else if (/\b(ii|2)\b/.test(str) || str.endsWith('2') || str.includes('_2')) {
        tierIndex = 1;
    } else if (/\b(i|1)\b/.test(str) || str.endsWith('1') || str.includes('_1')) {
        tierIndex = 0;
    }

    const tier = preset.tiers[tierIndex] || preset.tiers[0];
    return {
        value: tier.display,
        unit: tier.unit,
        tierName: `${preset.leagueName} ${tier.numeral}`
    };
};

// ============================================================================
// OTIMIZADOR DE SALA (Força e Auto Real) com teto rígido de poder real
//  - 'power'     : sem teto, maximiza o PODER BRUTO por células.
//                  Com teto, maximiza o PODER BRUTO entre as salas que ENCOSTAM no teto (>= 99,99% dele).
//                  Se a sala de maior bruto fica abaixo do teto, troca o mínimo de bruto por bônus até chegar lá.
//                  Se nem assim dá para chegar, fica o mais perto possível do teto SEM baixar o bruto da sala atual
//                  (opts.current = quantos itens do começo do pool são a sala atual).
//                  Quando o bruto é limitado pelo teto, devolve também a cota superior.
//  - 'real_power': maximiza o PODER REAL (teto opcional)
// Regras do jogo: o bônus de uma máquina só conta 1x (mesmo nome, poder, bônus e tamanho).
// Cópias repetidas e máquinas com 0% de bônus só somam poder bruto.
// ============================================================================
export interface OptimizerItem {
    size: number;
    power: number;
    bonus_percent: number;
}

export interface OptimizerResult {
    inRoom: number[];   // índices do pool que ficam na sala
    leftover: number[]; // índices do pool que sobram
    cells: number;
    bruto: number;
    bonus: number;
    real: number;
    upper?: number;     // cota superior do poder bruto (só no modo 'power' com teto): nenhuma sala passa disso
}

export async function optimizeRoomSelection<T extends OptimizerItem>(
    pool: T[],
    keyOf: (m: T) => string,
    capacity: number,
    setBonus: number,
    kind: 'power' | 'real_power',
    ceiling?: number,
    opts: { moves?: number; restarts?: number; maxMs?: number; seed?: number; t0?: number; t1?: number; current?: number; onProgress?: (pct: number) => void } = {}
): Promise<OptimizerResult> {
    // 1) Agrupa cópias iguais: o que importa é quantas cópias de cada tipo entram
    type Type = { size: 1 | 2; power: number; bonus: number; items: number[] };
    const map = new Map<string, Type>();
    pool.forEach((m, idx) => {
        const k = keyOf(m);
        let t = map.get(k);
        if (!t) {
            t = { size: m.size === 1 ? 1 : 2, power: m.power, bonus: m.bonus_percent, items: [] };
            map.set(k, t);
        }
        t.items.push(idx);
    });
    const types = Array.from(map.values());
    const n = types.length;
    // Teto estritamente rígido (com uma margem ínfima contra erro de ponto flutuante)
    const cap = ceiling && ceiling > 0 ? ceiling * (1 - 1e-12) : Infinity;

    // Força com teto: a sala precisa encostar no teto. Abaixo do piso, cada fração que falta pesa muito mais
    // que qualquer ganho de bruto; do piso para cima, só o bruto conta.
    const floor = kind === 'power' && cap !== Infinity ? cap * 0.9999 : 0;
    let floorWeight = 0;
    let currentP = 0;
    const currentRoom = new Array(n).fill(0) as number[];
    if (floor && opts.current) {
        types.forEach((t, i) => t.items.forEach(idx => {
            if (idx < opts.current!) { currentRoom[i]++; currentP += t.power; }
        }));
        const bonus = types.reduce((a, t, i) => a + (currentRoom[i] ? t.bonus : 0), setBonus);
        if (currentP * (1 + bonus / 100) > cap) currentP = 0; // sala atual acima do teto não serve de referência
    }
    const valueOf = (P: number, real: number) => {
        if (kind !== 'power') return real;
        if (!floor) return P;
        // Longe do teto, perder bruto em relação à sala atual pesa mais que qualquer ganho (o +40 só mantém o valor positivo)
        const lost = real < floor && P < currentP ? (currentP - P) / currentP : 0;
        return P + floorWeight * (Math.min(1, real / floor) + 40 * (1 - lost));
    };

    // Progresso (0-100) e cessão de tempo à tela. Isto NÃO altera nenhuma conta nem o resultado.
    let progress = 0;
    let lastYield = Date.now();
    const report = (pct: number) => { progress = Math.max(progress, Math.min(100, pct)); };
    const tick = async (force = false) => {
        if (force || Date.now() - lastYield > 40) {
            opts.onProgress?.(progress);
            await new Promise<void>(r => setTimeout(r, 0));
            lastYield = Date.now();
        }
    };

    const evalC = (c: ArrayLike<number>) => {
        let P = 0, B = setBonus, cells = 0;
        for (let i = 0; i < n; i++) {
            if (!c[i]) continue;
            P += c[i] * types[i].power;
            B += types[i].bonus;
            cells += c[i] * types[i].size;
        }
        const real = P * (1 + B / 100);
        const ok = cells <= capacity && real <= cap;
        return { P, B, cells, real, ok, value: valueOf(P, real) };
    };

    // 2) Montagens de partida
    // 2a) bônus fixo: o teto vira um limite de poder bruto; enche por densidade
    const solveFixed = (allowed: boolean[], limitP: number): number[] => {
        const c: number[] = new Array(n).fill(0);
        const all: { p: number; s: number; i: number }[] = [];
        for (let i = 0; i < n; i++) {
            if (!allowed[i]) continue;
            for (let k = 0; k < types[i].items.length; k++) all.push({ p: types[i].power, s: types[i].size, i });
        }
        all.sort((a, b) => b.p / b.s - a.p / a.s);
        let cells = 0, P = 0;
        for (const it of all) {
            if (cells + it.s > capacity || P + it.p > limitP) continue;
            c[it.i]++; cells += it.s; P += it.p;
        }
        return c;
    };

    // 2b) mochila linearizada: valor = poder + λ·bônus (exata para tamanhos 1 e 2)
    const solveLambda = (lambda: number): number[] => {
        const one: [number, number][] = [], two: [number, number][] = [];
        types.forEach((t, i) => t.items.forEach((_, k) =>
            (t.size === 1 ? one : two).push([t.power + (k === 0 ? lambda * t.bonus : 0), i])));
        one.sort((a, b) => b[0] - a[0]);
        two.sort((a, b) => b[0] - a[0]);
        const pre = [0];
        one.forEach(x => pre.push(pre[pre.length - 1] + x[0]));
        let best = -1, k2 = 0, sum2 = 0;
        for (let k = 0; k <= two.length && 2 * k <= capacity; k++) {
            if (k) sum2 += two[k - 1][0];
            const v = sum2 + pre[Math.min(one.length, capacity - 2 * k)];
            if (v > best) { best = v; k2 = k; }
        }
        const c: number[] = new Array(n).fill(0);
        two.slice(0, k2).forEach(x => c[x[1]]++);
        one.slice(0, capacity - 2 * k2).forEach(x => c[x[1]]++);
        return c;
    };

    if (floor) floorWeight = 20 * evalC(solveLambda(0)).P;

    const starts: number[][] = currentP > 0 ? [currentRoom.slice()] : [];
    const byBonus = types.map((_, i) => i)
        .sort((a, b) => types[b].bonus / types[b].size - types[a].bonus / types[a].size);
    const steps = Math.min(n, 60);
    for (let s = 0; s <= steps; s++) {
        const allowedBonus = new Set(byBonus.slice(0, Math.round((s / Math.max(1, steps)) * n)));
        const allowed = types.map((t, i) => t.bonus === 0 || allowedBonus.has(i));
        let B = setBonus;
        allowed.forEach((a, i) => { if (a) B += types[i].bonus; });
        const limit = cap === Infinity ? Infinity : cap / (1 + B / 100);
        starts.push(solveFixed(allowed, limit));
        starts.push(solveFixed(allowed, Infinity));
    }
    const totalP = types.reduce((a, t) => a + t.power * t.items.length, 0);
    starts.push(solveLambda(0));
    for (let s = 0; s <= 120; s++) starts.push(solveLambda(totalP * Math.pow(10, -6 + (6 * s) / 120)));
    if (floor) {
        // Menor peso de bônus que alcança o piso: é a troca mais barata de bruto por bônus
        let lo = 0, hi = totalP;
        for (let s = 0; s < 60; s++) {
            const mid = (lo + hi) / 2, c = solveLambda(mid);
            starts.push(c);
            if (evalC(c).real >= floor) hi = mid; else lo = mid;
        }
    }

    // 3) Refino por trocas: adicionar, remover, 1x1, 1 por 2, 2 por 1, 2 por 2 (avaliação incremental)
    const improve = async (c: number[], stage?: [number, number]) => {
        for (let iter = 0; iter < 4000; iter++) {
            if (stage) report(stage[0] + (stage[1] - stage[0]) * (1 - Math.exp(-iter / 40)));
            await tick();
            const cur = evalC(c);
            let best = cur.ok ? cur.value : -Infinity;
            let move: [number[], number[]] | null = null;

            const test = (out: number[], inn: number[]) => {
                let valid = true, P = cur.P, B = cur.B, cells = cur.cells;
                for (const i of out) {
                    c[i]--; P -= types[i].power; cells -= types[i].size;
                    if (c[i] < 0) valid = false;
                    if (c[i] === 0) B -= types[i].bonus;
                }
                for (const i of inn) {
                    if (c[i] === 0) B += types[i].bonus;
                    c[i]++; P += types[i].power; cells += types[i].size;
                    if (c[i] > types[i].items.length) valid = false;
                }
                for (const i of inn) c[i]--;
                for (const i of out) c[i]++;
                if (!valid || cells > capacity) return;
                const real = P * (1 + B / 100);
                if (real > cap) return;
                const v = valueOf(P, real);
                if (v > best * (1 + 1e-12)) { best = v; move = [out, inn]; }
            };

            const have: number[] = [], free: number[] = [];
            for (let i = 0; i < n; i++) {
                if (c[i] > 0) have.push(i);
                if (c[i] < types[i].items.length) free.push(i);
            }
            for (const i of free) test([], [i]);
            for (const o of have) test([o], []);
            for (const o of have) for (const i of free) if (o !== i) test([o], [i]);

            const dens = (i: number) => types[i].power / types[i].size;
            const K = n > 100 ? 12 : 30;
            const topFree = free.slice().sort((a, b) => dens(b) - dens(a)).slice(0, K);
            const lowHave = have.slice().sort((a, b) => dens(a) - dens(b)).slice(0, K);
            for (const o of have) for (const a of topFree) for (const b of topFree) test([o], [a, b]);
            for (const i of topFree) for (const a of lowHave) for (const b of lowHave) test([a, b], [i]);
            for (const o1 of lowHave) for (const o2 of lowHave) for (const i of topFree) test([o1, o2], [i, i]);
            for (const o1 of lowHave) for (const o2 of lowHave) for (const a of topFree) for (const b of topFree) test([o1, o2], [a, b]);

            if (!move) break;
            const [out, inn] = move as [number[], number[]];
            out.forEach(i => c[i]--);
            inn.forEach(i => c[i]++);
        }
        return c;
    };

    const scored = starts.map(c => ({ c, e: evalC(c) })).filter(x => x.e.ok)
        .sort((a, b) => b.e.value - a.e.value);
    const seen = new Set<string>();
    const top: number[][] = [];
    for (const x of scored) {
        const k = x.c.join(',');
        if (!seen.has(k)) { seen.add(k); top.push(x.c.slice()); }
        if (top.length >= 4) break;
    }
    if (top.length === 0) top.push(new Array(n).fill(0));

    // 2c) PODER BRUTO COM TETO: busca por tipo inteiro (pacote com todas as cópias) e cota superior.
    //     Aqui o bônus é CUSTO: cada 1% a mais reduz o bruto permitido (bruto <= teto / (1 + bônus)).
    //     Como só a 1ª cópia paga o bônus, a decisão certa é por tipo ("entra com todas as cópias ou
    //     fica fora"), e não cópia a cópia.
    //     a) relaxação lagrangiana: preço λ por 1% de bônus e μ por célula => cota superior do bruto;
    //     b) ramificação e poda: só testa os desvios da relaxação que ainda poderiam bater o recorde.
    const solveCapped = async (starts: number[][]): Promise<{ c: number[]; upper: number }> => {
        const maxCopies = types.map(t => Math.min(t.items.length, Math.floor(capacity / t.size)));
        const paying: number[] = []; // tipos com bônus (os de 0% entram de graça se houver célula)
        for (let i = 0; i < n; i++) if (types[i].bonus > 0) paying.push(i);
        const byDensity = types.map((_, i) => i).sort((a, b) => types[b].power / types[b].size - types[a].power / types[a].size);
        const maxPowerAt = (B: number) => cap / (1 + (setBonus + B) / 100);     // bruto permitido com bônus B
        const maxBonusAt = (P: number) => 100 * (cap / P - 1) - setBonus;       // bônus permitido com bruto P

        // Enche a sala usando só os tipos permitidos, do mais denso ao menos denso, sem passar do teto
        const fill = (use: Uint8Array): { c: Int32Array; P: number } => {
            let B = 0;
            for (const i of paying) if (use[i]) B += types[i].bonus;
            const limit = maxPowerAt(B) * (1 - 1e-13);
            const c = new Int32Array(n);
            let P = 0, room = capacity;
            for (const i of byDensity) {
                if (room <= 0) break;
                const t = types[i];
                if (t.power <= 0 || (t.bonus > 0 && !use[i])) continue;
                const k = Math.min(maxCopies[i], Math.floor(room / t.size), Math.floor((limit - P) / t.power));
                if (k > 0) { c[i] = k; P += k * t.power; room -= k * t.size; }
            }
            return { c, P };
        };

        // Cota superior L(β, λ, μ): vale para qualquer sala com bônus <= β
        const packageValue = (i: number, mu: number) => maxCopies[i] * Math.max(0, types[i].power - mu * types[i].size);
        const boundAt = (beta: number, mu: number): { L: number; lambda: number } => {
            let L = mu * capacity, left = beta, lambda = 0;
            const list: { v: number; b: number }[] = [];
            for (let i = 0; i < n; i++) {
                const v = packageValue(i, mu);
                if (v <= 0) continue;
                if (types[i].bonus > 0) list.push({ v, b: types[i].bonus }); else L += v;
            }
            list.sort((x, y) => y.v / y.b - x.v / x.b);
            for (const x of list) {
                if (x.b <= left) { L += x.v; left -= x.b; }
                else { lambda = x.v / x.b; L += lambda * left; break; }
            }
            return { L, lambda };
        };
        const maxDensity = byDensity.length ? types[byDensity[0]].power / types[byDensity[0]].size : 0;
        const tightest = (beta: number): { L: number; lambda: number; mu: number } => {
            let lo = 0, hi = maxDensity;
            for (let k = 0; k < 45; k++) {
                const a = lo + (hi - lo) / 3, b = hi - (hi - lo) / 3;
                if (boundAt(beta, a).L <= boundAt(beta, b).L) hi = b; else lo = a;
            }
            const mu = (lo + hi) / 2, atMu = boundAt(beta, mu), atZero = boundAt(beta, 0);
            return atZero.L <= atMu.L ? { ...atZero, mu: 0 } : { ...atMu, mu };
        };

        // O melhor bruto possível está onde a cota (cresce com o bônus) cruza o teto (cai com o bônus)
        const allBonus = paying.reduce((a, i) => a + types[i].bonus, 0);
        let bLo = 0, bHi = allBonus;
        for (let k = 0; k < 40; k++) {
            const m = (bLo + bHi) / 2;
            if (tightest(m).L <= maxPowerAt(m)) bLo = m; else bHi = m;
            if ((k & 3) === 0) { report(5 + (10 * k) / 40); await tick(); }
        }
        const upper = Math.min(tightest(bHi).L, maxPowerAt(bLo));

        let best = starts[0]?.slice() ?? new Array(n).fill(0), bestP = 0;
        const consider = (c: ArrayLike<number>) => {
            const e = evalC(c);
            if (e.ok && e.P > bestP * (1 + 1e-13)) { best = Array.from(c); bestP = e.P; }
        };
        starts.forEach(consider);

        // Partidas: a própria relaxação, para vários orçamentos de bônus ao redor do cruzamento
        for (let k = -40; k <= 40; k++) {
            const beta = Math.max(0, bLo * (1 + k / 200));
            const { lambda, mu } = tightest(beta);
            const use = new Uint8Array(n);
            for (const i of paying) if (packageValue(i, mu) > lambda * types[i].bonus) use[i] = 1;
            consider(fill(use).c);
            await tick();
        }
        best = await improve(best, [15, 20]);
        bestP = evalC(best).P;

        const deadline = Date.now() + (opts.maxMs ?? 20000);
        let seed = opts.seed ?? 123456789;
        const rand = () => { seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0; return seed / 4294967296; };
        // Ramificação e poda. Desviar da relaxação custa |r_i|, e bônus não usado custa λ por 1%.
        // Se o custo somado passa da distância entre a cota e o recorde, nada abaixo pode ganhar.
        const branch = async (maxNodes: number, from: number, to: number): Promise<boolean> => {
            for (let round = 0; round < 12 && bestP < upper * (1 - 1e-9); round++) {
                const beta = Math.min(allBonus, maxBonusAt(bestP));
                const { L, lambda, mu } = tightest(beta);
                const gap0 = L - bestP;
                if (gap0 <= bestP * 1e-9) break;
                const use = new Uint8Array(n);
                let B0 = 0;
                const core: { i: number; cost: number; dB: number }[] = [];
                for (const i of paying) {
                    const r = packageValue(i, mu) - lambda * types[i].bonus;
                    if (r > 0) { use[i] = 1; B0 += types[i].bonus; }
                    if (Math.abs(r) <= gap0 && packageValue(i, mu) >= bestP * 2e-4) core.push({ i, cost: Math.abs(r), dB: r > 0 ? -types[i].bonus : types[i].bonus });
                }
                core.sort((a, b) => b.cost - a.cost); // desvios caros primeiro: poda mais cedo
                const m = core.length;
                const canUp = new Float64Array(m + 1), canDown = new Float64Array(m + 1);
                for (let k = m - 1; k >= 0; k--) {
                    canUp[k] = canUp[k + 1] + Math.max(0, core[k].dB);
                    canDown[k] = canDown[k + 1] + Math.min(0, core[k].dB);
                }
                const before = bestP;
                let nodes = 0, stopped = false;
                // pilha explícita: em cada nível, 0 = seguir a relaxação, 1 = desviar, 2 = voltar
                const state = new Uint8Array(m + 1), pen = new Float64Array(m + 1), bon = new Float64Array(m + 1);
                bon[0] = B0;
                let d = 0;
                const viable = (k: number) => {
                    const slackLow = beta - (bon[k] + canUp[k]);                 // bônus que sobra no melhor caso
                    if (bon[k] + canDown[k] > beta + 1e-9) return false;
                    return pen[k] + lambda * Math.max(0, slackLow) < L - bestP * (1 + 1e-10);
                };
                if (viable(0)) while (d >= 0) {
                    if ((++nodes & 16383) === 0) {
                        report(from + (to - from) * Math.min(1, nodes / maxNodes));
                        await tick();
                        if (nodes > maxNodes || Date.now() > deadline) { stopped = true; break; }
                    }
                    if (d === m) {
                        const f = fill(use);
                        if (f.P > bestP * (1 + 1e-13)) consider(f.c);
                        d--; continue;
                    }
                    const s = state[d];
                    if (s === 2) { use[core[d].i] ^= 1; state[d] = 0; d--; continue; }
                    state[d] = s + 1;
                    if (s === 0) { pen[d + 1] = pen[d]; bon[d + 1] = bon[d]; }
                    else { use[core[d].i] ^= 1; pen[d + 1] = pen[d] + core[d].cost; bon[d + 1] = bon[d] + core[d].dB; }
                    if (viable(d + 1)) { d++; state[d] = 0; }
                }
                if (bestP > before * (1 + 1e-13)) { best = await improve(best); bestP = evalC(best).P; }
                if (stopped) return false;
                if (bestP <= before * (1 + 1e-13)) return true;
            }
            return true;
        };
        if (!(await branch(400_000, 20, 35))) {
            // Busca local em cima do CONJUNTO de tipos: liga/desliga 1 ou 2 tipos por vez e enche de novo.
            // Número fixo de chacoalhadas e semente fixa => mesmo resultado em qualquer computador.
            const { lambda, mu } = tightest(bLo);
            const cost = (i: number) => Math.abs(packageValue(i, mu) - lambda * types[i].bonus);
            const ratio = (i: number) => Math.abs(Math.log(Math.max(1e-9, packageValue(i, mu)) / Math.max(1e-9, lambda * types[i].bonus)));
            const heavy = paying.filter(i => packageValue(i, mu) >= bestP * 1e-3).sort((a, b) => ratio(a) - ratio(b)).slice(0, 45);
            const light = paying.filter(i => !heavy.includes(i)).sort((a, b) => cost(a) - cost(b)).slice(0, 70 - heavy.length);
            const near = [...heavy, ...light];
            const climb = async (use: Uint8Array, start: number): Promise<number> => {
                let P = start, better = near.length > 0;
                while (better && Date.now() < deadline) {
                    better = false;
                    await tick();
                    for (let x = 0; x < near.length; x++) {
                        use[near[x]] ^= 1;
                        let p = fill(use).P;
                        if (p > P * (1 + 1e-13)) { P = p; better = true; continue; }
                        let kept = false;
                        for (let y = x + 1; y < near.length; y++) {
                            use[near[y]] ^= 1;
                            p = fill(use).P;
                            if (p > P * (1 + 1e-13)) { P = p; better = true; kept = true; break; }
                            use[near[y]] ^= 1;
                        }
                        if (!kept) use[near[x]] ^= 1;
                    }
                }
                return P;
            };
            const cur = new Uint8Array(n);
            for (const i of paying) if (best[i] > 0) cur[i] = 1;
            let curP = await climb(cur, fill(cur).P);
            consider(fill(cur).c);
            const kicks = 12;
            for (let k = 0; k < kicks && Date.now() < deadline && bestP < upper * (1 - 1e-6); k++) {
                report(35 + (35 * k) / kicks);
                const t = cur.slice();
                for (let j = 0; j < 4 && near.length; j++) t[near[Math.floor(rand() * near.length)]] ^= 1;
                const p = await climb(t, fill(t).P);
                if (p >= curP) { cur.set(t); curP = p; consider(fill(cur).c); }
            }

            best = await improve(best, [70, 75]);
            bestP = evalC(best).P;
            await branch(2_000_000, 75, 97);
        }
        return { c: best, upper };
    };

    report(5);
    await tick(true);
    // Poder bruto com teto e mais de 40 tipos: usa a busca por tipo inteiro, que também devolve a cota
    // superior. Se o resultado já encosta na cota, não há o que melhorar e o recozimento é dispensado.
    const capped = kind === 'power' && cap !== Infinity && n > 40 ? await solveCapped(top) : null;
    const cappedP = capped ? evalC(capped.c).P : 0;
    const cappedFits = capped !== null && evalC(capped.c).real >= floor;
    const nearUpper = cappedFits && cappedP >= capped!.upper * (1 - 5e-4);
    const improved: number[][] = [];
    if (nearUpper) improved.push(capped!.c);
    else for (let t = 0; t < top.length; t++) {
        improved.push(await improve(top[t], [5 + (45 * t) / top.length, 5 + (45 * (t + 1)) / top.length]));
        report(5 + (45 * (t + 1)) / top.length);
    }
    const results = improved.map(c => ({ c, e: evalC(c) }))
        .filter(x => x.e.ok).sort((a, b) => b.e.value - a.e.value);
    let win = results[0] ?? { c: new Array(n).fill(0) as number[], e: evalC(new Array(n).fill(0)) };

    if (n <= 40) {
        // Instâncias pequenas: busca por chacoalhadas completas (comprovadamente exata nos testes)
    // 4) Chacoalhadas: tira e põe algumas máquinas ao acaso e refina de novo (mantém só se melhorar)
    let rng = 123456789;
    const rand = () => { rng = (rng * 1664525 + 1013904223) % 4294967296; return rng / 4294967296; };
    const startedAt = Date.now();
    const maxKicks = 400;
    const budgetMs = opts.maxMs ?? 20000;
    let cur = win.c.slice();
    let curVal = evalC(cur).value;
    for (let kick = 0; kick < maxKicks && n > 0 && Date.now() - startedAt < budgetMs; kick++) {
        report(50 + (45 * kick) / maxKicks);
        await tick();
        const c = cur.slice();
        const removes = 1 + Math.floor(rand() * 3), adds = 1 + Math.floor(rand() * 3);
        for (let r = 0; r < removes; r++) {
            const have = c.map((v, i) => (v > 0 ? i : -1)).filter(i => i >= 0);
            if (have.length) c[have[Math.floor(rand() * have.length)]]--;
        }
        for (let a = 0; a < adds; a++) {
            const free = c.map((v, i) => (v < types[i].items.length ? i : -1)).filter(i => i >= 0);
            if (free.length) c[free[Math.floor(rand() * free.length)]]++;
        }
        // repara: remove ao acaso até caber nas células e no teto
        for (let guard = 0; guard < 5000 && !evalC(c).ok; guard++) {
            const have = c.map((v, i) => (v > 0 ? i : -1)).filter(i => i >= 0);
            if (!have.length) break;
            c[have[Math.floor(rand() * have.length)]]--;
        }
        if (!evalC(c).ok) continue;
        await improve(c);
        const e = evalC(c);
        if (e.ok && e.value > curVal * (1 + 1e-12)) { cur = c; curVal = e.value; }
    }
    if (curVal > win.e.value) { win.c = cur; win.e = evalC(cur); }

    } else if (!nearUpper) {
    // 4) Recozimento simulado (simulated annealing): milhões de trocas baratas, com número FIXO de
    //    movimentos e semente fixa => o resultado se repete em qualquer computador.
    //    O tempo só entra como trava de segurança (se estourar, para e devolve o melhor até ali).
    const moves = opts.moves ?? Math.min(1_000_000, Math.max(20_000, n * 1500));          // movimentos por tentativa
    const restarts = opts.restarts ?? 6;            // tentativas independentes
    const maxMs = opts.maxMs ?? 20000;
    const startedAt = Date.now();
    let rng = opts.seed ?? 123456789;
    const rand = () => { rng = (Math.imul(rng, 1664525) + 1013904223) >>> 0; return rng / 4294967296; };

    const runAnneal = async (start: number[], round: number): Promise<number[]> => {
        const c = start.slice();
        const e0 = evalC(c);
        let P = e0.P, B = e0.B, cells = e0.cells;
        let val = e0.value;
        let best = c.slice(), bestVal = val;
        // lista dos tipos presentes (c > 0) com remoção O(1)
        const present: number[] = [], pos: number[] = new Array(n).fill(-1);
        const addP = (i: number) => { pos[i] = present.length; present.push(i); };
        const delP = (i: number) => { const p = pos[i], last = present.pop()!; if (last !== i) { present[p] = last; pos[last] = p; } pos[i] = -1; };
        for (let i = 0; i < n; i++) if (c[i] > 0) addP(i);
        // Temperatura calibrada pelo tamanho de uma máquina típica da montagem inicial
        const copies = Math.max(1, c.reduce((a, v) => a + v, 0));
        const unit = Math.max(1e-9, (P / copies) * (kind === 'power' ? 1 : 1 + B / 100));
        const T0 = unit * (opts.t0 ?? 0.08), T1 = unit * (opts.t1 ?? 3e-5);
        const cool = Math.pow(T1 / T0, 1 / moves);
        let T = T0;
        const outs: number[] = [], ins: number[] = [];
        for (let m = 0; m < moves; m++, T *= cool) {
            if ((m & 8191) === 0 && Date.now() - startedAt > maxMs) break;
            if ((m & 16383) === 0) { report(50 + 45 * ((round + m / moves) / restarts)); await tick(); }
            outs.length = 0; ins.length = 0;
            const r = rand();
            const nOut = r < 0.12 ? 0 : r < 0.30 ? (present.length ? 1 : 0) : r < 0.80 ? 1 : r < 0.90 ? 1 : 2;
            const nIn = r < 0.12 ? 1 : r < 0.30 ? 0 : r < 0.80 ? 1 : r < 0.90 ? 2 : 1;
            for (let k = 0; k < nOut; k++) { if (!present.length) break; outs.push(present[Math.floor(rand() * present.length)]); }
            for (let k = 0; k < nIn; k++) ins.push(Math.floor(rand() * n));
            // aplica provisoriamente
            let nP = P, nB = B, nCells = cells, ok = true;
            let appliedOuts = 0;
            for (const i of outs) {
                if (c[i] <= 0) { ok = false; break; }
                c[i]--; nP -= types[i].power; nCells -= types[i].size; appliedOuts++;
                if (c[i] === 0) nB -= types[i].bonus;
            }
            let appliedIns = 0;
            if (ok) {
                for (const i of ins) {
                    if (c[i] >= types[i].items.length) { ok = false; break; }
                    if (c[i] === 0) nB += types[i].bonus;
                    c[i]++; nP += types[i].power; nCells += types[i].size; appliedIns++;
                }
            }
            let accept = false;
            let nVal = 0;
            if (ok && nCells <= capacity) {
                const real = nP * (1 + nB / 100);
                if (real <= cap) {
                    nVal = valueOf(nP, real);
                    const d = nVal - val;
                    accept = d >= 0 || rand() < Math.exp(d / T);
                }
            }
            if (accept) {
                // sincroniza a lista de presentes
                for (const i of outs) if (c[i] === 0 && pos[i] >= 0) delP(i);
                for (const i of ins) if (c[i] > 0 && pos[i] < 0) addP(i);
                P = nP; B = nB; cells = nCells; val = nVal;
                if (val > bestVal * (1 + 1e-13)) { bestVal = val; best = c.slice(); }
            } else {
                // desfaz
                for (let k = 0; k < appliedIns; k++) c[ins[k]]--;
                for (let k = 0; k < outs.length; k++) { if (k < appliedOuts) c[outs[k]]++; }
            }
        }
        return best;
    };

    const cands: number[][] = [];
    for (let r = 0; r < restarts; r++) cands.push(win.c.slice());
    let polished = win.c;
    let polishedVal = win.e.value;
    for (let r = 0; r < cands.length; r++) {
        const res = await improve(await runAnneal(cands[r], r));
        const e = evalC(res);
        if (e.ok && e.value > polishedVal * (1 + 1e-12)) { polished = res; polishedVal = e.value; }
    }
    if (polishedVal > win.e.value) { win.c = polished; win.e = evalC(polished); }
    // Longe da cota as duas buscas rodam e vale a melhor
    if (capped && evalC(capped.c).value > win.e.value) { win.c = capped.c; win.e = evalC(capped.c); }

    }

    report(100);
    await tick(true);

    // Cópias que já estão na sala têm prioridade para ficar (pool vem com a sala primeiro)
    const inRoom: number[] = [], leftover: number[] = [];
    types.forEach((t, i) => t.items.forEach((idx, k) => (k < win.c[i] ? inRoom : leftover).push(idx)));
    return { inRoom, leftover, cells: win.e.cells, bruto: win.e.P, bonus: win.e.B, real: win.e.real, upper: nearUpper ? capped!.upper : undefined };
}

// ============================================================================
// MÁSCARA DO CAMPO DE TETO: só dígitos e UMA vírgula decimal (o ponto vira vírgula).
// Bloqueia entradas ambíguas como "1.234,5" ou "23.999,9" (mais de um separador).
// ============================================================================
export const sanitizeCeilingInput = (raw: string): { value: string; blocked: boolean } => {
    const cleaned = (raw || '').replace(/\s+/g, '').replace(/[^0-9.,]/g, '');
    const separators = (cleaned.match(/[.,]/g) || []).length;
    if (separators > 1) return { value: '', blocked: true };
    const normalized = cleaned.replace('.', ',');
    const [intPart = '', decPart] = normalized.split(',');
    const intLimited = intPart.slice(0, 6);
    if (decPart === undefined) return { value: intLimited, blocked: false };
    return { value: `${intLimited},${decPart.slice(0, 4)}`, blocked: false };
};

export const RoomOrganizer: React.FC = () => {
    const hasRun = useRef(false);

    // Google Script Counter para rastreio operacional
    useEffect(() => {
        if (hasRun.current) return;
        hasRun.current = true;

        const script_google = 'https://script.google.com/macros/s/AKfycbw7dMd8qM7ArT1znPJMnyTIWf3G0etT4eszMdNfcRimrCJ35Ww8iwCXgC5rhUMxrTI3/exec';
        fetch(script_google, {
            method: 'POST',
            mode: 'no-cors'
        }).catch(e => console.error("Error updating counter:", e));
    }, []);

    // Estados de API e inputs
    const [userLink, setUserLink] = useState('');
    const [inventoryRawText, setInventoryRawText] = useState('');
    const [loading, setLoading] = useState(false);
    const [statusMessage, setStatusMessage] = useState<{ text: string; type: 'success' | 'error' | 'info' } | null>(null);

    // Base do Google Sheets para detecção de níveis oficiais e status de venda
    const { sheetDb: sheetDatabase, status: sheetStatus } = useSheetDatabase();
    const sheetDataRef = useRef<SheetMinerData[]>(sheetDatabase);

    useEffect(() => {
        sheetDataRef.current = sheetDatabase;
        if (sheetDatabase.length > 0) {
            const recheckItem = (m: OrganizerMiner): OrganizerMiner => {
                const isSellable = isMinerSellable(m.name, sheetDatabase);
                if (m.hasEstimatedLevel) {
                    const detected = detectMinerLevelAndMeta(m.name, m.power, m.bonus_percent, sheetDatabase);
                    if (detected.detectedFromDb) {
                        return {
                            ...m,
                            level: detected.level,
                            hasEstimatedLevel: false,
                            canBeSold: detected.isSellable !== undefined ? detected.isSellable : isSellable
                        };
                    }
                }
                return { ...m, canBeSold: isSellable };
            };

            setSalaMiners(prev => prev.map(recheckItem));
            setInventoryMiners(prev => prev.map(recheckItem));
            setDiscardMiners(prev => prev.map(recheckItem));
        }
    }, [sheetDatabase]);

    // Estados das colunas de mineradores
    const [salaMiners, setSalaMiners] = useState<OrganizerMiner[]>([]);
    const [inventoryMiners, setInventoryMiners] = useState<OrganizerMiner[]>([]);
    const [discardMiners, setDiscardMiners] = useState<OrganizerMiner[]>([]);

    // Snapshot inicial para deltas
    const [initialRoomState, setInitialRoomState] = useState<{
        miners: OrganizerMiner[];
        minersPower: number;
        totalBonusPercent: number;
        totalRealPower: number;
        initialTotalCells: number;
        maxCellsCapacity: number;
        racks: PlanRack[];
    } | null>(null);

    // Partes do poder da conta que não vêm da sala (freon, hamster, jogos, temporário).
    // Só são exibidas: não entram na otimização nem no poder que conta para a liga.
    const [accountPower, setAccountPower] = useState<AccountPower | null>(null);
    const [bonusRacks, setBonusRacks] = useState<string[]>([]); // onde estão os racks com bônus

    // Dados do perfil
    const [profileData, setProfileData] = useState<any>(null);
    const [showExportModal, setShowExportModal] = useState(false);
    const [selectedSalaIds, setSelectedSalaIds] = useState<Set<string>>(new Set());

    // Filtros e ordenação da Sala
    const [salaSearch, setSalaSearch] = useState('');
    const [salaSort, setSalaSort] = useState<SalaSortOption>('real_power_desc');
    const [salaSizeFilter, setSalaSizeFilter] = useState<'all' | '1' | '2'>('all');
    const [salaSellableFilter, setSalaSellableFilter] = useState<'all' | 'sellable' | 'not_sellable'>('all');
    const [salaDuplicateFilter, setSalaDuplicateFilter] = useState<'all' | 'duplicates' | 'unique' | 'dup_unsellable' | 'dup_sellable'>('all');

    // Filtros e ordenação do Inventário
    const [invSearch, setInvSearch] = useState('');
    const [invSort, setInvSort] = useState<InvSortOption>('real_power_desc');
    const [invPresenceFilter, setInvPresenceFilter] = useState<'all' | 'in_room' | 'new_to_room' | 'dup_inventory'>('all');
    const [invMarketFilter, setInvMarketFilter] = useState<'all' | 'sellable' | 'not_sellable'>('all');
    const [invSizeFilter, setInvSizeFilter] = useState<'all' | '1' | '2'>('all');

    // Filtros do Descarte
    const [discardSearch, setDiscardSearch] = useState('');
    const [discardMarketFilter, setDiscardMarketFilter] = useState<'all' | 'sellable' | 'not_sellable'>('all');
    const [rightPanelTab, setRightPanelTab] = useState<'inventory' | 'discard'>('inventory');

    const [showTextModal, setShowTextModal] = useState(false);
    const [showWelcomeAlert, setShowWelcomeAlert] = useState(true);
    const [copiedAlert, setCopiedAlert] = useState(false);

    // Modal de Otimização com Teto de Poder Real
    const [showOptimizeModal, setShowOptimizeModal] = useState(false);
    const [pendingOptimizeTarget, setPendingOptimizeTarget] = useState<AutoOptimizationTarget>('real_power');
    const [ceilingInput, setCeilingInput] = useState('');
    const [ceilingBlockedWarning, setCeilingBlockedWarning] = useState(false);
    // Poder mínimo (em PH/s) para uma máquina do inventário entrar na otimização
    const [minInsertPowerPh, setMinInsertPowerPh] = useState('10');
    const [showDiscardPrompt, setShowDiscardPrompt] = useState(false);
    // Set conta para a liga e exchange não, mas o jogo informa os dois somados: só o jogador sabe qual é.
    // A confirmação vale para a sala carregada e é pedida de novo a cada carregamento.
    const [showExchangePrompt, setShowExchangePrompt] = useState(false);
    const [exchangeChecked, setExchangeChecked] = useState(false);
    const [exchangeConfirmed, setExchangeConfirmed] = useState(false);
    const [optimizeProgress, setOptimizeProgress] = useState<number | null>(null);
    const [ceilingUnit, setCeilingUnit] = useState<'GH' | 'TH' | 'PH' | 'EH' | 'ZH'>('EH');

    // Sincroniza o Teto Máximo de Poder Real quando o perfil é carregado com a Liga Atual
    useEffect(() => {
        if (profileData?.league) {
            const suggestedCap = resolveLeagueCap(profileData.league);
            if (suggestedCap) {
                setCeilingInput(suggestedCap.value);
                setCeilingUnit(suggestedCap.unit);
            }
        }
    }, [profileData?.league]);

    const proxy = "https://summer-night-03c0.rk-foxx-159.workers.dev/?";

    // Formatadores numéricos
    const formatPower = (ghs: number, showSign = false) => {
        const sign = ghs > 0 && showSign ? '+' : ghs < 0 ? '-' : '';
        const absVal = Math.abs(ghs);
        if (absVal === 0) return '0 GH/s';
        if (absVal >= 1e9) return `${sign}${(absVal / 1e9).toFixed(3).replace('.', decSep())} EH/s`;
        if (absVal >= 1e6) return `${sign}${(absVal / 1e6).toFixed(3).replace('.', decSep())} PH/s`;
        if (absVal >= 1e3) return `${sign}${(absVal / 1e3).toFixed(3).replace('.', decSep())} TH/s`;
        return `${sign}${absVal.toFixed(3).replace('.', decSep())} GH/s`;
    };

    const formatBonusDelta = (val: number) => {
        const sign = val > 0 ? '+' : '';
        return `${sign}${val.toFixed(2)}%`;
    };

    const formatPctChange = (pct: number) => {
        const sign = pct > 0 ? '+' : '';
        return `${sign}${pct.toFixed(2)}%`;
    };

    const normalizeMinerName = (name: string): string => (name || '').replace(/\s*\(!\)\s*$/, '').trim().toLowerCase();

    // Poder arredondado como o jogo mostra no inventário (3 casas na unidade). A sala vem com o valor exato
    // (1.894.940.000 GH/s) e o inventário com o valor da tela (1.895 Eh/s): é a mesma máquina.
    const displayedPower = (ghs: number): string => {
        const p = Math.round(ghs || 0);
        for (const unit of [1e12, 1e9, 1e6, 1e3]) if (p >= unit) return `${(p / unit).toFixed(3)}e${unit}`;
        return String(p);
    };

    // IDENTIDADE DA MÁQUINA: nome + poder + bônus + tamanho, tudo vindo do jogo. É a ÚNICA regra que diz se
    // duas máquinas são iguais (e portanto se o bônus conta de novo). O nível fica de fora de propósito:
    // ele pode vir da planilha ou de estimativa, e serve só para exibição.
    const getMinerKey = (m: OrganizerMiner): string =>
        `${normalizeMinerName(m.name)}|${displayedPower(m.power)}|${Math.round((m.bonus_percent || 0) * 100)}|${m.size === 1 ? 1 : 2}`;

    // Projeção inteligente de níveis para itens não catalogados com múltiplos patamares de força e bônus
    const projectUncatalogedMinerTiers = (miners: OrganizerMiner[]) => {
        if (!miners || miners.length === 0) return;
        const db = sheetDataRef.current.length > 0 ? sheetDataRef.current : sheetDatabase;
        if (!db || db.length === 0) return; // Aguarda a planilha estar pronta antes de assumir que uma máquina é não catalogada

        const groups = new Map<string, OrganizerMiner[]>();

        miners.forEach(m => {
            const isCataloged = !!findSheetMiner(m.name, db);
            // APENAS máquinas NÃO catalogadas na planilha oficial participam da projeção inteligente de tiers
            if (!isCataloged) {
                const key = normalizeMinerName(m.name);
                if (!groups.has(key)) groups.set(key, []);
                groups.get(key)!.push(m);
            }
        });

        groups.forEach(group => {
            const uniqueTiers = Array.from(
                new Map(
                    group.map(m => [
                        `${Math.round(m.power)}_${Math.round((m.bonus_percent || 0) * 100)}`,
                        { power: m.power, bonus: m.bonus_percent || 0 }
                    ])
                ).values()
            ).sort((a, b) => a.power - b.power || a.bonus - b.bonus);

            // Se os níveis que vieram do jogo já separam os patamares, eles valem mais que a posição na lista.
            // (Reordenar aqui dava o mesmo nível a patamares diferentes quando falta o nível básico, e a
            //  sala passava a contar um bônus só: poder real mostrado menor que o verdadeiro.)
            const tiersByLevel = new Map<number, Set<string>>();
            group.forEach(m => {
                const lvl = m.level ?? 0;
                if (!tiersByLevel.has(lvl)) tiersByLevel.set(lvl, new Set());
                tiersByLevel.get(lvl)!.add(`${Math.round(m.power)}_${Math.round((m.bonus_percent || 0) * 100)}`);
            });
            if (Array.from(tiersByLevel.values()).every(v => v.size === 1)) return;

            if (uniqueTiers.length > 1) {
                group.forEach(m => {
                    if (m.level === 0 || m.hasEstimatedLevel) {
                        const tierIdx = uniqueTiers.findIndex(
                            t => Math.round(t.power) === Math.round(m.power) &&
                                 Math.round(t.bonus * 100) === Math.round((m.bonus_percent || 0) * 100)
                        );
                        if (tierIdx !== -1) {
                            m.level = tierIdx;
                            m.hasEstimatedLevel = true;
                        }
                    }
                });
            }
        });
    };

    // Badge visual para o nível da mineradora
    const renderLevelBadge = (level: number = 0, isEstimated?: boolean, isLegacyStar?: boolean) => {
        if (isLegacyStar) {
            return (
                <span className="inline-flex items-center gap-1" title={t('Minerador Legado (Level Único)')}>
                    <img
                        src="/images/legacy_star.png"
                        alt="★"
                        className="h-3.5 w-auto object-contain inline-block align-middle rounded-xs"
                    />
                    {isEstimated && (
                        <span
                            className="text-[8px] font-black px-1 py-0.5 rounded bg-amber-500 text-white shadow-xs"
                            title={t('Aviso: Máquina não catalogada na planilha oficial. Nível identificado pelo texto e bônus preservado.')}
                        >
                            !
                        </span>
                    )}
                </span>
            );
        }

        const lvl = typeof level === 'number' && !isNaN(level) ? Math.max(0, level) : 0;
        const romanNumerals = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X'];
        const label = romanNumerals[lvl] || `${lvl + 1}`;

        const colorClasses = [
            'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700', // I (Comum)
            'bg-emerald-100 dark:bg-emerald-950/50 text-emerald-600 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800', // II (Incomum)
            'bg-blue-100 dark:bg-blue-950/50 text-blue-600 dark:text-blue-300 border border-blue-200 dark:border-blue-800', // III (Rara)
            'bg-purple-100 dark:bg-purple-950/50 text-purple-600 dark:text-purple-300 border border-purple-200 dark:border-purple-800', // IV (Épica)
            'bg-amber-100 dark:bg-amber-950/50 text-amber-700 dark:text-amber-300 border border-amber-300 dark:border-amber-700', // V (Lendária)
            'bg-rose-100 dark:bg-rose-950/50 text-rose-600 dark:text-rose-300 border border-rose-200 dark:border-rose-800', // VI (Unreal)
        ];

        const currentStyle = colorClasses[lvl] || colorClasses[0];

        return (
            <span className="inline-flex items-center gap-1">
                <span
                    className={`text-[8px] font-black px-1.5 py-0.5 rounded ${currentStyle}`}
                    title={`${t('Nível {n}', { n: lvl + 1 })}${isEstimated ? t(' (Nível extraído diretamente do texto)') : ''}`}
                >
                    {label}
                </span>
                {isEstimated && (
                    <span
                        className="text-[8px] font-black px-1 py-0.5 rounded bg-amber-500 text-white shadow-xs"
                        title={t('Aviso: Máquina não catalogada na planilha oficial. Nível identificado pelo texto e bônus preservado.')}
                    >
                        !
                    </span>
                )}
            </span>
        );
    };

        // Status de venda determinado exclusivamente pela planilha Google Sheets
    const checkSellable = (minerName: string, minerId?: string): boolean => {
        const db = sheetDataRef.current.length > 0 ? sheetDataRef.current : sheetDatabase;
        return isMinerSellable(minerName, db);
    };

    const generateFilename = (name: string): string => {
        let clean = name.trim()
            .replace(/\s*\(!\)\s*$/, '')
            .replace(/^rating[\s_]*star[:\s_-]*/i, '');

        // Trata mineradoras conhecidas cujo CDN preserva apóstrofo tipográfico U+2019 (’)
        // Ex: "Satoshi's Chest" -> "satoshi’s_chest"
        const baseSlug = clean
            .replace(/['’]/g, '')
            .replace(/\+/g, 'plus')
            .replace(/-/g, '_')
            .replace(/\s+/g, '_')
            .replace(/,/g, '')
            .replace(/\./g, '')
            .toLowerCase();

        const typoApostropheMap: Record<string, string> = {
            'satoshis_chest': 'satoshi’s_chest',
            'kings_legacy': 'king’s_legacy',
            'devils_ember': 'devil’s_ember',
            'hashbeards_ship': 'hashbeard’s_ship',
            'corsairs_oath': 'corsair’s_oath',
        };

        return typoApostropheMap[baseSlug] || baseSlug;
    };

    const parsePowerStringToGhs = (valStr: string, unitStr: string): number => {
        let clean = (valStr || '').trim();
        if (!clean) return 0;

        if (clean.includes(',') && !clean.includes('.')) {
            // Notação com vírgula decimal (ex: PT-BR "4,800" = 4.8, "16,500" = 16.5, "1,300" = 1.3)
            clean = clean.replace(',', '.');
        } else if (clean.includes('.') && clean.includes(',')) {
            if (clean.lastIndexOf(',') > clean.lastIndexOf('.')) {
                // Notação europeia/BR "1.234,56"
                clean = clean.replace(/\./g, '').replace(',', '.');
            } else {
                // Notação US "1,234.56"
                clean = clean.replace(/,/g, '');
            }
        }

        const cleanVal = parseFloat(clean);
        if (isNaN(cleanVal)) return 0;
        const unit = unitStr.toUpperCase().trim();
        if (unit.startsWith('ZH')) return cleanVal * 1e12;
        if (unit.startsWith('EH')) return cleanVal * 1e9;
        if (unit.startsWith('PH')) return cleanVal * 1e6;
        if (unit.startsWith('TH')) return cleanVal * 1e3;
        return cleanVal;
    };

    // Métricas em tempo real da sala
    const currentRoomStats = useMemo(() => {
        if (salaMiners.length === 0) {
            const maxCap = initialRoomState?.maxCellsCapacity || 528;
            return {
                poderBruto: 0,
                baseBonusBruto: 0,
                bonusBruto: 0,
                poderReal: 0,
                minersCount: 0,
                totalCells: 0,
                count1C: 0,
                count2C: 0,
                cells1C: 0,
                cells2C: 0,
                maxCellsCapacity: maxCap,
                availableCells: maxCap,
                occupationPct: 0,
                uniqueMinersCount: 0,
                duplicateCount: 0,
                sellableCount: 0,
                notSellableCount: 0,
                dupUnsellableCount: 0,
                dupSellableCount: 0,
                enrichedMiners: [] as OrganizerMiner[],
                keyCounts: new Map<string, number>()
            };
        }

        let totalPoderBruto = 0;
        let count1C = 0;
        let count2C = 0;
        let cells1C = 0;
        let cells2C = 0;
        const seenKeys = new Set<string>();
        let baseBonusBruto = 0;
        let duplicateCount = 0;
        let sellableCount = 0;
        let notSellableCount = 0;
        let dupUnsellableCount = 0;
        let dupSellableCount = 0;
        const enrichedMiners: OrganizerMiner[] = [];

        projectUncatalogedMinerTiers([...salaMiners, ...inventoryMiners]);

        const keyCounts = new Map<string, number>();
        salaMiners.forEach(m => {
            const key = getMinerKey(m);
            keyCounts.set(key, (keyCounts.get(key) || 0) + 1);
        });

        salaMiners.forEach(m => {
            totalPoderBruto += m.power;
            const sz = m.size === 1 ? 1 : 2;
            if (sz === 1) {
                count1C++;
                cells1C += 1;
            } else {
                count2C++;
                cells2C += 2;
            }

            const canBeSold = checkSellable(m.name, m.miner_id);

            if (canBeSold) sellableCount++;
            else notSellableCount++;

            const uniqueKey = getMinerKey(m);
            const isFirst = !seenKeys.has(uniqueKey);
            if (isFirst) {
                seenKeys.add(uniqueKey);
                baseBonusBruto += m.bonus_percent;
            } else {
                duplicateCount++;
                if (canBeSold) dupSellableCount++;
                else dupUnsellableCount++;
            }

            const activeBonus = isFirst ? m.bonus_percent : 0;
            const realPower = m.power * (1 + activeBonus / 100);

            enrichedMiners.push({
                ...m,
                canBeSold,
                size: sz,
                isFirstInRoom: isFirst,
                activeBonus,
                realPower
            });
        });

        const totalCells = cells1C + cells2C;
        const maxCellsCapacity = initialRoomState?.maxCellsCapacity || 528;
        const availableCells = maxCellsCapacity - totalCells;
        const occupationPct = maxCellsCapacity > 0 ? (totalCells / maxCellsCapacity) * 100 : 0;
        const totalBonusBruto = baseBonusBruto;
        const totalPoderReal = totalPoderBruto * (1 + totalBonusBruto / 100);

        enrichedMiners.forEach(m => {
            const uniqueKey = getMinerKey(m);
            const countInRoom = keyCounts.get(uniqueKey) || 1;
            const lostBonus = countInRoom === 1 ? m.bonus_percent : 0;
            const newPoderBruto = Math.max(0, totalPoderBruto - m.power);
            const newBonusBruto = Math.max(0, totalBonusBruto - lostBonus);
            const newPoderReal = newPoderBruto * (1 + newBonusBruto / 100);
            m.marginalImpact = Math.max(0, totalPoderReal - newPoderReal);
        });

        return {
            poderBruto: totalPoderBruto,
            baseBonusBruto,
            bonusBruto: totalBonusBruto,
            poderReal: totalPoderReal,
            minersCount: salaMiners.length,
            totalCells,
            count1C,
            count2C,
            cells1C,
            cells2C,
            maxCellsCapacity,
            availableCells,
            occupationPct,
            uniqueMinersCount: seenKeys.size,
            duplicateCount,
            sellableCount,
            notSellableCount,
            dupUnsellableCount,
            dupSellableCount,
            enrichedMiners,
            keyCounts
        };
    }, [salaMiners, initialRoomState]);

    // Deltas em relação ao snapshot inicial
    const liveDeltas = useMemo(() => {
        if (!initialRoomState) {
            return {
                deltaPoder: 0,
                deltaPoderPct: 0,
                deltaBonus: 0,
                deltaBonusPct: 0,
                deltaRealPower: 0,
                deltaRealPowerPct: 0,
                deltaCells: 0
            };
        }

        const deltaPoder = currentRoomStats.poderBruto - initialRoomState.minersPower;
        const deltaPoderPct = initialRoomState.minersPower > 0
            ? (deltaPoder / initialRoomState.minersPower) * 100
            : 0;

        const deltaBonus = currentRoomStats.bonusBruto - initialRoomState.totalBonusPercent;
        const deltaBonusPct = initialRoomState.totalBonusPercent > 0
            ? (deltaBonus / initialRoomState.totalBonusPercent) * 100
            : 0;

        const deltaRealPower = currentRoomStats.poderReal - initialRoomState.totalRealPower;
        const deltaRealPowerPct = initialRoomState.totalRealPower > 0
            ? (deltaRealPower / initialRoomState.totalRealPower) * 100
            : 0;

        const deltaCells = currentRoomStats.totalCells - initialRoomState.initialTotalCells;

        return {
            deltaPoder,
            deltaPoderPct,
            deltaBonus,
            deltaBonusPct,
            deltaRealPower,
            deltaRealPowerPct,
            deltaCells
        };
    }, [currentRoomStats, initialRoomState]);

    const getInsertionImpact = (miner: OrganizerMiner): { impact: number; givesBonus: boolean } => {
        const key = getMinerKey(miner);
        const isAlreadyInRoom = (currentRoomStats.keyCounts?.get(key) || 0) > 0;
        const gainedBonus = isAlreadyInRoom ? 0 : miner.bonus_percent;

        const newPoderBruto = currentRoomStats.poderBruto + miner.power;
        const newBonusBruto = currentRoomStats.bonusBruto + gainedBonus;
        const newPoderReal = newPoderBruto * (1 + newBonusBruto / 100);

        const impact = Math.max(0, newPoderReal - currentRoomStats.poderReal);
        return {
            impact,
            givesBonus: !isAlreadyInRoom && miner.bonus_percent > 0
        };
    };

    // Identificação de nível oficial via Google Sheets
    const detectMinerLevelAndMeta = (
        name: string,
        power: number,
        bonus_percent: number,
        currentDb: SheetMinerData[]
    ): { level: number; isSellable?: boolean; detectedFromDb: boolean } => {
        if (!currentDb || currentDb.length === 0) {
            return { level: 0, detectedFromDb: false };
        }

        const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, '');
        const cleanTargetName = norm(name);

        const matched = findSheetMiner(name, currentDb);
        if (!matched || !matched.tiers || matched.tiers.length === 0) {
            return { level: 0, isSellable: matched ? matched.isSellable : isMinerSellable(name, currentDb), detectedFromDb: false };
        }

        const isSellable = matched.isSellable;

        for (const tier of matched.tiers) {
            const bonusDiff = Math.abs(tier.bonus - bonus_percent);
            const powerDiffRatio = tier.power > 0 ? Math.abs(tier.power - power) / tier.power : 1;
            if (bonusDiff <= 0.05 && powerDiffRatio <= 0.01) {
                return { level: tier.level, isSellable, detectedFromDb: true };
            }
        }

        let bestTier: SheetMinerTier | null = null;
        let minScore = Infinity;

        for (const tier of matched.tiers) {
            const bonusDiff = Math.abs(tier.bonus - bonus_percent);
            const powerDiffRatio = tier.power > 0 ? Math.abs(tier.power - power) / tier.power : 1;
            // Tolerância calibrada: 0.1% de diferença de bônus atinge 20 pontos; 10% de diferença de poder atinge 20 pontos
            const score = (bonusDiff * 200) + (powerDiffRatio * 200);
            if (score < minScore) {
                minScore = score;
                bestTier = tier;
            }
        }

        if (bestTier && minScore < 20) {
            return { level: bestTier.level, isSellable, detectedFromDb: true };
        }

        return { level: 0, isSellable, detectedFromDb: false };
    };

    // Parser robusto com suporte a descarte de Sets e regra de Nível 0 imediato após "open"
    const parseInventoryText = (raw: string): OrganizerMiner[] => {
        if (!raw.trim()) return [];

        let cleaned = raw;
        cleaned = cleaned.replace(/[\s\S]*?(?:Items arranged in your rooms will not appear on this page\.|Os itens organizados em sua sala não aparecerão nesta página\.|Los objetos colocados en tus salas no aparecerán en esta página\.?)\s*/i, '');
        cleaned = cleaned.replace(/\s*(?:About us|Sobre nós|Sobre nosotros)[\s\S]*/i, '');

        const db = sheetDataRef.current.length > 0 ? sheetDataRef.current : sheetDatabase;

        const blockRegex = /(?<header>[\s\S]*?)(?:Size:|Tamanho:|Tamaño:)\s*\n*\s*(?<size>\d+)\s*(?:Cells?|Células|Celdas)\s*\n*\s*(?:Power|Poder)\s*\n*\s*(?<power>[\d.,]+)\s*(?<unit>[A-Za-z/]+)\s*\n*\s*(?:Bonus|Bônus|Bonificación)\s*\n*\s*(?<bonus>[\d.,]+)\s*%\s*\n*\s*(?:Quantity:|Qtd:|Cant:)\s*\n*\s*(?<quantity>\d+)\s*\n*\s*(?<canBeSold>Can't be sold|Can be sold|Não pode ser vendido|Pode ser vendido|No se puede vender|Se pode vender|Se puede vender)/gim;

        const parsedList: OrganizerMiner[] = [];
        let match: RegExpExecArray | null;

        while ((match = blockRegex.exec(cleaned)) !== null) {
            if (!match.groups) continue;
            const { header, size, power, unit, bonus, quantity, canBeSold } = match.groups;

            const rawLines = header.split('\n').map(l => l.trim()).filter(Boolean);

            const lastOpenIdx = rawLines.map(l => l.toLowerCase()).lastIndexOf('open');
            const linesAfterOpen = lastOpenIdx !== -1 ? rawLines.slice(lastOpenIdx + 1) : rawLines;

            let isLegacyStar = false;

            const cleanLines = linesAfterOpen.filter(l => {
                const lower = l.toLowerCase();
                if (lower === 'open' || lower === 'miner details') return false;
                if (lower === 'set badge' || lower === 'badge') return false;
                if (lower === 'storage') return false;
                if (lower.startsWith('quantity: high') || lower.startsWith('quantity: low')) return false;
                if (lower.startsWith('items arranged in your rooms') || lower.startsWith('os itens organizados')) return false;
                if (/^rating[\s_]*star$/i.test(lower)) {
                    isLegacyStar = true;
                    return false;
                }
                return true;
            });

            // Descarte de Set: ignora 'Set' e nomes de conjunto posteriores (ex: 'Royal Set')
            const setIdx = cleanLines.findIndex(l => /^(?:Set|Set:|Conjunto|Coleção)$/i.test(l));
            const nameAndLevelLines = setIdx !== -1 ? cleanLines.slice(0, setIdx) : cleanLines;

            // Filtra possíveis 'rating star' residuais dentro de nameAndLevelLines
            const filteredNameLines: string[] = [];
            for (const line of nameAndLevelLines) {
                if (/^rating[\s_]*star$/i.test(line)) {
                    isLegacyStar = true;
                    continue;
                }
                if (/^rating[\s_]*star[:\s_-]+/i.test(line)) {
                    isLegacyStar = true;
                    filteredNameLines.push(line.replace(/^rating[\s_]*star[:\s_-]+/i, '').trim());
                    continue;
                }
                filteredNameLines.push(line);
            }

            let textLevel = 0;
            let cleanName = '';

            if (filteredNameLines.length > 0) {
                const firstLine = filteredNameLines[0];
                const numMatch = firstLine.match(/^([1-9]|10)$/);
                const romanMatch = firstLine.match(/^(I|II|III|IV|V|VI|VII|VIII|IX|X)$/i);
                const wordMatch = firstLine.match(/^(?:level|lvl|nível|tier)\s*([1-9]|10|[ivx]+)$/i);

                if (numMatch) {
                    textLevel = parseInt(numMatch[1], 10);
                    cleanName = filteredNameLines.slice(1).join(' ').trim();
                } else if (romanMatch) {
                    const rMap: Record<string, number> = { I: 1, II: 2, III: 3, IV: 4, V: 5, VI: 6, VII: 7, VIII: 8, IX: 9, X: 10 };
                    textLevel = rMap[romanMatch[1].toUpperCase()] ?? 1;
                    cleanName = filteredNameLines.slice(1).join(' ').trim();
                } else if (wordMatch) {
                    const val = wordMatch[1];
                    const rMap: Record<string, number> = { I: 1, II: 2, III: 3, IV: 4, V: 5, VI: 6, VII: 7, VIII: 8, IX: 9, X: 10 };
                    textLevel = parseInt(val, 10) || (rMap[val.toUpperCase()] ?? 1);
                    cleanName = filteredNameLines.slice(1).join(' ').trim();
                } else {
                    // Se após open vier diretamente o nome, é Nível 0 garantido
                    textLevel = 0;
                    cleanName = filteredNameLines.join(' ').trim();
                }
            }

            if (/^rating[\s_]*star[:\s_-]*/i.test(cleanName)) {
                isLegacyStar = true;
                cleanName = cleanName.replace(/^rating[\s_]*star[:\s_-]*/i, '').trim();
            }

            cleanName = cleanName.replace(/\s*\(!\)\s*$/, '').trim();

            if (!cleanName || cleanName.toLowerCase().includes('quantity: high')) continue;

            const pwr = parsePowerStringToGhs(power, unit);
            const bns = parseFloat(bonus.replace(/,/g, '.')) || 0;
            const qty = parseInt(quantity, 10) || 1;
            const sz = parseInt(size, 10) || 2;
            const isSellable = isSellableStatus(canBeSold);
            const filename = generateFilename(cleanName);

            const detected = detectMinerLevelAndMeta(cleanName, pwr, bns, db);
            let finalLevel = 0;
            let hasEstimatedLevel = false;
            let finalCanBeSold = isSellable;

            // O nível que veio no texto do jogo vale mais que o da planilha, que só completa quando ele falta
            if (textLevel > 0 && !isLegacyStar) {
                finalLevel = textLevel;
            } else if (detected.detectedFromDb) {
                finalLevel = detected.level;
            } else {
                hasEstimatedLevel = !isLegacyStar;
            }
            if (detected.detectedFromDb && detected.isSellable !== undefined) finalCanBeSold = detected.isSellable;

            parsedList.push({
                id: `inv_${filename}_lvl${finalLevel}_${Date.now()}_${Math.random().toString(36).substr(2, 7)}`,
                name: cleanName,
                level: finalLevel,
                size: sz,
                power: pwr,
                bonus_percent: bns,
                filename,
                canBeSold: finalCanBeSold,
                quantity: qty,
                source: 'inventory',
                location_label: t('Inventário'),
                hasEstimatedLevel,
                isLegacyStar
            });
        }

        // Harmoniza e projeta níveis automaticamente para itens não catalogados com múltiplos patamares de força
        projectUncatalogedMinerTiers([...salaMiners, ...parsedList]);

        return parsedList;
    };

    // Helpers para Teto de Poder Real no Otimizador
    const parseCeilingValueToGhs = (inputStr: string, defaultUnit: 'GH' | 'TH' | 'PH' | 'EH' | 'ZH'): number | null => {
        const raw = inputStr.trim();
        if (!raw) return null;

        const match = raw.match(/^([\d.,]+)\s*([a-zA-Z/]*)$/);
        if (!match) return null;

        let numStr = match[1];
        const unitFound = match[2].toUpperCase().replace(/\/S/g, '').trim();

        if (numStr.includes(',') && !numStr.includes('.')) {
            numStr = numStr.replace(',', '.');
        } else {
            numStr = numStr.replace(/,/g, '');
        }

        const val = parseFloat(numStr);
        if (isNaN(val) || val <= 0) return null;

        let unit = defaultUnit;
        if (unitFound.startsWith('ZH') || unitFound.startsWith('Z')) unit = 'ZH';
        else if (unitFound.startsWith('EH') || unitFound.startsWith('E')) unit = 'EH';
        else if (unitFound.startsWith('PH') || unitFound.startsWith('P')) unit = 'PH';
        else if (unitFound.startsWith('TH') || unitFound.startsWith('T')) unit = 'TH';
        else if (unitFound.startsWith('GH') || unitFound.startsWith('G')) unit = 'GH';

        const multipliers: Record<string, number> = {
            GH: 1,
            TH: 1e3,
            PH: 1e6,
            EH: 1e9,
            ZH: 1e12
        };

        return val * (multipliers[unit] || 1e9);
    };

    // Sem a planilha carregada nada é importado nem otimizado
    const sheetNotReady = (): boolean => {
        if (sheetStatus === 'ready') return false;
        setStatusMessage({
            text: sheetStatus === 'error'
                ? t('Erro: a planilha de miners não respondeu. A ferramenta fica bloqueada até ela carregar, para não calcular com dados desatualizados.')
                : t('A planilha de miners ainda está carregando. Tente de novo em alguns segundos.'),
            type: 'error'
        });
        return true;
    };

    const openCeilingModal = () => {
        if (!ceilingInput.trim() && profileData?.league) {
            const suggested = resolveLeagueCap(profileData.league);
            if (suggested) {
                setCeilingInput(suggested.value);
                setCeilingUnit(suggested.unit);
            }
        }
        setCeilingBlockedWarning(false);
        setShowOptimizeModal(true);
    };

    const openOptimizeModal = (target: AutoOptimizationTarget) => {
        if (sheetNotReady()) return;
        setPendingOptimizeTarget(target);
        if (accountPower && accountPower.setExchangePct > 0 && !exchangeConfirmed) {
            setExchangeChecked(false);
            setShowExchangePrompt(true);
            return;
        }
        continueOptimizeFlow();
    };

    const handleExchangeConfirm = () => {
        if (!exchangeChecked) return;
        setExchangeConfirmed(true);
        setShowExchangePrompt(false);
        continueOptimizeFlow();
    };

    const continueOptimizeFlow = () => {
        // Se houver máquinas no descarte, pergunta antes se devem ser consideradas
        if (discardMiners.length > 0) {
            setShowDiscardPrompt(true);
            return;
        }
        openCeilingModal();
    };

    // Descarte: prosseguir ignorando as máquinas do descarte
    const handleDiscardPromptIgnore = () => {
        setShowDiscardPrompt(false);
        openCeilingModal();
    };

    // Descarte: mover tudo para o Inventário para que entrem na otimização
    const handleDiscardPromptConsider = () => {
        const toMove = discardMiners;
        setInventoryMiners(prev => {
            const merged = prev.map(m => ({ ...m }));
            toMove.forEach(item => {
                const qty = item.quantity || 1;
                const existing = merged.find(m =>
                    normalizeMinerName(m.name) === normalizeMinerName(item.name) &&
                    m.power === item.power &&
                    m.bonus_percent === item.bonus_percent &&
                    m.size === item.size
                );
                if (existing) {
                    existing.quantity = (existing.quantity || 1) + qty;
                } else {
                    merged.push({
                        ...item,
                        id: `inv_${item.filename}_${Date.now()}_${Math.random().toString(36).substr(2, 6)}`,
                        quantity: qty,
                        source: 'inventory'
                    });
                }
            });
            return merged;
        });
        setDiscardMiners([]);
        setShowDiscardPrompt(false);
        openCeilingModal();
    };

    const handleConfirmOptimize = () => {
        const parsedCeiling = parseCeilingValueToGhs(ceilingInput, ceilingUnit);
        setShowOptimizeModal(false);
        handleAutoOptimize(pendingOptimizeTarget, parsedCeiling ?? undefined);
    };

    // Ação: Otimizador Automático de Montagem de Sala (suporta teto máximo de poder real opcional)
    const handleAutoOptimize = async (target: AutoOptimizationTarget, maxRealPowerGhs?: number) => {
        if (optimizeProgress !== null) return; // já existe uma otimização em andamento
        if (sheetNotReady()) return;
        const maxCapacity = initialRoomState?.maxCellsCapacity || 528;

        // 1. Unificar todas as máquinas disponíveis (Sala + Inventário)
        const pool: OrganizerMiner[] = [];

        salaMiners.forEach(m => {
            pool.push({ ...m, quantity: 1, source: 'room' });
        });

        // Máquinas do inventário abaixo do poder mínimo não entram na otimização (ficam no inventário).
        // Evita dezenas de movimentos para ganhar uma fração insignificante de poder.
        const minInsertPowerParsed = parseFloat((minInsertPowerPh || '').replace(',', '.'));
        const minInsertPowerGhs = isNaN(minInsertPowerParsed) || minInsertPowerParsed <= 0 ? 0 : minInsertPowerParsed * 1e6;
        let ignoredInventoryUnits: OrganizerMiner[] = [];

        inventoryMiners.forEach(m => {
            const qty = m.quantity || 1;
            if (minInsertPowerGhs > 0 && (m.power || 0) < minInsertPowerGhs) {
                for (let i = 0; i < qty; i++) ignoredInventoryUnits.push({ ...m, quantity: 1, source: 'inventory' });
                return;
            }
            for (let i = 0; i < qty; i++) {
                pool.push({
                    ...m,
                    id: `opt_${m.filename}_lvl${m.level}_${Date.now()}_${i}_${Math.random().toString(36).substr(2, 5)}`,
                    quantity: 1,
                    source: 'inventory'
                });
            }
        });

        if (pool.length === 0) {
            setStatusMessage({ text: t("Nenhum minerador disponível para otimizar."), type: 'error' });
            return;
        }

        // As ignoradas quase não têm poder, mas algumas têm bônus alto. Uma cópia de cada (só a primeira conta
        // bônus) fica de reserva no fim do pool, para o caso de a sala não encostar no teto sem elas.
        const mainPoolSize = pool.length;
        const poolKeys = new Set(pool.map(getMinerKey));
        const spareSlots: number[] = [];
        ignoredInventoryUnits.forEach((m, slot) => {
            const k = getMinerKey(m);
            if ((m.bonus_percent || 0) <= 0 || poolKeys.has(k)) return;
            poolKeys.add(k);
            spareSlots.push(slot);
            pool.push({ ...m, id: `opt_${m.filename}_lvl${m.level}_${Date.now()}_r${slot}_${Math.random().toString(36).substr(2, 5)}` });
        });

        projectUncatalogedMinerTiers(pool);

        // Mesma máquina na sala (valor exato) e no inventário (valor arredondado): usa o poder da sala,
        // para a conta do teto ser feita com o número exato.
        const exactPower = new Map<string, number>();
        pool.forEach(m => {
            const k = getMinerKey(m);
            if (!exactPower.has(k)) exactPower.set(k, m.power);
        });
        pool.forEach(m => { m.power = exactPower.get(getMinerKey(m)) ?? m.power; });

        // A sala vem primeiro no pool: ao empatar, as cópias que já estão na sala têm prioridade
        // Barra de progresso: o otimizador cede a vez à tela entre os passos para a barra andar
        setOptimizeProgress(0);
        await new Promise<void>(resolve => setTimeout(resolve, 30));
        let result: OptimizerResult;
        try {
            const usesSpares = spareSlots.length > 0 && !(target === 'power' && !maxRealPowerGhs);
            const run = (items: OrganizerMiner[], from: number, to: number) => optimizeRoomSelection(
                items,
                getMinerKey,
                maxCapacity,
                0, // só o bônus das miners: set, exchange, freon e hamster ficam de fora
                target,
                maxRealPowerGhs,
                { current: salaMiners.length, onProgress: (pct: number) => setOptimizeProgress(from + ((to - from) * pct) / 100) }
            );
            result = await run(pool.slice(0, mainPoolSize), 0, usesSpares ? 50 : 100);
            if (usesSpares) {
                // Só usa as pequenas quando elas resolvem: chegam mais perto do teto ou rendem pelo menos 0,1%
                const withSpares = await run(pool, 50, 100);
                const goal = (x: OptimizerResult) => (target === 'power' ? x.bruto : x.real);
                const short = Boolean(maxRealPowerGhs) && result.real < maxRealPowerGhs! * 0.9999;
                const closer = short && withSpares.real > result.real * (1 + 1e-6);
                if (closer || (!short && goal(withSpares) >= goal(result) * 1.001)) {
                    result = withSpares;
                    // As que entraram, ou voltaram ao inventário pelo pool, deixam de contar como ignoradas
                    const inPool = new Set(spareSlots);
                    ignoredInventoryUnits = ignoredInventoryUnits.filter((_, slot) => !inPool.has(slot));
                }
            }
        } catch (err) {
            console.error('Erro ao otimizar a sala:', err);
            setOptimizeProgress(null);
            setStatusMessage({ text: t("Erro inesperado ao otimizar a sala. Nada foi alterado."), type: 'error' });
            return;
        }
        setOptimizeProgress(null);

        const finalRoom: OrganizerMiner[] = result.inRoom.map(i => pool[i]);
        const sparesUsed = result.inRoom.filter(i => i >= mainPoolSize).length;
        const remainingPool: OrganizerMiner[] = [...result.leftover.map(i => pool[i]), ...ignoredInventoryUnits];

        // 2. Consolidar os mineradores excedentes de volta para o Inventário com quantidade
        const consolidatedInv: OrganizerMiner[] = [];
        remainingPool.forEach(item => {
            const cleanItemName = normalizeMinerName(item.name);
            const existing = consolidatedInv.find(m =>
                normalizeMinerName(m.name) === cleanItemName &&
                m.power === item.power &&
                m.bonus_percent === item.bonus_percent &&
                m.size === item.size
            );
            if (existing) {
                existing.quantity = (existing.quantity || 1) + 1;
            } else {
                consolidatedInv.push({ ...item, name: item.name.replace(/\s*\(!\)\s*$/, '').trim(), quantity: 1, source: 'inventory', location_label: t('Inventário') });
            }
        });

        // 3. Atualizar estados
        setSalaMiners(finalRoom);
        setInventoryMiners(consolidatedInv);
        setSelectedSalaIds(new Set());

        const targetLabels: Record<AutoOptimizationTarget, string> = {
            power: t('Foco em Poder Bruto'),
            real_power: t('Foco em Poder Real Total')
        };

        const finalRoomReal = (() => {
            let pb = 0;
            const s = new Set<string>();
            let bb = 0;
            finalRoom.forEach(m => {
                pb += m.power;
                const k = getMinerKey(m);
                if (!s.has(k)) {
                    s.add(k);
                    bb += m.bonus_percent;
                }
            });
            return pb * (1 + bb / 100);
        })();

        const ceilingMsg = maxRealPowerGhs
            ? t(' (Teto máx: {max} | Atingido: {hit})', { max: formatPower(maxRealPowerGhs), hit: formatPower(finalRoomReal) })
            : '';

        // Quanto do TETO foi atingido (arredonda para baixo: nunca mostra 100% sem ser). É a porcentagem que
        // denuncia uma sala fraca; a do poder bruto podia mostrar 99,99% com a sala longe do teto.
        const pctOfCeiling = maxRealPowerGhs ? Math.floor((finalRoomReal / maxRealPowerGhs) * 10000) / 100 : 0;
        const upperMsg = maxRealPowerGhs
            ? ' ' + t('Chegou a {pct}% do teto.', { pct: pctOfCeiling.toFixed(2) })
                + (pctOfCeiling < 99.87 ? ' ' + t('As máquinas consideradas não bastam para encostar no teto.') : '')
            : '';

        setStatusMessage({
            text: t('Otimização concluída! Modo: {mode}{ceiling}. {n} máquinas instaladas na sala.', { mode: targetLabels[target], ceiling: ceilingMsg, n: finalRoom.length }) + upperMsg + (ignoredInventoryUnits.length > 0 ? ' ' + t('{n} máquina(s) do inventário abaixo de {min} PH/s foram ignoradas.', { n: ignoredInventoryUnits.length, min: minInsertPowerParsed }) : '')
                + (sparesUsed > 0 ? ' ' + t('{n} máquina(s) pequena(s) entraram por causa do bônus.', { n: sparesUsed }) : ''),
            type: 'success'
        });
    };

    const handleProcessInventory = () => {
        if (sheetNotReady()) {
            setShowTextModal(false);
            return;
        }
        if (!inventoryRawText.trim()) {
            setStatusMessage({ text: t("Insira o texto do inventário para processar."), type: 'error' });
            return;
        }

        const items = parseInventoryText(inventoryRawText);
        if (items.length === 0) {
            setStatusMessage({
                text: t("Não foi possível encontrar mineradores no texto. Verifique se o texto inclui Nome, Tamanho, Poder e Bônus."),
                type: 'error'
            });
            return;
        }

        setInventoryMiners(prev => {
            const merged = [...prev];
            items.forEach(newItem => {
                const cleanNewName = normalizeMinerName(newItem.name);
                const existing = merged.find(m => normalizeMinerName(m.name) === cleanNewName && m.power === newItem.power && m.bonus_percent === newItem.bonus_percent && m.size === newItem.size);
                if (existing) {
                    existing.quantity = (existing.quantity || 1) + (newItem.quantity || 1);
                } else {
                    merged.push(newItem);
                }
            });
            projectUncatalogedMinerTiers([...salaMiners, ...merged]);
            return merged;
        });

        setStatusMessage({ text: t('{n} tipo(s) de mineradores importados com sucesso! Níveis identificados e bônus preservados.', { n: items.length }), type: 'success' });
        setShowTextModal(false);
    };

    const handleLoadRoom = async () => {
        if (sheetNotReady()) return;
        if (!userLink.trim()) {
            setStatusMessage({ text: t("Insira o link do perfil ou ID do jogador."), type: 'error' });
            return;
        }

        setLoading(true);
        setStatusMessage(null);

        try {
            const profileRes = await fetch(`${proxy}https://rollercoin.com/api/profile/public-user-profile-data/${userLink.trim()}`);
            const profileJson = await profileRes.json();
            const pData = profileJson?.data;
            const avatarId = pData?.avatar_id;

            if (!avatarId) throw new Error(t("Perfil não encontrado ou inválido."));
            setProfileData(pData);

            // Auto pré-preenchimento do Teto Máximo de Poder Real baseado na Liga Atual do jogador
            const suggestedCap = resolveLeagueCap(pData?.league);
            if (suggestedCap) {
                setCeilingInput(suggestedCap.value);
                setCeilingUnit(suggestedCap.unit);
            }

            const powerRes = await fetch(`${proxy}https://rollercoin.com/api/profile/user-power-data/${avatarId}`);
            const powerData = await powerRes.json();
            const minersPower = powerData?.data?.miners || 0;

            const roomRes = await fetch(`${proxy}https://rollercoin.com/api/game/room-config/${avatarId}`);
            const roomData = await roomRes.json();
            const rawMiners = roomData?.data?.miners || [];
            const rawRacks = roomData?.data?.racks || [];

            let initialCellsCount = 0;

            const processed: OrganizerMiner[] = rawMiners.map((m: any, index: number) => {
                const rack = rawRacks.find((r: any) => r._id === m.placement?.user_rack_id);
                const sz = m.width === 1 ? 1 : 2;
                initialCellsCount += sz;

                const room_level = rack?.placement?.room_level !== undefined ? rack.placement.room_level : undefined;
                const rack_x = rack?.placement?.x !== undefined ? rack.placement.x : undefined;
                const rack_y = rack?.placement?.y !== undefined ? rack.placement.y : undefined;
                const location_label = (room_level !== undefined && rack_y !== undefined && rack_x !== undefined)
                    ? t('Sala {room} • Linha {row} • Rack {rack}', { room: room_level + 1, row: rack_y + 1, rack: rack_x + 1 })
                    : t('Sala');

                let minerName = m.name || '';
                let isLegacyStar = false;
                if (/^rating[\s_]*star[:\s_-]*/i.test(minerName)) {
                    isLegacyStar = true;
                    minerName = minerName.replace(/^rating[\s_]*star[:\s_-]*/i, '').trim();
                }

                return {
                    id: `room_${m.miner_id}_${m.level}_${index}_${Math.random().toString(36).substr(2, 6)}`,
                    miner_id: m.miner_id,
                    name: minerName,
                    level: isLegacyStar ? 0 : (m.level || 0),
                    size: sz,
                    power: m.power || 0,
                    bonus_percent: parseFloat(((m.bonus_percent || 0) / 100).toFixed(2)),
                    filename: generateFilename(m.filename || minerName),
                    canBeSold: checkSellable(minerName, m.miner_id),
                    source: 'room',
                    isLegacyStar,
                    room_level,
                    rack_x,
                    rack_y,
                    rack_id: rack?._id,
                    shelf: m.placement?.y,
                    location_label,
                    rack_info: location_label
                };
            });

            const seenKeys = new Set<string>();
            let initialBaseBonus = 0;
            processed.forEach(m => {
                const key = getMinerKey(m);
                if (!seenKeys.has(key)) {
                    seenKeys.add(key);
                    initialBaseBonus += m.bonus_percent;
                }
            });

            // O bônus total do jogo inclui freon, hamster, set e exchange. Na sala só entra o das miners; o resto é exibido à parte
            setExchangeConfirmed(false);
            setAccountPower(powerData?.data ? splitAccountPower(powerData.data, initialBaseBonus) : null);
            setBonusRacks(rawRacks.filter((r: any) => Number(r.bonus) > 0 && r.placement?.room_level !== undefined)
                .map((r: any) => t('Sala {room} • Linha {row} • Rack {rack}', { room: r.placement.room_level + 1, row: r.placement.y + 1, rack: r.placement.x + 1 })));
            const totalBonusPercent = parseFloat(initialBaseBonus.toFixed(2));
            const totalOrig = minersPower * (1 + totalBonusPercent / 100);

            let totalRackCellsCapacity = 0;
            if (Array.isArray(rawRacks) && rawRacks.length > 0) {
                rawRacks.forEach((r: any) => {
                    const rackCap = r.capacity || r.cells || (r.shelves ? r.shelves * 2 : (r.height ? r.height * (r.width || 2) : 8));
                    totalRackCellsCapacity += rackCap;
                });
            }

            const totalRoomCapacity = totalRackCellsCapacity > 0
                ? (rawRacks.length >= 66 ? 528 : Math.max(totalRackCellsCapacity, initialCellsCount, 528))
                : 528;

            setSalaMiners(processed);
            setInitialRoomState({
                miners: JSON.parse(JSON.stringify(processed)),
                minersPower,
                totalBonusPercent,
                totalRealPower: totalOrig,
                initialTotalCells: initialCellsCount,
                maxCellsCapacity: totalRoomCapacity,
                racks: rawRacks
                    .filter((r: any) => r.placement?.room_level !== undefined)
                    .map((r: any): PlanRack => ({
                        id: r._id,
                        room_level: r.placement.room_level,
                        x: r.placement.x,
                        y: r.placement.y,
                        width: r.rack_info?.width || 2,
                        height: r.rack_info?.height || 4
                    }))
            });

            const freeSlots = Math.max(0, totalRoomCapacity - initialCellsCount);
            setStatusMessage({
                text: t('Sala carregada com sucesso! {n} mineradores e {used} células ocupadas de {total} células totais ({free}).', { n: processed.length, used: initialCellsCount, total: totalRoomCapacity, free: freeSlots > 0 ? t('{n} livres', { n: freeSlots }) : t('100% ocupada') }),
                type: 'success'
            });
        } catch (e: any) {
            console.error("Erro ao carregar sala:", e);
            setStatusMessage({ text: e.message || t("Erro ao buscar dados do jogador na API."), type: 'error' });
        } finally {
            setLoading(false);
        }
    };

    // Movimentações entre colunas
    const handleMoveSalaToDiscard = (minerId: string) => {
        const item = salaMiners.find(m => m.id === minerId);
        if (!item) return;
        setSalaMiners(prev => prev.filter(m => m.id !== minerId));
        setDiscardMiners(prev => [item, ...prev]);
        setSelectedSalaIds(prev => {
            const next = new Set(prev);
            next.delete(minerId);
            return next;
        });
    };

    const handleMoveSalaToInventory = (minerId: string) => {
        const item = salaMiners.find(m => m.id === minerId);
        if (!item) return;
        setSalaMiners(prev => prev.filter(m => m.id !== minerId));
        setInventoryMiners(prev => {
            const cleanItemName = normalizeMinerName(item.name);
            const existing = prev.find(m => normalizeMinerName(m.name) === cleanItemName && m.power === item.power && m.bonus_percent === item.bonus_percent && m.size === item.size);
            if (existing) {
                return prev.map(m => m.id === existing.id ? { ...m, quantity: (m.quantity || 1) + 1 } : m);
            } else {
                return [{ ...item, name: item.name.replace(/\s*\(!\)\s*$/, '').trim(), id: `inv_${item.filename}_${Date.now()}_${Math.random().toString(36).substr(2, 6)}`, quantity: 1, source: 'inventory', location_label: item.location_label || t('Inventário') }, ...prev];
            }
        });
        setSelectedSalaIds(prev => {
            const next = new Set(prev);
            next.delete(minerId);
            return next;
        });
    };

    const handleMoveInventoryToSala = (invId: string, count: number = 1) => {
        const item = inventoryMiners.find(m => m.id === invId);
        if (!item) return;

        const currentQty = item.quantity || 1;
        const toMove = Math.min(currentQty, count);

        const newSalaItems: OrganizerMiner[] = [];
        for (let i = 0; i < toMove; i++) {
            newSalaItems.push({
                ...item,
                id: `room_from_inv_${item.filename}_${Date.now()}_${i}_${Math.random().toString(36).substr(2, 6)}`,
                quantity: undefined,
                source: 'room',
                location_label: item.location_label || t('Inventário')
            });
        }

        setSalaMiners(prev => [...newSalaItems, ...prev]);

        if (currentQty <= toMove) {
            setInventoryMiners(prev => prev.filter(m => m.id !== invId));
        } else {
            setInventoryMiners(prev => prev.map(m => m.id === invId ? { ...m, quantity: currentQty - toMove } : m));
        }
    };

    const handleMoveInventoryToDiscard = (invId: string, count: number = 1) => {
        const item = inventoryMiners.find(m => m.id === invId);
        if (!item) return;

        const currentQty = item.quantity || 1;
        const toMove = Math.min(currentQty, count);

        const newDiscardItems: OrganizerMiner[] = [];
        for (let i = 0; i < toMove; i++) {
            newDiscardItems.push({
                ...item,
                id: `disc_from_inv_${item.filename}_${Date.now()}_${i}_${Math.random().toString(36).substr(2, 6)}`,
                quantity: undefined
            });
        }

        setDiscardMiners(prev => [...newDiscardItems, ...prev]);

        if (currentQty <= toMove) {
            setInventoryMiners(prev => prev.filter(m => m.id !== invId));
        } else {
            setInventoryMiners(prev => prev.map(m => m.id === invId ? { ...m, quantity: currentQty - toMove } : m));
        }
    };

    const handleMoveDiscardToSala = (minerId: string) => {
        const item = discardMiners.find(m => m.id === minerId);
        if (!item) return;
        setDiscardMiners(prev => prev.filter(m => m.id !== minerId));
        setSalaMiners(prev => [{ ...item, source: 'room' }, ...prev]);
    };

    const handleMoveDiscardToInventory = (minerId: string) => {
        const item = discardMiners.find(m => m.id === minerId);
        if (!item) return;
        setDiscardMiners(prev => prev.filter(m => m.id !== minerId));
        setInventoryMiners(prev => {
            const cleanItemName = normalizeMinerName(item.name);
            const existing = prev.find(m => normalizeMinerName(m.name) === cleanItemName && m.power === item.power && m.bonus_percent === item.bonus_percent && m.size === item.size);
            if (existing) {
                return prev.map(m => m.id === existing.id ? { ...m, quantity: (m.quantity || 1) + 1 } : m);
            } else {
                return [{ ...item, name: item.name.replace(/\s*\(!\)\s*$/, '').trim(), id: `inv_${item.filename}_${Date.now()}_${Math.random().toString(36).substr(2, 6)}`, quantity: 1, source: 'inventory' }, ...prev];
            }
        });
    };

    const handleBulkMoveSalaToDiscard = () => {
        if (selectedSalaIds.size === 0) return;
        const toMove = salaMiners.filter(m => selectedSalaIds.has(m.id));
        setSalaMiners(prev => prev.filter(m => !selectedSalaIds.has(m.id)));
        setDiscardMiners(prev => [...toMove, ...prev]);
        setSelectedSalaIds(new Set());
    };

    const handleBulkMoveSalaToInventory = () => {
        if (selectedSalaIds.size === 0) return;
        const toMove = salaMiners.filter(m => selectedSalaIds.has(m.id));
        setSalaMiners(prev => prev.filter(m => !selectedSalaIds.has(m.id)));

        setInventoryMiners(prev => {
            const merged = [...prev];
            toMove.forEach(item => {
                const cleanItemName = normalizeMinerName(item.name);
                const existing = merged.find(m => normalizeMinerName(m.name) === cleanItemName && m.power === item.power && m.bonus_percent === item.bonus_percent && m.size === item.size);
                if (existing) {
                    existing.quantity = (existing.quantity || 1) + 1;
                } else {
                    merged.push({ ...item, name: item.name.replace(/\s*\(!\)\s*$/, '').trim(), id: `inv_${item.filename}_${Date.now()}_${Math.random().toString(36).substr(2, 6)}`, quantity: 1, source: 'inventory' });
                }
            });
            projectUncatalogedMinerTiers([...salaMiners, ...merged]);
            return merged;
        });
        setSelectedSalaIds(new Set());
    };

    const handleDiscardUnsellableDuplicates = () => {
        const enriched = currentRoomStats.enrichedMiners;
        const target = enriched.filter(m => !m.isFirstInRoom && !m.canBeSold);
        if (target.length === 0) {
            setStatusMessage({ text: t("Não há mineradores repetidos inegociáveis na sala."), type: 'info' });
            return;
        }

        const targetIds = new Set(target.map(m => m.id));
        setSalaMiners(prev => prev.filter(m => !targetIds.has(m.id)));
        setDiscardMiners(prev => [...target, ...prev]);
        setStatusMessage({ text: t('{n} minerador(es) repetido(s) inegociáveis movidos para o Descarte!', { n: target.length }), type: 'success' });
    };

    const handleMoveSellableDuplicatesToInventory = () => {
        const enriched = currentRoomStats.enrichedMiners;
        const target = enriched.filter(m => !m.isFirstInRoom && m.canBeSold);
        if (target.length === 0) {
            setStatusMessage({ text: t("Não há mineradores repetidos negociáveis na sala."), type: 'info' });
            return;
        }

        const targetIds = new Set(target.map(m => m.id));
        setSalaMiners(prev => prev.filter(m => !targetIds.has(m.id)));

        setInventoryMiners(prev => {
            const merged = [...prev];
            target.forEach(item => {
                const cleanItemName = normalizeMinerName(item.name);
                const existing = merged.find(m => normalizeMinerName(m.name) === cleanItemName && m.power === item.power && m.bonus_percent === item.bonus_percent && m.size === item.size);
                if (existing) {
                    existing.quantity = (existing.quantity || 1) + 1;
                } else {
                    merged.push({ ...item, name: item.name.replace(/\s*\(!\)\s*$/, '').trim(), id: `inv_${item.filename}_${Date.now()}_${Math.random().toString(36).substr(2, 6)}`, quantity: 1, source: 'inventory' });
                }
            });
            projectUncatalogedMinerTiers([...salaMiners, ...merged]);
            return merged;
        });

        setStatusMessage({ text: t('{n} minerador(es) repetido(s) negociáveis guardados no Inventário para venda!', { n: target.length }), type: 'success' });
    };

    const handleRestoreInitialRoom = () => {
        if (!initialRoomState) return;
        setSalaMiners(JSON.parse(JSON.stringify(initialRoomState.miners)));
        setSelectedSalaIds(new Set());

        setStatusMessage({ text: t("Sala restaurada para o estado original!"), type: 'info' });
    };

    // Ordenação e filtros limpos da Sala (9 opções estratégicas)
    const displayedSalaMiners = useMemo(() => {
        let list = [...currentRoomStats.enrichedMiners];

        if (salaSearch.trim()) {
            const q = salaSearch.toLowerCase();
            list = list.filter(m => m.name.toLowerCase().includes(q));
        }

        if (salaSizeFilter !== 'all') {
            list = list.filter(m => m.size === parseInt(salaSizeFilter, 10));
        }

        if (salaSellableFilter === 'sellable') {
            list = list.filter(m => m.canBeSold === true);
        } else if (salaSellableFilter === 'not_sellable') {
            list = list.filter(m => m.canBeSold === false);
        }

        if (salaDuplicateFilter === 'duplicates') {
            list = list.filter(m => !m.isFirstInRoom);
        } else if (salaDuplicateFilter === 'unique') {
            list = list.filter(m => m.isFirstInRoom);
        } else if (salaDuplicateFilter === 'dup_unsellable') {
            list = list.filter(m => !m.isFirstInRoom && !m.canBeSold);
        } else if (salaDuplicateFilter === 'dup_sellable') {
            list = list.filter(m => !m.isFirstInRoom && m.canBeSold);
        }

        list.sort((a, b) => {
            switch (salaSort) {
                case 'real_power_desc':
                    return (b.marginalImpact ?? b.realPower ?? 0) - (a.marginalImpact ?? a.realPower ?? 0);
                case 'real_power_asc':
                    return (a.marginalImpact ?? a.realPower ?? 0) - (b.marginalImpact ?? b.realPower ?? 0);

                case 'mais_poder_menos_bonus': {
                    const bonusA = a.isFirstInRoom ? a.bonus_percent : 0;
                    const bonusB = b.isFirstInRoom ? b.bonus_percent : 0;
                    const ratioA = a.power / Math.max(bonusA, 0.05);
                    const ratioB = b.power / Math.max(bonusB, 0.05);
                    if (ratioB !== ratioA) return ratioB - ratioA;
                    return b.power - a.power;
                }
                case 'mais_bonus_menos_poder': {
                    const bonusA = a.isFirstInRoom ? a.bonus_percent : 0;
                    const bonusB = b.isFirstInRoom ? b.bonus_percent : 0;
                    const ratioA = bonusA / (a.power / 1000 + 1);
                    const ratioB = bonusB / (b.power / 1000 + 1);
                    if (ratioB !== ratioA) return ratioB - ratioA;
                    return a.power - b.power;
                }

                case 'power_desc':
                    if (b.power === a.power) return b.bonus_percent - a.bonus_percent;
                    return b.power - a.power;
                case 'power_asc':
                    if (a.power === b.power) return a.bonus_percent - b.bonus_percent;
                    return a.power - b.power;

                case 'bonus_desc':
                    if (b.bonus_percent === a.bonus_percent) return (b.marginalImpact ?? b.power) - (a.marginalImpact ?? a.power);
                    return b.bonus_percent - a.bonus_percent;
                case 'bonus_asc':
                    if (a.bonus_percent === b.bonus_percent) return (a.marginalImpact ?? a.power) - (b.marginalImpact ?? b.power);
                    return a.bonus_percent - b.bonus_percent;

                case 'name_asc':
                    return a.name.localeCompare(b.name);

                default:
                    return (b.marginalImpact ?? b.realPower ?? 0) - (a.marginalImpact ?? a.realPower ?? 0);
            }
        });

        return list;
    }, [currentRoomStats.enrichedMiners, salaSearch, salaSizeFilter, salaSellableFilter, salaDuplicateFilter, salaSort]);

    // Mapeamento de contagem no inventário para filtro de repetidas internas
    const inventoryCounts = useMemo(() => {
        const map = new Map<string, number>();
        inventoryMiners.forEach(m => {
            const key = getMinerKey(m);
            map.set(key, (map.get(key) || 0) + (m.quantity || 1));
        });
        return map;
    }, [inventoryMiners]);

    // Ordenação e filtros do Inventário
    const displayedInvMiners = useMemo(() => {
        let list = [...inventoryMiners];
        if (invSearch.trim()) {
            const q = invSearch.toLowerCase();
            list = list.filter(m => m.name.toLowerCase().includes(q));
        }
        if (invMarketFilter === 'sellable') {
            list = list.filter(m => m.canBeSold === true);
        } else if (invMarketFilter === 'not_sellable') {
            list = list.filter(m => m.canBeSold === false);
        }
        if (invSizeFilter !== 'all') {
            list = list.filter(m => m.size === parseInt(invSizeFilter, 10));
        }

        if (invPresenceFilter === 'new_to_room') {
            list = list.filter(m => {
                const key = getMinerKey(m);
                return (currentRoomStats.keyCounts?.get(key) || 0) === 0;
            });
        } else if (invPresenceFilter === 'in_room') {
            list = list.filter(m => {
                const key = getMinerKey(m);
                return (currentRoomStats.keyCounts?.get(key) || 0) > 0;
            });
        } else if (invPresenceFilter === 'dup_inventory') {
            list = list.filter(m => {
                const key = getMinerKey(m);
                const totalInInv = inventoryCounts.get(key) || 0;
                return totalInInv > 1 || (m.quantity || 1) > 1;
            });
        }

        list.sort((a, b) => {
            switch (invSort) {
                case 'real_power_desc':
                    return getInsertionImpact(b).impact - getInsertionImpact(a).impact;
                case 'real_power_asc':
                    return getInsertionImpact(a).impact - getInsertionImpact(b).impact;

                case 'mais_poder_menos_bonus': {
                    const inRoomA = (currentRoomStats.keyCounts?.get(getMinerKey(a)) || 0) > 0;
                    const inRoomB = (currentRoomStats.keyCounts?.get(getMinerKey(b)) || 0) > 0;
                    const bonusA = inRoomA ? 0 : a.bonus_percent;
                    const bonusB = inRoomB ? 0 : b.bonus_percent;
                    const ratioA = a.power / Math.max(bonusA, 0.05);
                    const ratioB = b.power / Math.max(bonusB, 0.05);
                    if (ratioB !== ratioA) return ratioB - ratioA;
                    return b.power - a.power;
                }
                case 'mais_bonus_menos_poder': {
                    const inRoomA = (currentRoomStats.keyCounts?.get(getMinerKey(a)) || 0) > 0;
                    const inRoomB = (currentRoomStats.keyCounts?.get(getMinerKey(b)) || 0) > 0;
                    const bonusA = inRoomA ? 0 : a.bonus_percent;
                    const bonusB = inRoomB ? 0 : b.bonus_percent;
                    const ratioA = bonusA / (a.power / 1000 + 1);
                    const ratioB = bonusB / (b.power / 1000 + 1);
                    if (ratioB !== ratioA) return ratioB - ratioA;
                    return a.power - b.power;
                }

                case 'power_desc':
                    if (b.power === a.power) return b.bonus_percent - a.bonus_percent;
                    return b.power - a.power;
                case 'power_asc':
                    if (a.power === b.power) return a.bonus_percent - b.bonus_percent;
                    return a.power - b.power;

                case 'bonus_desc':
                    if (b.bonus_percent === a.bonus_percent) return getInsertionImpact(b).impact - getInsertionImpact(a).impact;
                    return b.bonus_percent - a.bonus_percent;
                case 'bonus_asc':
                    if (a.bonus_percent === b.bonus_percent) return getInsertionImpact(a).impact - getInsertionImpact(b).impact;
                    return a.bonus_percent - b.bonus_percent;

                case 'name_asc':
                    return a.name.localeCompare(b.name);

                default:
                    return getInsertionImpact(b).impact - getInsertionImpact(a).impact;
            }
        });
        return list;
    }, [inventoryMiners, invSearch, invMarketFilter, invSizeFilter, invPresenceFilter, invSort, currentRoomStats, inventoryCounts]);

    // Ordenação do Descarte
    const displayedDiscardMiners = useMemo(() => {
        let list = [...discardMiners];
        if (discardSearch.trim()) {
            const q = discardSearch.toLowerCase();
            list = list.filter(m => m.name.toLowerCase().includes(q));
        }
        if (discardMarketFilter === 'sellable') {
            list = list.filter(m => m.canBeSold === true);
        } else if (discardMarketFilter === 'not_sellable') {
            list = list.filter(m => m.canBeSold === false);
        }
        list.sort((a, b) => getInsertionImpact(b).impact - getInsertionImpact(a).impact);
        return list;
    }, [discardMiners, discardSearch, discardMarketFilter, currentRoomStats]);

    const getMinerLocationLabel = (m: OrganizerMiner): string => {
        if (m.location_label) return m.location_label;
        if (m.room_level !== undefined && m.rack_y !== undefined && m.rack_x !== undefined) {
            return t('Sala {room} • Linha {row} • Rack {rack}', { room: m.room_level + 1, row: m.rack_y + 1, rack: m.rack_x + 1 });
        }
        return t('Inventário');
    };

    const getModificationsData = () => {
        const initialMiners = initialRoomState?.miners || [];
        const currentMiners = salaMiners;
        projectUncatalogedMinerTiers([...initialMiners, ...currentMiners, ...inventoryMiners]);
        const currentIds = new Set(currentMiners.map(s => s.id));
        const initialIds = new Set(initialMiners.map(m => m.id));
        const removedById = initialMiners.filter(initM => !currentIds.has(initM.id));
        const addedById = currentMiners.filter(s => !initialIds.has(s.id));

        // Uma máquina que saiu e voltou para a sala (pelo otimizador ou manualmente) ganha um id novo.
        // Para não mandar retirar e recolocar a MESMA máquina, cancelamos os pares idênticos
        // (mesmo nome, poder, bônus e tamanho): ela simplesmente fica onde está.
        const addedBySignature = new Map<string, OrganizerMiner[]>();
        addedById.forEach(m => {
            const sig = getMinerKey(m);
            if (!addedBySignature.has(sig)) addedBySignature.set(sig, []);
            addedBySignature.get(sig)!.push(m);
        });

        const matchedAddedIds = new Set<string>();
        const unchangedRemoved: OrganizerMiner[] = [];
        const removed: OrganizerMiner[] = [];
        removedById.forEach(m => {
            const candidates = addedBySignature.get(getMinerKey(m));
            const twin = candidates && candidates.shift();
            if (twin) {
                matchedAddedIds.add(twin.id);
                unchangedRemoved.push(m); // continua na sala, na posição original
            } else {
                removed.push(m);
            }
        });
        const added = addedById.filter(s => !matchedAddedIds.has(s.id));

        const intermediate = [
            ...initialMiners.filter(initM => currentIds.has(initM.id)),
            ...unchangedRemoved
        ];
        return { removed, added, intermediate };
    };

    const toStrikethrough = (text: string): string => {
        return text.split('').map(char => char + '\u0336').join('');
    };

    const formatExportBonus = (bonusPercent: number, isDuplicate: boolean): string => {
        const rawBonus = `+${bonusPercent}%`;
        if (isDuplicate && bonusPercent > 0) {
            return `${toStrikethrough(rawBonus)} ${t('[Repetido: +0%]')}`;
        }
        return rawBonus;
    };

    const downloadFile = (content: BlobPart, filename: string, mimeType: string) => {
        const blob = new Blob([content], { type: mimeType });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = filename;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
    };

    const generateModificationsXLSX = (): Uint8Array => {
        const { removed, added, intermediate } = getModificationsData();
        const initial = initialRoomState?.miners || [];
        const ceiling = ceilingInput.trim() ? parseCeilingValueToGhs(ceilingInput, ceilingUnit) : null;
        return buildRoomWorkbook<OrganizerMiner>({
            initial,
            kept: intermediate,
            removed,
            added,
            racks: initialRoomState?.racks || [],
            keyOf: getMinerKey,
            account: accountPower,
            capacity: currentRoomStats.maxCellsCapacity,
            ceilingGhs: ceiling,
            player: profileData?.name,
            league: profileData?.league?.title?.[getLang()] || profileData?.league?.title?.en
        });
    };

    const generateModificationsTXT = (): string => {
        const { removed, added, intermediate } = getModificationsData();
        const userName = profileData?.name || t('Jogador');
        const userLeague = profileData?.league?.title?.en || profileData?.league?.title?.pt || 'N/A';
        const dateStr = new Date().toLocaleString(locale());
        const romanNumerals = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X'];

        // Métricas Intermediárias (após as remoções e antes das inserções)
        let interMinersPower = 0;
        let interCells = 0;
        const interSeenKeys = new Set<string>();
        let interBaseBonus = 0;

        intermediate.forEach(m => {
            interMinersPower += m.power;
            interCells += (m.size === 1 ? 1 : 2);
            const key = getMinerKey(m);
            if (!interSeenKeys.has(key)) {
                interSeenKeys.add(key);
                interBaseBonus += m.bonus_percent;
            }
        });

        const interTotalRealPower = interMinersPower * (1 + interBaseBonus / 100);

        const lines: string[] = [];
        lines.push('========================================================================================');
        lines.push(t('                    RELATÓRIO DE MODIFICAÇÕES DA SALA - ROLLERCOIN'));
        lines.push('========================================================================================');
        lines.push(t('Jogador: {a}  |  Liga: {b}  |  Data: {c}', { a: userName, b: userLeague, c: dateStr }));
        lines.push('');
        lines.push(t('--- RESUMO DO PODER DO USUÁRIO ---'));

        const initPoder = initialRoomState ? formatPower(initialRoomState.minersPower) : '0 GH/s';
        const finalPoder = formatPower(currentRoomStats.poderBruto);
        const deltaPoderStr = formatPower(liveDeltas.deltaPoder, true);
        const deltaPoderPctStr = formatPctChange(liveDeltas.deltaPoderPct);
        lines.push(t('• Poder Bruto (Miners):        Inicial: {a} -> Interm. (Pós-Remoção): {b} -> Final: {c} (Δ {d} / {e})', { a: initPoder, b: formatPower(interMinersPower), c: finalPoder, d: deltaPoderStr, e: deltaPoderPctStr }));

        const initBonus = initialRoomState ? initialRoomState.totalBonusPercent.toFixed(2) + '%' : '0.00%';
        const finalBonus = (currentRoomStats.bonusBruto || 0).toFixed(2) + '%';
        const deltaBonusStr = formatBonusDelta(liveDeltas.deltaBonus);
        const deltaBonusPctStr = formatPctChange(liveDeltas.deltaBonusPct);
        lines.push(t('• Bônus das Miners:            Inicial: {a} -> Interm. (Pós-Remoção): {b}% -> Final: {c} (Δ {d} / {e})', { a: initBonus, b: interBaseBonus.toFixed(2), c: finalBonus, d: deltaBonusStr, e: deltaBonusPctStr }));

        if (accountPower) {
            lines.push(t('   - Fora da conta:            Set/Exchange: {a}% | Racks: {b}', { a: accountPower.setExchangePct.toFixed(2), b: formatPower(accountPower.racks) }));
        }

        const initReal = initialRoomState ? formatPower(initialRoomState.totalRealPower) : '0 GH/s';
        const finalReal = formatPower(currentRoomStats.poderReal);
        const deltaRealStr = formatPower(liveDeltas.deltaRealPower, true);
        const deltaRealPctStr = formatPctChange(liveDeltas.deltaRealPowerPct);
        lines.push(t('• Poder Real Efetivo:          Inicial: {a} -> Interm. (Pós-Remoção): {b} -> Final: {c} (Δ {d} / {e})', { a: initReal, b: formatPower(interTotalRealPower), c: finalReal, d: deltaRealStr, e: deltaRealPctStr }));

        if (accountPower && initialRoomState) {
            const before = accountTotals(accountPower, initialRoomState.minersPower, initialRoomState.totalBonusPercent).total;
            const after = accountTotals(accountPower, currentRoomStats.poderBruto, currentRoomStats.bonusBruto).total;
            lines.push(t('• Poder Total na Conta (projeção, com freon, hamster e temporário): Inicial: {a} -> Final: {b} (Δ {c})', { a: formatPower(before), b: formatPower(after), c: formatPower(after - before, true) }));
        }

        const initCells = initialRoomState ? t('{a} cél.', { a: initialRoomState.initialTotalCells }) : t('0 cél.');
        const finalCells = t('{a} / {b} cél. ({c} livres)', { a: currentRoomStats.totalCells, b: currentRoomStats.maxCellsCapacity, c: currentRoomStats.availableCells });
        const deltaCellsStr = (liveDeltas.deltaCells > 0 ? '+' : '') + liveDeltas.deltaCells + t(' cél.');
        lines.push(t('• Células da Sala:             Inicial: {a} -> Interm.: {b} cél. -> Final: {c}', { a: initCells, b: interCells, c: finalCells }));
        lines.push(t('                               Composição Final: {a}x 1C ({b}c) • {c}x 2C ({d}c) • {e} Vendíveis', { a: currentRoomStats.count1C, b: currentRoomStats.cells1C, c: currentRoomStats.count2C, d: currentRoomStats.cells2C, e: currentRoomStats.sellableCount }));
        lines.push('');

        lines.push('========================================================================================');
        lines.push(t('            MINERADORES REMOVIDOS DA SALA (SAÍRAM: {a})', { a: removed.length }));
        lines.push('========================================================================================');
        if (removed.length === 0) {
            lines.push(t('Nenhum minerador foi removido da sala.'));
        } else {
            const interKeysCount = new Map<string, number>();
            intermediate.forEach(m => {
                const k = getMinerKey(m);
                interKeysCount.set(k, (interKeysCount.get(k) || 0) + 1);
            });
            const remBonusProvidedKeys = new Set<string>();

            removed.forEach((rem, idx) => {
                const lvl = romanNumerals[rem.level] || `${rem.level + 1}`;
                const sizeStr = rem.size === 1 ? '1C' : '2C';
                const statusStr = rem.canBeSold ? t('Vendível') : t('Inegociável');
                const locStr = getMinerLocationLabel(rem);

                const key = getMinerKey(rem);
                const hasInIntermediate = (interKeysCount.get(key) || 0) > 0;
                let isRemDuplicate = false;
                if (hasInIntermediate) {
                    isRemDuplicate = true;
                } else {
                    if (remBonusProvidedKeys.has(key)) {
                        isRemDuplicate = true;
                    } else {
                        remBonusProvidedKeys.add(key);
                        isRemDuplicate = false;
                    }
                }

                const bnsStr = formatExportBonus(rem.bonus_percent, isRemDuplicate);
                lines.push(t('{a}. {b} [Nível {c} • {d}]', { a: idx + 1, b: rem.name, c: lvl, d: sizeStr }));
                lines.push(t('   Poder: {a} | Bônus: {b} | Localização: {c} | Status: {d}', { a: formatPower(rem.power), b: bnsStr, c: locStr, d: statusStr }));
            });
        }
        lines.push('');

        lines.push('========================================================================================');
        lines.push(t('            MINERADORES INSERIDOS NA SALA (ENTRARAM: {a})', { a: added.length }));
        lines.push('========================================================================================');
        if (added.length === 0) {
            lines.push(t('Nenhum minerador novo foi inserido na sala.'));
        } else {
            const enrichedMap = new Map<string, OrganizerMiner>();
            currentRoomStats.enrichedMiners.forEach(m => {
                enrichedMap.set(m.id, m);
            });

            added.forEach((add, idx) => {
                const lvl = romanNumerals[add.level] || `${add.level + 1}`;
                const sizeStr = add.size === 1 ? '1C' : '2C';
                const statusStr = add.canBeSold ? t('Vendível') : t('Inegociável');
                const origStr = add.location_label || t('Inventário');

                const enrichedAdd = enrichedMap.get(add.id);
                const isAddDuplicate = enrichedAdd ? !enrichedAdd.isFirstInRoom : false;
                const bnsStr = formatExportBonus(add.bonus_percent, isAddDuplicate);

                lines.push(t('{a}. {b} [Nível {c} • {d}]', { a: idx + 1, b: add.name, c: lvl, d: sizeStr }));
                lines.push(t('   Poder: {a} | Bônus: {b} | Origem: {c} | Status: {d}', { a: formatPower(add.power), b: bnsStr, c: origStr, d: statusStr }));
            });
        }
        lines.push('========================================================================================');

        return lines.join('\r\n');
    };

    const handleExportRoomJSON = () => {
        const data = {
            exportDate: new Date().toISOString(),
            profile: profileData ? { name: profileData.name, league: profileData.league?.title?.en } : null,
            stats: {
                minersCount: currentRoomStats.minersCount,
                totalCells: currentRoomStats.totalCells,
                maxCellsCapacity: currentRoomStats.maxCellsCapacity,
                availableCells: currentRoomStats.availableCells,
                poderBrutoGhs: currentRoomStats.poderBruto,
                bonusBrutoPercent: currentRoomStats.bonusBruto,
                poderRealGhs: currentRoomStats.poderReal
            },
            miners: salaMiners
        };

        const jsonStr = JSON.stringify(data, null, 2);
        navigator.clipboard.writeText(jsonStr);
        setCopiedAlert(true);
        setTimeout(() => setCopiedAlert(false), 2500);
    };

    return (
        <div className="space-y-8 animate-fade-in max-w-[1700px] w-full mx-auto px-2 sm:px-4 md:px-6 pb-24 font-sans">
            <SheetStatusNotice status={sheetStatus} />
            <div className="text-center space-y-2">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-500/10 text-blue-500 font-black text-xs uppercase tracking-widest">
                    <Sparkles size={14} /> {t('Ferramenta de Otimização')}
                </div>
                <h1 className="font-display text-3xl md:text-5xl font-black text-slate-800 dark:text-white uppercase tracking-tight">
                    {t('Organizador de Sala')}
                </h1>
                <p className="text-slate-500 dark:text-slate-400 max-w-2xl mx-auto text-sm">
                    {t('Construa e compare o poder da sua sala, gerencie células ocupadas e livres, simule trocas com o inventário e visualize o')} <span className="font-bold text-blue-500">{t('Poder Real')}</span> {t('em tempo real!')}
                </p>
            </div>

            <div className="bg-white dark:bg-dark-800 p-5 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-700 space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
                    <div className="md:col-span-5 flex gap-2">
                        <div className="relative flex-grow">
                            <input
                                type="text"
                                value={userLink}
                                onChange={(e) => setUserLink(e.target.value)}
                                onKeyDown={(e) => {
                                    if (e.key === 'Enter') {
                                        e.preventDefault();
                                        handleLoadRoom();
                                    }
                                }}
                                placeholder={t('Link do Perfil ou ID RollerCoin (ex: RKFox)')}
                                className="w-full pl-10 pr-4 py-3 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white text-sm font-medium outline-none focus:ring-2 focus:ring-blue-500 transition-all"
                            />
                            <Search className="absolute left-3 top-3.5 text-slate-400" size={18} />
                        </div>
                        <button
                            onClick={handleLoadRoom}
                            disabled={loading}
                            className="px-5 py-3 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white font-black text-xs uppercase tracking-wider rounded-xl shadow-lg shadow-blue-500/20 transition-all flex items-center gap-2 whitespace-nowrap active:scale-95"
                        >
                            {loading ? <RefreshCw className="animate-spin" size={16} /> : <Download size={16} />}
                            {t('Carregar Sala')}
                        </button>
                    </div>

                    <div className="md:col-span-3 grid grid-cols-2 md:grid-cols-1 gap-2">
                        {[
                            {
                                key: 'set',
                                label: t('Bônus de Set/Exchange (%)'),
                                value: accountPower ? `${accountPower.setExchangePct.toFixed(2).replace('.', decSep())}%` : '-',
                                alert: Boolean(accountPower && accountPower.setExchangePct > 0),
                                tip: accountPower && accountPower.setExchangePct > 0
                                    ? t('Garanta que você não tem bônus de set ativo. O de set conta para a liga e não está nesta conta, então pode fazer você passar do teto. O de exchange não conta para subir de liga.')
                                    : t('O jogo informa set e exchange juntos. Este valor não entra nas contas.')
                            },
                            {
                                key: 'racks',
                                label: t('Poder de Racks'),
                                value: accountPower ? formatPower(accountPower.racks) : '-',
                                alert: Boolean(accountPower && (accountPower.racks > 0 || bonusRacks.length > 0)),
                                tip: accountPower && (accountPower.racks > 0 || bonusRacks.length > 0)
                                    ? t('Remova os racks com bônus. Eles contam para a liga e não estão nesta conta, então podem fazer você passar do teto.') + (bonusRacks.length ? ` ${t('Onde estão: {a}', { a: bonusRacks.join('; ') })}` : '')
                                    : t('Poder que os racks com bônus somam na conta. Deve ficar em zero.')
                            }
                        ].map(f => (
                            <div
                                key={f.key}
                                tabIndex={0}
                                aria-describedby={`dica-${f.key}`}
                                className={`group relative px-3 py-2 rounded-xl border shadow-inner cursor-help outline-none focus-visible:ring-2 focus-visible:ring-blue-500 ${f.alert
                                    ? 'bg-red-50 dark:bg-red-950/40 border-red-500'
                                    : 'bg-slate-50 dark:bg-slate-900/80 border-slate-200 dark:border-slate-700'}`}
                            >
                                <span className={`flex items-center gap-1 text-[10px] font-black uppercase tracking-wider ${f.alert ? 'text-red-600 dark:text-red-400' : 'text-slate-500 dark:text-slate-400'}`}>
                                    {f.alert && <AlertTriangle size={12} className="flex-shrink-0" />} {f.label}
                                </span>
                                <span className={`block font-mono font-black text-sm ${f.alert ? 'text-red-600 dark:text-red-400' : 'text-slate-700 dark:text-slate-200'}`}>{f.value}</span>
                                <span
                                    id={`dica-${f.key}`}
                                    role="tooltip"
                                    className="hidden group-hover:block group-focus:block absolute z-30 left-0 top-full mt-1 w-72 max-w-[80vw] p-3 rounded-xl bg-slate-900 text-white text-xs font-medium leading-relaxed shadow-xl border border-slate-700"
                                >
                                    {f.tip}
                                </span>
                            </div>
                        ))}
                    </div>

                    <div className="md:col-span-4 flex flex-wrap items-center justify-end gap-2">
                        {/* Botões do Otimizador Automático de Montagem */}
                        <div className="flex bg-slate-100 dark:bg-slate-900 p-1 rounded-xl border border-slate-200 dark:border-slate-700 shadow-xs">
                            <button
                                onClick={() => openOptimizeModal('real_power')}
                                className="px-2.5 py-1.5 text-xs font-black uppercase tracking-wider rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white transition-all shadow-sm flex items-center gap-1 active:scale-95"
                                title={t('Preenche a sala maximizando o Poder Real total (Equilíbrio ideal de Força e Bônus)')}
                            >
                                <Wand2 size={13} /> {t('Auto Real')}
                            </button>
                            <button
                                onClick={() => openOptimizeModal('power')}
                                className="px-2 py-1.5 text-xs font-bold text-slate-600 dark:text-slate-300 hover:text-blue-500 rounded-lg transition-all flex items-center gap-1"
                                title={t('Preenche a sala com o máximo de poder bruto possível')}
                            >
                                <Zap size={13} /> {t('Força')}
                            </button>
                        </div>

                        <button
                            onClick={() => setShowTextModal(true)}
                            className="px-3 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs uppercase tracking-wider rounded-xl shadow-sm transition-all flex items-center gap-1.5 active:scale-95"
                        >
                            <Upload size={14} /> {t('+ Inv.')}
                        </button>
                        {initialRoomState && (
                            <button
                                onClick={handleRestoreInitialRoom}
                                className="px-3 py-2 bg-slate-100 dark:bg-slate-700 hover:bg-slate-200 dark:hover:bg-slate-600 text-slate-700 dark:text-slate-200 font-bold text-xs uppercase tracking-wider rounded-xl transition-all flex items-center gap-1.5 active:scale-95"
                                title={t('Restaura a lista original da sala')}
                            >
                                <RotateCcw size={14} /> {t('Original')}
                            </button>
                        )}
                        <button
                            onClick={() => {
                                if (!initialRoomState) {
                                    setStatusMessage({ text: t("Carregue o perfil e sala inicial antes de exportar modificações."), type: 'error' });
                                    return;
                                }
                                setShowExportModal(true);
                            }}
                            className="px-3 py-2 bg-slate-800 dark:bg-slate-900 hover:bg-black text-white font-bold text-xs uppercase tracking-wider rounded-xl shadow-sm transition-all flex items-center gap-1.5 active:scale-95"
                            title={t('Exportar relatório de modificações da sala (Excel / Texto)')}
                        >
                            <FileSpreadsheet size={14} className="text-emerald-400" />
                            <span>{t('Exportar')}</span>
                        </button>
                        <button
                            onClick={() => setShowWelcomeAlert(true)}
                            className="px-2.5 py-2 bg-amber-500/10 hover:bg-amber-500/20 text-amber-600 dark:text-amber-400 border border-amber-500/30 rounded-xl font-bold text-xs uppercase tracking-wider transition-all flex items-center gap-1 active:scale-95 shadow-xs"
                            title={t('Ver avisos e limitações da ferramenta')}
                        >
                            <AlertTriangle size={14} />
                        </button>
                    </div>
                </div>

                {statusMessage && (
                    <div className={`p-3 rounded-xl text-xs font-bold flex items-center gap-2 ${statusMessage.type === 'success'
                        ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800'
                        : statusMessage.type === 'error'
                            ? 'bg-red-50 dark:bg-red-950/40 text-red-600 dark:text-red-400 border border-red-200 dark:border-red-800'
                            : 'bg-blue-50 dark:bg-blue-950/40 text-blue-600 dark:text-blue-400 border border-blue-200 dark:border-blue-800'
                        }`}>
                        <Info size={14} />
                        {statusMessage.text}
                    </div>
                )}
            </div>

            <div className="space-y-4">
                {profileData ? (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div className="bg-white dark:bg-dark-800 p-5 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-700 flex items-center gap-4">
                            <div className="w-14 h-14 bg-blue-50 dark:bg-blue-900/30 rounded-2xl overflow-hidden border border-blue-100 dark:border-blue-800 flex-shrink-0 flex items-center justify-center">
                                <img
                                    src={`https://avatars.rollercoin.com/static/avatars/thumbnails/50/${profileData.avatar_id}.png`}
                                    className="w-full h-full object-cover"
                                    alt=""
                                    onError={(e) => { (e.target as HTMLElement).style.display = 'none'; }}
                                />
                            </div>
                            <div>
                                <p className="text-[10px] text-slate-400 uppercase font-black tracking-wider">{t('Jogador')}</p>
                                <p className="font-display font-black text-xl dark:text-white uppercase leading-tight">{profileData.name}</p>
                            </div>
                        </div>

                        <div className="bg-white dark:bg-dark-800 p-5 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-700 flex items-center gap-4">
                            <div className="p-3.5 bg-purple-50 dark:bg-purple-900/30 text-purple-600 rounded-2xl flex-shrink-0">
                                <Award size={24} />
                            </div>
                            <div>
                                <p className="text-[10px] text-slate-400 uppercase font-black tracking-wider">{t('Liga Atual')}</p>
                                <p className="font-display font-black text-xl dark:text-white uppercase leading-tight">
                                    {profileData.league?.title?.en || profileData.league?.title?.pt || 'N/A'}
                                </p>
                            </div>
                        </div>
                    </div>
                ) : (
                    <div className="bg-gradient-to-r from-blue-900/90 via-slate-900 to-slate-900 text-white p-5 rounded-2xl border border-blue-500/30 shadow-xl flex items-center justify-between gap-4">
                        <div className="flex items-center gap-3">
                            <div className="p-3 bg-blue-500/20 text-blue-400 rounded-xl border border-blue-400/20">
                                <Calculator size={24} />
                            </div>
                            <div>
                                <p className="text-[10px] font-black uppercase text-blue-400 tracking-wider">{t('Organizador de Sala')}</p>
                                <h2 className="text-lg md:text-xl font-black text-white tracking-tight">
                                    {t('Carregue seu link de perfil ou ID RollerCoin acima para iniciar')}
                                </h2>
                            </div>
                        </div>
                    </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                    <div className="bg-white dark:bg-dark-800 p-5 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-sm relative overflow-hidden">
                        <div className="flex items-center justify-between mb-2">
                            <span className="text-[10px] font-black uppercase tracking-wider text-slate-400">{t('Poder Bruto (Miners)')}</span>
                            <div className="p-1.5 rounded-lg bg-blue-50 dark:bg-blue-900/30 text-blue-500">
                                <Zap size={16} />
                            </div>
                        </div>
                        <div className="text-xl md:text-2xl font-black text-slate-800 dark:text-white font-mono">
                            {formatPower(currentRoomStats.poderBruto)}
                        </div>
                        <div className="mt-2 flex items-center gap-2">
                            {initialRoomState ? (
                                <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-bold ${liveDeltas.deltaPoder > 0
                                    ? 'bg-emerald-50 dark:bg-emerald-950/50 text-emerald-600 dark:text-emerald-400'
                                    : liveDeltas.deltaPoder < 0
                                        ? 'bg-red-50 dark:bg-red-950/50 text-red-600 dark:text-red-400'
                                        : 'bg-slate-100 dark:bg-slate-800 text-slate-500'
                                    }`}>
                                    {liveDeltas.deltaPoder > 0 ? <TrendingUp size={12} /> : liveDeltas.deltaPoder < 0 ? <TrendingDown size={12} /> : null}
                                    Δ {formatPower(liveDeltas.deltaPoder, true)} ({formatPctChange(liveDeltas.deltaPoderPct)})
                                </span>
                            ) : (
                                <span className="text-[10px] text-slate-400 font-medium">{t('Soma das máquinas na sala')}</span>
                            )}
                        </div>
                    </div>

                    <div className="bg-white dark:bg-dark-800 p-5 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-sm relative overflow-hidden flex flex-col justify-between">
                        <div>
                            <div className="flex items-center justify-between mb-2">
                                <span className="text-[10px] font-black uppercase tracking-wider text-slate-400">{t('Bônus das Miners')}</span>
                                <div className="p-1.5 rounded-lg bg-cyan-50 dark:bg-cyan-900/30 text-cyan-500">
                                    <Award size={16} />
                                </div>
                            </div>
                            <div className="text-xl md:text-2xl font-black text-cyan-600 dark:text-cyan-400 font-mono">
                                {(currentRoomStats.bonusBruto || 0).toFixed(2)}%
                            </div>
                            <div className="text-[10px] text-slate-500 dark:text-slate-400 font-bold mt-1">
                                {t('Só máquinas únicas. Set, exchange, freon e hamster não entram.')}
                            </div>
                        </div>

                        <div className="mt-2 pt-2 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
                            {initialRoomState ? (
                                <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-bold ${liveDeltas.deltaBonus > 0
                                    ? 'bg-emerald-50 dark:bg-emerald-950/50 text-emerald-600 dark:text-emerald-400'
                                    : liveDeltas.deltaBonus < 0
                                        ? 'bg-red-50 dark:bg-red-950/50 text-red-600 dark:text-red-400'
                                        : 'bg-slate-100 dark:bg-slate-800 text-slate-500'
                                    }`}>
                                    {liveDeltas.deltaBonus > 0 ? <TrendingUp size={12} /> : liveDeltas.deltaBonus < 0 ? <TrendingDown size={12} /> : null}
                                    Δ {formatBonusDelta(liveDeltas.deltaBonus)} ({formatPctChange(liveDeltas.deltaBonusPct)})
                                </span>
                            ) : (
                                <span className="text-[9px] text-slate-400">{t('Repetidas contam uma vez')}</span>
                            )}
                        </div>
                    </div>

                    <div className="bg-gradient-to-br from-emerald-500/10 via-teal-500/5 to-transparent bg-white dark:bg-dark-800 p-5 rounded-2xl border-2 border-emerald-500/40 shadow-md relative overflow-hidden">
                        <div className="flex items-center justify-between mb-2">
                            <span className="text-[10px] font-black uppercase tracking-wider text-emerald-600 dark:text-emerald-400">{t('Poder Real Efetivo')}</span>
                            <div className="p-1.5 rounded-lg bg-emerald-500 text-white shadow-sm">
                                <Sparkles size={16} />
                            </div>
                        </div>
                        <div className="text-xl md:text-2xl font-black text-emerald-600 dark:text-emerald-400 font-mono">
                            {formatPower(currentRoomStats.poderReal)}
                        </div>
                        <div className="mt-2 flex items-center gap-2">
                            {initialRoomState ? (
                                <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-black ${liveDeltas.deltaRealPower > 0
                                    ? 'bg-emerald-500 text-white shadow-sm'
                                    : liveDeltas.deltaRealPower < 0
                                        ? 'bg-red-500 text-white shadow-sm'
                                        : 'bg-slate-200 dark:bg-slate-700 text-slate-600 dark:text-slate-200'
                                    }`}>
                                    {liveDeltas.deltaRealPower > 0 ? <TrendingUp size={12} /> : liveDeltas.deltaRealPower < 0 ? <TrendingDown size={12} /> : null}
                                    Δ {formatPower(liveDeltas.deltaRealPower, true)} ({formatPctChange(liveDeltas.deltaRealPowerPct)})
                                </span>
                            ) : (
                                <span className="text-[10px] text-emerald-600 dark:text-emerald-400 font-bold">{t('Poder com bônus aplicado')}</span>
                            )}
                        </div>
                    </div>

                    <div className="bg-white dark:bg-dark-800 p-5 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-sm flex flex-col justify-between">
                        <div className="flex items-center justify-between mb-1">
                            <span className="text-[10px] font-black uppercase tracking-wider text-slate-400">{t('Células da Sala (Tempo Real)')}</span>
                            <div className="p-1.5 rounded-lg bg-slate-100 dark:bg-slate-700 text-slate-500">
                                <Grid3X3 size={16} />
                            </div>
                        </div>

                        <div className="space-y-1.5">
                            <div className="flex items-baseline justify-between">
                                <div>
                                    <span className="text-xl font-black text-slate-800 dark:text-white font-mono">{currentRoomStats.totalCells}</span>
                                    <span className="text-xs text-slate-400 ml-1">/ {currentRoomStats.maxCellsCapacity || currentRoomStats.totalCells} {t('cél.')}</span>
                                </div>
                                <div>
                                    {currentRoomStats.availableCells > 0 ? (
                                        <span className="text-xs font-black text-emerald-500 bg-emerald-50 dark:bg-emerald-950/40 px-2 py-0.5 rounded-md flex items-center gap-1">
                                            <CheckCircle2 size={12} /> +{currentRoomStats.availableCells} {t('Livres')}
                                        </span>
                                    ) : currentRoomStats.availableCells === 0 ? (
                                        <span className="text-xs font-bold text-slate-400 bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded-md">
                                            {t('100% Ocupada')}
                                        </span>
                                    ) : (
                                        <span className="text-xs font-black text-red-500 bg-red-50 dark:bg-red-950/40 px-2 py-0.5 rounded-md flex items-center gap-1">
                                            <AlertCircle size={12} /> {Math.abs(currentRoomStats.availableCells)} {t('Excedentes')}
                                        </span>
                                    )}
                                </div>
                            </div>

                            <div className="w-full bg-slate-100 dark:bg-slate-700 h-2 rounded-full overflow-hidden">
                                <div
                                    className={`h-full transition-all duration-300 ${currentRoomStats.totalCells <= currentRoomStats.maxCellsCapacity
                                        ? 'bg-emerald-500'
                                        : 'bg-red-500'
                                        }`}
                                    style={{ width: `${Math.min(currentRoomStats.occupationPct, 100)}%` }}
                                />
                            </div>
                        </div>

                        <div className="mt-2 pt-2 border-t border-slate-100 dark:border-slate-800 flex flex-wrap justify-between items-center text-[10px] font-bold text-slate-500">
                            <span>{currentRoomStats.count1C}x 1C ({currentRoomStats.cells1C}c)</span>
                            <span>•</span>
                            <span>{currentRoomStats.count2C}x 2C ({currentRoomStats.cells2C}c)</span>
                            <span>•</span>
                            <span className="text-emerald-600 dark:text-emerald-400">{currentRoomStats.sellableCount} {t('Vendíveis')}</span>
                        </div>
                    </div>
                </div>

                {accountPower && initialRoomState && (() => {
                    const before = accountTotals(accountPower, initialRoomState.minersPower, initialRoomState.totalBonusPercent);
                    const after = accountTotals(accountPower, currentRoomStats.poderBruto, currentRoomStats.bonusBruto);
                    const parts: { label: string; from: number; to: number; note?: string; estimated?: boolean }[] = [
                        { label: t('Miners'), from: initialRoomState.minersPower, to: currentRoomStats.poderBruto },
                        { label: t('Bônus de miners'), from: before.roomBonus, to: after.roomBonus, note: `${currentRoomStats.bonusBruto.toFixed(2)}%` },
                        { label: t('Freon'), from: before.freon, to: after.freon, note: `${accountPower.freonPct.toFixed(2)}%` },
                        { label: t('Bônus de hamster'), from: before.hamster, to: after.hamster, note: `${accountPower.hamsterPct.toFixed(2)}%` },
                        ...(accountPower.setExchangePct > 0 ? [{ label: t('Set/Exchange'), from: before.setExchange, to: after.setExchange, note: `${accountPower.setExchangePct.toFixed(2)}%` }] : []),
                        ...(accountPower.remote > 0 ? [{ label: t('Poder remoto de hamster'), from: before.remote, to: after.remote, note: `x${accountPower.remote}`, estimated: true }] : []),
                        // Sem hamster somando poder, o temporário é o número do próprio jogo, não uma estimativa
                        { label: t('Poder temporário'), from: accountPower.otherTemp, to: accountPower.otherTemp, estimated: accountPower.remote > 0 },
                        { label: t('Jogos'), from: accountPower.games, to: accountPower.games },
                        { label: t('Racks'), from: accountPower.racks, to: accountPower.racks }
                    ];
                    const delta = after.total - before.total;
                    return (
                        <div className="bg-white dark:bg-dark-800 p-5 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-sm space-y-4">
                            <div className="flex flex-wrap items-start justify-between gap-4">
                                <div>
                                    <span className="text-[10px] font-black uppercase tracking-wider text-slate-400">{t('Poder total na conta (projeção)')}</span>
                                    <div className="text-xl md:text-2xl font-black text-slate-800 dark:text-white font-mono">{formatPower(after.total)}</div>
                                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                                        {t('Hoje: {a}', { a: formatPower(before.total) })} • Δ {formatPower(delta, true)}
                                    </p>
                                </div>
                            </div>
                            <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-8 gap-2">
                                {parts.map(part => (
                                    <div key={part.label} className="p-3 rounded-xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-700">
                                        <p className="text-xs font-bold text-slate-500 dark:text-slate-400">{part.label}{part.note ? ` (${part.note.replace('.', decSep())})` : ''}</p>
                                        <p className="font-mono font-black text-sm text-slate-800 dark:text-white">{formatPower(part.to)}</p>
                                        {Math.abs(part.to - part.from) > 0.5 && (
                                            <p className="font-mono text-xs text-slate-500 dark:text-slate-400">Δ {formatPower(part.to - part.from, true)}</p>
                                        )}
                                        {part.estimated && <p className="text-xs italic text-slate-500 dark:text-slate-400">{t('estimado')}</p>}
                                    </div>
                                ))}
                            </div>
                            <p className="text-xs text-slate-500 dark:text-slate-400">
                                {t('Só as miners e o bônus delas entram na otimização. O resto é exibido aqui, e a projeção supõe que continue igual.')}
                                {accountPower.remote > 0 && <> {t('O jogo informa o poder temporário e o remoto dos hamsters somados. O site separa os dois por estimativa. O remoto cresce junto com o poder das miners.')}</>}
                            </p>
                        </div>
                    );
                })()}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">

                {/* COLUNA 1: SALA */}
                <div className="col-span-12 lg:col-span-6 bg-white dark:bg-dark-800 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-700 overflow-hidden flex flex-col min-h-[650px]">
                    <div className="p-4 bg-slate-50 dark:bg-slate-900/50 border-b border-slate-200 dark:border-slate-700 space-y-3">
                        <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                                <div className="p-2 bg-blue-500/10 text-blue-500 rounded-lg">
                                    <LayoutGrid size={18} />
                                </div>
                                <div>
                                    <h3 className="font-display font-black text-slate-800 dark:text-white uppercase tracking-tight text-base">
                                        {t('SALA')}
                                    </h3>
                                    <p className="text-[10px] font-bold text-slate-400 uppercase">
                                        {currentRoomStats.minersCount} {t('Miners •')} {currentRoomStats.totalCells} / {currentRoomStats.maxCellsCapacity} {t('Células')}
                                        {currentRoomStats.availableCells > 0 && (
                                            <span className="text-emerald-500 font-black ml-1">({currentRoomStats.availableCells} {t('livres)')}</span>
                                        )}
                                    </p>
                                </div>
                            </div>

                            {selectedSalaIds.size > 0 && (
                                <div className="flex items-center gap-1.5 animate-fade-in">
                                    <button
                                        onClick={handleBulkMoveSalaToInventory}
                                        className="px-2.5 py-1.5 bg-slate-200 dark:bg-slate-700 hover:bg-slate-300 text-slate-700 dark:text-slate-200 rounded-lg text-[10px] font-black uppercase tracking-wider transition-all flex items-center gap-1"
                                        title={t('Mover selecionados para o Inventário')}
                                    >
                                        <Package size={12} /> ({selectedSalaIds.size}{t(') Inv.')}
                                    </button>
                                    <button
                                        onClick={handleBulkMoveSalaToDiscard}
                                        className="px-2.5 py-1.5 bg-red-500/10 hover:bg-red-500 text-red-500 hover:text-white rounded-lg text-[10px] font-black uppercase tracking-wider transition-all flex items-center gap-1"
                                        title={t('Mover selecionados para o Descarte')}
                                    >
                                        <Trash2 size={12} /> ({selectedSalaIds.size}{t(') Descarte')}
                                    </button>
                                </div>
                            )}
                        </div>

                        <div className="flex gap-2">
                            <div className="relative flex-grow">
                                <input
                                    type="text"
                                    value={salaSearch}
                                    onChange={(e) => setSalaSearch(e.target.value)}
                                    placeholder={t('Buscar miner na sala...')}
                                    className="w-full pl-8 pr-3 py-2 text-xs rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white outline-none focus:ring-2 focus:ring-blue-500"
                                />
                                <Search className="absolute left-2.5 top-2.5 text-slate-400" size={14} />
                            </div>
                            <button
                                onClick={() => {
                                    if (selectedSalaIds.size === displayedSalaMiners.length) {
                                        setSelectedSalaIds(new Set());
                                    } else {
                                        setSelectedSalaIds(new Set(displayedSalaMiners.map(m => m.id)));
                                    }
                                }}
                                className="p-2 text-slate-500 hover:text-blue-500 bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 transition-colors flex items-center gap-1 text-xs font-bold"
                                title={selectedSalaIds.size === displayedSalaMiners.length ? t("Desmarcar todos") : t("Selecionar todos visíveis")}
                            >
                                {selectedSalaIds.size > 0 && selectedSalaIds.size === displayedSalaMiners.length ? <CheckSquare size={16} className="text-blue-500" /> : <Square size={16} />}
                            </button>
                        </div>

                        {(currentRoomStats.dupUnsellableCount > 0 || currentRoomStats.dupSellableCount > 0) && (
                            <div className="flex flex-wrap gap-1.5 pt-0.5">
                                {currentRoomStats.dupUnsellableCount > 0 && (
                                    <button
                                        onClick={handleDiscardUnsellableDuplicates}
                                        className="px-2 py-1 bg-red-500/10 hover:bg-red-500 text-red-500 hover:text-white rounded-lg text-[10px] font-black uppercase tracking-wider transition-all flex items-center gap-1"
                                        title={t('Descartar repetidas que não podem ser vendidas no marketplace')}
                                    >
                                        <Trash2 size={11} /> {t('Descartar')} {currentRoomStats.dupUnsellableCount}{t('x Inegociáveis (+0%)')}
                                    </button>
                                )}
                                {currentRoomStats.dupSellableCount > 0 && (
                                    <button
                                        onClick={handleMoveSellableDuplicatesToInventory}
                                        className="px-2 py-1 bg-emerald-500/10 hover:bg-emerald-500 text-emerald-600 hover:text-white rounded-lg text-[10px] font-black uppercase tracking-wider transition-all flex items-center gap-1"
                                        title={t('Guardar no inventário as repetidas que podem ser vendidas no marketplace')}
                                    >
                                        <ShoppingBag size={11} /> {t('Guardar')} {currentRoomStats.dupSellableCount}{t('x Vendíveis (+0%) no Inv.')}
                                    </button>
                                )}
                            </div>
                        )}

                        <div className="flex flex-wrap items-center gap-2 pt-1 text-[11px]">
                            <div className="flex items-center gap-1 text-slate-500 font-bold">
                                <ArrowUpDown size={12} />
                                <span>{t('Ordenar:')}</span>
                            </div>
                            <select
                                value={salaSort}
                                onChange={(e) => setSalaSort(e.target.value as SalaSortOption)}
                                className="px-2.5 py-1 rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 font-bold text-xs outline-none focus:ring-1 focus:ring-blue-500"
                            >
                                <option value="real_power_desc">{t('Maior Impacto no Poder')}</option>
                                <option value="real_power_asc">{t('Menor Impacto no Poder')}</option>
                                <option value="mais_poder_menos_bonus">{t('+Poder / -Bônus')}</option>
                                <option value="mais_bonus_menos_poder">{t('+Bônus / -Poder')}</option>
                                <option value="power_desc">{t('Maior Poder Bruto')}</option>
                                <option value="power_asc">{t('Menor Poder Bruto')}</option>
                                <option value="bonus_desc">{t('Maior Bônus %')}</option>
                                <option value="bonus_asc">{t('Menor Bônus %')}</option>
                                <option value="name_asc">{t('Nome (A - Z)')}</option>
                            </select>

                            <select
                                value={salaSizeFilter}
                                onChange={(e) => setSalaSizeFilter(e.target.value as any)}
                                className="px-2 py-1 rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 font-bold text-xs outline-none"
                            >
                                <option value="all">{t('Todas Células')}</option>
                                <option value="1">{t('Apenas 1 Célula')}</option>
                                <option value="2">{t('Apenas 2 Células')}</option>
                            </select>

                            <select
                                value={salaSellableFilter}
                                onChange={(e) => setSalaSellableFilter(e.target.value as any)}
                                className="px-2 py-1 rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 font-bold text-xs outline-none"
                            >
                                <option value="all">{t('Negociabilidade (Todas)')}</option>
                                <option value="sellable">{t('Apenas Vendíveis')}</option>
                                <option value="not_sellable">{t('Apenas Inegociáveis')}</option>
                            </select>

                            <select
                                value={salaDuplicateFilter}
                                onChange={(e) => setSalaDuplicateFilter(e.target.value as any)}
                                className="px-2 py-1 rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 font-bold text-xs outline-none"
                            >
                                <option value="all">{t('Todos os Itens')}</option>
                                <option value="unique">{t('Apenas Únicos')}</option>
                                <option value="duplicates">{t('Apenas Repetidos')}</option>
                                <option value="dup_unsellable">{t('Repetidos Inegociáveis')}</option>
                                <option value="dup_sellable">{t('Repetidos Vendíveis')}</option>
                            </select>
                        </div>
                    </div>

                    <div className="flex-grow overflow-y-auto max-h-[750px] divide-y divide-slate-100 dark:divide-slate-800/50 p-2">
                        {displayedSalaMiners.length === 0 ? (
                            <div className="py-24 text-center text-slate-400 space-y-3">
                                <LayoutGrid size={40} className="mx-auto opacity-30" />
                                <p className="text-xs font-bold uppercase tracking-wider">{t('Nenhum minerador na Sala')}</p>
                                <p className="text-[11px] text-slate-500">{t('Carregue um perfil acima ou adicione itens do inventário.')}</p>
                            </div>
                        ) : (
                            displayedSalaMiners.map((miner) => {
                                const isSelected = selectedSalaIds.has(miner.id);
                                return (
                                    <div
                                        key={miner.id}
                                        className={`p-3 rounded-xl transition-all flex items-center justify-between gap-3 group hover:bg-slate-50 dark:hover:bg-slate-800/40 ${isSelected ? 'bg-blue-50/60 dark:bg-blue-950/20 border border-blue-200 dark:border-blue-800' : ''
                                            }`}
                                    >
                                        <div className="flex items-center gap-3 min-w-0">
                                            <button
                                                onClick={() => {
                                                    const next = new Set(selectedSalaIds);
                                                    if (next.has(miner.id)) next.delete(miner.id);
                                                    else next.add(miner.id);
                                                    setSelectedSalaIds(next);
                                                }}
                                                className="text-slate-300 hover:text-blue-500 transition-colors"
                                            >
                                                {isSelected ? <CheckSquare size={16} className="text-blue-500" /> : <Square size={16} />}
                                            </button>

                                            <div className="w-11 h-11 bg-slate-100 dark:bg-slate-800 rounded-lg p-1 flex-shrink-0 flex items-center justify-center relative">
                                                <img
                                                    src={`https://static.rollercoin.com/static/img/market/miners/${miner.filename}.gif?v=1`}
                                                    alt={miner.name}
                                                    onError={(e) => {
                                                        (e.target as HTMLElement).style.display = 'none';
                                                    }}
                                                    className="w-full h-full object-contain"
                                                />
                                                <span className={`absolute -bottom-1 -right-1 text-[8px] font-black px-1 rounded ${miner.size === 1 ? 'bg-indigo-600 text-white' : 'bg-slate-900 text-white'}`} title={t('{n} Célula(s)', { n: miner.size })}>
                                                    {miner.size}C
                                                </span>
                                            </div>

                                            <div className="min-w-0 flex-1">
                                                <div className="flex items-center gap-1.5 flex-wrap">
                                                    <span className="font-bold text-xs text-slate-800 dark:text-white truncate" title={miner.name}>
                                                        {miner.name}
                                                    </span>

                                                    {renderLevelBadge(miner.level, miner.hasEstimatedLevel, miner.isLegacyStar)}

                                                    {miner.canBeSold ? (
                                                        <span className="inline-flex items-center gap-0.5 text-[8px] font-black uppercase px-1.5 py-0.5 rounded bg-emerald-100 dark:bg-emerald-900/40 text-emerald-600 dark:text-emerald-400" title={t('Item negociável no Marketplace')}>
                                                            <ShoppingBag size={9} /> {t('Vendível')}
                                                        </span>
                                                    ) : (
                                                        <span className="inline-flex items-center gap-0.5 text-[8px] font-black uppercase px-1.5 py-0.5 rounded bg-slate-200 dark:bg-slate-700 text-slate-500 dark:text-slate-400" title={t('Item inegociável')}>
                                                            <Lock size={9} /> {t('Inegociável')}
                                                        </span>
                                                    )}

                                                    {!miner.isFirstInRoom && (
                                                        <span className="text-[8px] font-black uppercase px-1.5 py-0.5 rounded bg-amber-100 dark:bg-amber-900/30 text-amber-600 dark:text-amber-400" title={t('Item repetido não gera bônus na sala')}>
                                                            {t('Repetido (+0%)')}
                                                        </span>
                                                    )}
                                                </div>

                                                <div className="flex items-center gap-2 text-[10px] mt-0.5 font-mono flex-wrap">
                                                    <span className="font-mono font-bold text-slate-700 dark:text-slate-300">
                                                        {formatPower(miner.power)}
                                                    </span>
                                                    <span className="text-slate-400">•</span>
                                                    <span className={`font-bold ${miner.isFirstInRoom ? 'text-cyan-500' : 'text-slate-400 line-through'}`}>
                                                        +{miner.bonus_percent}{t('% Bônus')}
                                                    </span>
                                                    <span className="text-slate-400">•</span>
                                                    <span
                                                        className="font-mono font-black text-rose-500 dark:text-rose-400"
                                                        title={t('Impacto no Poder Total: Poder que será reduzido de toda a conta se você retirar esta máquina da sala')}
                                                    >
                                                        {t('Impacto: -')}{formatPower(miner.marginalImpact || 0)}
                                                    </span>
                                                </div>

                                                <div className="text-[9px] font-bold text-slate-400 dark:text-slate-500 mt-0.5 flex items-center gap-1.5">
                                                    <MapPin size={10} className="text-slate-400 flex-shrink-0" />
                                                    <span>{getMinerLocationLabel(miner)}</span>
                                                </div>
                                            </div>
                                        </div>

                                        <div className="flex items-center gap-1 opacity-90 group-hover:opacity-100 flex-shrink-0">
                                            <button
                                                onClick={() => handleMoveSalaToInventory(miner.id)}
                                                className="p-1.5 text-slate-400 hover:text-blue-500 hover:bg-blue-50 dark:hover:bg-slate-700 rounded-lg transition-colors"
                                                title={miner.canBeSold ? t("Guardar no Inventário (Recomendado para vender)") : t("Mover para o Inventário")}
                                            >
                                                <Package size={15} />
                                            </button>
                                            <button
                                                onClick={() => handleMoveSalaToDiscard(miner.id)}
                                                className="p-1.5 text-slate-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-slate-700 rounded-lg transition-colors"
                                                title={!miner.canBeSold ? t("Mover para Descarte (Inegociável)") : t("Mover para o Descarte")}
                                            >
                                                <Trash2 size={15} />
                                            </button>
                                        </div>
                                    </div>
                                );
                            })
                        )}
                    </div>
                </div>

                {/* COLUNA 2: INVENTÁRIO / DESCARTE */}
                <div className="col-span-12 lg:col-span-6 bg-white dark:bg-dark-800 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-700 overflow-hidden flex flex-col min-h-[650px]">
                    <div className="p-4 bg-slate-50 dark:bg-slate-900/50 border-b border-slate-200 dark:border-slate-700 space-y-3">
                        <div className="flex items-center justify-between gap-3 flex-wrap">
                            <div className="p-1 bg-slate-200/80 dark:bg-slate-800 rounded-xl flex items-center gap-1">
                                <button
                                    onClick={() => setRightPanelTab('inventory')}
                                    className={`px-3 py-1.5 rounded-lg text-xs font-black uppercase tracking-wider transition-all flex items-center gap-2 ${rightPanelTab === 'inventory'
                                        ? 'bg-white dark:bg-dark-700 text-emerald-600 dark:text-emerald-400 shadow-sm'
                                        : 'text-slate-500 hover:text-slate-800 dark:hover:text-white'
                                        }`}
                                >
                                    <Package size={15} />
                                    <span>{t('Inventário')}</span>
                                    <span className="text-[10px] px-1.5 py-0.2 rounded-full bg-emerald-100 dark:bg-emerald-900/40 text-emerald-600 dark:text-emerald-400 font-mono font-bold">
                                        {inventoryMiners.reduce((acc, m) => acc + (m.quantity || 1), 0)}
                                    </span>
                                </button>

                                <button
                                    onClick={() => setRightPanelTab('discard')}
                                    className={`px-3 py-1.5 rounded-lg text-xs font-black uppercase tracking-wider transition-all flex items-center gap-2 ${rightPanelTab === 'discard'
                                        ? 'bg-white dark:bg-dark-700 text-red-500 shadow-sm'
                                        : 'text-slate-500 hover:text-slate-800 dark:hover:text-white'
                                        }`}
                                >
                                    <Trash2 size={15} />
                                    <span>{t('Descarte')}</span>
                                    {discardMiners.length > 0 && (
                                        <span className="text-[10px] px-1.5 py-0.2 rounded-full bg-red-500 text-white font-mono font-black animate-pulse">
                                            {discardMiners.length}
                                        </span>
                                    )}
                                </button>
                            </div>

                            {rightPanelTab === 'inventory' ? (
                                <button
                                    onClick={() => setShowTextModal(true)}
                                    className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-black uppercase tracking-wider transition-all flex items-center gap-1.5 shadow-sm active:scale-95"
                                    title={t('Colar texto copiado do RollerCoin')}
                                >
                                    <Upload size={14} /> {t('+ Colar Texto')}
                                </button>
                            ) : (
                                discardMiners.length > 0 && (
                                    <button
                                        onClick={() => setDiscardMiners([])}
                                        className="px-3 py-1.5 bg-red-500/10 hover:bg-red-500 text-red-500 hover:text-white rounded-lg text-xs font-black uppercase tracking-wider transition-all flex items-center gap-1.5"
                                        title={t('Limpar todos os itens do descarte')}
                                    >
                                        <Trash2 size={14} /> {t('Esvaziar Descarte')}
                                    </button>
                                )
                            )}
                        </div>

                        {rightPanelTab === 'inventory' ? (
                            <div className="space-y-2">
                                <div className="relative">
                                    <input
                                        type="text"
                                        value={invSearch}
                                        onChange={(e) => setInvSearch(e.target.value)}
                                        placeholder={t('Buscar no inventário...')}
                                        className="w-full pl-8 pr-3 py-2 text-xs rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white outline-none focus:ring-2 focus:ring-emerald-500"
                                    />
                                    <Search className="absolute left-2.5 top-2.5 text-slate-400" size={14} />
                                </div>

                                <div className="flex items-center gap-2">
                                    <div className="flex items-center gap-1 text-slate-500 font-bold text-[11px] flex-shrink-0">
                                        <ArrowUpDown size={12} />
                                        <span>{t('Ordenar:')}</span>
                                    </div>
                                    <select
                                        value={invSort}
                                        onChange={(e) => setInvSort(e.target.value as InvSortOption)}
                                        className="w-full px-2.5 py-1 rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 font-bold text-xs outline-none focus:ring-1 focus:ring-emerald-500"
                                    >
                                        <option value="real_power_desc">{t('Maior Impacto no Poder')}</option>
                                        <option value="real_power_asc">{t('Menor Impacto no Poder')}</option>
                                        <option value="mais_poder_menos_bonus">{t('+Poder / -Bônus')}</option>
                                        <option value="mais_bonus_menos_poder">{t('+Bônus / -Poder')}</option>
                                        <option value="power_desc">{t('Maior Poder Bruto')}</option>
                                        <option value="power_asc">{t('Menor Poder Bruto')}</option>
                                        <option value="bonus_desc">{t('Maior Bônus %')}</option>
                                        <option value="bonus_asc">{t('Menor Bônus %')}</option>
                                        <option value="name_asc">{t('Nome (A - Z)')}</option>
                                    </select>
                                </div>

                                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                                    <select
                                        value={invPresenceFilter}
                                        onChange={(e) => setInvPresenceFilter(e.target.value as any)}
                                        className="px-2 py-1.5 rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 font-bold text-[11px] outline-none focus:ring-1 focus:ring-emerald-500"
                                        title={t('Filtrar por presença na Sala ou repetição')}
                                    >
                                        <option value="all">{t('Presença: Todos')}</option>
                                        <option value="new_to_room">{t('Novidade (Bônus Ativo)')}</option>
                                        <option value="in_room">{t('Tem na Sala')}</option>
                                        <option value="dup_inventory">{t('Repetidas no Inventário')}</option>
                                    </select>

                                    <select
                                        value={invMarketFilter}
                                        onChange={(e) => setInvMarketFilter(e.target.value as any)}
                                        className="px-2 py-1.5 rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 font-bold text-[11px] outline-none"
                                    >
                                        <option value="all">{t('Todas as Miners')}</option>
                                        <option value="sellable">{t('Apenas Vendíveis')}</option>
                                        <option value="not_sellable">{t('Apenas Inegociáveis')}</option>
                                    </select>

                                    <select
                                        value={invSizeFilter}
                                        onChange={(e) => setInvSizeFilter(e.target.value as any)}
                                        className="px-2 py-1.5 rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 font-bold text-[11px] outline-none"
                                    >
                                        <option value="all">{t('Qualquer Tamanho')}</option>
                                        <option value="1">{t('1 Célula')}</option>
                                        <option value="2">{t('2 Células')}</option>
                                    </select>
                                </div>
                            </div>
                        ) : (
                            <div className="space-y-2">
                                <div className="relative">
                                    <input
                                        type="text"
                                        value={discardSearch}
                                        onChange={(e) => setDiscardSearch(e.target.value)}
                                        placeholder={t('Buscar no descarte...')}
                                        className="w-full pl-8 pr-3 py-2 text-xs rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white outline-none focus:ring-2 focus:ring-red-500"
                                    />
                                    <Search className="absolute left-2.5 top-2.5 text-slate-400" size={14} />
                                </div>

                                <select
                                    value={discardMarketFilter}
                                    onChange={(e) => setDiscardMarketFilter(e.target.value as any)}
                                    className="w-full px-2 py-1.5 rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 font-bold text-[11px] outline-none"
                                >
                                    <option value="all">{t('Todos os Itens Descartados')}</option>
                                    <option value="sellable">{t('Apenas Vendíveis')}</option>
                                    <option value="not_sellable">{t('Apenas Inegociáveis')}</option>
                                </select>
                            </div>
                        )}
                    </div>

                    <div className="flex-grow overflow-y-auto max-h-[750px] divide-y divide-slate-100 dark:divide-slate-800/50 p-2">
                        {rightPanelTab === 'inventory' ? (
                            displayedInvMiners.length === 0 ? (
                                <div className="py-24 text-center text-slate-400 space-y-3">
                                    <Package size={36} className="mx-auto opacity-30" />
                                    <p className="text-xs font-bold uppercase tracking-wider">{t('Inventário Vazio')}</p>
                                    <button
                                        onClick={() => setShowTextModal(true)}
                                        className="px-3 py-1.5 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 rounded-lg text-xs font-black uppercase tracking-wider transition-all"
                                    >
                                        {t('+ Colar Texto')}
                                    </button>
                                </div>
                            ) : (
                                displayedInvMiners.map((miner) => {
                                    const { impact, givesBonus } = getInsertionImpact(miner);
                                    return (
                                        <div
                                            key={miner.id}
                                            className="p-3 rounded-xl transition-all flex items-center justify-between gap-2.5 group hover:bg-slate-50 dark:hover:bg-slate-800/40"
                                        >
                                            <div className="flex items-center gap-2.5 min-w-0 flex-1">
                                                <div className="w-10 h-10 bg-slate-100 dark:bg-slate-800 rounded-lg p-1 flex-shrink-0 flex items-center justify-center relative">
                                                    <img
                                                        src={`https://static.rollercoin.com/static/img/market/miners/${miner.filename}.gif?v=1`}
                                                        alt=""
                                                        onError={(e) => { (e.target as HTMLElement).style.display = 'none'; }}
                                                        className="w-full h-full object-contain"
                                                    />
                                                    <span className="absolute -bottom-1 -right-1 text-[8px] font-black px-1 rounded bg-emerald-600 text-white shadow-xs">
                                                        x{miner.quantity || 1}
                                                    </span>
                                                </div>

                                                <div className="min-w-0 flex-1">
                                                    <div className="flex items-center gap-1.5 flex-wrap">
                                                        <span className="font-bold text-xs text-slate-800 dark:text-white truncate" title={miner.name}>
                                                            {miner.name}
                                                        </span>
                                                        <span className={`text-[7px] font-black px-1 py-0.2 rounded ${miner.size === 1 ? 'bg-indigo-100 text-indigo-600 dark:bg-indigo-900/40 dark:text-indigo-300' : 'bg-slate-100 text-slate-500 dark:bg-slate-700 dark:text-slate-300'}`}>
                                                            {miner.size}C
                                                        </span>
                                                        {renderLevelBadge(miner.level, miner.hasEstimatedLevel, miner.isLegacyStar)}
                                                        {miner.canBeSold ? (
                                                            <span className="text-[7px] font-black px-1 rounded bg-emerald-100 text-emerald-600 dark:bg-emerald-900/40 dark:text-emerald-400">
                                                                {t('Vendível')}
                                                            </span>
                                                        ) : (
                                                            <span className="text-[7px] font-black px-1 rounded bg-slate-100 text-slate-400 dark:bg-slate-800">
                                                                {t('Ineg.')}
                                                            </span>
                                                        )}
                                                    </div>

                                                    <div className="flex items-center gap-1.5 text-[10px] mt-0.5 font-mono text-slate-500 flex-wrap">
                                                        <span className="font-bold text-slate-700 dark:text-slate-300">{formatPower(miner.power)}</span>
                                                        <span>•</span>
                                                        <span className={givesBonus ? "text-cyan-500 font-bold" : "text-slate-400 font-bold"} title={givesBonus ? t("Bônus ativo novo para a sala") : t("Máquina repetida na sala (+0% bônus)")}>
                                                            {givesBonus ? `+${miner.bonus_percent}%` : '+0%'}
                                                        </span>
                                                        <span>•</span>
                                                        <span
                                                            className="font-black text-emerald-600 dark:text-emerald-400"
                                                            title={t('Impacto no Poder Total: Ganho real que será somado à conta ao colocar esta máquina na sala')}
                                                        >
                                                            {t('Impacto: +')}{formatPower(impact)}
                                                        </span>
                                                    </div>

                                                    <div className="text-[9px] font-bold text-slate-400 dark:text-slate-500 mt-0.5 flex items-center gap-1.5">
                                                        <MapPin size={10} className="text-slate-400 flex-shrink-0" />
                                                        <span>{getMinerLocationLabel(miner)}</span>
                                                    </div>
                                                </div>
                                            </div>

                                            <div className="flex items-center gap-1 flex-shrink-0">
                                                <button
                                                    onClick={() => handleMoveInventoryToSala(miner.id, 1)}
                                                    className="px-2.5 py-1 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-[10px] font-black uppercase tracking-wider transition-all shadow-sm active:scale-95 whitespace-nowrap"
                                                    title={t('Colocar 1 unidade na Sala (Ocupará {n} célula(s))', { n: miner.size })}
                                                >
                                                    {t('+1 Sala')}
                                                </button>
                                                {(miner.quantity || 1) > 1 && (
                                                    <button
                                                        onClick={() => handleMoveInventoryToSala(miner.id, miner.quantity || 1)}
                                                        className="px-2 py-1 bg-slate-200 dark:bg-slate-700 hover:bg-blue-600 hover:text-white text-slate-700 dark:text-slate-200 rounded-lg text-[9px] font-black uppercase transition-all whitespace-nowrap"
                                                        title={t('Colocar todas as unidades na Sala')}
                                                    >
                                                        {t('Todos')}
                                                    </button>
                                                )}
                                                <button
                                                    onClick={() => handleMoveInventoryToDiscard(miner.id, 1)}
                                                    className="p-1.5 text-slate-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-slate-700 rounded-lg transition-colors"
                                                    title={t('Descartar 1 unidade')}
                                                >
                                                    <Trash2 size={13} />
                                                </button>
                                            </div>
                                        </div>
                                    );
                                })
                            )
                        ) : (
                            displayedDiscardMiners.length === 0 ? (
                                <div className="py-24 text-center text-slate-400 space-y-3">
                                    <Trash2 size={36} className="mx-auto opacity-30" />
                                    <p className="text-xs font-bold uppercase tracking-wider">{t('Descarte Vazio')}</p>
                                    <p className="text-[11px] text-slate-500">{t('Miners removidos da sala aparecerão aqui.')}</p>
                                </div>
                            ) : (
                                displayedDiscardMiners.map((miner) => {
                                    const { impact, givesBonus } = getInsertionImpact(miner);
                                    return (
                                        <div
                                            key={miner.id}
                                            className="p-3 rounded-xl transition-all flex items-center justify-between gap-2.5 group hover:bg-slate-50 dark:hover:bg-slate-800/40"
                                        >
                                            <div className="flex items-center gap-2.5 min-w-0 flex-1">
                                                <div className="w-10 h-10 bg-slate-100 dark:bg-slate-800 rounded-lg p-1 flex-shrink-0 flex items-center justify-center opacity-70 relative">
                                                    <img
                                                        src={`https://static.rollercoin.com/static/img/market/miners/${miner.filename}.gif?v=1`}
                                                        alt=""
                                                        onError={(e) => { (e.target as HTMLElement).style.display = 'none'; }}
                                                        className="w-full h-full object-contain"
                                                    />
                                                    <span className="absolute -bottom-1 -right-1 text-[7px] font-black px-1 rounded bg-slate-700 text-white">
                                                        {miner.size}C
                                                    </span>
                                                </div>

                                                <div className="min-w-0 flex-1">
                                                    <div className="flex items-center gap-1 flex-wrap">
                                                        <span className="font-bold text-xs text-slate-800 dark:text-white truncate" title={miner.name}>
                                                            {miner.name}
                                                        </span>
                                                        {renderLevelBadge(miner.level, miner.hasEstimatedLevel, miner.isLegacyStar)}
                                                        {miner.canBeSold ? (
                                                            <span className="text-[7px] font-black px-1 rounded bg-emerald-100 text-emerald-600 dark:bg-emerald-900/40 dark:text-emerald-400">
                                                                {t('Vendível')}
                                                            </span>
                                                        ) : (
                                                            <span className="text-[7px] font-black px-1 rounded bg-slate-100 text-slate-400 dark:bg-slate-800">
                                                                {t('Ineg.')}
                                                            </span>
                                                        )}
                                                    </div>
                                                    <div className="flex items-center gap-1.5 text-[10px] text-slate-500 font-mono mt-0.5 flex-wrap">
                                                        <span>{formatPower(miner.power)}</span>
                                                        <span>•</span>
                                                        <span className={givesBonus ? "text-cyan-500 font-bold" : "text-slate-400 font-bold"}>
                                                            {givesBonus ? `+${miner.bonus_percent}%` : '+0%'}
                                                        </span>
                                                        <span>•</span>
                                                        <span
                                                            className="font-black text-emerald-600 dark:text-emerald-400"
                                                            title={t('Impacto no Poder Total: Ganho real que será somado à conta ao resgatar para a sala')}
                                                        >
                                                            {t('Impacto: +')}{formatPower(impact)}
                                                        </span>
                                                    </div>

                                                    <div className="text-[9px] font-bold text-slate-400 dark:text-slate-500 mt-0.5 flex items-center gap-1.5">
                                                        <MapPin size={10} className="text-slate-400 flex-shrink-0" />
                                                        <span>{getMinerLocationLabel(miner)}</span>
                                                    </div>
                                                </div>
                                            </div>

                                            <div className="flex items-center gap-1 flex-shrink-0">
                                                <button
                                                    onClick={() => handleMoveDiscardToSala(miner.id)}
                                                    className="px-2.5 py-1 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-[10px] font-black uppercase tracking-wider transition-all shadow-sm active:scale-95 whitespace-nowrap"
                                                    title={t('Restaurar para a Sala')}
                                                >
                                                    {t('+ Sala')}
                                                </button>
                                                <button
                                                    onClick={() => handleMoveDiscardToInventory(miner.id)}
                                                    className="p-1.5 text-slate-400 hover:text-emerald-500 hover:bg-emerald-50 dark:hover:bg-slate-700 rounded-lg transition-colors"
                                                    title={t('Mover para o Inventário')}
                                                >
                                                    <Package size={14} />
                                                </button>
                                            </div>
                                        </div>
                                    );
                                })
                            )
                        )}
                    </div>
                </div>
            </div>

            {/* MODAL DE IMPORTAÇÃO */}
            {showTextModal && (
                <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-start justify-center overflow-y-auto overscroll-contain p-4 animate-fade-in">
                    <div className="my-auto bg-white dark:bg-dark-800 rounded-2xl max-w-2xl w-full p-6 space-y-4 border border-slate-200 dark:border-slate-700 shadow-2xl animate-scale-up">
                        <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-700 pb-3">
                            <div className="flex items-center gap-2">
                                <Package className="text-emerald-500" size={20} />
                                <h3 className="font-display font-black text-slate-800 dark:text-white uppercase text-base">
                                    {t('Importar Inventário via Texto')}
                                </h3>
                            </div>
                            <button
                                onClick={() => setShowTextModal(false)}
                                className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 text-sm font-bold"
                            >
                                ✕
                            </button>
                        </div>

                        <p className="text-xs text-slate-500 dark:text-slate-400">
                            {t('Abra seu armazenamento no RollerCoin (')}<span className="font-mono text-blue-500">Storage &gt; Inventory &gt; Miners</span>{t('), selecione o texto (')}<kbd className="px-1 py-0.5 bg-slate-100 dark:bg-slate-700 rounded text-[10px]">{t('Ctrl + A')}</kbd>{t('), copie e cole no campo abaixo:')}
                        </p>

                        <textarea
                            rows={10}
                            value={inventoryRawText}
                            onChange={(e) => setInventoryRawText(e.target.value)}
                            placeholder={t('Cole o texto do inventário aqui...')}
                            className="w-full p-3 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white font-mono text-xs outline-none focus:ring-2 focus:ring-emerald-500 resize-none custom-scrollbar"
                        />

                        <div className="flex items-center justify-between gap-3 pt-2">
                            <button
                                onClick={() => setInventoryRawText('')}
                                className="px-4 py-2 text-slate-500 hover:text-red-500 text-xs font-bold uppercase transition-colors"
                            >
                                {t('Limpar')}
                            </button>
                            <div className="flex gap-2">
                                <button
                                    onClick={() => setShowTextModal(false)}
                                    className="px-4 py-2 bg-slate-100 dark:bg-slate-700 hover:bg-slate-200 text-slate-700 dark:text-slate-200 text-xs font-bold uppercase rounded-xl transition-all"
                                >
                                    {t('Cancelar')}
                                </button>
                                <button
                                    onClick={handleProcessInventory}
                                    className="px-6 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-black uppercase tracking-wider rounded-xl shadow-lg shadow-emerald-500/20 transition-all active:scale-95"
                                >
                                    {t('Processar e Adicionar')}
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* MODAL DE AVISOS */}
            {showWelcomeAlert && (
                <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-md flex items-start justify-center overflow-y-auto overscroll-contain p-4 animate-fade-in">
                    <div className="my-auto bg-white dark:bg-dark-800 rounded-3xl max-w-xl w-full p-6 space-y-5 border border-amber-500/40 dark:border-amber-500/30 shadow-2xl animate-scale-up">
                        <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-700 pb-3">
                            <div className="flex items-center gap-3">
                                <div className="p-2.5 bg-amber-500/10 text-amber-500 rounded-2xl">
                                    <AlertTriangle size={24} />
                                </div>
                                <div>
                                    <h3 className="font-display font-black text-slate-900 dark:text-white uppercase tracking-tight text-base sm:text-lg flex items-center gap-2">
                                        {t('Avisos Importantes')}
                                        <span className="text-[10px] font-black uppercase px-2 py-0.5 rounded-full bg-amber-100 dark:bg-amber-900/40 text-amber-700 dark:text-amber-300">
                                            {t('Experimental')}
                                        </span>
                                    </h3>
                                    <p className="text-xs text-slate-500 dark:text-slate-400">
                                        {t('Leia atentamente antes de utilizar a ferramenta de organização.')}
                                    </p>
                                </div>
                            </div>
                            <button
                                onClick={() => setShowWelcomeAlert(false)}
                                className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 text-lg font-bold p-1 transition-colors"
                            >
                                ✕
                            </button>
                        </div>

                        <div className="space-y-3 max-h-[60vh] overflow-y-auto pr-1 custom-scrollbar text-xs">
                            <div className="p-3.5 rounded-2xl bg-amber-50/80 dark:bg-amber-950/30 border border-amber-200/70 dark:border-amber-900/40 flex items-start gap-3">
                                <div className="p-1.5 bg-amber-500 text-white rounded-lg flex-shrink-0 mt-0.5 shadow-xs">
                                    <Sparkles size={14} />
                                </div>
                                <div className="space-y-0.5">
                                    <h4 className="font-bold text-amber-900 dark:text-amber-200">{t('1. Ferramenta em Fase Experimental')}</h4>
                                    <p className="text-amber-800/90 dark:text-amber-300/80 leading-relaxed">
                                        {t('Esta ferramenta é um modelo experimental de auxílio para simulação de posicionamento. Sempre confira os números finais no RollerCoin.')}
                                    </p>
                                </div>
                            </div>

                            <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-700 flex items-start gap-3">
                                <div className="p-1.5 bg-emerald-500 text-white rounded-lg flex-shrink-0 mt-0.5 shadow-xs">
                                    <Package size={14} />
                                </div>
                                <div className="space-y-0.5">
                                    <h4 className="font-bold text-slate-900 dark:text-white">{t('2. Inventário & Detecção Automática de Nível')}</h4>
                                    <p className="text-slate-600 dark:text-slate-300 leading-relaxed">
                                        {t('Ao colar o texto do inventário, o sistema identifica automaticamente o nível de merge a partir do formato oficial (Nível 0 quando vier sem número, ou Níveis 1 a 5 quando indicado), preservando o bônus de cada máquina.')}
                                    </p>
                                </div>
                            </div>

                            <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-700 flex items-start gap-3">
                                <div className="p-1.5 bg-indigo-500 text-white rounded-lg flex-shrink-0 mt-0.5 shadow-xs">
                                    <Grid3X3 size={14} />
                                </div>
                                <div className="space-y-0.5">
                                    <h4 className="font-bold text-slate-900 dark:text-white">{t('3. Cuidado com o Bônus de Racks')}</h4>
                                    <p className="text-slate-600 dark:text-slate-300 leading-relaxed">
                                        {t('Os bônus específicos concedidos individualmente pelas estantes (racks)')} <strong>{t('não são considerados no cálculo')}</strong> {t('desta ferramenta. Leve em conta onde cada miner será instalada. O ideal é')} <strong>{t('REMOVER')}</strong> {t('racks com bônus se estiver buscando a estratégia de topo de liga.')}
                                    </p>
                                </div>
                            </div>

                            <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-700 flex items-start gap-3">
                                <div className="p-1.5 bg-cyan-500 text-white rounded-lg flex-shrink-0 mt-0.5 shadow-xs">
                                    <Award size={14} />
                                </div>
                                <div className="space-y-0.5">
                                    <h4 className="font-bold text-slate-900 dark:text-white">{t('4. Bônus de Set e de Racks')}</h4>
                                    <p className="text-slate-600 dark:text-slate-300 leading-relaxed">
                                        {t('O bônus de set não entra nas contas desta ferramenta, mas conta para a liga. Se o campo "Bônus de Set/Exchange (%)" aparecer em vermelho, garanta que você não tem set ativo antes de otimizar.')}
                                    </p>
                                </div>
                            </div>

                            {/* Point 6: Bônus de Freon/Rato/Exchange Ativo */}
                            <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-700 flex items-start gap-3">
                                <div className="p-1.5 bg-blue-500 text-white rounded-lg flex-shrink-0 mt-0.5 shadow-xs">
                                    <ArrowUpDown size={14} />
                                </div>
                                <div className="space-y-0.5">
                                    <h4 className="font-bold text-slate-900 dark:text-white">{t('6. Freon, Hamster e Exchange')}</h4>
                                    <p className="text-slate-600 dark:text-slate-300 leading-relaxed">
                                        {t('Eles aparecem em "Poder total na conta", mas não entram na otimização nem contam para a liga. Não é preciso ajustar nada.')}
                                    </p>
                                </div>
                            </div>
                        </div>

                        <div className="pt-2">
                            <button
                                onClick={() => setShowWelcomeAlert(false)}
                                className="w-full py-3 bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-white font-black text-xs uppercase tracking-wider rounded-2xl shadow-lg shadow-amber-500/25 transition-all active:scale-98 flex items-center justify-center gap-2"
                            >
                                <Check size={16} /> {t('Entendi e Quero Continuar')}
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* MODAL DE EXPORTAÇÃO */}
            {showExportModal && (
                <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-md flex items-start justify-center overflow-y-auto overscroll-contain p-4 animate-fade-in">
                    <div className="my-auto bg-white dark:bg-dark-800 rounded-3xl max-w-xl w-full p-6 space-y-5 border border-slate-200 dark:border-slate-700 shadow-2xl animate-scale-up">
                        <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-700 pb-3">
                            <div className="flex items-center gap-3">
                                <div className="p-2.5 bg-emerald-500/10 text-emerald-500 rounded-2xl">
                                    <FileSpreadsheet size={24} />
                                </div>
                                <div>
                                    <h3 className="font-display font-black text-slate-900 dark:text-white uppercase tracking-tight text-base sm:text-lg">
                                        {t('Exportar Modificações')}
                                    </h3>
                                    <p className="text-xs text-slate-500 dark:text-slate-400">
                                        {getModificationsData().removed.length} {t('removida(s) •')} {getModificationsData().added.length} {t('inserida(s) na sala')}
                                    </p>
                                </div>
                            </div>
                            <button
                                onClick={() => setShowExportModal(false)}
                                className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 p-1 transition-colors"
                            >
                                <X size={20} />
                            </button>
                        </div>

                        <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-700 space-y-2 text-xs">
                            <div className="font-bold text-slate-700 dark:text-slate-300 text-[11px] uppercase tracking-wider mb-1 flex items-center justify-between">
                                <span>{t('Impacto das Alterações na Conta')}</span>
                                <span className="text-emerald-500 font-black">
                                    {liveDeltas.deltaRealPower > 0 ? `+${formatPower(liveDeltas.deltaRealPower)}` : formatPower(liveDeltas.deltaRealPower)}
                                </span>
                            </div>
                            <div className="grid grid-cols-2 gap-2 text-[11px] font-mono">
                                <div className="p-2 bg-white dark:bg-dark-800 rounded-xl border border-slate-200 dark:border-slate-700">
                                    <span className="text-slate-400 text-[9px] uppercase font-sans font-bold block">{t('Poder Bruto')}</span>
                                    <span className="font-black text-slate-700 dark:text-slate-200">{formatPower(liveDeltas.deltaPoder, true)}</span>
                                </div>
                                <div className="p-2 bg-white dark:bg-dark-800 rounded-xl border border-slate-200 dark:border-slate-700">
                                    <span className="text-slate-400 text-[9px] uppercase font-sans font-bold block">{t('Bônus Bruto')}</span>
                                    <span className="font-black text-cyan-600 dark:text-cyan-400">{formatBonusDelta(liveDeltas.deltaBonus)}</span>
                                </div>
                                <div className="p-2 bg-white dark:bg-dark-800 rounded-xl border border-slate-200 dark:border-slate-700">
                                    <span className="text-slate-400 text-[9px] uppercase font-sans font-bold block">{t('Set/Exchange (fora da conta)')}</span>
                                    <span className="font-black text-cyan-600 dark:text-cyan-400">
                                        {(accountPower?.setExchangePct || 0).toFixed(2)}%
                                    </span>
                                </div>
                                <div className="p-2 bg-white dark:bg-dark-800 rounded-xl border border-slate-200 dark:border-slate-700">
                                    <span className="text-slate-400 text-[9px] uppercase font-sans font-bold block">{t('Células')}</span>
                                    <span className="font-black text-slate-700 dark:text-slate-200">
                                        {currentRoomStats.totalCells} / {currentRoomStats.maxCellsCapacity} {t('cél.')}
                                    </span>
                                </div>
                            </div>
                        </div>

                        <div className="space-y-2.5">
                            <button
                                onClick={() => {
                                    const xlsx = generateModificationsXLSX();
                                    const filename = `modificacoes_sala_${profileData?.name || 'rollercoin'}.xlsx`;
                                    downloadFile(xlsx as BlobPart, filename, 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
                                    setShowExportModal(false);
                                    setStatusMessage({ text: t("Arquivo Excel (.xlsx) baixado com sucesso!"), type: 'success' });
                                }}
                                className="w-full p-3.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-2xl font-black text-xs uppercase tracking-wider flex items-center justify-between shadow-lg shadow-emerald-600/20 transition-all active:scale-98"
                            >
                                <div className="flex items-center gap-3 text-left">
                                    <div className="p-2 bg-white/20 rounded-xl">
                                        <FileSpreadsheet size={18} />
                                    </div>
                                    <div>
                                        <p className="font-black">{t('Baixar Excel (.xlsx)')}</p>
                                        <p className="text-[10px] font-medium opacity-90 lowercase font-sans">{t('Passo a passo: o que tirar, o que colocar, em qual rack, e o poder da sala após cada troca')}</p>
                                    </div>
                                </div>
                                <Download size={18} />
                            </button>

                            <button
                                onClick={() => {
                                    const txt = generateModificationsTXT();
                                    const filename = `modificacoes_sala_${profileData?.name || 'rollercoin'}.txt`;
                                    downloadFile(txt, filename, 'text/plain;charset=utf-8;');
                                    setShowExportModal(false);
                                    setStatusMessage({ text: t("Arquivo Texto (.txt) baixado com sucesso!"), type: 'success' });
                                }}
                                className="w-full p-3.5 bg-blue-600 hover:bg-blue-700 text-white rounded-2xl font-black text-xs uppercase tracking-wider flex items-center justify-between shadow-lg shadow-blue-600/20 transition-all active:scale-98"
                            >
                                <div className="flex items-center gap-3 text-left">
                                    <div className="p-2 bg-white/20 rounded-xl">
                                        <FileText size={18} />
                                    </div>
                                    <div>
                                        <p className="font-black">{t('Baixar Texto (.txt)')}</p>
                                        <p className="text-[10px] font-medium opacity-90 lowercase font-sans">{t('Relatório formatado: topo o que sai, embaixo o que entra')}</p>
                                    </div>
                                </div>
                                <Download size={18} />
                            </button>

                            <button
                                onClick={() => {
                                    const txt = generateModificationsTXT();
                                    navigator.clipboard.writeText(txt);
                                    setCopiedAlert(true);
                                    setTimeout(() => setCopiedAlert(false), 2500);
                                    setStatusMessage({ text: t("Relatório de modificações copiado para a área de transferência!"), type: 'success' });
                                }}
                                className="w-full p-3 bg-slate-100 dark:bg-slate-700 hover:bg-slate-200 dark:hover:bg-slate-600 text-slate-700 dark:text-slate-200 rounded-2xl font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-2 transition-all active:scale-98"
                            >
                                {copiedAlert ? <Check size={16} className="text-emerald-500" /> : <Copy size={16} />}
                                <span>{copiedAlert ? t("Copiado com sucesso!") : t("Copiar Relatório em Texto")}</span>
                            </button>
                        </div>

                        <div className="text-center pt-1 border-t border-slate-100 dark:border-slate-700">
                            <button
                                onClick={() => {
                                    handleExportRoomJSON();
                                    setShowExportModal(false);
                                    setStatusMessage({ text: t("JSON da sala copiado!"), type: 'info' });
                                }}
                                className="text-[10px] font-bold text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 underline"
                            >
                                {t('Ou copiar sala inteira em formato JSON (Backup)')}
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* BARRA DE PROGRESSO DA OTIMIZAÇÃO */}
            {optimizeProgress !== null && (
                <div className="fixed inset-0 z-[60] bg-black/75 backdrop-blur-md flex items-start justify-center overflow-y-auto overscroll-contain p-4 animate-fade-in">
                    <div className="my-auto bg-white dark:bg-dark-800 rounded-3xl max-w-sm w-full p-6 space-y-4 border border-slate-200 dark:border-slate-700 shadow-2xl animate-scale-up">
                        <div className="flex items-center gap-3">
                            <div className={`p-2.5 rounded-2xl ${pendingOptimizeTarget === 'real_power' ? 'bg-emerald-500/10 text-emerald-500' : 'bg-blue-500/10 text-blue-500'}`}>
                                <RefreshCw size={22} className="animate-spin" />
                            </div>
                            <div>
                                <h3 className="font-display font-black text-slate-900 dark:text-white uppercase tracking-tight text-base">
                                    {t('Otimizando a sala...')}
                                </h3>
                                <p className="text-xs text-slate-500 dark:text-slate-400">
                                    {pendingOptimizeTarget === 'real_power' ? 'Auto Real' : t('Força Bruta')} {t('• aguarde, isso pode levar alguns segundos.')}
                                </p>
                            </div>
                        </div>
                        <div
                            role="progressbar"
                            aria-valuemin={0}
                            aria-valuemax={100}
                            aria-valuenow={Math.round(optimizeProgress)}
                            className="w-full h-3 rounded-full bg-slate-200 dark:bg-slate-700 overflow-hidden"
                        >
                            <div
                                className={`h-full rounded-full transition-all duration-150 ${pendingOptimizeTarget === 'real_power' ? 'bg-emerald-500' : 'bg-blue-500'}`}
                                style={{ width: `${Math.max(2, Math.min(100, Math.round(optimizeProgress)))}%` }}
                            />
                        </div>
                        <p className="text-center text-xs font-mono font-black text-slate-600 dark:text-slate-300">
                            {Math.round(optimizeProgress)}%
                        </p>
                    </div>
                </div>
            )}

            {/* MODAL: AVISO DE MÁQUINAS NO DESCARTE ANTES DE OTIMIZAR */}
            {showExchangePrompt && accountPower && (
                <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-md flex items-start justify-center overflow-y-auto overscroll-contain p-4 animate-fade-in">
                    <div role="dialog" aria-modal="true" aria-labelledby="titulo-exchange" className="my-auto bg-white dark:bg-dark-800 rounded-3xl max-w-md w-full p-6 space-y-5 border border-red-500/50 shadow-2xl animate-scale-up">
                        <div className="flex items-center gap-3">
                            <div className="p-2.5 rounded-2xl bg-red-500/10 text-red-500">
                                <AlertTriangle size={24} />
                            </div>
                            <h3 id="titulo-exchange" className="font-display font-black text-slate-900 dark:text-white uppercase tracking-tight text-base sm:text-lg">
                                {t('Confirme o bônus de Exchange')}
                            </h3>
                        </div>

                        <div className="p-3 rounded-2xl bg-red-50 dark:bg-red-950/40 border border-red-500">
                            <p className="text-xs font-bold text-red-600 dark:text-red-400">{t('Bônus de Set/Exchange (%)')}</p>
                            <p className="font-mono font-black text-2xl text-red-600 dark:text-red-400">{accountPower.setExchangePct.toFixed(2).replace('.', decSep())}%</p>
                        </div>

                        <p className="text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
                            {t('Este bônus não entra na otimização. Se alguma parte dele for de set, ela conta para a liga e pode fazer você passar do teto. A subida de liga não tem volta.')}
                        </p>

                        <label className="flex items-start gap-3 p-3 rounded-2xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-700 cursor-pointer">
                            <input
                                type="checkbox"
                                checked={exchangeChecked}
                                onChange={(e) => setExchangeChecked(e.target.checked)}
                                className="mt-0.5 w-5 h-5 flex-shrink-0 accent-emerald-600"
                            />
                            <span className="text-sm font-semibold text-slate-800 dark:text-slate-100 leading-relaxed">
                                {t('Eu confirmo que o bônus destacado nessa informação é referente apenas a Exchange e não vai ocasionar minha troca de liga.')}
                            </span>
                        </label>

                        <div className="grid grid-cols-2 gap-2">
                            <button
                                onClick={() => setShowExchangePrompt(false)}
                                className="px-4 py-3 bg-slate-100 dark:bg-slate-700 hover:bg-slate-200 dark:hover:bg-slate-600 text-slate-700 dark:text-slate-200 rounded-2xl font-black text-xs uppercase tracking-wider transition-all active:scale-98"
                            >
                                {t('Cancelar')}
                            </button>
                            <button
                                onClick={handleExchangeConfirm}
                                disabled={!exchangeChecked}
                                className="px-4 py-3 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-40 disabled:cursor-not-allowed text-white rounded-2xl font-black text-xs uppercase tracking-wider transition-all active:scale-98"
                            >
                                {t('Seguir')}
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {showDiscardPrompt && (
                <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-md flex items-start justify-center overflow-y-auto overscroll-contain p-4 animate-fade-in">
                    <div className="my-auto bg-white dark:bg-dark-800 rounded-3xl max-w-md w-full p-6 space-y-5 border border-slate-200 dark:border-slate-700 shadow-2xl animate-scale-up">
                        <div className="flex items-center gap-3">
                            <div className="p-2.5 rounded-2xl bg-red-500/10 text-red-500">
                                <Trash2 size={24} />
                            </div>
                            <div>
                                <h3 className="font-display font-black text-slate-900 dark:text-white uppercase tracking-tight text-base sm:text-lg">
                                    {t('Máquinas no Descarte')}
                                </h3>
                                <p className="text-xs text-slate-500 dark:text-slate-400">
                                    {t('Antes de otimizar, escolha o que fazer com elas.')}
                                </p>
                            </div>
                        </div>

                        <p className="text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
                            {t('Você tem')} <strong>{discardMiners.reduce((acc, m) => acc + (m.quantity || 1), 0)} {discardMiners.reduce((acc, m) => acc + (m.quantity || 1), 0) === 1 ? t('máquina') : t('máquinas')}</strong> {t('no descarte. Deseja prosseguir ignorando elas ou considerá-las? Se considerar, elas serão movidas para o Inventário e entram na otimização.')}
                        </p>

                        <div className="space-y-2">
                            <button
                                onClick={handleDiscardPromptIgnore}
                                className="w-full px-4 py-3 bg-slate-100 dark:bg-slate-700 hover:bg-slate-200 dark:hover:bg-slate-600 text-slate-700 dark:text-slate-200 rounded-2xl font-black text-xs uppercase tracking-wider transition-all active:scale-98"
                            >
                                {t('Prosseguir ignorando o descarte')}
                            </button>
                            <button
                                onClick={handleDiscardPromptConsider}
                                className="w-full px-4 py-3 bg-emerald-600 hover:bg-emerald-700 text-white rounded-2xl font-black text-xs uppercase tracking-wider shadow-lg shadow-emerald-600/20 transition-all active:scale-98"
                            >
                                {t('Considerar (mover para o Inventário)')}
                            </button>
                        </div>

                        <div className="text-center">
                            <button
                                onClick={() => setShowDiscardPrompt(false)}
                                className="text-[11px] font-bold text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 underline"
                            >
                                {t('Cancelar')}
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* MODAL DE OTIMIZAÇÃO COM TETO DE PODER REAL */}
            {showOptimizeModal && (
                <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-md flex items-start justify-center overflow-y-auto overscroll-contain p-4 pb-20 md:pb-28 animate-fade-in">
                    <div className="my-auto bg-white dark:bg-dark-800 rounded-3xl max-w-lg w-full p-6 space-y-5 border border-slate-200 dark:border-slate-700 shadow-2xl animate-scale-up">
                        <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-700 pb-3">
                            <div className="flex items-center gap-3">
                                <div className={`p-2.5 rounded-2xl ${
                                    pendingOptimizeTarget === 'real_power'
                                        ? 'bg-emerald-500/10 text-emerald-500'
                                        : 'bg-blue-500/10 text-blue-500'
                                }`}>
                                    {pendingOptimizeTarget === 'real_power' && <Wand2 size={24} />}
                                    {pendingOptimizeTarget === 'power' && <Zap size={24} />}
                                </div>
                                <div>
                                    <h3 className="font-display font-black text-slate-900 dark:text-white uppercase tracking-tight text-base sm:text-lg flex items-center gap-2">
                                        {t('Otimizar Sala')}
                                        <span className={`text-[10px] font-black uppercase px-2 py-0.5 rounded-full ${
                                            pendingOptimizeTarget === 'real_power'
                                                ? 'bg-emerald-100 dark:bg-emerald-900/40 text-emerald-700 dark:text-emerald-300'
                                                : 'bg-blue-100 dark:bg-blue-900/40 text-blue-700 dark:text-blue-300'
                                        }`}>
                                            {pendingOptimizeTarget === 'real_power' ? 'Auto Real' : t('Força Bruta')}
                                        </span>
                                    </h3>
                                    <p className="text-xs text-slate-500 dark:text-slate-400">
                                        {pendingOptimizeTarget === 'real_power' && t('Maximiza o Poder Real equilibrando força e bônus.')}
                                        {pendingOptimizeTarget === 'power' && t('Maximiza o Poder Bruto e completa com bônus até encostar no teto. Sem teto, ignora o bônus e o Poder Real pode cair.')}
                                    </p>
                                </div>
                            </div>
                            <button
                                onClick={() => setShowOptimizeModal(false)}
                                className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 text-lg font-bold p-1 transition-colors"
                            >
                                <X size={20} />
                            </button>
                        </div>

                        <div className="space-y-4">
                            <div>
                                <label className="block text-xs font-bold text-slate-700 dark:text-slate-200 mb-1.5">
                                    {t('Teto Máximo de Poder Real (Opcional)')}
                                </label>
                                <p className="text-[11px] text-slate-500 dark:text-slate-400 mb-2 leading-relaxed">
                                    {t('Defina o valor máximo que a sala pode alcançar. A otimização não ultrapassará este teto rígido. Deixe em branco para otimizar')} <strong>{t('sem teto')}</strong>.
                                </p>

                                <div className="flex gap-2">
                                    <div className="relative flex-grow">
                                        <input
                                            type="text"
                                            value={ceilingInput}
                                            onChange={(e) => {
                                                const masked = sanitizeCeilingInput(e.target.value);
                                                if (masked.blocked) {
                                                    // Bloqueio: mantém o valor anterior (mais de um separador é ambíguo)
                                                    setCeilingBlockedWarning(true);
                                                    return;
                                                }
                                                setCeilingBlockedWarning(false);
                                                setCeilingInput(masked.value);
                                            }}
                                            inputMode="decimal"
                                            onKeyDown={(e) => {
                                                if (e.key === 'Enter') {
                                                    e.preventDefault();
                                                    handleConfirmOptimize();
                                                }
                                            }}
                                            placeholder={t('Ex: 23,9999 (em branco = sem teto)')}
                                            className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white font-mono text-sm outline-none focus:ring-2 focus:ring-emerald-500 transition-all placeholder:text-slate-400 placeholder:font-sans"
                                            autoFocus
                                        />
                                    </div>
                                    <select
                                        value={ceilingUnit}
                                        onChange={(e) => setCeilingUnit(e.target.value as any)}
                                        className="px-3 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 font-bold text-xs outline-none focus:ring-2 focus:ring-emerald-500 transition-all"
                                        title={t('Unidade de medida padrão para o teto')}
                                    >
                                        <option value="EH">{t('EH/s')}</option>
                                        <option value="ZH">{t('ZH/s')}</option>
                                        <option value="PH">{t('PH/s')}</option>
                                        <option value="TH">{t('TH/s')}</option>
                                        <option value="GH">{t('GH/s')}</option>
                                    </select>
                                </div>

                                {ceilingBlockedWarning && (
                                    <p className="mt-1.5 text-[11px] font-bold text-red-500 flex items-center gap-1">
                                        <AlertCircle size={12} /> {t('Use apenas UMA vírgula como separador decimal (ex: 23,9999). Pontos e vírgulas misturados foram bloqueados.')}
                                    </p>
                                )}
                                {ceilingInput.trim() && !ceilingBlockedWarning && (
                                    <p className="mt-1.5 text-[11px] font-mono text-slate-500 dark:text-slate-400">
                                        {t('Lido como:')} <strong className="text-slate-700 dark:text-slate-200">{ceilingInput.trim()} {ceilingUnit}/s</strong>
                                    </p>
                                )}

                                <div className="space-y-2 mt-3">
                                    {(() => {
                                        const userCap = resolveLeagueCap(profileData?.league);
                                        return (
                                            <div className="flex items-center justify-between gap-1.5 flex-wrap">
                                                <label className="text-[11px] font-bold text-slate-600 dark:text-slate-300 flex items-center gap-1.5">
                                                    <span>{t('Atalhos de Ligas (Tetos Rápidos):')}</span>
                                                </label>
                                                <div className="flex items-center gap-1.5 flex-wrap">
                                                    {userCap && (
                                                        <button
                                                            type="button"
                                                            onClick={() => {
                                                                setCeilingInput(userCap.value);
                                                                setCeilingUnit(userCap.unit);
                                                            }}
                                                            className="text-[10px] font-bold px-2 py-0.5 rounded-lg border border-blue-200 dark:border-blue-800 bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-300 hover:bg-blue-100 dark:hover:bg-blue-900/50 transition-all flex items-center gap-1 cursor-pointer"
                                                            title={t('Restaurar teto sugerido para sua liga ({name}: {value} {unit}/s)', { name: userCap.tierName, value: userCap.value, unit: userCap.unit })}
                                                        >
                                                            <Award size={11} className="text-blue-500" />
                                                            <span>{t('Sua Liga:')} {userCap.tierName}</span>
                                                        </button>
                                                    )}
                                                    <button
                                                        type="button"
                                                        onClick={() => setCeilingInput('')}
                                                        className={`text-[10px] font-bold px-2 py-0.5 rounded-lg border transition-all cursor-pointer ${
                                                            !ceilingInput.trim()
                                                                ? 'bg-blue-500 text-white border-blue-500 shadow-xs'
                                                                : 'bg-slate-100 dark:bg-slate-800 text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 border-slate-200 dark:border-slate-700'
                                                        }`}
                                                    >
                                                        {t('Limpar (Sem Teto)')}
                                                    </button>
                                                </div>
                                            </div>
                                        );
                                    })()}

                                    <div className="space-y-1.5 p-2 rounded-2xl bg-slate-50/80 dark:bg-slate-900/60 border border-slate-200/80 dark:border-slate-700/80 max-h-[35vh] sm:max-h-[300px] overflow-y-auto pr-1 custom-scrollbar">
                                        {LEAGUE_CAP_PRESETS.map(localizedPreset).map(league => (
                                            <div
                                                key={league.id}
                                                className={`flex items-center gap-1.5 sm:gap-2 p-1.5 rounded-xl border transition-all ${league.containerBg}`}
                                            >
                                                <span
                                                    className={`text-[9px] font-black uppercase px-2 py-0.5 rounded-md border flex-shrink-0 text-center tracking-wider w-18 ${league.badgeBg}`}
                                                    title={t('Liga {name}', { name: league.leagueName })}
                                                >
                                                    {league.leagueName}
                                                </span>
                                                <div className="flex flex-wrap gap-1 items-center flex-grow">
                                                    {league.tiers.map(tier => {
                                                        const cleanInput = ceilingInput.trim().replace('.', ',');
                                                        const isActive = cleanInput === tier.value && ceilingUnit === tier.unit;
                                                        return (
                                                            <button
                                                                key={`${league.id}_${tier.value}`}
                                                                type="button"
                                                                onClick={() => {
                                                                    setCeilingInput(tier.display);
                                                                    setCeilingUnit(tier.unit);
                                                                }}
                                                                title={tier.tooltip}
                                                                className={`text-[10px] font-bold px-2 py-0.5 rounded-md transition-all active:scale-95 flex items-center gap-1 border cursor-pointer ${
                                                                    isActive
                                                                        ? league.activeBtn
                                                                        : league.idleBtn
                                                                }`}
                                                            >
                                                                <span className="opacity-60 text-[8px] font-mono font-black">{tier.numeral}</span>
                                                                <span>{tier.display}</span>
                                                                <span className="text-[8px] opacity-75 font-mono">{tier.unit}</span>
                                                            </button>
                                                        );
                                                    })}
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            </div>

                            {/* CARD DE FEEDBACK EM TEMPO REAL */}
                            {(() => {
                                const parsed = parseCeilingValueToGhs(ceilingInput, ceilingUnit);
                                if (!ceilingInput.trim()) {
                                    return (
                                        <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-700/80 flex items-start gap-2.5 text-xs">
                                            <Sparkles size={16} className="text-blue-500 flex-shrink-0 mt-0.5" />
                                            <div>
                                                <p className="font-bold text-slate-700 dark:text-slate-200">
                                                    {t('Modo Sem Teto de Poder')}
                                                </p>
                                                <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                                                    {t('A sala será preenchida normalmente aproveitando todas as células disponíveis (até')} {initialRoomState?.maxCellsCapacity || 528} {t('cél.).')}
                                                </p>
                                            </div>
                                        </div>
                                    );
                                }
                                if (parsed !== null) {
                                    return (
                                        <div className="p-3.5 rounded-2xl bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800/50 flex items-start gap-2.5 text-xs">
                                            <CheckCircle2 size={16} className="text-emerald-500 flex-shrink-0 mt-0.5" />
                                            <div>
                                                <p className="font-bold text-emerald-800 dark:text-emerald-300">
                                                    {t('Teto Rígido Reconhecido:')} {formatPower(parsed)}
                                                </p>
                                                <p className="text-[11px] text-emerald-700/80 dark:text-emerald-400/80 mt-0.5">
                                                    {t('A montagem parará assim que atingir a melhor composição possível')} <strong>{t('sem ultrapassar')}</strong> {formatPower(parsed)}.
                                                </p>
                                            </div>
                                        </div>
                                    );
                                }
                                return (
                                    <div className="p-3.5 rounded-2xl bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-800/50 flex items-start gap-2.5 text-xs">
                                        <AlertCircle size={16} className="text-red-500 flex-shrink-0 mt-0.5" />
                                        <div>
                                            <p className="font-bold text-red-800 dark:text-red-300">
                                                {t('Formato de Poder Inválido')}
                                            </p>
                                            <p className="text-[11px] text-red-700/80 dark:text-red-400/80 mt-0.5">
                                                {t('Digite um número positivo (ex: 3,999 ou 500 ph/s) ou deixe o campo em branco.')}
                                            </p>
                                        </div>
                                    </div>
                                );
                            })()}

                            {/* PODER MÍNIMO PARA INSERIR MÁQUINAS DO INVENTÁRIO */}
                            <div>
                                <label className="block text-xs font-bold text-slate-700 dark:text-slate-200 mb-1.5">
                                    {t('Ignorar máquinas do inventário com poder abaixo de')}
                                </label>
                                <div className="flex items-center gap-2">
                                    <input
                                        type="text"
                                        inputMode="decimal"
                                        value={minInsertPowerPh}
                                        onChange={(e) => {
                                            const cleaned = e.target.value.replace(/[^0-9.,]/g, '').replace('.', ',');
                                            if ((cleaned.match(/,/g) || []).length > 1) return;
                                            setMinInsertPowerPh(cleaned);
                                        }}
                                        placeholder="10"
                                        className="w-28 px-3 py-2 text-sm font-mono rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500/40"
                                    />
                                    <span className="text-xs font-bold text-slate-500 dark:text-slate-400">{t('PH/s')}</span>
                                </div>
                                <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1.5 leading-relaxed">
                                    {t('Máquinas pequenas somam quase nada e geram muitos movimentos. Elas continuam no inventário e só entram se o bônus delas fizer falta. As que já estão na sala sempre podem ficar. Use 0 para considerar todas.')}
                                </p>
                            </div>
                        </div>

                        <div className="flex items-center justify-end gap-2.5 pt-2 border-t border-slate-100 dark:border-slate-700">
                            <button
                                onClick={() => setShowOptimizeModal(false)}
                                className="px-4 py-2.5 text-xs font-bold text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200 transition-colors"
                            >
                                {t('Cancelar')}
                            </button>
                            <button
                                onClick={handleConfirmOptimize}
                                disabled={Boolean(ceilingInput.trim() && parseCeilingValueToGhs(ceilingInput, ceilingUnit) === null)}
                                className={`px-5 py-2.5 text-xs font-black uppercase tracking-wider rounded-xl text-white shadow-lg transition-all active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-1.5 ${
                                    pendingOptimizeTarget === 'real_power'
                                        ? 'bg-emerald-600 hover:bg-emerald-700 shadow-emerald-600/20'
                                        : 'bg-blue-600 hover:bg-blue-700 shadow-blue-600/20'
                                }`}
                            >
                                {pendingOptimizeTarget === 'real_power' && <Wand2 size={14} />}
                                {pendingOptimizeTarget === 'power' && <Zap size={14} />}
                                <span>{t('Executar Otimização')}</span>
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};
