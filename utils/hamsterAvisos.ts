// Avisos do gerenciador de hamsters.
// 1) Avisos do próprio site: funcionam enquanto a página (ou o app instalado) está aberta,
//    mesmo em segundo plano no computador. O navegador não deixa um site sem servidor
//    agendar um aviso para depois que ele é fechado.
// 2) ntfy (opcional): serviço gratuito de notificações. O site agenda a mensagem no
//    ntfy.sh para a hora certa e o app do ntfy no celular avisa mesmo com tudo fechado.
// 3) Calendário: gera um arquivo .ics com alarme, que o celular toca sozinho.
import type { Estado } from './hamsters';
import { t, lp } from '../components/i18n';

export type Evento = { id: string; quando: number; titulo: string; texto: string };

const enderecoGerenciador = () => `${lp('/hamsters/gerenciador')}/`;

export const suportaNotificacao = () => typeof window !== 'undefined' && 'Notification' in window;

export const pedirPermissao = async (): Promise<string> => {
    if (!suportaNotificacao()) return 'unsupported';
    if (Notification.permission === 'granted') return 'granted';
    return Notification.requestPermission();
};

export const mostrarAviso = async (titulo: string, texto: string, tag: string) => {
    if (!suportaNotificacao() || Notification.permission !== 'granted') return false;
    const opts = { body: texto, tag, icon: '/icons/icon-192.png', renotify: true, data: { url: enderecoGerenciador() } } as NotificationOptions;
    try {
        const reg = 'serviceWorker' in navigator ? await navigator.serviceWorker.getRegistration() : undefined;
        if (reg) {
            await reg.showNotification(titulo, opts);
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
const NTFY_MIN_MS = 15000; // e no mínimo 10 segundos

export const topicoAleatorio = () => {
    const letras = 'abcdefghijkmnpqrstuvwxyz23456789';
    const bytes = new Uint8Array(20);
    crypto.getRandomValues(bytes);
    return 'rkfox-' + Array.from(bytes, (b) => letras[b % letras.length]).join('');
};

// O que já está agendado no ntfy, para agendar só o que mudou e cancelar o que deixou
// de valer. Fica fora do backup, porque é de cada aparelho.
const NTFY_KEY = 'rkfox-hamsters-ntfy-v1';
type Agenda = { destino: string; itens: Record<string, number> };
const lerAgenda = (): Agenda => {
    try {
        const a = JSON.parse(localStorage.getItem(NTFY_KEY) || '');
        if (a && typeof a.destino === 'string' && a.itens && typeof a.itens === 'object') return a;
    } catch {
        /* sem agenda ainda */
    }
    return { destino: '', itens: {} };
};
const gravarAgenda = (a: Agenda) => {
    try {
        localStorage.setItem(NTFY_KEY, JSON.stringify(a));
    } catch {
        /* sem espaço: na próxima vez agenda de novo */
    }
};

class NtfyErro extends Error {
    constructor(status: number) {
        super(t('o ntfy respondeu {status}', { status }));
    }
}
const enviar = async (url: string, init: RequestInit) => {
    const r = await fetch(url, init);
    if (!r.ok) throw new NtfyErro(r.status);
};

const agendar = (destino: string, ev: Evento) => {
    // Os parâmetros vão no endereço (e não em cabeçalhos) para os acentos chegarem certos
    // e para o navegador não precisar de uma consulta extra de permissão (CORS).
    // O id no caminho faz o ntfy trocar o aviso anterior com o mesmo id.
    const q = new URLSearchParams({
        title: ev.titulo,
        at: String(Math.floor(ev.quando / 1000)),
        tags: 'hamster',
        click: `${location.origin}${enderecoGerenciador()}`,
    });
    return enviar(`${destino}/${ev.id}?${q}`, { method: 'POST', body: ev.texto });
};

let rodando = false;
let proxima: { estado: Estado; eventos: Evento[]; tudo: boolean } | null = null;

// Deixa o ntfy igual ao gerenciador: agenda o que falta, troca o que mudou de horário e
// cancela o que saiu. Um pedido por vez, para não estourar o limite do ntfy.
// tudo = true agenda de novo até o que já constava como agendado.
// Devolve o erro, se houver; o que falhou é tentado de novo na próxima chamada.
export const sincronizarNtfy = async (estado: Estado, eventos: Evento[], tudo = false): Promise<string | null> => {
    proxima = { estado, eventos, tudo };
    if (rodando) return null;
    rodando = true;
    let erro: string | null = null;
    try {
        while (proxima) {
            const { estado: e, eventos: evs, tudo: refazer } = proxima;
            proxima = null;
            const destino = e.ntfy.ativo && e.ntfy.topico.length >= 8 ? `${e.ntfy.servidor}/${e.ntfy.topico}` : '';
            const agenda = lerAgenda();
            const agora = Date.now();
            const valem = destino ? evs.filter((ev) => ev.quando - agora >= NTFY_MIN_MS && ev.quando - agora <= NTFY_MAX_MS) : [];
            const ids = new Set(valem.map((ev) => ev.id));

            // Cancela o que não vale mais (ou tudo, se o tópico mudou ou foi desligado).
            for (const [id, quando] of Object.entries(agenda.itens)) {
                if (quando > agora && agenda.destino === destino && ids.has(id)) continue;
                if (quando > agora) await enviar(`${agenda.destino}/${id}`, { method: 'DELETE' });
                delete agenda.itens[id];
                gravarAgenda(agenda);
            }
            agenda.destino = destino;
            gravarAgenda(agenda);
            for (const ev of valem) {
                if (!refazer && agenda.itens[ev.id] === ev.quando) continue;
                await agendar(destino, ev);
                agenda.itens[ev.id] = ev.quando;
                gravarAgenda(agenda);
            }
        }
    } catch (err) {
        proxima = null;
        erro = err instanceof NtfyErro ? err.message : t('sem conexão com o ntfy');
    }
    rodando = false;
    return erro;
};

export const ntfyTeste = (e: Estado) =>
    enviar(`${e.ntfy.servidor}/${e.ntfy.topico}?${new URLSearchParams({ title: t('RK FOX: teste de aviso'), tags: 'hamster' })}`, {
        method: 'POST',
        body: t('Se você recebeu isto, os avisos dos hamsters vão chegar aqui.'),
    });

// ---------------------------------------------------------------------------
// Calendário (.ics) e arquivos
// ---------------------------------------------------------------------------
const icsData = (ms: number) => new Date(ms).toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
const icsTexto = (s: string) => s.replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\n/g, '\\n');

export const baixarArquivo = (conteudo: string, tipo: string, nome: string) => {
    const url = URL.createObjectURL(new Blob([conteudo], { type: tipo }));
    const a = document.createElement('a');
    a.href = url;
    a.download = nome;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 5000);
};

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
    const nome = ev.titulo.normalize('NFD').replace(/[^\w\- ]+/g, '').trim().replace(/\s+/g, '-').toLowerCase();
    baixarArquivo(ics, 'text/calendar', `${nome || 'hamster'}.ics`);
};
