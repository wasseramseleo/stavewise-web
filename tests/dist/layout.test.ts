import { describe, expect, it } from 'vitest';
import { JSDOM } from 'jsdom';
import { FILES, ORIGIN, PAGES, documentOf, fileOf, neutralPathOf, pathOf, read } from './dist';

/** The only pages allowed a <script>: the JSON-LD of the two home pages. */
const JSON_LD_PAGES = ['de/index.html', 'en/index.html'];

describe.each(PAGES)('$path', (page) => {
  const other = page.lang === 'de' ? 'en' : 'de';

  it('is built', () => {
    expect(FILES).toContain(fileOf(page.path));
  });

  it('declares the language of its path', () => {
    expect(documentOf(page.path).documentElement.lang).toBe(page.lang);
  });

  it('has exactly one non-empty title', () => {
    const titles = documentOf(page.path).querySelectorAll('title');
    expect(titles).toHaveLength(1);
    expect(titles[0]?.textContent?.trim()).not.toBe('');
  });

  it('links its alternates de, en and x-default with absolute URLs', () => {
    const doc = documentOf(page.path);
    const href = (lang: string) =>
      doc.querySelector(`link[rel="alternate"][hreflang="${lang}"]`)?.getAttribute('href');
    expect(href('de')).toBe(ORIGIN + pathOf('de', page.name));
    expect(href('en')).toBe(ORIGIN + pathOf('en', page.name));
    expect(href('x-default')).toBe(ORIGIN + (neutralPathOf(page.name) ?? pathOf('en', page.name)));
  });

  it('has a language link to the same page in the other language', () => {
    const links = [...documentOf(page.path).querySelectorAll('a[hreflang]')];
    expect(links).toHaveLength(1);
    const link = links[0]!;
    expect(link.getAttribute('href')).toBe(pathOf(other, page.name));
    expect(link.getAttribute('hreflang')).toBe(other);
    expect(link.getAttribute('lang')).toBe(other);
  });

  it('points to early access on Google Play in the header pill, with its LED', () => {
    const link = documentOf(page.path).querySelector('header a.play-link');
    expect(link?.getAttribute('href')).toBe(
      `https://play.google.com/store/apps/details?id=app.stavewise&hl=${page.lang}`,
    );
    expect(link?.querySelector('.led')).not.toBeNull();
    expect(link?.textContent?.replace(/\s+/g, ' ').trim()).toBe(
      page.lang === 'de' ? 'Early Access in Google Play' : 'Early access on Google Play',
    );
  });

  it('links the home page and Google Play in the header, nothing else', () => {
    const hrefs = [...documentOf(page.path).querySelectorAll('header a')].map((a) =>
      a.getAttribute('href'),
    );
    expect(hrefs).toEqual([
      pathOf(page.lang, 'home'),
      `https://play.google.com/store/apps/details?id=app.stavewise&hl=${page.lang}`,
    ]);
  });

  it('carries the trademark lines of Google Play and Apple in one footer paragraph, Google Play first', () => {
    // Apple's line from spec stavewise#1144 and ticket stavewise#1147 (COPY_DEFAULTS at 3816bf9).
    const lines = page.lang === 'de'
      ? [
          'Google Play und das Google Play-Logo sind Marken von Google LLC.',
          'iPhone, iPad und TestFlight sind Marken von Apple Inc., eingetragen in den USA und weiteren Ländern. App Store ist eine Dienstleistungsmarke von Apple Inc.',
        ]
      : [
          'Google Play and the Google Play logo are trademarks of Google LLC.',
          'iPhone, iPad and TestFlight are trademarks of Apple Inc., registered in the U.S. and other countries. App Store is a service mark of Apple Inc.',
        ];
    const paragraphs = [...documentOf(page.path).querySelectorAll('footer .trademark')];
    expect(paragraphs).toHaveLength(1);
    expect(paragraphs[0]!.tagName).toBe('P');
    expect(paragraphs[0]!.closest('.brand')).not.toBeNull();
    expect(paragraphs[0]!.textContent?.replace(/\s+/g, ' ').trim()).toBe(lines.join(' '));
  });

  it('links /beta in the footer as the open test, never as "Beta"', () => {
    const links = [...documentOf(page.path).querySelectorAll('footer nav.pages a')].filter(
      (a) => a.getAttribute('href') === pathOf(page.lang, 'beta'),
    );
    expect(links.map((a) => a.textContent?.trim())).toEqual([
      page.lang === 'de' ? 'Offener Test' : 'Early access',
    ]);
  });

  it('links the support address in the footer', () => {
    const hrefs = [...documentOf(page.path).querySelectorAll('footer a')].map((a) =>
      a.getAttribute('href'),
    );
    expect(hrefs).toContain('mailto:support@stavewise.app');
  });
});

describe('dist/ as a whole', () => {
  const htmlFiles = FILES.filter((file) => file.endsWith('.html'));

  it('ships no JavaScript file', () => {
    expect(FILES.filter((file) => /\.m?js$/.test(file))).toEqual([]);
  });

  it.each(htmlFiles)('%s has no <script> apart from the JSON-LD of the home pages', (file) => {
    const doc = new JSDOM(read(file)).window.document;
    const forbidden = JSON_LD_PAGES.includes(file) ? 'script:not([type="application/ld+json"])' : 'script';
    expect(doc.querySelectorAll(forbidden)).toHaveLength(0);
  });

  it.each(htmlFiles)('%s loads nothing from another host', (file) => {
    const doc = new JSDOM(read(file)).window.document;
    const urls = [
      ...[...doc.querySelectorAll('link[rel~="stylesheet"], link[rel~="preload"], link[rel~="icon"]')].map(
        (el) => el.getAttribute('href'),
      ),
      ...[...doc.querySelectorAll('img, source, video, audio, iframe')].flatMap((el) => [
        el.getAttribute('src'),
        el.getAttribute('srcset'),
      ]),
    ].filter((url): url is string => url !== null);
    const foreign = urls.filter((url) => {
      if (url.startsWith('/') && !url.startsWith('//')) return false;
      if (!/^[a-z][a-z0-9+.-]*:|^\/\//i.test(url)) return false;
      return new URL(url, ORIGIN).host !== 'stavewise.app';
    });
    expect(foreign).toEqual([]);
  });

  it('serves the fonts as woff2 from /fonts/', () => {
    const fonts = FILES.filter((file) => file.startsWith('fonts/') && file.endsWith('.woff2'));
    expect(fonts.length).toBeGreaterThanOrEqual(5);
  });

  it('mentions fonts.googleapis.com in no file', () => {
    const textFiles = FILES.filter((file) => /\.(html|css|svg|txt|xml|json)$/.test(file));
    expect(textFiles.filter((file) => read(file).includes('fonts.googleapis.com'))).toEqual([]);
  });

  it('ships the font licences', () => {
    expect(FILES).toContain('fonts/INSTRUMENT-SANS-OFL.txt');
    expect(FILES).toContain('fonts/JETBRAINS-MONO-OFL.txt');
  });

  it('keeps the trademark paragraph to 46 characters, so the six page links stay beside it on desktop', () => {
    const css = FILES.filter((file) => file.endsWith('.css')).map(read).join('\n');
    expect(css).toMatch(/\.foot \.brand \.trademark\{[^}]*max-width:\s*46ch/);
  });

  it('has no page at the root (nginx picks the language)', () => {
    expect(FILES).not.toContain('index.html');
  });
});
