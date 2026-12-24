import type { Lang } from './lib/i18n';

/** Production origin, without trailing slash. */
export const siteUrl = 'https://stavewise.app';

/** Support address, shown as text with a mailto: link. */
export const supportMail = 'support@stavewise.app';

/** Beta application form in Microsoft Forms (#537). */
export const betaFormUrl =
  'https://forms.office.com/Pages/ResponsePage.aspx?id=usvaxFJ9yUqH2KhXLAIoT2ieVcdFXUpHs7N5luK9m4lUNTE2R0kyRkRPRkc2QlBRS1hPUDExVDVMWS4u';

/**
 * Public TestFlight link of the open beta for iPhone and iPad, one for both
 * languages (spec stavewise#1144). Placeholder until "Offene Beta starten"
 * (stavewise#1052) enters the real link.
 */
export const testFlightUrl = 'https://testflight.apple.com/join/PLATZHALTER';

/** Hook cells of the Meta ads (launch § 8.9); each has its own landing page /de/start/<cell>. */
export const HOOK_CELLS = ['hook-notenblatt', 'hook-kabel', 'hook-haende', 'hook-fehler'] as const;
export type HookCell = (typeof HOOK_CELLS)[number];

/** Store listing of the app on Google Play, in the language of the page; with a cell, tagged with its UTM values. */
export const playUrl = (lang: Lang, cell?: HookCell): string =>
  `https://play.google.com/store/apps/details?id=app.stavewise&hl=${lang}` +
  (cell ? `&referrer=${encodeURIComponent(`utm_source=meta&utm_medium=cpc&utm_campaign=${cell}`)}` : '');
