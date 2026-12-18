import { getImage } from 'astro:assets';
import type { ImageMetadata } from 'astro';
import { pfad, tsalung, type Sprache } from './seiten';

const bilder = import.meta.glob<{ default: ImageMetadata }>('../assets/bilder/*.jpg', { eager: true });
export const bild = (name: string) => {
  const b = bilder[`../assets/bilder/${name}`];
  if (!b) throw new Error('Bild fehlt: ' + name);
  return b.default;
};

/** Setzt Links und Bilder in einem übernommenen Seiteninhalt. */
export async function fertig(html: string, sp: Sprache) {
  html = html.replace(/\{\{link:(\w+)\}\}/g, (_, k) => pfad(k, sp))
    .replace(/href="https:\/\/tsalung\.de\/?([^"]*)"/g, (_, p) => `href="${tsalung(p, sp)}"`)
    .replaceAll('"bild:logo.svg"', '"/logo.svg"');
  let nr = 0;
  const teile = html.split(/(<img src="bild:[^>]+>)/);
  for (let i = 0; i < teile.length; i++) {
    const m = teile[i].match(/^<img src="bild:([^"]+)"(.*)>$/s);
    if (!m) continue;
    const src = bild(m[1]);
    const klein = m[2].includes('width: 136px');
    const breit = /height: clamp\((240|280)px/.test(m[2]);
    const breiten = (klein ? [136, 272, 408] : [480, 760, 1160, 1600, 2000]).filter(w => w <= src.width);
    const fassungen = await Promise.all(breiten.map(width => getImage({ src, width, format: 'webp', quality: 78 })));
    const std = fassungen[Math.min(1, fassungen.length - 1)];
    const sizes = klein ? '136px' : breit ? '(max-width: 1240px) 100vw, 1160px' : '(max-width: 780px) 100vw, 700px';
    const lade = !klein && breit && nr === 0 ? 'fetchpriority="high"' : 'loading="lazy" decoding="async"';
    nr++;
    teile[i] = `<img src="${std.src}" srcset="${fassungen.map((f, j) => `${f.src} ${breiten[j]}w`).join(', ')}" sizes="${sizes}" width="${src.width}" height="${src.height}" ${lade}${m[2]}>`;
  }
  return teile.join('');
}

/** Vorschaubild (Open Graph): das erste Bild der Seite, sonst das der Startseite. */
export async function vorschau(html: string) {
  const name = html.match(/bild:([^"]+\.jpg)/)?.[1] ?? '5-phuktal.jpg';
  return (await getImage({ src: bild(name), width: 1200, height: 630, fit: 'cover', format: 'jpg', quality: 80 })).src;
}
