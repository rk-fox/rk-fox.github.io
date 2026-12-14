// Avisos do gerenciador de hamsters.
// 1) Avisos do próprio site: funcionam enquanto a página (ou o app instalado) está aberta,
//    mesmo em segundo plano no computador. O navegador não deixa um site sem servidor
//    agendar um aviso para depois que ele é fechado.
// 2) ntfy (opcional): serviço gratuito de notificações. O site agenda a mensagem no
//    ntfy.sh para a hora certa e o app do ntfy no celular avisa mesmo com tudo fechado.
// 3) Calendário: gera um arquivo .ics com alarme, que o celular toca sozinho.
import type { Estado } from './hamsters';

export type Evento = { id: string; quando: number; titulo: string; texto: string };

export const suportaNotificacao = () => typeof window !== 'undefined' && 'Notification' in window;

export const pedirPermissao = async () => {
    if (!suportaNotificacao()) return 'unsupported' as const;
    if (Notification.permission === 'granted') return 'granted' as const;
    return (await Notification.requestPermission()) as NotificationPermission;
};

export const mostrarAviso = async (titulo: string, texto: string, tag: string) => {
    if (!suportaNotificacao() || Notification.permission !== 'granted') return false;
    const opts: NotificationOptions = { body: texto, tag, icon: '/icons/icon-192.png', renotify: true } as NotificationOptions;
    try {
        const reg = 'serviceWorker' in navigator ? await navigator.serviceWorker.getRegistration() : undefined;
        if (reg) {
            await reg.showNotification(titulo, { ...opts, data: { url: '/hamsters/gerenciador/' } });
            return true;
        }
    } catch {
        /* cai para o aviso simples */
    }
    try {
        new Notification(titulo, opts);
        return true;
    } catch {
        return false;
    }
};

// ---------------------------------------------------------------------------
// ntfy
// ---------------------------------------------------------------------------
const NTFY_MAX_MS = 3 * 24 * 3600000 - 60000; // o ntfy.sh agenda no máximo 3 dias à frente

export const topicoAleatorio = () => {
    const bytes = new Uint8Array(12);
    crypto.getRandomValues(bytes);
    return 'rkfox-' + Array.from(bytes, (b) => b.toString(36).padStart(2, '0')).join('').slice(0, 20);
};

const ntfyOk = (e: Estado) => e.ntfy.ativo && e.ntfy.topico.length >= 8;

export const ntfyAgendar = async (e: Estado, ev: Evento) => {
    if (!ntfyOk(e)) return;
    const falta = ev.quando - Date.now();
    if (falta < 15000 || falta > NTFY_MAX_MS) return;
    // Os parâmetros vão no endereço (e não em cabeçalhos) para os acentos chegarem certos
    // e para o navegador não precisar de uma consulta extra de permissão (CORS).
    const q = new URLSearchParams({
        title: ev.titulo,
        at: String(Math.floor(ev.quando / 1000)),
        tags: 'hamster',
        click: `${location.origin}/hamsters/gerenciador/`,
    });
    const r = await fetch(`${e.ntfy.servidor}/${e.ntfy.topico}/${ev.id}?${q}`, { method: 'POST', body: ev.texto });
    if (!r.ok) throw new Error(`O ntfy respondeu ${r.status}`);
};

export const ntfyCancelar = async (e: Estado, id: string) => {
    if (!ntfyOk(e)) return;
    try {
        await fetch(`${e.ntfy.servidor}/${e.ntfy.topico}/${id}`, { method: 'DELETE' });
    } catch {
        /* sem internet: o aviso antigo pode chegar */
    }
};

export const ntfyTeste = async (e: Estado) => {
    const q = new URLSearchParams({ title: 'RK FOX: teste de aviso', tags: 'hamster' });
    const r = await fetch(`${e.ntfy.servidor}/${e.ntfy.topico}?${q}`, {
        method: 'POST',
        body: 'Se você recebeu isto, os avisos dos hamsters vão chegar aqui.',
    });
    if (!r.ok) throw new Error(`O ntfy respondeu ${r.status}`);
};

// ---------------------------------------------------------------------------
// Calendário (.ics)
// ---------------------------------------------------------------------------
const icsData = (ms: number) => new Date(ms).toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
const icsTexto = (s: string) => s.replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\n/g, '\\n');

export const baixarIcs = (ev: Evento) => {
    const ics = [
        'BEGIN:VCALENDAR',
        'VERSION:2.0',
        'PRODID:-//RK FOX//Hamsters//PT',
        'BEGIN:VEVENT',
        `UID:${ev.id}@rk-fox.github.io`,
        `DTSTAMP:${icsData(Date.now())}`,
        `DTSTART:${icsData(ev.quando)}`,
        `DTEND:${icsData(ev.quando + 15 * 60000)}`,
        `SUMMARY:${icsTexto(ev.titulo)}`,
        `DESCRIPTION:${icsTexto(ev.texto)}`,
        'BEGIN:VALARM',
        'TRIGGER:PT0M',
        'ACTION:DISPLAY',
        `DESCRIPTION:${icsTexto(ev.titulo)}`,
        'END:VALARM',
        'END:VEVENT',
        'END:VCALENDAR',
    ].join('\r\n');
    const url = URL.createObjectURL(new Blob([ics], { type: 'text/calendar' }));
    const a = document.createElement('a');
    a.href = url;
    a.download = `${ev.titulo.replace(/[^\w\- ]+/g, '').trim().replace(/\s+/g, '-').toLowerCase() || 'hamster'}.ics`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 5000);
};
