import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import './index.css';

// Endereços antigos usavam # (ex.: /#/farm). Converte para o endereço novo (/farm).
if (window.location.hash.startsWith('#/')) {
  window.history.replaceState(null, '', window.location.hash.slice(1));
}

// App instalável (PWA): guarda o convite de instalação para o botão "Instalar app"
// e registra o service worker, que deixa o site abrir sem internet e mostra os avisos.
window.addEventListener('beforeinstallprompt', (e) => {
  e.preventDefault();
  (window as any).__rkInstallPrompt = e;
  window.dispatchEvent(new Event('rk-install-available'));
});
if ((import.meta as any).env.PROD && 'serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js').catch(() => undefined);
  });
}

const rootElement = document.getElementById('root');
if (!rootElement) {
  throw new Error("Could not find root element to mount to");
}

const root = ReactDOM.createRoot(rootElement);
root.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);