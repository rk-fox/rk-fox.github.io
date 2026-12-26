// Tetos de poder de cada divisão das ligas do RollerCoin, como o RK FOX usa.
// Fonte única: o Organizador de Sala (botões de teto) e o guia de ligas leem daqui.
// Os valores usam vírgula decimal: "24,999 PH" = 24,999 PH/s (quase 25 PH/s).
// Se o RollerCoin mudar os limites, basta alterar este arquivo.

export const LEAGUES = [
    {
        id: 'bronze',
        leagueName: 'Bronze',
        englishName: 'Bronze',
        tiers: [
            { numeral: 'I', value: '24,999', unit: 'PH' },
            { numeral: 'II', value: '49,999', unit: 'PH' },
            { numeral: 'III', value: '99,999', unit: 'PH' },
        ],
    },
    {
        id: 'prata',
        leagueName: 'Prata',
        englishName: 'Silver',
        tiers: [
            { numeral: 'I', value: '149,999', unit: 'PH' },
            { numeral: 'II', value: '249,999', unit: 'PH' },
            { numeral: 'III', value: '799,999', unit: 'PH' },
        ],
    },
    {
        id: 'ouro',
        leagueName: 'Ouro',
        englishName: 'Gold',
        tiers: [
            { numeral: 'I', value: '1,799', unit: 'EH' },
            { numeral: 'II', value: '5,999', unit: 'EH' },
            { numeral: 'III', value: '19,999', unit: 'EH' },
        ],
    },
    {
        id: 'platina',
        leagueName: 'Platina',
        englishName: 'Platinum',
        tiers: [
            { numeral: 'I', value: '59,999', unit: 'EH' },
            { numeral: 'II', value: '89,999', unit: 'EH' },
            { numeral: 'III', value: '179,999', unit: 'EH' },
        ],
    },
    {
        id: 'diamante',
        leagueName: 'Diamante',
        englishName: 'Diamond',
        tiers: [
            { numeral: 'I', value: '349,999', unit: 'EH' },
            { numeral: 'II', value: '799,999', unit: 'EH' },
            { numeral: 'III', value: '1,599', unit: 'ZH' },
        ],
    },
    {
        id: 'titan',
        leagueName: 'Titan',
        englishName: 'Titan',
        tiers: [
            { numeral: 'I', value: '2,799', unit: 'ZH' },
            { numeral: 'II', value: '4,999', unit: 'ZH' },
            { numeral: 'III', value: '23,999', unit: 'ZH' },
        ],
    },
    {
        id: 'esmeralda',
        leagueName: 'Esmeralda',
        englishName: 'Emerald',
        tiers: [
            { numeral: 'I', value: '149,999', unit: 'ZH' },
            { numeral: 'II', value: '999,999', unit: 'ZH' },
            // Valor simbólico: na prática a Esmeralda 3 não tem teto (é a divisão antes da Lenda).
            { numeral: 'III', value: '99999,999', unit: 'ZH', noCap: true, note: 'Teto pré-Lenda' },
        ],
    },
];

const NUMBER = { I: 1, II: 2, III: 3 };

// Nome da liga em cada idioma do site. Em inglês e espanhol fica o nome do jogo (em inglês).
export const leagueNameIn = (league, lang = 'pt') => (lang === 'pt' ? league.leagueName : league.englishName);

// Valor do teto para mostrar: vírgula decimal em português e espanhol, ponto em inglês.
export const capValueIn = (value, lang = 'pt') => (lang === 'en' ? value.replace(',', '.') : value);

const TXT = {
    pt: {
        cap: (name, n) => `Teto da ${name} ${n}`,
        preLegend: 'Teto pré-Lenda',
        noCap: (name, numeral) => `${name} ${numeral}: sem teto na prática (antes da Lenda)`,
        upTo: (name, numeral, v, unit) => `${name} ${numeral}: até ${v} ${unit}/s`,
    },
    en: {
        cap: (name, n) => `${name} ${n} cap`,
        preLegend: 'Pre-Legend cap',
        noCap: (name, numeral) => `${name} ${numeral}: no cap in practice (before Legend)`,
        upTo: (name, numeral, v, unit) => `${name} ${numeral}: up to ${v} ${unit}/s`,
    },
    es: {
        cap: (name, n) => `Techo de ${name} ${n}`,
        preLegend: 'Techo pre-Legend',
        noCap: (name, numeral) => `${name} ${numeral}: sin techo en la práctica (antes de Legend)`,
        upTo: (name, numeral, v, unit) => `${name} ${numeral}: hasta ${v} ${unit}/s`,
    },
};

// Formato usado pelos botões de teto do Organizador de Sala.
// "value" fica sempre com vírgula (é o valor de referência); "display" é o valor no formato do idioma.
export const leagueCapTiers = (id, lang = 'pt') => {
    const league = LEAGUES.find((l) => l.id === id);
    if (!league) return [];
    const tx = TXT[lang] || TXT.pt;
    const leagueName = leagueNameIn(league, lang);
    return league.tiers.map((t) => {
        const n = NUMBER[t.numeral];
        const name = tx.cap(leagueName, n);
        const label = t.note ? `${name} / ${tx.preLegend}` : name;
        const display = capValueIn(t.value, lang);
        return {
            name,
            numeral: t.numeral,
            value: t.value,
            display,
            unit: t.unit,
            tooltip: `${label} (${league.englishName} ${t.numeral}: ${display} ${t.unit}/s)`,
        };
    });
};

// Texto de uma linha por liga, usado no guia de ligas.
export const leagueCapLines = (lang = 'pt') => {
    const tx = TXT[lang] || TXT.pt;
    return LEAGUES.map((l) => {
        const name = leagueNameIn(l, lang);
        const parts = l.tiers.map((t) =>
            t.noCap ? tx.noCap(name, t.numeral) : tx.upTo(name, t.numeral, capValueIn(t.value, lang), t.unit)
        );
        return parts.join(' · ');
    });
};
