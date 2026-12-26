// Robô de alertas de poder do RollerCoin.
// Cada jogador se cadastra conversando com o bot no Telegram; o robô lê o poder público do
// perfil a cada 5 minutos (30 de madrugada) e manda uma mensagem quando cai o poder dos hamsters, do Freon ou
// o temporário. Subida ou valor igual só é guardado.
//
// Roda na Cloudflare (Workers + um Durable Object, que é onde fica a lista de jogadores).
// Como ligar: README.md desta pasta.
import { DurableObject } from 'cloudflare:workers';
import { INTERVALO_MIN, INTERVALO_NOITE_MIN, DIA_COMECA, DIA_TERMINA, proximaLeitura, PAUSA_MAX_MIN, POR_RODADA, MAX_JOGADORES, PODERES, lerPoder, guardar, queda, quedas, limparNick } from './regras.js';
import { texto, poder, idiomaDe, comandos } from './textos.js';

const MIN = 60000;
const API = 'https://rollercoin.com/api/profile/';
// O plano gratuito permite 50 chamadas externas por execução; sobra uma folga.
const MAX_CHAMADAS = 46;

const sha256 = async (s) =>
    [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s)))].map((b) => b.toString(16).padStart(2, '0')).join('');
// Senha que o Telegram devolve em cada chamada, para o robô saber que a mensagem veio dele.
// Sai do próprio token, para não precisar de mais um segredo.
const senhaDoWebhook = (token) => sha256(`webhook:${token}`);
const esperar = (ms) => new Promise((r) => setTimeout(r, ms));

const central = (env) => env.CENTRAL.get(env.CENTRAL.idFromName('central'));

export default {
    async scheduled(_evento, env) {
        await central(env).rodada();
    },

    async fetch(req, env) {
        const { pathname } = new URL(req.url);
        // Situação do robô: se está ligado, qual é o bot e se ainda há vaga. Não traz dados de jogador.
        if (req.method === 'GET' && pathname === '/info') {
            return Response.json(await central(env).info(), {
                headers: { 'Access-Control-Allow-Origin': '*', 'Cache-Control': 'public, max-age=60' },
            });
        }
        // Mensagens que os jogadores mandam ao bot, entregues pelo Telegram.
        if (req.method === 'POST' && pathname === '/telegram') {
            const senha = req.headers.get('X-Telegram-Bot-Api-Secret-Token');
            if (!env.TELEGRAM_TOKEN || !senha || (await sha256(senha)) !== (await sha256(await senhaDoWebhook(env.TELEGRAM_TOKEN)))) {
                return new Response('não autorizado', { status: 401 });
            }
            const msg = (await req.json().catch(() => null))?.message;
            // Só conversa particular: assim ninguém cadastra outra pessoa nem um grupo.
            if (msg?.chat?.type === 'private' && typeof msg.text === 'string') {
                await central(env).mensagem(msg.chat.id, msg.text.slice(0, 300), msg.from?.language_code || '');
            }
            return new Response('ok');
        }
        return new Response('RK FOX', { status: pathname === '/' ? 200 : 404 });
    },
};

export class Central extends DurableObject {
    constructor(ctx, env) {
        super(ctx, env);
        this.sql = ctx.storage.sql;
        // poder: { hamsters: {v, m}, freon: {v, m}, temporario: {v, m} } em JSON.
        this.sql.exec(`CREATE TABLE IF NOT EXISTS jogadores (
            chat INTEGER PRIMARY KEY, nick TEXT NOT NULL, avatar TEXT NOT NULL, idioma TEXT NOT NULL,
            poder TEXT NOT NULL, lido_em INTEGER NOT NULL, proxima INTEGER NOT NULL)`);
        this.sql.exec('CREATE TABLE IF NOT EXISTS config (chave TEXT PRIMARY KEY, valor TEXT NOT NULL)');
        // Se o ritmo de leitura mudou, quem já estava cadastrado passa a seguir o novo. Só na mudança:
        // a Cloudflare recria este objeto a qualquer hora, e isso não pode encurtar a espera da madrugada.
        const ritmo = [INTERVALO_MIN, INTERVALO_NOITE_MIN, DIA_COMECA, DIA_TERMINA].join('/');
        if (this.config('ritmo') !== ritmo) {
            for (const j of this.sql.exec('SELECT chat, lido_em FROM jogadores').toArray()) {
                this.sql.exec('UPDATE jogadores SET proxima = ? WHERE chat = ?', proximaLeitura(j.lido_em), j.chat);
            }
            this.gravarConfig('ritmo', ritmo);
        }
        this.via = 'direto'; // caminho até o jogo que funcionou por último: 'direto' ou 'proxy'
        this.rodando = false;
        this.pedidos = new Map(); // chat -> hora do último pedido de cadastro
        this.buscas = []; // horas das últimas buscas de perfil
    }

