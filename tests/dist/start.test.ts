// Landing pages of the Meta ads (stavewise#1024, launch § 8.9): the German home
// page once per hook cell, with the cell's UTM values in every Play link. They
// stay for Android only: nothing of the open iOS beta (Leo, 24.12.2026).
import { describe, expect, it } from 'vitest';
import { FILES, documentOf, read } from './dist';

const PLAY = 'https://play.google.com/store/apps/details?id=app.stavewise&hl=de';
const REFERRER = {
  'hook-notenblatt': 'utm_source%3Dmeta%26utm_medium%3Dcpc%26utm_campaign%3Dhook-notenblatt',
  'hook-kabel': 'utm_source%3Dmeta%26utm_medium%3Dcpc%26utm_campaign%3Dhook-kabel',
  'hook-haende': 'utm_source%3Dmeta%26utm_medium%3Dcpc%26utm_campaign%3Dhook-haende',
  'hook-fehler': 'utm_source%3Dmeta%26utm_medium%3Dcpc%26utm_campaign%3Dhook-fehler',
} as const;

const playLinks = (path: string) =>
  [...documentOf(path).querySelectorAll('a[href*="play.google.com"]')].map((a) => a.getAttribute('href'));

const text = (el: Element | null | undefined) => el?.textContent?.replace(/\s+/g, ' ').trim() ?? '';

/** The three places where a landing page differs from the home page, besides the UTM values. */
const DIFFERENT = ['.hero-side > div', '.faq details:nth-of-type(6)', 'footer .trademark'];

/** Markup of the page without DIFFERENT and without the UTM values. */
function commonMarkup(path: string): string {
  const body = documentOf(path).body.cloneNode(true) as HTMLElement;
  for (const selector of DIFFERENT) {
    const found = body.querySelectorAll(selector);
    expect(found, selector).toHaveLength(1);
    found[0]!.remove();
  }
  return body.innerHTML.replace(/&amp;referrer=[^"]*/g, '');
}

it('builds one page per hook cell, German only', () => {
  expect(FILES.filter((file) => file.includes('start/')).sort()).toEqual(
    Object.keys(REFERRER).map((cell) => `de/start/${cell}/index.html`).sort(),
  );
});

describe.each(Object.entries(REFERRER))('/de/start/%s', (cell, referrer) => {
  const path = `/de/start/${cell}`;

  it('tags the Play links in the header and the hero with its cell', () => {
    expect(playLinks(path)).toEqual([`${PLAY}&referrer=${referrer}`, `${PLAY}&referrer=${referrer}`]);
  });

  it('shows only the Play badge in the hero, with the note beside it', () => {
    const doc = documentOf(path);
    expect(doc.querySelector('.beta-badge, .stores, .store')).toBeNull();
    const row = doc.querySelector('.hero-side > div')!;
    expect(row.className).toBe('btn-row');
    expect([...row.children].map((el) => el.className)).toEqual(['play-badge', 'cta-note']);
    expect(text(row.querySelector('.cta-note'))).toBe('Android · offener Test');
  });

  it('answers the question on the iPhone with a no and no link', () => {
    const sixth = documentOf(path).querySelectorAll('.faq details')[5]!;
    expect(text(sixth.querySelector('summary'))).toBe('Gibt es Stavewise für iPhone?');
    expect([...sixth.querySelectorAll('div > p')].map(text)).toEqual(['Nein, nur für Android.']);
    expect(sixth.querySelector('a')).toBeNull();
  });

  it('carries only the trademark line of Google', () => {
    expect([...documentOf(path).querySelectorAll('footer .trademark')].map(text)).toEqual([
      'Google Play und das Google Play-Logo sind Marken von Google LLC.',
    ]);
  });

  it('says nothing on the open beta for iPhone and iPad', () => {
    const { body } = documentOf(path);
    expect(body.querySelector('a[href*="#ios"], a[href*="testflight"]')).toBeNull();
    expect(body.textContent).not.toMatch(/TestFlight|iPad|iOS|Apple|App Store/);
    expect(body.textContent!.match(/iPhone/g)).toHaveLength(1);
  });

  it('is the home page in everything else', () => {
    expect(commonMarkup(path)).toBe(commonMarkup('/de/'));
  });

  it('names the home page as canonical and stays out of the sitemap', () => {
    expect(documentOf(path).querySelector('link[rel="canonical"]')?.getAttribute('href')).toBe('https://stavewise.app/de/');
    expect(read('sitemap.xml')).not.toContain('/start');
  });
});

it('leaves the Play links of the home page untagged', () => {
  expect(playLinks('/de/')).toEqual([PLAY, PLAY]);
});

describe('styles of the landing pages', () => {
  const css = () => FILES.filter((file) => file.endsWith('.css')).map(read).join('\n');

  it('keeps the space above the badge row in the hero', () => {
    expect(css()).toMatch(/\.home \.hero \.btn-row\{[^}]*margin-top:\s*28px/);
  });

  it('lifts the column of the trademark paragraph, which carries one line only', () => {
    expect(documentOf('/de/start/hook-kabel').querySelector('footer .trademark')!.classList).toContain('google-only');
    expect(documentOf('/de/').querySelector('.google-only')).toBeNull();
    expect(css()).toMatch(/\.foot \.brand \.google-only\{[^}]*max-width:\s*none/);
  });
});
