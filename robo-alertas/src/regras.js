// Regras do alerta: o que é uma leitura válida e o que conta como queda.
// Sem rede e sem banco, para poder testar sozinho (test/regras.test.js).

export const INTERVALO_MIN = 5; // de quantos em quantos minutos cada perfil é lido de dia
export const INTERVALO_NOITE_MIN = 30; // e de madrugada
// O dia vai das 5h às 23h, no horário de Brasília, para todo mundo.
export const DIA_COMECA = 5;
export const DIA_TERMINA = 23;
export const PAUSA_MAX_MIN = 15; // maior pausa quando o jogo não responde
export const POR_RODADA = 20; // perfis lidos por minuto, no máximo
// Quantas pessoas podem se cadastrar. Fase de testes: 10. Para abrir para mais gente, aumente este número.
// O teto do plano gratuito é INTERVALO_MIN × POR_RODADA: 100 com 5 minutos, 200 com 10, 300 com 15.
// Acima do teto, a leitura atrasaria.
export const MAX_JOGADORES = 10;

// O Freon junta o líquido e os hamsters, e o jogo só dá a soma. O líquido vaza aos poucos (de 2% a 5%
// do tanque por vez) e só volta pagando, então não interessa avisar. Já um hamster que sai derruba
// muito de uma vez. Por isso só avisa se o bônus do Freon cair 160 pontos ou mais entre duas leituras
// (em % do poder dos miners: de 3.743% para 2.600%, por exemplo, são 1.143 pontos).
// O maior vazamento comum é de 150 pontos: 3% de um tanque cheio de 500 mil, que dá 5.000%.
export const FREON_MINIMO_PCT = 160;
// O temporário só avisa se a queda for maior que o poder dos miners do jogador × este número.
// Hamster com Remote Power dá de 3 a 7 vezes o poder dos miners; joguinho dá bem menos.
export const TEMPORARIO_X_MINERS = 1;

const MIN = 60000;
const relogio = new Intl.DateTimeFormat('en-GB', { timeZone: 'America/Sao_Paulo', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' });

// Quando ler de novo um perfil lido em "agora" (milissegundos). De madrugada a espera é maior,
// mas nunca passa das 5h: a essa hora todos voltam ao ritmo do dia.
export const proximaLeitura = (agora) => {
    const [h, m] = relogio.format(agora).split(':').map(Number);
    if (h >= DIA_COMECA && h < DIA_TERMINA) return agora + INTERVALO_MIN * MIN;
    const ateAmanhecer = ((DIA_COMECA * 60 - (h * 60 + m) + 1440) % 1440) * MIN - (agora % MIN);
    return agora + Math.min(INTERVALO_NOITE_MIN * MIN, ateAmanhecer);
};

const numero = (v) => (typeof v === 'number' && Number.isFinite(v) && v >= 0 ? v : null);

// Resposta de user-power-data -> { miners, hamsters, freon, temporario }, tudo em GH/s,
// menos hamsters, que é o bônus em centésimos de % (105800 = 1.058%).
// O bônus dos hamsters é lido em %, e não em GH/s, porque em GH/s ele também muda quando a
// pessoa troca de miner. Leitura sem sentido devolve null; campo que faltar fica null.
export const lerPoder = (json) => {
    const d = json?.data;
    const miners = numero(d?.miners);
    if (!miners) return null;
    const p = {
        miners,
        hamsters: numero(d.hamster_expedition_bonus_percent),
        freon: numero(d.freon),
        temporario: numero(d.temp),
    };
    return p.hamsters === null && p.freon === null && p.temporario === null ? null : p;
};

export const PODERES = ['hamsters', 'freon', 'temporario'];

// Valor guardado de um poder: { v: valor, m: miners naquela hora }.
export const guardar = (leitura, poder) => ({ v: leitura[poder], m: leitura.miners });

// Freon e temporário acompanham o poder dos miners. Para uma troca de miner não parecer queda,
// ela só conta se o poder caiu em GH/s E também em relação aos miners; vale a menor das duas.
const quedaReal = (antes, agora, miners) => Math.min(antes.v - agora, (antes.v / antes.m - agora / miners) * miners);

// Compara o valor guardado com a leitura nova. Devolve quanto caiu, em GH/s, ou 0 se não é caso de aviso.
export const queda = (poder, antes, leitura) => {
    const agora = leitura[poder];
    if (!antes || agora === null) return 0;
    if (poder === 'hamsters') return agora < antes.v ? ((antes.v - agora) / 10000) * leitura.miners : 0;
    const caiu = quedaReal(antes, agora, leitura.miners);
    // 0,01 de folga, para o arredondamento da conta não perder uma queda de exatos 160.
    if (poder === 'freon') return (caiu / leitura.miners) * 100 >= FREON_MINIMO_PCT - 0.01 ? caiu : 0;
    return caiu > leitura.miners * TEMPORARIO_X_MINERS ? caiu : 0;
};

export const quedas = (guardado, leitura) => PODERES.filter((p) => queda(p, guardado[p], leitura) > 0);

// "https://rollercoin.com/p/Fulano", "rollercoin.com/p/Fulano/" ou "Fulano" -> "Fulano".
export const limparNick = (texto) => {
    let s = String(texto || '').trim();
    const m = /rollercoin\.com\/(?:[a-z]{2}\/)?p\/([^/?#\s]+)/i.exec(s);
    if (m) {
        s = m[1];
        try {
            s = decodeURIComponent(s);
        } catch {
            /* fica como veio */
        }
    }
    s = s.replace(/^@/, '').trim();
    return s && s.length <= 48 && !/[\u0000-\u001f/?#\\]/.test(s) ? s : null;
};
