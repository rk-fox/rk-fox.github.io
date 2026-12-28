// Mensagens do bot em português, inglês e espanhol.
import { INTERVALO_MIN, INTERVALO_NOITE_MIN, DIA_COMECA, DIA_TERMINA } from './regras.js';

// 5 -> "5 AM"
const ampm = (h) => `${h % 12 || 12} ${h < 12 ? 'AM' : 'PM'}`;

const LOCALE = { pt: 'pt-BR', en: 'en-US', es: 'es-ES' };
export const idiomaDe = (codigo) => {
    const l = String(codigo || '').slice(0, 2).toLowerCase();
    return l === 'pt' || l === 'es' ? l : 'en';
};

// GH/s -> "6,33 ZH/s"
export const poder = (ghs, idioma) => {
    const [div, un] = [[1e12, 'ZH/s'], [1e9, 'EH/s'], [1e6, 'PH/s'], [1e3, 'TH/s']].find(([d]) => ghs >= d) || [1, 'GH/s'];
    return `${(ghs / div).toLocaleString(LOCALE[idioma], { maximumFractionDigits: 2, useGrouping: false })} ${un}`;
};

const T = {
    pt: {
        hamsters: (q) => `🐹 Caiu o poder dos hamsters (-${q}). Um deles morreu ou concluiu a expedição.`,
        freon: (q) => `❄️ Caiu o poder do Freon (-${q}). Um hamster deve ter saído: hora de refazer a rotação.`,
        temporario: (q) => `⚡ Caiu o poder temporário (-${q}). Um hamster morreu ou voltou da expedição.`,
        pedir: 'Oi! Eu aviso quando cair o seu poder de hamsters, do Freon ou temporário no RollerCoin.\n\nMe mande o nome do seu perfil, ou o link dele.\n\nO que eu guardo sobre você está em /ajuda.',
        ligado: (nick, h, f, t) => `✅ Alerta ligado para ${nick}.\n\nHamsters: ${h}\nFreon: ${f}\nTemporário: ${t}\n\nLeio a cada ${INTERVALO_MIN} minutos, ou a cada ${INTERVALO_NOITE_MIN} de madrugada, e só escrevo se cair. Para parar e apagar tudo, mande /parar.`,
        status: (nick, h, f, t, min) => `Alerta ligado para ${nick}.\n\nHamsters: ${h}\nFreon: ${f}\nTemporário: ${t}\n\nÚltima leitura: há ${min} min.`,
        naoAchei: (nick) => `Não achei o perfil "${nick}" no RollerCoin. Confira se maiúsculas e minúsculas estão iguais ao jogo e mande de novo.`,
        invalido: 'Não entendi. Me mande só o nome do perfil, ou o link dele.',
        fora: 'O RollerCoin não respondeu agora. Tente de novo daqui a alguns minutos.',
        lotado: 'As vagas acabaram por enquanto. Tente de novo outro dia.',
        calma: 'Espere alguns segundos e mande de novo.',
        parou: '👋 Alerta desligado e seus dados apagados. Para voltar, mande /start.',
        semAlerta: 'Você não tem alerta ligado. Para ligar, mande o nome do seu perfil.',
        ajuda: `Comandos:\n/status mostra os valores guardados\n/perfil NOME troca o perfil\n/parar desliga e apaga tudo\n\nHorário: das ${DIA_COMECA}h às ${DIA_TERMINA}h, leio o seu poder a cada ${INTERVALO_MIN} minutos. Das ${DIA_TERMINA}h às ${DIA_COMECA}h, a cada ${INTERVALO_NOITE_MIN}, então o aviso pode demorar mais. Vale o horário de Brasília.\n\nSeus dados: guardo o número desta conversa, o nome e o identificador público do perfil, o idioma e a última leitura do poder, que é pública no jogo. Ficam na Cloudflare e servem só para mandar os avisos. /parar apaga tudo na hora.`,
        cmdStatus: 'Ver os valores guardados',
        cmdPerfil: 'Trocar o perfil',
        cmdParar: 'Desligar e apagar meus dados',
        cmdAjuda: 'Ajuda e privacidade',
    },
    en: {
        hamsters: (q) => `🐹 Your hamster power dropped (-${q}). One of them died or finished its expedition.`,
        freon: (q) => `❄️ Your Freon power dropped (-${q}). A hamster probably left it: time to redo the rotation.`,
        temporario: (q) => `⚡ Your temporary power dropped (-${q}). A hamster died or came back from its expedition.`,
        pedir: 'Hi! I tell you when your hamster, Freon or temporary power drops in RollerCoin.\n\nSend me your profile name, or its link.\n\nWhat I keep about you is in /help.',
        ligado: (nick, h, f, t) => `✅ Alert on for ${nick}.\n\nHamsters: ${h}\nFreon: ${f}\nTemporary: ${t}\n\nI check every ${INTERVALO_MIN} minutes, or every ${INTERVALO_NOITE_MIN} at night (Brasília time), and only write if it drops. To stop and erase everything, send /stop.`,
        status: (nick, h, f, t, min) => `Alert on for ${nick}.\n\nHamsters: ${h}\nFreon: ${f}\nTemporary: ${t}\n\nLast check: ${min} min ago.`,
        naoAchei: (nick) => `I couldn't find the profile "${nick}" in RollerCoin. Check that upper and lower case match the game and send it again.`,
        invalido: "I didn't get that. Send me just the profile name, or its link.",
        fora: "RollerCoin isn't answering right now. Try again in a few minutes.",
        lotado: 'All spots are taken for now. Please try again another day.',
        calma: 'Wait a few seconds and send it again.',
        parou: '👋 Alert off and your data erased. To come back, send /start.',
        semAlerta: "You don't have an alert on. To turn it on, send your profile name.",
        ajuda: `Commands:\n/status shows the stored values\n/profile NAME changes the profile\n/stop turns it off and erases everything\n\nHours: from ${ampm(DIA_COMECA)} to ${ampm(DIA_TERMINA)}, I check your power every ${INTERVALO_MIN} minutes. From ${ampm(DIA_TERMINA)} to ${ampm(DIA_COMECA)}, every ${INTERVALO_NOITE_MIN}, so an alert can take longer. All times are Brasília time (UTC-3).\n\nYour data: I keep the number of this chat, the name and public identifier of the profile, the language and the last power reading, which is public in the game. It is stored on Cloudflare and used only to send the alerts. /stop erases everything right away.`,
        cmdStatus: 'See the stored values',
        cmdPerfil: 'Change the profile',
        cmdParar: 'Turn off and erase my data',
        cmdAjuda: 'Help and privacy',
    },
    es: {
        hamsters: (q) => `🐹 Bajó el poder de los hámsters (-${q}). Uno de ellos murió o terminó la expedición.`,
        freon: (q) => `❄️ Bajó el poder del Freon (-${q}). Es probable que haya salido un hámster: hora de rehacer la rotación.`,
        temporario: (q) => `⚡ Bajó el poder temporal (-${q}). Un hámster murió o volvió de la expedición.`,
        pedir: '¡Hola! Te aviso cuando baje tu poder de hámsters, del Freon o temporal en RollerCoin.\n\nMándame el nombre de tu perfil, o su enlace.\n\nLo que guardo sobre ti está en /ayuda.',
        ligado: (nick, h, f, t) => `✅ Alerta activada para ${nick}.\n\nHámsters: ${h}\nFreon: ${f}\nTemporal: ${t}\n\nLeo cada ${INTERVALO_MIN} minutos, o cada ${INTERVALO_NOITE_MIN} de madrugada (hora de Brasilia), y solo escribo si baja. Para parar y borrar todo, manda /parar.`,
        status: (nick, h, f, t, min) => `Alerta activada para ${nick}.\n\nHámsters: ${h}\nFreon: ${f}\nTemporal: ${t}\n\nÚltima lectura: hace ${min} min.`,
        naoAchei: (nick) => `No encontré el perfil "${nick}" en RollerCoin. Revisa que mayúsculas y minúsculas estén igual que en el juego y mándalo de nuevo.`,
        invalido: 'No entendí. Mándame solo el nombre del perfil, o su enlace.',
        fora: 'RollerCoin no responde ahora. Inténtalo de nuevo en unos minutos.',
        lotado: 'No quedan plazas por ahora. Inténtalo otro día.',
        calma: 'Espera unos segundos y mándalo de nuevo.',
        parou: '👋 Alerta desactivada y tus datos borrados. Para volver, manda /start.',
        semAlerta: 'No tienes ninguna alerta activada. Para activarla, manda el nombre de tu perfil.',
        ajuda: `Comandos:\n/status muestra los valores guardados\n/perfil NOMBRE cambia el perfil\n/parar desactiva y borra todo\n\nHorario: de ${DIA_COMECA}:00 a ${DIA_TERMINA}:00, leo tu poder cada ${INTERVALO_MIN} minutos. De ${DIA_TERMINA}:00 a ${DIA_COMECA}:00, cada ${INTERVALO_NOITE_MIN}, así que el aviso puede tardar más. Vale la hora de Brasilia (UTC-3).\n\nTus datos: guardo el número de este chat, el nombre y el identificador público del perfil, el idioma y la última lectura del poder, que es pública en el juego. Están en Cloudflare y sirven solo para mandar los avisos. /parar borra todo en el momento.`,
        cmdStatus: 'Ver los valores guardados',
        cmdPerfil: 'Cambiar el perfil',
        cmdParar: 'Desactivar y borrar mis datos',
        cmdAjuda: 'Ayuda y privacidad',
    },
};

export const texto = (idioma, chave, ...args) => {
    const s = (T[idioma] || T.en)[chave];
    return typeof s === 'function' ? s(...args) : s;
};

export const comandos = (idioma) => [
    { command: 'status', description: texto(idioma, 'cmdStatus') },
    { command: idioma === 'en' ? 'profile' : 'perfil', description: texto(idioma, 'cmdPerfil') },
    { command: idioma === 'en' ? 'stop' : 'parar', description: texto(idioma, 'cmdParar') },
    { command: { pt: 'ajuda', en: 'help', es: 'ayuda' }[idioma], description: texto(idioma, 'cmdAjuda') },
];
