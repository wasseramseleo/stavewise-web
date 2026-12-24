// Landing pages of the Meta ads (stavewise#1024, launch § 8.9): the German home
// page once per hook cell, with the cell's UTM values in every Play link.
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

  it('shows the content of the home page', () => {
    const main = (p: string) => documentOf(p).querySelector('main')!.textContent;
    expect(main(path)).toBe(main('/de/'));
  });

  it('names the home page as canonical and stays out of the sitemap', () => {
    expect(documentOf(path).querySelector('link[rel="canonical"]')?.getAttribute('href')).toBe('https://stavewise.app/de/');
    expect(read('sitemap.xml')).not.toContain('/start');
  });
});

it('leaves the Play links of the home page untagged', () => {
  expect(playLinks('/de/')).toEqual([PLAY, PLAY]);
});
