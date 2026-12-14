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

// Formato usado pelos botões de teto do Organizador de Sala.
export const leagueCapTiers = (id) => {
    const league = LEAGUES.find((l) => l.id === id);
    if (!league) return [];
    return league.tiers.map((t) => {
        const n = NUMBER[t.numeral];
        const name = `Teto da ${league.leagueName} ${n}`;
        const label = t.note ? `${name} / ${t.note}` : name;
        return {
            name,
            numeral: t.numeral,
            value: t.value,
            unit: t.unit,
            tooltip: `${label} (${league.englishName} ${t.numeral}: ${t.value} ${t.unit}/s)`,
        };
    });
};

// Texto de uma linha por liga, usado no guia de ligas.
export const leagueCapLines = () =>
    LEAGUES.map((l) => {
        const parts = l.tiers.map((t) =>
            t.noCap ? `${l.leagueName} ${t.numeral}: sem teto na prática (antes da Lenda)` : `${l.leagueName} ${t.numeral}: até ${t.value} ${t.unit}/s`
        );
        return parts.join(' · ');
    });
