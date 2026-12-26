// "Getestete Pianos" / "Tested pianos" (stavewise#1408), texts and rows of drawing/pianos at 40340f5.
// The rows follow docs/kompatibilitaet.md in the repo stavewise, one per tested combination: pianos by
// name, Bluetooth before USB, then device. "works" means found, connected and chords complete.
import type { Lang } from '../lib/i18n';

export type Result = 'works' | 'partly' | 'fails';
export type Connection = 'bluetooth' | 'usbB' | 'usbC';
type L10n = Record<Lang, string>;

export interface TestedRow {
  connection: Connection;
  /** Which sign stands before the device. */
  kind: 'phone' | 'tablet';
  device: string;
  system: string;
  result: Result;
  note?: L10n;
}

export interface TestedPiano {
  name: string;
  rows: readonly TestedRow[];
}

const PIXEL = { kind: 'phone', device: 'Google Pixel 7 Pro', system: 'Android 17' } as const;
const TAB_P12 = { kind: 'tablet', device: 'Lenovo Tab P12', system: 'Android 15' } as const;

export const testedPianos: readonly TestedPiano[] = [
  {
    name: 'Kurzweil KA-\u2060E1',
    rows: [
      {
        connection: 'bluetooth',
        kind: 'phone',
        device: 'Apple iPhone 12 Pro',
        system: 'iOS 27.2.1',
        result: 'partly',
        note: { de: 'Akkorde noch nicht getestet.', en: 'Chords not tested yet.' },
      },
      { connection: 'bluetooth', ...PIXEL, result: 'works' },
      { connection: 'bluetooth', ...TAB_P12, result: 'works' },
      {
        connection: 'usbB',
        ...PIXEL,
        result: 'works',
        note: { de: 'Das Handy lädt dabei nicht.', en: 'The phone doesn’t charge while connected.' },
      },
      { connection: 'usbB', ...TAB_P12, result: 'works' },
    ],
  },
  {
    name: 'Yamaha DGX-\u2060670',
    rows: [{ connection: 'usbB', kind: 'tablet', device: 'Samsung Galaxy Tab S9', system: 'Android 16', result: 'works' }],
  },
];

export interface PianosTexts {
  title: string;
  description: string;
  heading: string;
  lead: string;
  /** Column names, only for screen readers: the signs stand in for them. */
  columns: readonly [connection: string, device: string, result: string, note: string];
  connections: Record<Connection, string>;
  results: Record<Result, string>;
  /** What "works" stands for, below the list. */
  worksText: string;
  /** Month of the last change to the rows. */
  updated: string;
  missingHeading: string;
  missingText: string;
  /** The connections to look for, in the order of the page. */
  ports: readonly (readonly [connection: Connection, name: string, look: string])[];
  /** Before the support address. */
  write: string;
  moreLabel: string;
}

export const pianos: Record<Lang, PianosTexts> = {
  de: {
    title: 'Getestete E-Pianos mit Android und iPhone (USB, Bluetooth-MIDI)',
    description:
      'Mit diesen E-Pianos wurde Stavewise getestet: an Handy und Tablet, per USB-Kabel oder Bluetooth-MIDI. Mit Ergebnis und Hinweisen.',
    heading: 'Getestete Pianos',
    lead: 'Mit diesen E-\u2060Pianos wurde Stavewise getestet.',
    columns: ['Verbindung', 'Gerät', 'Ergebnis', 'Hinweis'],
    connections: { bluetooth: 'Bluetooth', usbB: 'USB-B auf USB-C', usbC: 'USB-C auf USB-C' },
    results: { works: 'läuft', partly: 'teilweise getestet', fails: 'läuft nicht' },
    worksText: 'Das Piano wird erkannt, und auch Akkorde kommen vollständig an.',
    updated: 'Stand Dezember 2026',
    missingHeading: 'Dein Piano fehlt?',
    missingText: 'Hat es einen dieser Anschlüsse, läuft Stavewise sehr wahrscheinlich auch damit:',
    ports: [
      ['usbB', 'USB-B', 'eckig, „USB to Host“'],
      ['usbC', 'USB-C', 'flach, „USB to Host“'],
      ['bluetooth', 'Bluetooth-\u2060MIDI', 'nicht nur Audio'],
    ],
    write: 'Schon ausprobiert? Nenn uns Piano, Gerät und Kabel:',
    moreLabel: 'Mehr dazu',
  },
  en: {
    title: 'Digital pianos tested with Android and iPhone (USB, Bluetooth MIDI)',
    description:
      'Stavewise was tested with these digital pianos: with phones and tablets, over a USB cable or Bluetooth MIDI. With results and notes.',
    heading: 'Tested pianos',
    lead: 'Stavewise was tested with these digital pianos.',
    columns: ['Connection', 'Device', 'Result', 'Note'],
    connections: { bluetooth: 'Bluetooth', usbB: 'USB-B to USB-C', usbC: 'USB-C to USB-C' },
    results: { works: 'works', partly: 'partly tested', fails: 'doesn’t work' },
    worksText: 'The piano is found, and even chords arrive complete.',
    updated: 'Updated December 2026',
    missingHeading: 'Is your piano missing?',
    missingText: 'If it has one of these connections, Stavewise will very likely work with it too:',
    ports: [
      ['usbB', 'USB-B', 'square, “USB to Host”'],
      ['usbC', 'USB-C', 'flat, “USB to Host”'],
      ['bluetooth', 'Bluetooth MIDI', 'not just audio'],
    ],
    write: 'Tried it already? Tell us your piano, device and cable:',
    moreLabel: 'More',
  },
};
