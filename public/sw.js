// Service worker do RK FOX.
// - Deixa o gerenciador de hamsters e as páginas já visitadas abrirem sem internet.
// - Mostra os avisos do gerenciador e abre o gerenciador quando a pessoa toca no aviso.
// Páginas: rede primeiro (para sempre pegar a versão nova) e cópia guardada se estiver sem internet.
// /assets/ (nome muda a cada versão): cópia guardada primeiro.
// Ícones e imagens do site: cópia guardada na hora, e a nova é buscada para a próxima vez.
// Anúncios, planilhas e outros sites passam direto, sem cópia.

const VERSAO = 'rkfox-v1';
const MAX_ITENS = 80;
const GERENCIADOR = { '': '/hamsters/gerenciador/', en: '/en/hamsters/gerenciador/', es: '/es/hamsters/gerenciador/' };

// Guarda uma página e os arquivos de /assets/ que ela usa, para abrir inteira sem internet.
const guardarPagina = async (url) => {
    const cache = await caches.open(VERSAO);
    const res = await fetch(url, { cache: 'no-cache' });
    if (!res.ok) return;
    const html = await res.clone().text();
    await cache.put(url, res);
    const arquivos = [...new Set(html.match(/\/assets\/[\w./-]+\.(?:js|css)/g) || [])];
    await Promise.all(arquivos.map(async (a) => (await cache.match(a)) || cache.add(a)));
};

self.addEventListener('install', (event) => {
    event.waitUntil(
        Promise.all([...Object.values(GERENCIADOR).map(guardarPagina), caches.open(VERSAO).then((c) => c.addAll(['/icons/icon-192.png', '/images/logo-rkfox.png']))])
            .catch(() => undefined)
            .then(() => self.skipWaiting())
    );
});

self.addEventListener('activate', (event) => {
    event.waitUntil(
        caches
            .keys()
            .then((nomes) => Promise.all(nomes.filter((n) => n.startsWith('rkfox-') && n !== VERSAO).map((n) => caches.delete(n))))
            .then(() => self.clients.claim())
    );
});

// Guarda uma resposta e, se houver itens demais, apaga os mais antigos.
const guardar = async (req, res) => {
    if (res && res.ok && res.type === 'basic') {
        const cache = await caches.open(VERSAO);
        await cache.delete(req);
        await cache.put(req, res.clone());
        const itens = await cache.keys();
        const fixos = Object.values(GERENCIADOR);
        await Promise.all(
            itens
                .slice(0, Math.max(itens.length - MAX_ITENS, 0))
                .filter((r) => !fixos.includes(new URL(r.url).pathname))
                .map((r) => cache.delete(r))
        );
    }
    return res;
};

const pagina = async (req, url) => {
    try {
        return await guardar(req, await fetch(req));
    } catch (erro) {
        const caminho = url.pathname.endsWith('/') ? url.pathname : url.pathname + '/';
        const idioma = (/^\/(en|es)\//.exec(caminho) || [])[1] || '';
        const copia = (await caches.match(caminho)) || (await caches.match(GERENCIADOR[idioma]));
        if (copia) return copia;
        throw erro;
    }
};

self.addEventListener('fetch', (event) => {
    const req = event.request;
    if (req.method !== 'GET') return;
    const url = new URL(req.url);
    if (url.origin !== self.location.origin) return;

    if (req.mode === 'navigate') {
        event.respondWith(pagina(req, url));
    } else if (url.pathname.startsWith('/assets/')) {
        event.respondWith(caches.match(req).then((copia) => copia || fetch(req).then((res) => guardar(req, res))));
    } else if (/^\/(icons|images)\//.test(url.pathname)) {
        const rede = fetch(req).then((res) => guardar(req, res));
        event.waitUntil(rede.catch(() => undefined));
        event.respondWith(caches.match(req).then((copia) => copia || rede));
    }
});

// Toque no aviso: traz o gerenciador para a frente ou abre um novo.
self.addEventListener('notificationclick', (event) => {
    event.notification.close();
    const destino = (event.notification.data && event.notification.data.url) || GERENCIADOR[''];
    event.waitUntil(
        self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((lista) => {
            const aberto = lista.find((c) => new URL(c.url).pathname.includes('/hamsters/gerenciador'));
            return aberto ? aberto.focus() : self.clients.openWindow(destino);
        })
    );
});
