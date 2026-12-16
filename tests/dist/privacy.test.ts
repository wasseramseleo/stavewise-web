import { describe, expect, it } from 'vitest';
import { documentOf } from './dist';

// Privacy policy (#598): the #542 draft verbatim, anchors fixed for app and /beta.

/** Text of the page body with whitespace collapsed, as a reader sees it. */
function textOf(doc: Document): string {
  return (doc.body.textContent ?? '').replace(/\s+/g, ' ');
}

/** Node.DOCUMENT_POSITION_FOLLOWING; the suite runs in node, where `Node` is no global. */
const FOLLOWING = 4;

/** Whether `a` comes after `b` in document order. */
function follows(a: Node, b: Node): boolean {
  return (b.compareDocumentPosition(a) & FOLLOWING) !== 0;
}

describe.each(['/de/privacy', '/en/privacy'])('%s', (path) => {
  it('has the sections #app, #website and #rechte in this order', () => {
    const doc = documentOf(path);
    const [app, website, rechte] = ['app', 'website', 'rechte'].map((id) => doc.getElementById(id));
    expect(app).not.toBeNull();
    expect(website).not.toBeNull();
    expect(rechte).not.toBeNull();
    expect(follows(website!, app!)).toBe(true);
    expect(follows(rechte!, website!)).toBe(true);
  });

  it('has no [prüfen] marker: Leo released the texts (#591)', () => {
    expect(documentOf(path).querySelectorAll('.pruefen')).toHaveLength(0);
  });

  it('links support@stavewise.app and dsb@dsb.gv.at by mailto:', () => {
    const hrefs = [...documentOf(path).querySelectorAll('main a')].map((a) => a.getAttribute('href'));
    expect(hrefs).toContain('mailto:support@stavewise.app');
    expect(hrefs).toContain('mailto:dsb@dsb.gv.at');
  });

  it('links the web addresses in the text with https://', () => {
    const hrefs = [...documentOf(path).querySelectorAll('main a')].map((a) => a.getAttribute('href'));
    expect(hrefs).toContain('https://policies.google.com/privacy');
    expect(hrefs).toContain('https://www.dsb.gv.at');
  });

  it('shows no Markdown anchor syntax', () => {
    expect(textOf(documentOf(path))).not.toMatch(/\{#/);
  });
});

/** The <h3> items of Part B: everything between #website and #rechte. */
function partBItems(doc: Document): Element[] {
  const website = doc.getElementById('website')!;
  const rechte = doc.getElementById('rechte')!;
  return [...doc.querySelectorAll('h3')].filter((h3) => follows(h3, website) && follows(rechte, h3));
}

/** Text of the element that directly follows a Part B heading, whitespace collapsed. */
function bodyOf(heading: Element): string {
  return (heading.nextElementSibling?.textContent ?? '').replace(/\s+/g, ' ').trim();
}

// Part B, item 5 on the open beta via TestFlight (stavewise#1148, Spec 46):
// German text accepted by Leo on 04.12.2026, English released in the PR.
describe.each([
  {
    path: '/de/privacy',
    headings: [
      '1. Hosting',
      '2. Server-Protokolle',
      '3. Keine Cookies, kein Tracking',
      '4. Formulare für den Test',
      '5. Offene Beta für iPhone und iPad (TestFlight)',
      '6. E-Mail',
    ],
    text: 'Die Beta für iPhone und iPad läuft über TestFlight, einen Dienst von Apple. Du brauchst dafür die App TestFlight und einen Apple Account; welche Daten Apple dabei verarbeitet, beschreibt Apple in seinen Hinweisen zu TestFlight. Wer über den öffentlichen Link beitritt, erscheint bei uns ohne Namen und ohne E-Mail-Adresse. Apple zeigt uns, wann die Beta installiert wurde, wie oft sie geöffnet wurde und ob sie abgestürzt ist. Schickst du eine Rückmeldung aus TestFlight, bekommen wir deinen Kommentar, deine Screenshots oder den Absturzbericht, dazu Angaben zum Gerät (Modell, iOS-Version, Sprache, Zeitzone, Verbindungsart, Akkustand, freier Speicher, Bildschirmgröße) und deine E-Mail-Adresse nur, wenn du sie selbst einträgst. Wir nutzen das, um Fehler zu beheben und auszuwerten, welche Klaviere und Geräte funktionieren. Rechtsgrundlage ist unser berechtigtes Interesse (Art 6 Abs 1 lit f DSGVO). Angaben zu Klavier und Gerät übernehmen wir ohne deinen Namen in die Liste getesteter Klaviere. Deine E-Mail-Adresse nutzen wir nur für Rückfragen zu deiner Rückmeldung und speichern sie nicht außerhalb von TestFlight. Apple bewahrt Rückmeldungen ein Jahr auf. Für die Beta-App selbst gilt Teil A sinngemäß; an die Stelle der Dienste von Google treten die von Apple: Kauf über den App Store (in der Beta kostenlos), Sicherung über iCloud, Absturzberichte über TestFlight.',
    linkText: 'Hinweisen zu TestFlight',
    // Apple's German page answered 200 when the ticket was built (stavewise#1148).
    href: 'https://www.apple.com/legal/privacy/data/de/test-flight/',
    email: 'Für E-Mails an uns gilt Teil A, Punkt 8.',
  },
  {
    path: '/en/privacy',
    headings: [
      '1. Hosting',
      '2. Server logs',
      '3. No cookies, no tracking',
      '4. Forms for the test',
      '5. Open beta for iPhone and iPad (TestFlight)',
      '6. Email',
    ],
    text: 'The beta for iPhone and iPad runs through TestFlight, a service by Apple. You need the TestFlight app and an Apple Account; Apple describes which data it processes in its notes on TestFlight. If you join through the public link, you appear to us without a name and without an email address. Apple shows us when the beta was installed, how often it was opened and whether it crashed. If you send feedback from TestFlight, we receive your comment, your screenshots or the crash report, along with details about your device (model, iOS version, language, time zone, connection type, battery level, free storage, screen size), and your email address only if you enter it yourself. We use this to fix bugs and to evaluate which pianos and devices work. The legal basis is our legitimate interest (Art 6(1)(f) GDPR). We add piano and device details to the list of tested pianos without your name. We use your email address only for follow-up questions about your feedback and do not store it outside TestFlight. Apple retains feedback for one year. For the beta app itself, Part A applies accordingly; Apple’s services take the place of Google’s: purchase through the App Store (free in the beta), backup through iCloud, crash reports through TestFlight.',
    linkText: 'notes on TestFlight',
    href: 'https://www.apple.com/legal/privacy/data/en/test-flight/',
    email: 'Part A, item 8 applies to emails to us.',
  },
])('$path, Part B item 5 (open beta)', ({ path, headings, text, linkText, href, email }) => {
  it('lists the Part B items with the open beta as 5 and email as 6', () => {
    expect(partBItems(documentOf(path)).map((h3) => h3.textContent?.trim())).toEqual(headings);
  });

  it('gives item 5 its text verbatim', () => {
    expect(bodyOf(partBItems(documentOf(path))[4]!)).toBe(text);
  });

  it(`links „${linkText}“ to Apple's page TestFlight & Privacy`, () => {
    const links = [...partBItems(documentOf(path))[4]!.nextElementSibling!.querySelectorAll('a')];
    expect(links.map((a) => [a.textContent, a.getAttribute('href')])).toEqual([[linkText, href]]);
  });

  it('keeps the email item text unchanged', () => {
    expect(bodyOf(partBItems(documentOf(path))[5]!)).toBe(email);
  });
});

describe('/de/privacy text', () => {
  const text = () => textOf(documentOf('/de/privacy'));

  it.each([
    'Die App sammelt keine Daten und schickt nichts an uns.',
    'Die Website setzt keine Cookies, lädt keine Skripte und keine Inhalte von anderen Servern und nutzt keine Analysedienste.',
    'Die Protokolle löschen wir nach 14 Tagen.',
    'Stand: 1. November 2026',
  ])('contains „%s“', (sentence) => {
    expect(text()).toContain(sentence);
  });

  it('never promises „nie“ (#542 decision 7)', () => {
    expect(text()).not.toMatch(/(?<!\p{L})nie(?!\p{L})/iu);
  });
});

describe('/en/privacy text', () => {
  const text = () => textOf(documentOf('/en/privacy'));

  // "never" is not checked here: the draft says "the app never sees them" in
  // Part A item 5 (open question 10 in #591).
  it.each([
    "The app doesn't collect any data and sends nothing to us.",
    'The website sets no cookies, loads no scripts and no content from other servers, and uses no analytics services.',
    'We delete the logs after 14 days.',
    'Last updated: 1 November 2026',
  ])('contains "%s"', (sentence) => {
    expect(text()).toContain(sentence);
  });
});
