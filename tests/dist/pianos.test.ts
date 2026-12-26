// /pianos, "Getestete Pianos" / "Tested pianos" (stavewise#1408, drawing/pianos at 40340f5).
import { describe, expect, it } from 'vitest';
import { PAGES, documentOf, pathOf, type Lang } from './dist';

const text = (el: Element | null | undefined) => el?.textContent?.replace(/\u2060/g, '').replace(/\s+/g, ' ').trim() ?? '';
const main = (lang: Lang) => documentOf(pathOf(lang, 'pianos')).querySelector('main')!;

/** Per piano: connection, device with system, result, note. */
const ROWS: Record<Lang, Record<string, string[][]>> = {
  de: {
    'Kurzweil KA-E1': [
      ['Bluetooth', 'Apple iPhone 12 Pro iOS 27.2.1', 'teilweise getestet', 'Akkorde noch nicht getestet.'],
      ['Bluetooth', 'Google Pixel 7 Pro Android 17', 'läuft', ''],
      ['Bluetooth', 'Lenovo Tab P12 Android 15', 'läuft', ''],
      ['USB-B auf USB-C', 'Google Pixel 7 Pro Android 17', 'läuft', 'Das Handy lädt dabei nicht.'],
      ['USB-B auf USB-C', 'Lenovo Tab P12 Android 15', 'läuft', ''],
    ],
    'Yamaha DGX-670': [['USB-B auf USB-C', 'Samsung Galaxy Tab S9 Android 16', 'läuft', '']],
  },
  en: {
    'Kurzweil KA-E1': [
      ['Bluetooth', 'Apple iPhone 12 Pro iOS 27.2.1', 'partly tested', 'Chords not tested yet.'],
      ['Bluetooth', 'Google Pixel 7 Pro Android 17', 'works', ''],
      ['Bluetooth', 'Lenovo Tab P12 Android 15', 'works', ''],
      ['USB-B to USB-C', 'Google Pixel 7 Pro Android 17', 'works', 'The phone doesn’t charge while connected.'],
      ['USB-B to USB-C', 'Lenovo Tab P12 Android 15', 'works', ''],
    ],
    'Yamaha DGX-670': [['USB-B to USB-C', 'Samsung Galaxy Tab S9 Android 16', 'works', '']],
  },
};

const HEAD: Record<Lang, string[]> = {
  de: ['Verbindung', 'Gerät', 'Ergebnis', 'Hinweis'],
  en: ['Connection', 'Device', 'Result', 'Note'],
};

describe.each(['de', 'en'] as const)('/%s/pianos', (lang) => {
  it('has its heading and a title that names both platforms', () => {
    expect(text(main(lang).querySelector('h1'))).toBe(lang === 'de' ? 'Getestete Pianos' : 'Tested pianos');
    expect(documentOf(pathOf(lang, 'pianos')).title).toMatch(/Android.*iPhone/);
  });

  it('lists every tested combination below its piano', () => {
    const bodies = [...main(lang).querySelectorAll('table > tbody')];
    const rows = Object.fromEntries(
      bodies.map((body) => [
        text(body.querySelector('th[scope="rowgroup"]')),
        [...body.querySelectorAll('tr')].slice(1).map((row) => [...row.querySelectorAll('td')].map(text)),
      ]),
    );
    expect(rows).toEqual(ROWS[lang]);
  });

  it('keeps the column names for screen readers', () => {
    expect([...main(lang).querySelectorAll('thead th[scope="col"]')].map(text)).toEqual(HEAD[lang]);
  });

  it('names the table after the page and each group after its piano', () => {
    const label = (el: Element) => text(main(lang).querySelector(`#${el.getAttribute('aria-labelledby')}`));
    expect(label(main(lang).querySelector('table')!)).toBe(text(main(lang).querySelector('h1')));
    expect([...main(lang).querySelectorAll('tbody')].map(label)).toEqual(Object.keys(ROWS[lang]));
  });

  it('hides every sign from screen readers, the word stands beside it', () => {
    const signs = [...main(lang).querySelectorAll('svg, .mark')];
    expect(signs.length).toBeGreaterThan(0);
    for (const sign of signs) expect(sign.getAttribute('aria-hidden')).toBe('true');
  });

  it('names the three connections to look for, the support address and both setup guides', () => {
    expect([...main(lang).querySelectorAll('.ports b')].map(text)).toEqual(['USB-B', 'USB-C', lang === 'de' ? 'Bluetooth-MIDI' : 'Bluetooth MIDI']);
    const hrefs = [...main(lang).querySelectorAll('.missing a')].map((a) => a.getAttribute('href'));
    expect(hrefs).toEqual(['mailto:support@stavewise.app', pathOf(lang, 'connect'), pathOf(lang, 'cable')]);
  });

  it('ends with the short card: claim and both badges, no paragraph', () => {
    const card = main(lang).querySelector('.cta')!;
    expect(card.querySelectorAll('p')).toHaveLength(0);
    expect(card.querySelector('.play-badge')).not.toBeNull();
    expect(card.querySelector('.beta-badge')).not.toBeNull();
  });

  it.each(['connect', 'cable'] as const)('is linked from the guide %s in a cross-reference line', (guide) => {
    const links = [...documentOf(pathOf(lang, guide)).querySelectorAll('main .related a')].map((a) => a.getAttribute('href'));
    expect(links).toContain(pathOf(lang, 'pianos'));
  });
});

describe('link in the footer', () => {
  it.each(PAGES)('$path links the tested pianos of its language', (page) => {
    const hrefs = [...documentOf(page.path).querySelectorAll('footer nav.pages a')].map((a) => a.getAttribute('href'));
    expect(hrefs[0]).toBe(pathOf(page.lang, 'pianos'));
  });
});
