// Testa o robô inteiro com jogo e Telegram simulados e relógio controlado.
import test, { mock } from 'node:test';
import assert from 'node:assert/strict';
import { registerHooks } from 'node:module';
import { DatabaseSync } from 'node:sqlite';

registerHooks({
    resolve: (s, c, n) => (s === 'cloudflare:workers' ? { url: 'data:text/javascript,export class DurableObject{constructor(ctx,env){this.ctx=ctx;this.env=env}}', shortCircuit: true } : n(s, c)),
});
const { Central } = await import('../src/index.js');

mock.timers.enable({ apis: ['Date'], now: new Date('2026-12-26T12:00:00Z') });
const MIN = 60000;
const base = { miners: 1266414000000, hamster_expedition_bonus_percent: 105800, freon: 47408969734687.99, temp: 6333482500175 };
const b64 = (s) => Buffer.from(s).toString('base64url');

const montar = async () => {
    const db = new DatabaseSync(':memory:');
    const sql = { exec: (q, ...p) => { const rows = db.prepare(q).all(...p); return { toArray: () => rows, one: () => rows[0] }; } };
    const m = { jogo: {}, enviadas: [], metodos: [], chamadas: 0, leituras: 0, falhaJogo: null, falhaProxy: null, telegram: () => null, naEspera: null };
    globalThis.fetch = async (url, init) => {
        m.chamadas++;
        if (url.startsWith('https://api.telegram.org/')) {
            const metodo = url.split('/').pop();
            const corpo = JSON.parse(init.body);
            m.metodos.push([metodo, corpo]);
            if (metodo === 'getMe') return Response.json({ ok: true, result: { username: 'alerta_teste_bot' } });
            if (metodo === 'sendMessage') {
                const r = m.telegram(corpo);
                if (r) return Response.json({ ok: false, description: r[1] }, { status: r[0] });
                m.enviadas.push([corpo.chat_id, corpo.text]);
            }
            return Response.json({ ok: true, result: true });
        }
        const proxy = url.startsWith('https://proxy.teste/?');
        const u = url.replace('https://proxy.teste/?', '');
        const falha = proxy ? m.falhaProxy : m.falhaJogo;
        if (falha) return new Response('<html>bloqueado</html>', { status: falha });
        m.leituras++;
        const perfil = /public-user-profile-data\/(.+)$/.exec(u);
        if (perfil) {
            const nick = decodeURIComponent(perfil[1]);
            return Response.json({ data: m.jogo[nick] ? { avatar_id: `avatar-${b64(nick)}` } : null });
        }
        const nick = Buffer.from(/user-power-data\/avatar-(.+)$/.exec(u)[1], 'base64url').toString();
        const p = m.jogo[nick];
        return Response.json({ data: Array.isArray(p) ? (p.length > 1 ? p.shift() : p[0]) : p });
    };
    const env = { TELEGRAM_TOKEN: 'token', ENDERECO: 'https://alerta.teste', PROXY: 'https://proxy.teste/?', ESPERA_MS: 0 };
    const c = new Central({ storage: { sql } }, env);
    // Uma rodada depois de n minutos; devolve só o que foi enviado nela.
    m.passar = async (n = 5) => {
        mock.timers.tick(n * MIN);
        m.enviadas.length = 0;
        m.leituras = 0;
        m.chamadas = 0;
        await c.rodada();
        assert.ok(m.chamadas <= 50, `passou de 50 chamadas: ${m.chamadas}`);
        return m.enviadas.map((x) => x[1]);
    };
    await c.rodada(); // liga o bot
    return { c, m, env };
};
const inscrever = async (c, m, chat, nick, idioma = 'pt') => {
    m.jogo[nick] ??= { ...base };
    await c.mensagem(chat, `/start ${idioma}_${b64(nick)}`, 'pt-br');
    mock.timers.tick(5000);
};

