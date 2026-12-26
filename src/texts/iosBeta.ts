import type { Lang } from '../lib/i18n';

// Section "Beta für iPhone und iPad" on /beta (spec stavewise#1144, ticket
// stavewise#1145): the open beta for iPhone and iPad through TestFlight, and
// the beta badge that links there (ticket stavewise#1146). Texts verbatim from COPY_DEFAULTS of drawing/website-ios-beta at 3816bf9.
// "Offene Beta" always means iOS through TestFlight, "offener Test" always
// Android through Play. Brand names as Apple writes them, never inflected.

export interface IosBetaTexts {
  /** Beta badge beside the Play badge (ticket stavewise#1146): small mono line on top. */
  badgeTop: string;
  /** Beta badge: the name below; both lines together are the name of the link. */
  badgeMain: string;
  heading: string;
  lead: string;
  /** The three numbered steps: TestFlight, beta link, piano. */
  steps: readonly string[];
  button: string;
  /** Mono note beside the button. */
  note: string;
  whatHeading: string;
  /** The first two points: purchase, expiry. The third is the feedback sentence. */
  what: readonly string[];
  /** Feedback sentence around the support address, the third point. */
  feedbackBefore: string;
  feedbackAfter: string;
}

export const iosBeta: Record<Lang, IosBetaTexts> = {
  de: {
    badgeTop: 'Beta über TestFlight',
    badgeMain: 'iPhone und iPad',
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
    ],
    feedbackBefore: 'Rückmeldung in TestFlight oder an',
    feedbackAfter: ', am besten mit Piano-Modell.',
  },
  en: {
    badgeTop: 'Beta via TestFlight',
    badgeMain: 'iPhone and iPad',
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
    ],
    feedbackBefore: 'Feedback in TestFlight or to',
    feedbackAfter: ', ideally with your piano model.',
  },
};
