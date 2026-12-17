// Erzeugt src/inhalt/en/<key>.json aus den deutschen Seiten und der Übersetzungsdatei.
// Aufruf: node scripts/uebersetzen.mjs <Tantrayana-en-Texte.md> [--offen <key>]
// Datei: "# gemeinsam" bzw. "# <key>", darunter Paare "DE: …" / "EN: …". Eine Seite entsteht nur,
// wenn jedes deutsche Textstück eine Übersetzung hat; ändert sich der deutsche Text, meldet das Skript die Stelle.
import fs from 'node:fs';
import { segmente, ersetzen, kurz } from './segmente.mjs';
import { standSetzen } from './stand.mjs';
const [datei, schalter, nur] = process.argv.slice(2);
const seiten = JSON.parse(fs.readFileSync('src/lib/seiten.json', 'utf8')).filter(s => s.en !== null);
const texte = { gemeinsam: new Map() }; let sek = 'gemeinsam', de = null;
for (const z of fs.readFileSync(datei, 'utf8').split(/\r?\n/)) {
  let m;
  if (m = z.match(/^# (\w+)/)) { sek = m[1]; texte[sek] ??= new Map(); }
  else if (m = z.match(/^DE: (.+)$/)) de = m[1].trim();
  else if (m = z.match(/^EN: (.+)$/)) { texte[sek].set(de, m[1].trim()); }
}
const TEIL = { Grundlagen: 'Foundations', 'Leben und Kreislauf': 'Life and the Cycle of Existence', 'Der tibetische Weg': 'The Tibetan Path', 'Symbolik und Linie': 'Symbols and Lineage', Praxis: 'Practice' };
const MON = { Januar: 'January', Februar: 'February', März: 'March', April: 'April', Mai: 'May', Juni: 'June', Juli: 'July', August: 'August', September: 'September', Oktober: 'October', November: 'November', Dezember: 'December' };
function finde(s, key) {
  const t = x => texte[key]?.get(x) ?? texte.gemeinsam.get(x);
  let e = t(s); if (e) return e;
  let m;
  if (m = s.match(/^KAPITEL (\d+)$/)) return `CHAPTER ${m[1]}`;
  if (m = s.match(/^(\d+) Min\.$/)) return `${m[1]} min`;
  if (m = s.match(/^([IV]+) · (.+)$/)) return `${m[1]} · ${TEIL[m[2]]}`;
  if (m = s.match(/^(\d+) · (.+)$/)) return (e = t(m[2])) && `${m[1]} · ${e}`;
  if (m = s.match(/^Kapitel (\d+) von (\d+) · ([IV]+) (.+?) · (\d+) Min\. Lesezeit$/)) return `Chapter ${m[1]} of ${m[2]} · ${m[3]} ${TEIL[m[4]]} · ${m[5]} min read`;
  if (m = s.match(/^In diesem Kapitel · (\d+) Abschnitte$/)) return `In this chapter · ${m[1]} sections`;
  if (m = s.match(/^Von (<a1>Marc Keßler<\/a>) · Stand: (\d+)\. (\S+) (\d{4})$/)) return `By ${m[1].replace("Keßler", "Kessler")} · Last updated: ${MON[m[3]]} ${m[2]}, ${m[4]}`;
  if (m = s.match(/^<a1>Startseite<\/a> \/ <a2>Buddhismus<\/a> \/ (.+)$/)) return (e = t(m[1])) && `<a1>Home</a> / <a2>Buddhism</a> / ${e}`;
  if (m = s.match(/^<a1>Startseite<\/a> \/ (.+)$/)) return (e = t(m[1])) && `<a1>Home</a> / ${e}`;
  if (/^— (Marc Keßler|Dalai Lama|Buddha|Shantideva|Milarepa|Padmasambhava|Gampopa|Saraha|Naropa|Patrul Rinpoche|Tulku Lobsang Rinpoche)$/.test(s)) return s.replace("Keßler", "Kessler");
}
for (const s of seiten) {
  const j = JSON.parse(fs.readFileSync(`src/inhalt/de/${s.key}.json`, 'utf8'));
  const ziel = `src/inhalt/en/${s.key}.json`;
  const fehlt = [...new Set([j.title, j.description, ...segmente(j.html).map(x => kurz(x).k)])].filter(x => x && !finde(x, s.key));
  if (schalter === '--offen' && nur === s.key) console.log(fehlt.map(x => `DE: ${x}\nEN: \n`).join('\n'));
  if (fehlt.length) {
    if (texte[s.key]) console.log(`${s.key}: ${fehlt.length} Stellen fehlen\n  ` + fehlt.join('\n  '));
    if (fs.existsSync(ziel)) console.log(`ACHTUNG ${s.key}: englische Seite ist veraltet`);
    continue;
  }
  fs.mkdirSync('src/inhalt/en', { recursive: true });
  const html = ersetzen(j.html, x => { const { k, lang } = kurz(x); return lang(finde(k, s.key)); });
  const seite = standSetzen({ title: finde(j.title, s.key), description: j.description && finde(j.description, s.key), stand: j.stand, html }, ziel, 'en');
  fs.writeFileSync(ziel, JSON.stringify(seite, null, 1) + '\n');
  console.log(s.key, 'fertig');
}