test('liga o bot sozinho, uma vez só', async () => {
    const { c, m } = await montar();
    const gancho = m.metodos.find((x) => x[0] === 'setWebhook')[1];
    assert.equal(gancho.url, 'https://alerta.teste/telegram');
    assert.match(gancho.secret_token, /^[a-f0-9]{64}$/);
    assert.deepEqual(c.info(), { ativo: true, bot: 'alerta_teste_bot', vagas: true });
    const n = m.metodos.length;
    await m.passar();
    assert.equal(m.metodos.length, n);
});

test('dia normal: guarda a subida, avisa cada queda uma vez', async () => {
    const { c, m } = await montar();
    await inscrever(c, m, 1, 'RKFox');
    assert.match(m.enviadas[0][1], /Alerta ligado para RKFox[\s\S]*Hamsters: 13,4 ZH\/s[\s\S]*Freon: 47,41 ZH\/s[\s\S]*Temporário: 6,33 ZH\/s/);
    assert.deepEqual(await m.passar(), []); // igual
    m.jogo.RKFox = { ...base, hamster_expedition_bonus_percent: 149800 }; // mandou outro hamster
    assert.deepEqual(await m.passar(), []);
    m.jogo.RKFox = { ...base }; // esse outro morreu: volta ao valor do começo, e é queda
    assert.deepEqual(await m.passar(), ['🐹 Caiu o poder dos hamsters (-5,57 ZH/s). Um deles morreu ou concluiu a expedição.']);
    assert.deepEqual(await m.passar(), []); // não repete
    m.jogo.RKFox = { ...base, freon: 31605979823125 };
    assert.deepEqual(await m.passar(), ['❄️ Caiu o poder do Freon (-15,8 ZH/s). Um hamster deve ter saído: hora de refazer a rotação.']);
    m.jogo.RKFox = { ...m.jogo.RKFox, temp: 1412500175 };
    assert.deepEqual(await m.passar(), ['⚡ Caiu o poder temporário (-6,33 ZH/s). Um hamster morreu ou voltou da expedição.']);
    m.jogo.RKFox = { ...base, hamster_expedition_bonus_percent: 0, freon: 0, temp: 0 };
    assert.equal((await m.passar()).length, 2); // o temporário já tinha caído
});

test('líquido do Freon vazando aos poucos nunca vira aviso, nem somado', async () => {
    const { c, m } = await montar();
    await inscrever(c, m, 1, 'RKFox');
    let pct = 3743;
    for (let i = 0; i < 40; i++) {
        pct -= 6; // no fim, sumiram 240 pontos
        m.jogo.RKFox = { ...base, freon: (base.miners * pct) / 100 };
        assert.deepEqual(await m.passar(), []);
    }
    m.jogo.RKFox = { ...base, freon: (base.miners * (pct - 1143)) / 100 };
    assert.equal((await m.passar()).length, 1);
});

test('lê cada perfil a cada 5 minutos, não a cada minuto', async () => {
    const { c, m } = await montar();
    await inscrever(c, m, 1, 'RKFox');
    let n = 0;
    for (let i = 0; i < 60; i++) { await m.passar(1); n += m.leituras; }
    assert.equal(n, 12);
});

test('leitura errada que se corrige não avisa', async () => {
    const { c, m } = await montar();
    await inscrever(c, m, 1, 'RKFox');
    m.jogo.RKFox = [{ ...base, hamster_expedition_bonus_percent: 0, freon: 0, temp: 0 }, { ...base }];
    assert.deepEqual(await m.passar(), []);
    m.jogo.RKFox = { ...base, miners: 0, hamster_expedition_bonus_percent: 0, freon: 0, temp: 0 };
    assert.deepEqual(await m.passar(), []);
    m.jogo.RKFox = { ...base };
    assert.deepEqual(await m.passar(), []);
});

test('jogo fora do ar: não avisa, diminui o ritmo e percebe a queda na volta', async () => {
    const { c, m } = await montar();
    await inscrever(c, m, 1, 'RKFox');
    m.falhaJogo = 503;
    m.falhaProxy = 503;
    assert.deepEqual(await m.passar(), []);
    let n = 0;
    for (let i = 0; i < 60; i++) { await m.passar(1); n += m.chamadas; }
    assert.ok(n <= 16, `insistiu demais: ${n} chamadas em 1 hora`);
    m.falhaJogo = m.falhaProxy = null;
    m.jogo.RKFox = { ...base, freon: 0 };
    assert.equal((await m.passar(16)).length, 1);
});

