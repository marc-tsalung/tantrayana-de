import liste from './seiten.json';
export type Sprache = 'de' | 'en';
export interface Inhalt { title: string; description: string; stand: string | null; html: string }

// Auf true stellen, sobald das neue tsalung.de online ist (M6). Bis dahin zeigen
// alle Links auf Unterseiten von tsalung.de auf dessen Startseite.
export const TSALUNG_LIVE = false;
export const tsalung = (pfad = '') => 'https://tsalung.de/' + (TSALUNG_LIVE ? pfad : '');

const dateien = import.meta.glob<{ default: Inhalt }>('../inhalt/*/*.json', { eager: true });
export const inhalt = (key: string, sp: Sprache) => dateien[`../inhalt/${sp}/${key}.json`]?.default;

// Einzige Zuordnung deutsch <-> englisch: seiten.json. Rechtstexte gibt es nur deutsch (en: null).
export const seiten = liste;
export function pfad(key: string, sp: Sprache) {
  const s = seiten.find(x => x.key === key)!;
  const p = sp === 'en' && s.en !== null ? '/en/' + s.en : '/' + s.de;
  return p.endsWith('/') ? p : p + '/';
}
