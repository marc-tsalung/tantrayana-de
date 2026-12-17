// Übernimmt die vom Generator erzeugten Design-Seiten (*.dc.html) nach src/inhalt/<sprache>/.
// Aufruf: node scripts/uebernehmen.mjs <Ordner mit *.dc.html> [de|en]
import fs from 'node:fs';
import path from 'node:path';
import { standSetzen } from './stand.mjs';
const [quelle, sprache = 'de'] = process.argv.slice(2);
const seiten = JSON.parse(fs.readFileSync('src/lib/seiten.json', 'utf8'));
const bilder = JSON.parse(fs.readFileSync('scripts/bilder.json', 'utf8'));
// Farben des Designs -> Variablen aus src/styles/seite.css
const FARBEN = {'#f5f3ef': 'grund', '#1f1c19': 'text', '#5e5750': 'text-leise', '#8e4122': 'akzent', '#5e2a16': 'akzent-dunkel', '#d6cec2': 'linie', '#8c847b': 'rahmen', '#eae5dd': 'flaeche', '#efe1d7': 'kursband', '#ffffff': 'weiss'};
const unesc = s => s.replace(/&quot;/g, '"').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');
const monate = ['Januar','Februar','März','April','Mai','Juni','Juli','August','September','Oktober','November','Dezember'];
for (const s of seiten) {
  const f = path.join(quelle, s.datei + '.dc.html');
  if (!fs.existsSync(f)) { if (sprache === 'de') throw new Error('fehlt: ' + f); continue; }
  const h = fs.readFileSync(f, 'utf8');
  let b = h.slice(h.indexOf('</header>') + 9, h.lastIndexOf('<footer')).trim();
  // Links zwischen den Seiten -> {{link:key}}
  for (const z of seiten) b = b.replaceAll(`href="${z.datei}.dc.html#top"`, `href="{{link:${z.key}}}"`).replaceAll(`href="${z.datei}.dc.html`, `href="{{link:${z.key}}}`);
  // Bilder -> Dateiname in src/assets/bilder
  b = b.replace(/\/_blob\/([0-9a-f]{32})/g, (_, id) => { if (!bilder[id]) throw new Error(`Bild unbekannt: ${id} (${f})`); return 'bild:' + bilder[id]; });
  // Layout fürs Handy beweglich machen
  b = b.replace(/padding: ([^;"]+)/g, (_, p) => {
    const v = p.trim().split(/\s+/);
    if (v.length === 1 && v[0] === '40px') return 'padding: 40px var(--rand)';
    if (v[1] === '40px') v[1] = 'var(--rand)';
    return 'padding: ' + v.map((x, i) => (i !== 1 && /^(8|9|10|11|12)\d?px$/.test(x) && parseInt(x) >= 80) ? `clamp(56px, 8vw, ${x})` : x).join(' ');
  });
  b = b.replace(/minmax\((\d{3})px, 1fr\)/g, 'minmax(min($1px, 100%), 1fr)')
    .replace('height: 520px', 'height: clamp(240px, 42vw, 520px)').replace('height: 540px', 'height: clamp(280px, 50vw, 540px)')
    .replaceAll('height: 420px', 'height: clamp(230px, 45vw, 420px)');
  b = b.replace(/style="[^"]*"/g, s => s.replace(/#[0-9a-f]{3,6}\b/gi, f => {
    const n = FARBEN[f.toLowerCase()];
    if (!n) console.log('Farbe ohne Variable:', f, 'in', s.slice(0, 60));
    return n ? `var(--${n})` : f;
  }));
  const d = h.match(/Stand: (\d+)\. (\S+) (\d{4})/);
  const rest = b.match(/[\w-]+\.dc\.html[^"]*|_blob[^"]*/);
  if (rest) throw new Error('nicht umgesetzt: ' + rest[0] + ' in ' + f);
  fs.mkdirSync('src/inhalt/' + sprache, { recursive: true });
  const ziel = `src/inhalt/${sprache}/${s.key}.json`;
  fs.writeFileSync(ziel, JSON.stringify(standSetzen({
    title: unesc(h.match(/<title>(.*?)<\/title>/)[1]),
    description: unesc(h.match(/name="description" content="([^"]*)"/)?.[1] ?? ''),
    stand: d ? `${d[3]}-${String(monate.indexOf(d[2]) + 1).padStart(2, '0')}-${d[1].padStart(2, '0')}` : null,
    html: b,
  }, ziel, sprache), null, 1) + '\n');
}
console.log('übernommen:', sprache);