test('se o jogo recusar o robô, lê pelo proxy do site', async () => {
    const { c, m } = await montar();
    m.falhaJogo = 403;
    await inscrever(c, m, 1, 'RKFox');
    assert.match(m.enviadas[0][1], /Alerta ligado/);
    m.jogo.RKFox = { ...base, freon: 0 };
    assert.equal((await m.passar()).length, 1);
    assert.equal(c.via, 'proxy');
});

test('Telegram fora do ar: o aviso sai no minuto seguinte, uma vez', async () => {
    const { c, m } = await montar();
    await inscrever(c, m, 1, 'RKFox');
    m.jogo.RKFox = { ...base, hamster_expedition_bonus_percent: 50000, freon: 0 };
    m.telegram = (x) => (/Freon/.test(x.text) ? [500, 'erro'] : null);
    assert.equal((await m.passar()).length, 1);
    m.telegram = () => null;
    const depois = await m.passar(1);
    assert.equal(depois.length, 1);
    assert.match(depois[0], /Freon/);
    assert.deepEqual(await m.passar(1), []);
});

test('parar apaga tudo; bloquear o bot também', async () => {
    const { c, m } = await montar();
    await inscrever(c, m, 1, 'A');
    await inscrever(c, m, 2, 'B');
    await c.mensagem(1, '/parar', 'pt');
    assert.equal(c.jogador(1), null);
    m.jogo.B = { ...base, freon: 0 };
    m.telegram = () => [403, 'Forbidden: bot was blocked by the user'];
    await m.passar();
    assert.equal(c.total(), 0);
});

test('quem manda /parar no meio da conferência não recebe aviso', async () => {
    const { c, m, env } = await montar();
    await inscrever(c, m, 1, 'RKFox');
    m.jogo.RKFox = { ...base, freon: 0 };
    env.ESPERA_MS = 50;
    setTimeout(() => c.apagar(1), 20);
    assert.deepEqual(await m.passar(), []);
    assert.equal(c.total(), 0);
});

test('conversa: idiomas, perfil errado, texto solto, troca de perfil', async () => {
    const { c, m } = await montar();
    const ultima = () => m.enviadas.at(-1)[1];
    m.jogo.Ana = { ...base };
    m.jogo['João 1'] = { ...base };
    await c.mensagem(1, '/start', 'es-MX');
    assert.match(ultima(), /Mándame el nombre/);
    await c.mensagem(1, 'NaoExiste', 'es');
    assert.match(ultima(), /No encontré/);
    await c.mensagem(1, 'Ana', 'es');
    assert.match(ultima(), /Espera unos segundos/);
    mock.timers.tick(6000);
    await c.mensagem(1, 'https://rollercoin.com/p/Ana', 'es');
    assert.match(ultima(), /Alerta activada para Ana/);
    await c.mensagem(1, 'gracias', 'es');
    assert.equal(c.jogador(1).nick, 'Ana');
    mock.timers.tick(6000);
    await c.mensagem(1, '/perfil João 1', 'es');
    assert.equal(c.jogador(1).nick, 'João 1');
    await inscrever(c, m, 2, 'Ana', 'en');
    assert.match(ultima(), /Alert on for Ana[\s\S]*47\.41 ZH\/s/);
    await c.mensagem(2, '/status', 'pt');
    assert.match(ultima(), /Last check: 0 min ago/);
    assert.equal(c.total(), 2);
});

test('fase de testes: entram 10 pessoas, a 11ª não; saindo uma, abre a vaga', async () => {
    const { c, m } = await montar();
    m.jogo.Todos = { ...base };
    for (let i = 1; i <= 10; i++) await inscrever(c, m, i, 'Todos');
    assert.equal(c.total(), 10);
    await inscrever(c, m, 11, 'Todos');
    assert.match(m.enviadas.at(-1)[1], /vagas acabaram/);
    assert.equal(c.info().vagas, false);
    await inscrever(c, m, 3, 'Todos'); // quem já está dentro pode refazer o cadastro
    assert.match(m.enviadas.at(-1)[1], /Alerta ligado para Todos[\s\S]*a cada 5 minutos, ou a cada 30 de madrugada/);
    await c.mensagem(1, '/parar', 'pt');
    await inscrever(c, m, 11, 'Todos');
    assert.match(m.enviadas.at(-1)[1], /Alerta ligado/);
    assert.equal(c.total(), 10);
});

