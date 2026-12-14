// Service worker do RK FOX.
// - Deixa o site abrir mesmo sem internet (páginas já visitadas e o gerenciador de hamsters).
// - Mostra os avisos do gerenciador e abre o gerenciador quando a pessoa toca no aviso.
// Páginas: rede primeiro (para sempre pegar a versão nova) e cópia guardada se estiver sem internet.
// Arquivos com nome versionado (/assets/...) e ícones: cópia guardada primeiro.

const VERSAO = 'rkfox-v1';
const ESSENCIAIS = ['/', '/hamsters/gerenciador/', '/hamsters/', '/manifest.webmanifest', '/icons/icon-192.png'];

self.addEventListener('install', (event) => {
    event.waitUntil(
        caches
            .open(VERSAO)
            .then((cache) => Promise.all(ESSENCIAIS.map((url) => cache.add(url).catch(() => undefined))))
            .then(() => self.skipWaiting())
    );
});

self.addEventListener('activate', (event) => {
    event.waitUntil(
        caches
            .keys()
            .then((nomes) => Promise.all(nomes.filter((n) => n !== VERSAO).map((n) => caches.delete(n))))
            .then(() => self.clients.claim())
    );
});

const guardar = async (req, res) => {
    if (res && res.ok && (res.type === 'basic' || res.type === 'cors')) {
        const cache = await caches.open(VERSAO);
        await cache.put(req, res.clone());
    }
    return res;
};

self.addEventListener('fetch', (event) => {
    const req = event.request;
    if (req.method !== 'GET') return;
    const url = new URL(req.url);

    // Páginas do site
    if (req.mode === 'navigate' && url.origin === self.location.origin) {
        event.respondWith(
            fetch(req)
                .then((res) => guardar(req, res))
                .catch(async () => (await caches.match(req)) || (await caches.match('/hamsters/gerenciador/')) || (await caches.match('/')))
        );
        return;
    }

    // Arquivos do próprio site com nome versionado, ícones e imagens
    if (url.origin === self.location.origin && /^\/(assets|icons|images)\//.test(url.pathname)) {
        event.respondWith(caches.match(req).then((hit) => hit || fetch(req).then((res) => guardar(req, res))));
        return;
    }

    // Tailwind e fontes (de outros sites): rede primeiro, cópia se estiver sem internet
    if (url.hostname === 'cdn.tailwindcss.com' || url.hostname === 'fonts.googleapis.com' || url.hostname === 'fonts.gstatic.com') {
        event.respondWith(
            fetch(req)
                .then((res) => guardar(req, res))
                .catch(() => caches.match(req))
        );
    }
});

// Toque no aviso: abre (ou traz para frente) o gerenciador.
self.addEventListener('notificationclick', (event) => {
    event.notification.close();
    const destino = (event.notification.data && event.notification.data.url) || '/hamsters/gerenciador/';
    event.waitUntil(
        self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((lista) => {
            for (const c of lista) {
                if (new URL(c.url).pathname.startsWith('/hamsters/gerenciador') && 'focus' in c) return c.focus();
            }
            return self.clients.openWindow(destino);
        })
    );
});
