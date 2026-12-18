import liste from './seiten.json';
export type Sprache = 'de' | 'en';
export interface Inhalt { title: string; description: string; stand: string | null; html: string }

// Auf true stellen, sobald das neue tsalung.de online ist (M6). Bis dahin zeigen
// alle Links auf Unterseiten von tsalung.de auf dessen Startseite.
export const TSALUNG_LIVE = true;
// Englische Seiten verlinken auf die englische Fassung von tsalung.de.
const TSALUNG_EN: Record<string, string> = { '': 'en/', 'kurse/': 'en/classes/', 'tsa-lung/': 'en/tsa-lung/', 'tog-choed/': 'en/tog-chod/', 'ueber-mich/': 'en/about/' };
export const tsalung = (pfad = '', sp: Sprache = 'de') => {
  if (!TSALUNG_LIVE) return 'https://tsalung.de/';
  const [seite, anker] = pfad.split('#');
  return 'https://tsalung.de/' + (sp === 'en' ? TSALUNG_EN[seite] ?? seite : seite) + (anker ? '#' + anker : '');
};

const dateien = import.meta.glob<{ default: Inhalt }>('../inhalt/*/*.json', { eager: true });
export const inhalt = (key: string, sp: Sprache) => dateien[`../inhalt/${sp}/${key}.json`]?.default;

// Einzige Zuordnung deutsch <-> englisch: seiten.json. Rechtstexte gibt es nur deutsch (en: null).
export const seiten = liste;
export function pfad(key: string, sp: Sprache) {
  const s = seiten.find(x => x.key === key)!;
  const p = sp === 'en' && s.en !== null ? '/en/' + s.en : '/' + s.de;
  return p.endsWith('/') ? p : p + '/';
}
