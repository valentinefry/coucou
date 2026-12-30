/* Construit www/ et applique app.config.json au projet iOS et aux pages web. */
import {build} from 'esbuild';
import fs from 'node:fs';
const c = JSON.parse(fs.readFileSync('app.config.json', 'utf8'));
const esc = s => s.replace(/[&<>"]/g, x => '&#' + x.charCodeAt(0) + ';');
const todo = [];
if (/exemple|example/.test(c.identifiant)) todo.push('identifiant');
if (/compl/i.test(c.editeur)) todo.push('editeur');
if (/exemple/.test(c.contact)) todo.push('contact');
if (todo.length) {
  const m = `À compléter dans app.config.json : ${todo.join(', ')}`;
  if (process.env.RELEASE) { console.error(m); process.exit(1); }
  console.warn('Attention. ' + m);
}
if (!/^[A-Za-z0-9-]+(\.[A-Za-z0-9-]+)+$/.test(c.identifiant)) throw Error('identifiant : lettres, chiffres, points et tirets uniquement');

const fill = s => s.replaceAll('{{NOM}}', esc(c.nom)).replaceAll('{{EDITEUR}}', esc(c.editeur)).replaceAll('{{DATE}}', esc(c.dateConfidentialite)).replaceAll('{{CONTACT}}', esc(c.contact));
const policy = fill(fs.readFileSync('scripts/confidentialite.html', 'utf8'));

fs.rmSync('www', {recursive: true, force: true});
await build({entryPoints: ['src/app.js'], bundle: true, format: 'iife', target: 'safari16', outfile: 'www/app.js', charset: 'utf8', legalComments: 'none',
  define: {__VERSION__: JSON.stringify(c.version), __SUPPORT__: JSON.stringify(c.contact), __POLICY__: JSON.stringify(policy)}});
await build({entryPoints: ['src/app.css'], bundle: true, target: 'safari16', outfile: 'www/app.css', loader: {'.woff2': 'file'}, assetNames: 'fonts/[name]'});
fs.copyFileSync('src/index.html', 'www/index.html');

/* pages publiques demandées par Apple (hébergées par GitHub Pages depuis docs/) */
const page = (t, b) => `<!DOCTYPE html><html lang="fr"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${t}</title><style>body{background:#1d1228;color:#f8eef8;font:17px/1.6 system-ui,sans-serif;max-width:680px;margin:auto;padding:32px 20px}h1,h3{font-family:Georgia,serif;font-weight:400}h1{color:#f0b0da}a{color:#f0b0da}</style><h1>${t}</h1>${b}</html>\n`;
fs.mkdirSync('docs', {recursive: true});
fs.writeFileSync('docs/confidentialite.html', page('Confidentialité', policy));
fs.writeFileSync('docs/index.html', page(esc(c.nom) + ', aide', `<p>Une question, un problème, une idée ? Écris à ${esc(c.contact)}.</p><h3>Changer d’iPhone</h3><p>Dans l’application : Réglages, Sauvegarder. Range le fichier dans iCloud Drive, puis ouvre l’application sur le nouvel iPhone et choisis Restaurer.</p><h3>Activer les rappels</h3><p>Dans l’application : Réglages, Rappels. Si iOS les a bloqués, autorise-les dans Réglages de l’iPhone, ${esc(c.nom)}, Notifications.</p><p><a href="confidentialite.html">Politique de confidentialité</a></p>`));

/* projet iOS */
fs.writeFileSync('capacitor.config.json', JSON.stringify({appId: c.identifiant, appName: c.nom, webDir: 'www', backgroundColor: '#1d1228', ios: {contentInset: 'never'}, plugins: {SplashScreen: {launchShowDuration: 400, backgroundColor: '#1d1228'}}}, null, 2) + '\n');
const P = 'ios/App/App.xcodeproj/project.pbxproj', I = 'ios/App/App/Info.plist';
if (fs.existsSync(P)) {
  const n = /^\d+$/.test(process.env.BUILD_NUMBER || '') ? process.env.BUILD_NUMBER : null;
  let s = fs.readFileSync(P, 'utf8').replace(/PRODUCT_BUNDLE_IDENTIFIER = [^;]+;/g, `PRODUCT_BUNDLE_IDENTIFIER = "${c.identifiant}";`).replace(/MARKETING_VERSION = [^;]+;/g, `MARKETING_VERSION = ${c.version};`);
  if (n) s = s.replace(/CURRENT_PROJECT_VERSION = [^;]+;/g, `CURRENT_PROJECT_VERSION = ${n};`);
  fs.writeFileSync(P, s);
  fs.writeFileSync(I, fs.readFileSync(I, 'utf8').replace(/(<key>CFBundleDisplayName<\/key>\s*<string>)[^<]*/, (_, a) => a + esc(c.nom)));
}
console.log('Construit : ' + c.nom + ' ' + c.version);
