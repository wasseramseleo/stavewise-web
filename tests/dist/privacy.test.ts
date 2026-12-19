import { describe, expect, it } from 'vitest';
import { documentOf } from './dist';

// Privacy policy (#598): the drafts of #542 and Spec 51 (stavewise#1406) verbatim,
// anchors fixed for app and /beta.

/** Text of the page body with whitespace collapsed, as a reader sees it. */
function textOf(doc: Document): string {
  return plain(doc.body);
}

/** Text of an element, whitespace collapsed. */
function plain(element: Element | null): string {
  return (element?.textContent ?? '').replace(/\s+/g, ' ').trim();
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

/** The <h3> items between two anchors. */
function itemsBetween(doc: Document, fromId: string, toId: string): Element[] {
  const from = doc.getElementById(fromId)!;
  const to = doc.getElementById(toId)!;
  return [...doc.querySelectorAll('h3')].filter((h3) => follows(h3, from) && follows(to, h3));
}

/** The <h3> items of Part A: everything between #app and #website. */
function partAItems(doc: Document): Element[] {
  return itemsBetween(doc, 'app', 'website');
}

/** The <h3> items of Part B: everything between #website and #rechte. */
function partBItems(doc: Document): Element[] {
  return itemsBetween(doc, 'website', 'rechte');
}

/** Text of the element that directly follows a heading. */
function bodyOf(heading: Element): string {
  return plain(heading.nextElementSibling);
}

/** Everything that belongs to an item: the elements up to the next heading. */
function paragraphsOf(heading: Element): Element[] {
  const paragraphs: Element[] = [];
  let next = heading.nextElementSibling;
  while (next && !/^H[1-6]$/.test(next.tagName)) {
    paragraphs.push(next);
    next = next.nextElementSibling;
  }
  return paragraphs;
}

// Part A for Android, iPhone and iPad (stavewise#1407, Spec 51): the items
// in `iosParagraphs`, by number, have one paragraph per platform.
describe.each([
  {
    path: '/de/privacy',
    androidStart: 'Auf Android',
    iosStart: 'Auf iPhone und iPad',
    headings: [
      '1. Was auf deinem Gerät gespeichert wird',
      '2. Bluetooth und USB',
      '3. Erinnerungen',
      '4. Sicherung',
      '5. Kauf der Vollversion',
      '6. Bewertungen',
      '7. Absturzberichte',
      '8. Support und Diagnose',
    ],
    iosParagraphs: {
      2: 'Auf iPhone und iPad fragt iOS, ob die App Bluetooth verwenden darf. Für ein Klavier am USB-Kabel braucht die App keine Erlaubnis.',
      3: 'Auf iPhone und iPad fragt iOS, ob die App Mitteilungen senden darf. Die App plant bis zu 14 Erinnerungen im Voraus. Du schaltest sie in der App oder in den Einstellungen unter „Mitteilungen“ wieder ab.',
      4: 'Auf iPhone und iPad sind die Daten der App (Übungsstand und Einstellungen) Teil deines iCloud-Backups oder des Backups auf deinem Computer, wenn du eines nutzt. Wir haben keinen Zugriff darauf. Den Kaufstatus nimmt die App vom Backup aus, ihn liefert der App Store neu. Verantwortlich dafür ist Apple; es gilt die Datenschutzrichtlinie von Apple (apple.com/de/legal/privacy).',
      5: 'Auf iPhone und iPad kaufst du die Vollversion im App Store. Verkäuferin in der EU ist Apple Distribution International Ltd. Zahlungsdaten gibst du nur bei Apple ein, die App sieht sie nicht. Der App Store teilt der App mit, ob du die Vollversion besitzt; die App speichert das auf deinem Gerät. Von Apple bekommen wir nur zusammengefasste Verkaufsberichte, etwa wie oft die Vollversion an einem Tag in einem Land gekauft wurde, ohne Angaben zu dir.',
      6: 'Auf iPhone und iPad kann die App nach einigen Übungen einmal den Bewertungsdialog von Apple aufrufen; ob er erscheint, entscheidet iOS. Sterne und Text gehen direkt an Apple und erscheinen im App Store; die App sieht sie nicht. Es gelten die Bedingungen von Apple.',
      7: 'Auf iPhone und iPad bekommen wir Absturzberichte nur über Apple und nur, wenn unter Einstellungen › Datenschutz & Sicherheit › Analyse & Verbesserungen „Mit App-Entwicklern teilen“ eingeschaltet ist: Gerätemodell, iOS-Version, App-Version und die Stelle im Code, ohne deinen Namen oder deinen Apple Account. Das ist Apples Verarbeitung; du steuerst sie dort. Der eigene Eintrag der App zum letzten Absturz bleibt auf deinem Gerät; wir sehen ihn nur, wenn du uns die Diagnose selbst schickst (Punkt 8).',
    },
    sentences: [
      'Diese Erklärung gilt für die App Stavewise auf Android, iPhone und iPad (Teil A) und die Website stavewise.app (Teil B).',
      'Daten fließen nur über Dienste von Google oder Apple, die du selbst nutzt (Kauf, Bewertung, Sicherung, Absturzberichte), und wenn du uns schreibst.',
      'Auf iPhone und iPad verschwinden sie, wenn du die App löschst.',
      'Sie enthält App-Version, Gerät, Systemversion (auf Android mit Sicherheitsstand), Verbindungsweg, Name des Klaviers, den letzten Verbindungsfehler, Zeitpunkt und Art des letzten Absturzes, ob die Vollversion freigeschaltet ist und auf Android den Zeitpunkt des letzten Hängers der App, nichts über deine Übungen.',
    ],
    links: [
      ['policies.google.com/privacy', 'https://policies.google.com/privacy'],
      ['apple.com/de/legal/privacy', 'https://www.apple.com/de/legal/privacy/'],
    ],
  },
  {
    path: '/en/privacy',
    androidStart: 'On Android',
    iosStart: 'On iPhone and iPad',
    headings: [
      '1. What is stored on your device',
      '2. Bluetooth and USB',
      '3. Reminders',
      '4. Backup',
      '5. Buying the full version',
      '6. Ratings',
      '7. Crash reports',
      '8. Support and diagnostics',
    ],
    iosParagraphs: {
      2: 'On iPhone and iPad, iOS asks whether the app may use Bluetooth. For a piano on a USB cable, the app needs no permission.',
      3: 'On iPhone and iPad, iOS asks whether the app may send notifications. The app schedules up to 14 reminders ahead. You turn them off in the app or in Settings under "Notifications".',
      4: "On iPhone and iPad, the app's data (practice progress and settings) is part of your iCloud backup or of the backup on your computer, if you use one. We have no access to it. The app excludes the purchase status from the backup; the App Store provides it again. Apple is responsible for it; Apple's privacy policy applies (apple.com/legal/privacy).",
      5: "On iPhone and iPad, you buy the full version in the App Store. The seller in the EU is Apple Distribution International Ltd. You enter payment details only with Apple; the app doesn't see them. The App Store tells the app whether you own the full version; the app stores this on your device. From Apple we only receive aggregated sales reports, such as how often the full version was bought in a country on a given day, without any details about you.",
      6: "On iPhone and iPad, the app may request Apple's rating dialog once after some practice; iOS decides whether it appears. Stars and text go straight to Apple and appear in the App Store; the app doesn't see them. Apple's terms apply.",
      7: 'On iPhone and iPad, we receive crash reports only through Apple and only if "Share With App Developers" is turned on under Settings > Privacy & Security > Analytics & Improvements: device model, iOS version, app version and the place in the code, without your name or your Apple Account. This is Apple\'s processing; you control it there. The app\'s own record of the last crash stays on your device; we only see it if you send us the diagnostics yourself (item 8).',
    },
    sentences: [
      'This policy covers the Stavewise app on Android, iPhone and iPad (Part A) and the website stavewise.app (Part B).',
      'Data only flows through Google or Apple services you use yourself (purchase, rating, backup, crash reports), and when you write to us.',
      'On iPhone and iPad it disappears when you delete the app.',
      "They contain the app version, device, system version (on Android with security patch level), connection type, the piano's name, the last connection error, the time and type of the last crash, whether the full version is unlocked and, on Android, the time of the app's last freeze, nothing about your practice.",
    ],
    links: [
      ['policies.google.com/privacy', 'https://policies.google.com/privacy'],
      ['apple.com/legal/privacy', 'https://www.apple.com/legal/privacy/'],
    ],
  },
])('$path, Part A (Android, iPhone and iPad)', ({ path, androidStart, iosStart, headings, iosParagraphs, sentences, links }) => {
  const item = (number: string | number) => partAItems(documentOf(path))[Number(number) - 1]!;

  it('lists the Part A items without a platform in the headings', () => {
    expect(partAItems(documentOf(path)).map(plain)).toEqual(headings);
  });

  it.each(Object.keys(iosParagraphs))('item %s has one Android paragraph, then one for iPhone and iPad', (number) => {
    const starts = paragraphsOf(item(number))
      .map(plain)
      .map((text) => [androidStart, iosStart].find((platform) => text.startsWith(platform)))
      .filter(Boolean);
    expect(starts).toEqual([androidStart, iosStart]);
  });

  it.each(Object.entries(iosParagraphs))('item %s gives the iPhone and iPad paragraph verbatim as its last', (number, paragraph) => {
    expect(plain(paragraphsOf(item(number)).at(-1) ?? null)).toBe(paragraph);
  });

  it.each(sentences)('contains „%s“', (sentence) => {
    expect(textOf(documentOf(path))).toContain(sentence);
  });

  it("links Google's and Apple's privacy policies in item 4", () => {
    const anchors = paragraphsOf(item(4)).flatMap((p) => [...p.querySelectorAll('a')]);
    expect(anchors.map((a) => [a.textContent, a.getAttribute('href')])).toEqual(links);
  });
});

// Part B, item 5 on the open beta via TestFlight (stavewise#1148, Spec 46):
// German text accepted by Leo on 04.12.2026, English released in the PR; the last
// sentence comes from Spec 51 (stavewise#1406).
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
    text: 'Die Beta für iPhone und iPad läuft über TestFlight, einen Dienst von Apple. Du brauchst dafür die App TestFlight und einen Apple Account; welche Daten Apple dabei verarbeitet, beschreibt Apple in seinen Hinweisen zu TestFlight. Wer über den öffentlichen Link beitritt, erscheint bei uns ohne Namen und ohne E-Mail-Adresse. Apple zeigt uns, wann die Beta installiert wurde, wie oft sie geöffnet wurde und ob sie abgestürzt ist. Schickst du eine Rückmeldung aus TestFlight, bekommen wir deinen Kommentar, deine Screenshots oder den Absturzbericht, dazu Angaben zum Gerät (Modell, iOS-Version, Sprache, Zeitzone, Verbindungsart, Akkustand, freier Speicher, Bildschirmgröße) und deine E-Mail-Adresse nur, wenn du sie selbst einträgst. Wir nutzen das, um Fehler zu beheben und auszuwerten, welche Klaviere und Geräte funktionieren. Rechtsgrundlage ist unser berechtigtes Interesse (Art 6 Abs 1 lit f DSGVO). Angaben zu Klavier und Gerät übernehmen wir ohne deinen Namen in die Liste getesteter Klaviere. Deine E-Mail-Adresse nutzen wir nur für Rückfragen zu deiner Rückmeldung und speichern sie nicht außerhalb von TestFlight. Apple bewahrt Rückmeldungen ein Jahr auf. Für die Beta-App gilt Teil A.',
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
    text: 'The beta for iPhone and iPad runs through TestFlight, a service by Apple. You need the TestFlight app and an Apple Account; Apple describes which data it processes in its notes on TestFlight. If you join through the public link, you appear to us without a name and without an email address. Apple shows us when the beta was installed, how often it was opened and whether it crashed. If you send feedback from TestFlight, we receive your comment, your screenshots or the crash report, along with details about your device (model, iOS version, language, time zone, connection type, battery level, free storage, screen size), and your email address only if you enter it yourself. We use this to fix bugs and to evaluate which pianos and devices work. The legal basis is our legitimate interest (Art 6(1)(f) GDPR). We add piano and device details to the list of tested pianos without your name. We use your email address only for follow-up questions about your feedback and do not store it outside TestFlight. Apple retains feedback for one year. Part A applies to the beta app.',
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
    'Stand: 19. Dezember 2026',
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
    'Last updated: 19 December 2026',
  ])('contains "%s"', (sentence) => {
    expect(text()).toContain(sentence);
  });
});
