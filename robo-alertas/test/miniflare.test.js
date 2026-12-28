// Sobe o robô no mesmo motor da Cloudflare (workerd) e confere entrada, agendador e banco.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { createHash } from 'node:crypto';
import { Miniflare, Response, convertV4MiniflareOptions } from 'miniflare';

test('no motor da Cloudflare: liga, cadastra e responde ao site', async () => {
    const enviadas = [];
    const ler = (f) => fs.readFileSync(new URL(`../src/${f}`, import.meta.url), 'utf8');
    const mf = new Miniflare(convertV4MiniflareOptions({
        name: 'alerta-poder',
        modules: [
            { type: 'ESModule', path: 'index.js', contents: ler('index.js') },
            { type: 'ESModule', path: 'regras.js', contents: ler('regras.js') },
            { type: 'ESModule', path: 'textos.js', contents: ler('textos.js') },
        ],
        compatibilityDate: '2026-12-01',
        compatibilityFlags: ['global_fetch_strictly_public'],
        durableObjects: { CENTRAL: { className: 'Central', useSQLite: true } },
        bindings: { TELEGRAM_TOKEN: 'abc', ENDERECO: 'https://alerta.teste', PROXY: 'https://proxy.teste/?', ESPERA_MS: 0 },
        outboundService: async (req) => {
            if (req.url.includes('api.telegram.org')) {
                const corpo = await req.json();
                if (req.url.endsWith('/sendMessage')) enviadas.push(corpo.text);
                return Response.json({ ok: true, result: { username: 'alerta_teste_bot' } });
            }
            if (req.url.includes('public-user-profile-data')) return Response.json({ data: { avatar_id: '0123456789abcdef01234567' } });
            return Response.json({ data: { miners: 1266414000000, hamster_expedition_bonus_percent: 105800, freon: 47408969734687.99, temp: 6333482500175 } });
        },
    }));
    try {
        const w = await mf.getWorker();
        assert.equal((await (await mf.dispatchFetch('https://x/info')).json()).ativo, false);
        await w.scheduled({ cron: '* * * * *' });
        const info = await mf.dispatchFetch('https://x/info');
        assert.equal(info.headers.get('access-control-allow-origin'), '*');
        assert.deepEqual(await info.json(), { ativo: true, bot: 'alerta_teste_bot', vagas: true });

        const senha = createHash('sha256').update('webhook:abc').digest('hex');
        const mandar = (s, tipo) =>
            mf.dispatchFetch('https://x/telegram', {
                method: 'POST',
                headers: { 'X-Telegram-Bot-Api-Secret-Token': s, 'Content-Type': 'application/json' },
                body: JSON.stringify({ message: { chat: { id: 7, type: tipo }, from: { language_code: 'pt-br' }, text: 'RKFox' } }),
            });
        assert.equal((await mandar('errada', 'private')).status, 401);
        assert.equal((await mandar(senha, 'group')).status, 200);
        assert.equal(enviadas.length, 0);
        assert.equal((await mandar(senha, 'private')).status, 200);
        assert.match(enviadas[0], /Alerta ligado para RKFox[\s\S]*13,4 ZH\/s[\s\S]*47,41 ZH\/s[\s\S]*6,33 ZH\/s/);
        await w.scheduled({ cron: '* * * * *' });
        assert.equal(enviadas.length, 1);
    } finally {
        await mf.dispose();
    }
});
