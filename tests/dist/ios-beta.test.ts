// /beta with the section on the open beta for iPhone and iPad (spec stavewise#1144,
// ticket stavewise#1145): after the open test, before the test team.
import { describe, expect, it } from 'vitest';
import { documentOf } from './dist';

const TESTFLIGHT_URL = 'https://testflight.apple.com/join/PLATZHALTER';

const CASES = [
  {
    path: '/de/beta',
    heading: 'Beta für iPhone und iPad',
    lead: 'Auf iPhone und iPad läuft Stavewise als offene Beta über TestFlight, Apples App für Betas.',
    steps: [
      'TestFlight aus dem App Store installieren.',
      'Den Beta-Link auf dem iPhone oder iPad öffnen.',
      'Klavier verbinden, per USB oder Bluetooth-MIDI.',
    ],
    button: 'Beta-Link öffnen',
    note: 'iPhone und iPad · ab iOS 18.5',
    whatHeading: 'Was die Beta heißt',
    what: [
      'Die Vollversion kostet in der Beta nichts; der Kauf gilt nicht für den App Store.',
      'Ein Beta-Stand läuft nach 90 Tagen ab; neue kommen über TestFlight.',
      'Rückmeldung in TestFlight oder an support@stavewise.app, am besten mit Piano-Modell.',
    ],
    openFeedback:
      'Klappt etwas nicht, oder fehlt dir etwas? Schreib an support@stavewise.app; mit Piano-Modell und Gerät helfen wir am schnellsten.',
    teamHeading: 'Ins Testteam',
  },
  {
    path: '/en/beta',
    heading: 'Beta for iPhone and iPad',
    lead: 'On iPhone and iPad, Stavewise runs as an open beta through TestFlight, Apple’s app for betas.',
    steps: [
      'Install TestFlight from the App Store.',
      'Open the beta link on your iPhone or iPad.',
      'Connect your piano, via USB or Bluetooth MIDI.',
    ],
    button: 'Open the beta link',
    note: 'iPhone and iPad · iOS 18.5 or newer',
    whatHeading: 'What the beta means',
    what: [
      'The full version costs nothing in the beta; the purchase does not count for the App Store.',
      'A beta build expires after 90 days; new ones arrive through TestFlight.',
      'Feedback in TestFlight or to support@stavewise.app, ideally with your piano model.',
    ],
    openFeedback:
      'Something not working, or something missing? Write to support@stavewise.app; your piano model and device help us most.',
    teamHeading: 'Join the test team',
  },
] as const;

const text = (el: Element | null | undefined) => el?.textContent?.replace(/\s+/g, ' ').trim() ?? '';

/** Sibling elements after `start` up to, not including, the next h2. */
function sectionAfter(start: Element): Element[] {
  const out: Element[] = [];
  for (let el = start.nextElementSibling; el && el.tagName !== 'H2'; el = el.nextElementSibling) out.push(el);
  return out;
}

describe.each(CASES)('$path, section on the beta for iPhone and iPad', (c) => {
  const doc = () => documentOf(c.path);
  const main = () => doc().querySelector('main')!;
  const heading = () => doc().getElementById('ios')!;

  it('has the fixed ID ios on the heading of the section', () => {
    const el = doc().getElementById('ios');
    expect(el).not.toBeNull();
    expect(el!.tagName).toBe('H2');
    expect(text(el)).toBe(c.heading);
    expect(main().contains(el)).toBe(true);
  });

  it('stands after the feedback sentence of the open test and before the test team', () => {
    const feedback = [...main().querySelectorAll('p')].filter((p) => text(p) === c.openFeedback);
    expect(feedback).toHaveLength(1);
    expect(feedback[0]!.nextElementSibling?.id).toBe('ios');
    const h2 = [...main().querySelectorAll('h2')].map(text);
    expect(h2.indexOf(c.heading) + 1).toBe(h2.indexOf(c.teamHeading));
  });

  it('explains the beta in a paragraph, then three numbered steps in this order', () => {
    const [lead, steps] = sectionAfter(heading());
    expect(lead!.tagName).toBe('P');
    expect(text(lead)).toBe(c.lead);
    expect(steps!.tagName).toBe('OL');
    expect([...steps!.querySelectorAll(':scope > li')].map(text)).toEqual(c.steps);
  });

  it('has the main button to the TestFlight link with the mono note beside it', () => {
    const row = sectionAfter(heading())[2]!;
    expect(row.classList.contains('btn-row')).toBe(true);
    const links = [...row.querySelectorAll('a')];
    expect(links.map(text)).toEqual([c.button]);
    const button = links[0]!;
    expect(button.getAttribute('href')).toBe(TESTFLIGHT_URL);
    expect(button.getAttribute('rel')).toBe('noopener');
    expect([...button.classList]).toEqual(['btn', 'btn-main', 'plain']);
    const note = button.nextElementSibling;
    expect(note?.classList.contains('cta-note')).toBe(true);
    expect(text(note)).toBe(c.note);
  });

  it('says what the beta means in three points, the third with the support address', () => {
    const [, , , h3, list] = sectionAfter(heading());
    expect(h3!.tagName).toBe('H3');
    expect(text(h3)).toBe(c.whatHeading);
    expect(list!.tagName).toBe('UL');
    const points = [...list!.querySelectorAll(':scope > li')];
    expect(points.map(text)).toEqual(c.what);
    const mail = [...points[2]!.querySelectorAll('a')];
    expect(mail.map((a) => a.getAttribute('href'))).toEqual(['mailto:support@stavewise.app']);
    expect(text(mail[0])).toBe('support@stavewise.app');
    expect(mail[0]!.classList.contains('mono')).toBe(true);
  });

  it('ends there: no card, no label, no privacy link of its own', () => {
    const section = sectionAfter(heading());
    expect(section.map((el) => el.tagName)).toEqual(['P', 'OL', 'DIV', 'H3', 'UL']);
    expect(heading().closest('.card, section')).toBeNull();
    for (const el of section) {
      expect(el.querySelector('.label')).toBeNull();
      expect(el.querySelector('a[href*="privacy"]')).toBeNull();
    }
  });
});
