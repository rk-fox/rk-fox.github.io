// Página dos alertas de poder. O cadastro e os avisos são feitos pelo robô da pasta
// robo-alertas/, que conversa com o jogador no Telegram. Aqui só se monta o link do bot
// já com o nome do perfil, para a pessoa não precisar digitar de novo.
import React, { useEffect, useState } from 'react';
import { BellRing, Send } from 'lucide-react';
import { t, getLang } from '../components/i18n';

// Mesmo endereço de ENDERECO em robo-alertas/wrangler.jsonc.
const ROBO = 'https://alerta-poder.rk-foxx-159.workers.dev';

type Situacao = { ativo: boolean; bot: string | null; vagas: boolean };

// Nome do perfil a partir do que foi digitado (nome ou link).
const lerNick = (texto: string) => {
    const link = /rollercoin\.com\/(?:[a-z]{2}\/)?p\/([^/?#\s]+)/i.exec(texto);
    try {
        return (link ? decodeURIComponent(link[1]) : texto).replace(/^@/, '').trim();
    } catch {
        return '';
    }
};

// O Telegram aceita até 64 caracteres no link, só letras, números, _ e -.
const montarLink = (bot: string, nick: string) => {
    const bytes = new TextEncoder().encode(nick);
    const b64 = btoa(String.fromCharCode(...bytes)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
    const inicio = `${getLang()}_${b64}`;
    return `https://t.me/${bot}${nick && inicio.length <= 64 ? `?start=${inicio}` : ''}`;
};

export const PowerAlerts: React.FC = () => {
    const [situacao, setSituacao] = useState<Situacao | null | 'erro'>(null);
    const [perfil, setPerfil] = useState('');

    useEffect(() => {
        const ctrl = new AbortController();
        fetch(`${ROBO}/info`, { signal: ctrl.signal })
            .then((r) => (r.ok ? r.json() : Promise.reject()))
            .then(setSituacao)
            .catch(() => !ctrl.signal.aborted && setSituacao('erro'));
        return () => ctrl.abort();
    }, []);

    const nick = lerNick(perfil);
    const info = situacao && situacao !== 'erro' ? situacao : null;
    const bot = info?.ativo && info.vagas ? info.bot : null;
    const recado =
        situacao === null
            ? t('Verificando o robô...')
            : !info?.ativo
              ? t('Os alertas não estão no ar agora. Volte daqui a pouco.')
              : !info.vagas
                ? t('As vagas acabaram por enquanto. Volte outro dia.')
                : '';

    return (
        <section className="max-w-2xl mx-auto p-6 md:p-8 rounded-2xl bg-white dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 shadow-sm">
            <div className="flex items-center gap-3 mb-3">
                <div className="w-10 h-10 shrink-0 bg-sky-100 dark:bg-sky-900/30 text-sky-600 dark:text-sky-400 rounded-lg flex items-center justify-center">
                    <BellRing size={20} />
                </div>
                <h1 className="text-2xl md:text-3xl font-black text-slate-900 dark:text-white">{t('Alertas de Poder')}</h1>
            </div>
            <p className="text-slate-600 dark:text-slate-300 mb-6">
                {t('Receba uma mensagem no Telegram quando cair o seu poder de hamsters, do Freon ou temporário.')}
            </p>
            <form
                onSubmit={(e) => {
                    e.preventDefault();
                    if (bot && nick) window.open(montarLink(bot, nick), '_blank', 'noopener');
                }}
            >
                <label htmlFor="perfil-alerta" className="block text-sm font-semibold text-slate-700 dark:text-slate-200 mb-1">
                    {t('Nome ou link do seu perfil no RollerCoin')}
                </label>
                <input
                    id="perfil-alerta"
                    value={perfil}
                    onChange={(e) => setPerfil(e.target.value)}
                    autoComplete="off"
                    autoCapitalize="none"
                    spellCheck={false}
                    maxLength={200}
                    placeholder="https://rollercoin.com/p/..."
                    className="w-full px-4 py-3 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-sky-500"
                />
                <button
                    type="submit"
                    disabled={!bot || !nick}
                    className="mt-4 w-full py-3 rounded-lg font-bold text-white bg-sky-600 hover:bg-sky-700 disabled:bg-slate-300 dark:disabled:bg-slate-700 disabled:text-slate-500 dark:disabled:text-slate-400 disabled:cursor-not-allowed transition-colors flex items-center justify-center gap-2"
                >
                    <Send size={18} /> {t('Ligar alertas no Telegram')}
                </button>
            </form>
            <p role="status" className="mt-3 text-sm text-slate-500 dark:text-slate-400">
                {recado || t('O Telegram abre na conversa com o robô. Toque em Iniciar para confirmar.')}
            </p>
        </section>
    );
};
