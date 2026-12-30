/* Copie www/ dans docs/app/ pour l'utiliser depuis l'écran d'accueil, sans App Store. */
import fs from 'node:fs';
const out = 'docs/app', v = Date.now().toString(36);
const c = JSON.parse(fs.readFileSync('app.config.json', 'utf8'));
fs.rmSync(out, {recursive: true, force: true});
fs.cpSync('www', out, {recursive: true});
fs.copyFileSync('store/icone-1024.png', out + '/icone.png');

const head = `<meta name="robots" content="noindex">
<meta name="theme-color" content="#1d1228">
<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-title" content="${c.nom}">
<meta name="apple-mobile-web-app-status-bar-style" content="black-translucent">
<link rel="apple-touch-icon" href="icone.png">
<link rel="manifest" href="app.webmanifest">
<link rel="stylesheet" href="app.css">
<style>.card:has(#p-matin){display:none}</style>`;
const sw = `<script>navigator.serviceWorker?.register('sw.js').catch(() => {});navigator.storage?.persist?.().catch(() => {});</script>\n</body>`;
fs.writeFileSync(out + '/index.html', fs.readFileSync('www/index.html', 'utf8')
  .replace('<link rel="stylesheet" href="app.css">', () => head).replace('</body>', () => sw));

fs.writeFileSync(out + '/app.webmanifest', JSON.stringify({name: c.nom, short_name: c.nom, lang: 'fr', start_url: './', scope: './', display: 'standalone',
  background_color: '#1d1228', theme_color: '#1d1228', icons: [{src: 'icone.png', sizes: '1024x1024', type: 'image/png'}]}));

/* Réseau d'abord pour recevoir les nouveautés, copie locale sans connexion. */
const files = ['./', 'app.js', 'app.css', 'app.webmanifest', 'icone.png', ...fs.readdirSync(out + '/fonts').map(f => 'fonts/' + f)];
fs.writeFileSync(out + '/sw.js', `const C = 'eclore-${v}', F = ${JSON.stringify(files)};
addEventListener('install', e => { skipWaiting(); e.waitUntil(caches.open(C).then(c => c.addAll(F))); });
addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith('eclore-') && x !== C).map(x => caches.delete(x)))).then(() => clients.claim())));
addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || !e.request.url.startsWith(registration.scope)) return;
  e.respondWith(fetch(e.request, {cache: 'no-cache'}).catch(() => caches.match(e.request, {ignoreSearch: true}).then(r => r || caches.match('./'))));
});
`);
console.log('Version web prête dans ' + out);
