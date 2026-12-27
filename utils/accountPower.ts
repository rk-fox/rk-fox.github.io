// Separa o poder da conta nas partes que o jogo informa (user-power-data) e projeta o total com outra sala.
// Conferido em perfis reais: total = (miners + jogos) x (1 + bônus) + temporário + racks,
// e o bônus total já inclui freon e hamster, que não contam para a liga.

export interface AccountPower {
    games: number; // GH/s
    racks: number; // GH/s
    freonPct: number;
    hamsterPct: number;
    // O que sobra do bônus total: set e exchange vêm somados. Fica fora da conta da liga; a página avisa quando não é zero.
    setExchangePct: number;
    remote: number; // quantas vezes o poder das miners os hamsters somam (Remote Power)
    otherTemp: number; // temporário que não vem do Remote Power (jogos, prêmios, loot), em GH/s
}

// Multiplicadores publicados pelo jogo: Hammy Hooks e GFeast x5; BB Smoke x4, x5 e x7;
// Uncl'Azoth e Captain Jack Pot x3, x4, x4,5, x5, x5,5 e x6. Vários hamsters somam.
const REMOTE_STEPS = [3, 4, 4.5, 5, 5.5, 6, 7];

// Maior soma possível de multiplicadores que cabe no poder temporário. A sobra é de jogos e prêmios.
export const detectRemotePower = (temp: number, miners: number): number => {
    if (!(miners > 0) || !(temp > 0)) return 0;
    const half = Math.floor((temp / miners) * 2 + 1e-6) / 2;
    // A partir de 7, toda metade é alcançável somando dois ou mais hamsters
    return half >= 7 ? half : REMOTE_STEPS.filter(s => s <= half).pop() || 0;
};

const round2 = (x: number): number => Math.round(x * 100) / 100;

// minersBonus: soma dos bônus das miners da sala, contando cada uma só uma vez (em %)
export const splitAccountPower = (data: any, minersBonus: number): AccountPower => {
    const miners = Number(data?.miners) || 0;
    const games = Number(data?.games) || 0;
    const temp = Number(data?.temp) || 0;
    const total = (Number(data?.bonus_percent) || 0) / 100;
    const base = miners + games;
    const freonPct = base > 0 ? round2(((Number(data?.freon) || 0) / base) * 100) : 0;
    const informed = (Number(data?.hamster_expedition_bonus_percent) || 0) / 100;
    const rest = round2(total - minersBonus - freonPct - informed);
    const remote = detectRemotePower(temp, miners);
    return {
        games,
        racks: Number(data?.racks) || 0,
        freonPct,
        // Se o hamster acabou de voltar, o jogo ainda pode informar um bônus maior que o do total: vale o total
        hamsterPct: rest < -0.02 ? Math.max(0, round2(informed + rest)) : informed,
        setExchangePct: rest > 0.02 ? rest : 0,
        remote,
        otherTemp: Math.max(0, temp - remote * miners)
    };
};

export interface AccountTotals {
    roomBonus: number; // miners + jogos multiplicados pelo bônus das miners
    freon: number;
    hamster: number;
    setExchange: number;
    remote: number;
    total: number;
}
export const accountTotals = (a: AccountPower, miners: number, roomBonusPct: number): AccountTotals => {
    const base = miners + a.games;
    const roomBonus = (base * roomBonusPct) / 100;
    const freon = (base * a.freonPct) / 100;
    const hamster = (base * a.hamsterPct) / 100;
    const setExchange = (base * a.setExchangePct) / 100;
    const remote = a.remote * miners;
    return { roomBonus, freon, hamster, setExchange, remote, total: base + roomBonus + freon + hamster + setExchange + remote + a.otherTemp + a.racks };
};