test('quem se cadastrou no ritmo antigo continua e passa para o novo', async () => {
    const { c, m, env } = await montar();
    await inscrever(c, m, 1, 'RKFox');
    c.sql.exec('UPDATE jogadores SET proxima = lido_em + ?', 15 * MIN);
    c.gravarConfig('ritmo', '15');
    new Central(c.ctx, env); // a Cloudflare recria o objeto a cada publicação
    assert.equal(c.total(), 1);
    m.jogo.RKFox = { ...base, freon: 0 };
    assert.equal((await m.passar(5)).length, 1);
});

test('um dia inteiro: 5 minutos de dia, 30 de madrugada, mesmo com o objeto recriado', async () => {
    const { c, m, env } = await montar();
    mock.timers.setTime(Date.parse('2026-12-27T01:50:00Z')); // 22h50 em Brasília
    await inscrever(c, m, 1, 'RKFox');
    let robo = c;
    const lidas = [];
    for (let i = 0; i < 24 * 60; i++) {
        mock.timers.tick(MIN);
        if (i % 7 === 0) robo = new Central(c.ctx, env); // a Cloudflare pode recriar a qualquer hora
        m.leituras = 0;
        await robo.rodada();
        if (m.leituras) lidas.push(new Date(Date.now() - 3 * 60 * MIN).toISOString().slice(11, 16));
    }
    const noite = lidas.filter((h) => h >= '23:10' || h < '05:00');
    assert.ok(noite.length >= 11 && noite.length <= 13, noite.join(' '));
    assert.ok(lidas.some((h) => h >= '05:00' && h <= '05:01'), 'ninguém leu às 5h');
    const manha = lidas.filter((h) => h >= '05:00' && h < '06:00');
    assert.ok(manha.length >= 11, manha.join(' '));
    // Queda de madrugada também avisa.
    mock.timers.setTime(Date.parse('2026-12-28T05:00:00Z'));
    await robo.rodada();
    m.jogo.RKFox = { ...base, hamster_expedition_bonus_percent: 0 };
    m.enviadas.length = 0;
    for (let i = 0; i < 31; i++) { mock.timers.tick(MIN); await robo.rodada(); }
    assert.equal(m.enviadas.length, 1);
    await robo.mensagem(1, '/ajuda', 'pt');
    assert.match(m.enviadas.at(-1)[1], /das 5h às 23h, leio o seu poder a cada 5 minutos\. Das 23h às 5h, a cada 30/);
    mock.timers.setTime(Date.parse('2026-12-28T12:00:00Z'));
});

test('no teto do plano: 100 jogadores lidos em 5 minutos', async () => {
    const { c, m } = await montar();
    await inscrever(c, m, 1, 'Todos');
    // Os outros entram direto na tabela, porque o limite da fase de testes é menor.
    for (let i = 2; i <= 100; i++) c.sql.exec('INSERT INTO jogadores SELECT ?, nick, avatar, idioma, poder, lido_em, proxima FROM jogadores WHERE chat = 1', i);
    for (let i = 0; i < 20; i++) await m.passar(1); // assenta
    let n = 0;
    for (let i = 0; i < 5; i++) { await m.passar(1); n += m.leituras; assert.ok(m.leituras <= 20); }
    assert.equal(n, 100);
    // Fim do evento do Freon: cai para todo mundo de uma vez, e cada um recebe um aviso só.
    m.jogo.Todos = { ...base, freon: 0 };
    const recebidos = [];
    for (let i = 0; i < 60; i++) recebidos.push(...(await m.passar(1)));
    assert.equal(recebidos.length, 100);
});