    config(chave) {
        return this.sql.exec('SELECT valor FROM config WHERE chave = ?', chave).toArray()[0]?.valor ?? null;
    }
    gravarConfig(chave, valor) {
        this.sql.exec('INSERT INTO config VALUES (?, ?) ON CONFLICT(chave) DO UPDATE SET valor = excluded.valor', chave, String(valor));
    }
    jogador(chat) {
        return this.sql.exec('SELECT * FROM jogadores WHERE chat = ?', chat).toArray()[0] ?? null;
    }
    total() {
        return this.sql.exec('SELECT COUNT(*) AS n FROM jogadores').one().n;
    }

    info() {
        const bot = this.env.TELEGRAM_TOKEN ? this.config('bot') : null;
        return { ativo: !!bot, bot, vagas: this.total() < MAX_JOGADORES };
    }

    // ------------------------------------------------------------------ Telegram
    async telegram(metodo, corpo) {
        try {
            const r = await fetch(`https://api.telegram.org/bot${this.env.TELEGRAM_TOKEN}/${metodo}`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(corpo),
                signal: AbortSignal.timeout(10000),
            });
            const json = await r.json().catch(() => null);
            if (!json?.ok) console.warn(`Telegram ${metodo}: ${r.status} ${json?.description || ''}`);
            return { ok: !!json?.ok, status: r.status, descricao: json?.description || '', resultado: json?.result };
        } catch {
            // Sem detalhes no log: a mensagem de erro poderia trazer o endereço com o token.
            console.warn(`Telegram ${metodo}: sem resposta`);
            return { ok: false, status: 0, descricao: '' };
        }
    }

    // Devolve true se a mensagem saiu. Quem bloqueou o bot ou apagou a conta sai da lista.
    async enviar(chat, text) {
        const r = await this.telegram('sendMessage', { chat_id: chat, text, link_preview_options: { is_disabled: true } });
        if (r.status === 403 || (r.status === 400 && /chat not found/i.test(r.descricao))) this.apagar(chat);
        return r.ok;
    }

    apagar(chat) {
        this.sql.exec('DELETE FROM jogadores WHERE chat = ?', chat);
        this.pedidos.delete(chat);
    }

    // Liga o bot a este endereço. Só acontece quando o token ou o endereço muda.
    async preparar() {
        const marca = await sha256(`v1|${this.env.TELEGRAM_TOKEN}|${this.env.ENDERECO}`);
        if (this.config('ligado') === marca) return true;
        const eu = await this.telegram('getMe', {});
        if (!eu.ok) return false;
        const gancho = await this.telegram('setWebhook', {
            url: `${this.env.ENDERECO}/telegram`,
            secret_token: await senhaDoWebhook(this.env.TELEGRAM_TOKEN),
            allowed_updates: ['message'],
        });
        if (!gancho.ok) return false;
        await this.telegram('setMyCommands', { commands: comandos('en') });
        await this.telegram('setMyCommands', { commands: comandos('pt'), language_code: 'pt' });
        await this.telegram('setMyCommands', { commands: comandos('es'), language_code: 'es' });
        this.gravarConfig('bot', eu.resultado.username);
        this.gravarConfig('ligado', marca);
        return true;
    }

    // ------------------------------------------------------------------ RollerCoin
    async pegar(url) {
        try {
            const r = await fetch(url, {
                headers: { Accept: 'application/json', 'User-Agent': 'Mozilla/5.0 (compatible; alerta-poder)' },
                signal: AbortSignal.timeout(7000),
            });
            const json = await r.json().catch(() => null);
            // Página de bloqueio ou de erro não é JSON com "data".
            const ok = r.ok && !!json && typeof json === 'object' && 'data' in json;
            return { ok, status: r.status, json };
        } catch {
            return { ok: false, status: 0, json: null };
        }
    }

    // Lê o jogo pelo caminho que funcionou por último. Com tentarOutro, se falhar, tenta o outro.
    async jogo(caminho, tentarOutro = false) {
        const url = (via) => (via === 'proxy' ? this.env.PROXY : '') + API + caminho;
        const r = await this.pegar(url(this.via));
        if (r.ok || !tentarOutro || !this.env.PROXY || r.status === 429) return r;
        const outra = this.via === 'proxy' ? 'direto' : 'proxy';
        const r2 = await this.pegar(url(outra));
        if (r2.ok) this.via = outra;
        return r2.ok ? r2 : r;
    }

    // ------------------------------------------------------------------ Mensagens dos jogadores
    async mensagem(chat, bruto, codigoIdioma) {
        const atual = this.jogador(chat);
        let idioma = atual?.idioma || idiomaDe(codigoIdioma);
        const msg = bruto.trim();
        const [, comando, resto = ''] = /^\/([a-z]+)(?:@\w+)?(?:\s+([\s\S]*))?$/i.exec(msg) || [];

        switch (comando?.toLowerCase()) {
            case 'parar':
            case 'stop':
                this.apagar(chat);
                return void (await this.enviar(chat, texto(idioma, 'parou')));
            case 'status':
                if (!atual) return void (await this.enviar(chat, texto(idioma, 'semAlerta')));
                return void (await this.enviar(chat, texto(idioma, 'status', ...this.resumo(atual), Math.max(0, Math.round((Date.now() - atual.lido_em) / MIN)))));
            case 'start': {
                // O link do site traz o idioma da página e o perfil: "pt_" + nome em base64url.
                const doSite = /^(pt|en|es)_([\w-]+)$/.exec(resto.trim());
                if (!doSite) return void (await this.enviar(chat, texto(idioma, atual ? 'ajuda' : 'pedir')));
                idioma = doSite[1];
                return this.cadastrar(chat, deBase64(doSite[2]), idioma);
            }
            case 'perfil':
            case 'profile':
                return resto ? this.cadastrar(chat, resto, idioma) : void (await this.enviar(chat, texto(idioma, 'invalido')));
            case undefined:
                // Texto solto só cadastra quem ainda não tem alerta, para um "obrigado" não trocar o perfil.
                return atual ? void (await this.enviar(chat, texto(idioma, 'ajuda'))) : this.cadastrar(chat, msg, idioma);
            default:
                return void (await this.enviar(chat, texto(idioma, 'ajuda')));
        }
    }

    resumo(j) {
        const p = JSON.parse(j.poder);
        const v = (x, f) => (x ? f(x) : '-');
        return [
            j.nick,
            v(p.hamsters, (x) => poder((x.v / 10000) * x.m, j.idioma)),
            v(p.freon, (x) => poder(x.v, j.idioma)),
            v(p.temporario, (x) => poder(x.v, j.idioma)),
        ];
    }

    async cadastrar(chat, entrada, idioma) {
        const nick = limparNick(entrada);
        if (!nick) return void (await this.enviar(chat, texto(idioma, 'invalido')));
        if (!this.jogador(chat) && this.total() >= MAX_JOGADORES) return void (await this.enviar(chat, texto(idioma, 'lotado')));

        // Freio: um pedido a cada 5 segundos por pessoa e 20 buscas por minuto no total.
        const agora = Date.now();
        this.buscas = this.buscas.filter((t) => agora - t < MIN);
        if (this.pedidos.size > 1000) this.pedidos.clear();
        if (agora - (this.pedidos.get(chat) || 0) < 5000 || this.buscas.length >= 20) return void (await this.enviar(chat, texto(idioma, 'calma')));
        this.pedidos.set(chat, agora);
        this.buscas.push(agora);

        const perfil = await this.jogo(`public-user-profile-data/${encodeURIComponent(nick)}`, true);
        const avatar = perfil.json?.data?.avatar_id;
        if (typeof avatar !== 'string' || !/^[\w-]{8,64}$/.test(avatar)) {
            const naoExiste = perfil.ok || perfil.status === 404 || perfil.status === 400;
            return void (await this.enviar(chat, naoExiste ? texto(idioma, 'naoAchei', nick) : texto(idioma, 'fora')));
        }
        const r = await this.jogo(`user-power-data/${avatar}`, true);
        const leitura = r.ok ? lerPoder(r.json) : null;
        if (!leitura) return void (await this.enviar(chat, texto(idioma, 'fora')));
        // De novo, porque outra pessoa pode ter pego a última vaga enquanto o jogo respondia.
        if (!this.jogador(chat) && this.total() >= MAX_JOGADORES) return void (await this.enviar(chat, texto(idioma, 'lotado')));

        const guardado = Object.fromEntries(PODERES.map((p) => [p, leitura[p] === null ? null : guardar(leitura, p)]));
        const lido = Date.now();
        this.sql.exec(
            'INSERT OR REPLACE INTO jogadores (chat, nick, avatar, idioma, poder, lido_em, proxima) VALUES (?, ?, ?, ?, ?, ?, ?)',
            chat, nick, avatar, idioma, JSON.stringify(guardado), lido, proximaLeitura(lido)
        );
        await this.enviar(chat, texto(idioma, 'ligado', ...this.resumo(this.jogador(chat))));
    }

    // ------------------------------------------------------------------ A cada minuto
    async rodada() {
        if (this.rodando || !this.env.TELEGRAM_TOKEN) return;
        this.rodando = true;
        try {
            if (!(await this.preparar())) return;
            if (Date.now() < Number(this.config('pausa_ate') || 0)) return;
            await this.lerPerfis();
        } finally {
            this.rodando = false;
        }
    }

    async lerPerfis() {
        const agora = Date.now();
        // Folga de 30 s, para o relógio do agendador não empurrar a leitura para o minuto seguinte.
        const lote = this.sql.exec('SELECT * FROM jogadores WHERE proxima <= ? ORDER BY proxima LIMIT ?', agora + 30000, POR_RODADA).toArray();
        if (!lote.length) return;
        let chamadas = 0;

        const ler = async (j, tentarOutro) => {
            chamadas += tentarOutro ? 2 : 1;
            const r = await this.jogo(`user-power-data/${j.avatar}`, tentarOutro);
            return { j, r, leitura: r.ok ? lerPoder(r.json) : null };
        };

        // Começa por um perfil só. Se o jogo não responder nem no terceiro, para a rodada:
        // não adianta insistir com quem está fora do ar ou limitando as leituras.
        const lidos = [];
        let i = 0;
        let respondeu = false;
        while (i < lote.length && i < 3 && !respondeu) {
            const x = await ler(lote[i++], true);
            lidos.push(x);
            respondeu = x.r.ok;
            if (x.r.status === 429) break;
        }
        if (!respondeu) {
            const falhas = Number(this.config('falhas') || 0) + 1;
            this.gravarConfig('falhas', falhas);
            this.gravarConfig('pausa_ate', Date.now() + Math.min(PAUSA_MAX_MIN, 2 ** falhas) * MIN);
            console.warn(`RollerCoin não respondeu (status ${lidos.at(-1).r.status}); falha seguida nº ${falhas}`);
            return;
        }
        if (this.config('falhas') !== '0') this.gravarConfig('falhas', 0);
        lidos.push(...(await Promise.all(lote.slice(i).map((j) => ler(j, false)))));

        const suspeitos = [];
        for (const { j, leitura } of lidos) {
            // Leitura que falhou não é queda: mantém o que estava guardado e tenta na próxima vez.
            if (!leitura) this.adiar(j);
            else if (quedas(JSON.parse(j.poder), leitura).length) suspeitos.push(j);
            else this.salvar(j, leitura, []);
        }
        if (!suspeitos.length) return;

        // Confirma a queda com uma segunda leitura, para um número errado do jogo não virar alerta.
        await esperar(Number(this.env.ESPERA_MS ?? 10000));
        for (const j of suspeitos) {
            // Até 1 leitura e 3 mensagens. Se não couber nesta rodada, fica para o próximo minuto.
            if (chamadas + 4 > MAX_CHAMADAS) {
                this.adiar(j, 0);
                continue;
            }
            const { leitura } = await ler(j, false);
            // Quem mandou /parar ou trocou de perfil durante a espera não recebe nada.
            if (this.jogador(j.chat)?.avatar !== j.avatar) continue;
            if (!leitura) {
                this.adiar(j, 1);
                continue;
            }
            const guardado = JSON.parse(j.poder);
            const naoEnviados = [];
            for (const p of quedas(guardado, leitura)) {
                chamadas++;
                const ok = await this.enviar(j.chat, texto(j.idioma, p, poder(queda(p, guardado[p], leitura), j.idioma)));
                if (!ok) naoEnviados.push(p);
            }
            this.salvar(j, leitura, naoEnviados);
        }
    }

    // Sem minutos, espera o intervalo normal da hora.
    adiar(j, minutos) {
        const agora = Date.now();
        const quando = minutos === undefined ? proximaLeitura(agora) : agora + minutos * MIN;
        this.sql.exec('UPDATE jogadores SET proxima = ? WHERE chat = ? AND avatar = ?', quando, j.chat, j.avatar);
    }

    // Guarda a leitura nova. O poder cujo aviso não saiu continua com o valor antigo,
    // para o aviso ser tentado de novo no minuto seguinte.
    salvar(j, leitura, naoEnviados) {
        const guardado = JSON.parse(j.poder);
        for (const p of PODERES) if (leitura[p] !== null && !naoEnviados.includes(p)) guardado[p] = guardar(leitura, p);
        const agora = Date.now();
        this.sql.exec(
            'UPDATE jogadores SET poder = ?, lido_em = ?, proxima = ? WHERE chat = ? AND avatar = ?',
            JSON.stringify(guardado), agora, naoEnviados.length ? agora + MIN : proximaLeitura(agora), j.chat, j.avatar
        );
    }
}

const deBase64 = (s) => {
    try {
        const bin = atob(s.replace(/-/g, '+').replace(/_/g, '/'));
        return new TextDecoder('utf-8', { fatal: true }).decode(Uint8Array.from(bin, (c) => c.charCodeAt(0)));
    } catch {
        return '';
    }
};
