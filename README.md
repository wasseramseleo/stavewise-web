# stavewise-web

Website stavewise.app: statisch mit Astro gebaut, ohne JavaScript im Browser.
Entscheidungen: wasseramseleo/stavewise#545, Umsetzung: Spec wasseramseleo/stavewise#591.
Umsetzung per PR nach `main`.

## Befehle

Node 22 (`.nvmrc`), dann `npm ci`.

- `npm run dev`: Entwicklungsserver unter http://localhost:4321/de/ (die Weiche auf `/` macht erst nginx).
- `npm run check`: alle Prüfungen nacheinander: `astro check`, `astro build`, `html-validate` über `dist/`, `npm run linkcheck` (lychee offline gegen `dist/`, nur interne Links; `lychee` vom PATH, sonst Docker-Image `lycheeverse/lychee:0.24.2`) und die Tests gegen `dist/` (`npm run test:dist`, Vitest mit jsdom) und die Skript-Tests (`npm run test:scripts`: `scripts/deploy-guard.test.sh` und `scripts/shots-lib.test.mjs`).
- `npm run lint:workflows`: `actionlint` über `.github/workflows/` (`actionlint` vom PATH, sonst Docker-Image `rhysd/actionlint:1.7.12`).
- `npm run shots`: Seitenbilder für die Freigabe: alle neun Seiten (Start, Beta, Datenschutz, Impressum und die fünf Ratgeber-Seiten unter ihren Pfaden aus `src/lib/i18n.ts`) je Sprache, hell und dunkel, 1440 px und 390 px breit, ganze Seite, als `shots/<lang>-<seite>-<hell|dunkel>-<breit|schmal>.png` (72 Bilder), dazu die zwei Vorschaubilder aus `public/og/` als `shots/og-<lang>.png`, mit der Übersicht `shots/index.html` (Vorschaubilder in der letzten Zeile). Braucht ein gebautes `dist/` (`npm run build`) und einmal `npx playwright install chromium`; nicht Teil von `npm run check` und nicht in der CI. Bricht ab, wenn eine Seite nicht `200` liefert oder ein Bild leer ist (≤ 10 KB).
- `npm run og`: Open-Graph-Vorschaubilder `public/og/stavewise-de.png` und `public/og/stavewise-en.png` (1200 × 630, immer hell) aus den Seiten `/og/de/` und `/og/en/` (`src/pages/og/[lang].astro`, nur das Element `.og`). Braucht wie `npm run shots` ein gebautes `dist/` und Chromium; danach noch einmal `npm run build`, damit `dist/og/` die neuen Bilder hat. Die PNGs sind eingecheckt, `npm run check` rendert nicht. Neu laufen lassen und einchecken, wenn sich der Claim (`heading` und `headingItalic` in `src/texts/home.ts`), die Zeile darunter (`src/texts/og.ts`), der Screenshot (`src/lib/screenshots.ts`), die Schriften oder die Farben (`src/styles/tokens.css`) ändern; zum Launch mit den echten Screenshots.
- `npm run test:nginx`: nginx (Docker, `nginx:1.28-alpine`) mit der Server-Konfiguration aus `ops/nginx/` gegen `dist/`; prüft Sprachweiche, Cache- und Sicherheits-Kopfzeilen und die Weiterleitungen von `www` und Port 80. Baut nicht selbst, also nach `npm run check`.

Fertig heißt: `npm run check` ist grün und die Ausgabe ist gezeigt. Die CI (`.github/workflows/check.yml`) führt dasselbe und danach `npm run test:nginx` aus, aber erst, wenn das Repo öffentlich ist: Auf privaten Repos kosten die Minuten Geld, der Job wird bis dahin übersprungen.

## Aufbau

- `src/pages/{de,en}/`: die Seiten (`index`, `beta`, `privacy`, `impressum` und die Ratgeber-Seiten unter ihren Pfaden aus `src/lib/i18n.ts`), gebaut als `dist/de/beta/index.html` usw.; unter `/` liegt keine Seite.
- `src/lib/i18n.ts`: Seitenregister: Pfade je Sprache (`pathOf`), neutrale Adressen (`neutralPathOf`, `null` für Ratgeber-Seiten), gebaute Seiten (`BUILT_PAGES`).
- `src/layouts/Base.astro`: Kopf (Schriftzug, Mono-Link „Early Access in Google Play“ auf den Store-Eintrag), Fuß als Register mit der Marken-Pflichtzeile zu Google Play, Sprachlink, `hreflang`, `canonical`, Open Graph, JSON-LD auf den Startseiten.
- `src/pages/og/[lang].astro`: Quelle der Vorschaubilder, `noindex`, nicht in `BUILT_PAGES` und nicht in der Sitemap; die Bilder liegen unter `public/og/`.
- `src/pages/de/start/[cell].astro`: Zielseiten der Meta-Anzeigen (stavewise `docs/launch.md` § 8.9), eine je Hook-Zelle: Kopie der deutschen Startseite, deren Play-Links die UTM-Werte der Zelle tragen. Nirgends verlinkt, nicht in `BUILT_PAGES` und nicht in der Sitemap, `canonical` ist `/de/`.
- `src/pages/sitemap.xml.ts`: Sitemap über `BUILT_PAGES`; `public/robots.txt` erlaubt alles; `public/logo.png` ist das Organization-Logo (Play-Store-Icon aus `docs/marke/` im Repo `stavewise`).
- `src/texts/<seite>.ts`: Texte je Seite mit `de` und `en`; Kopf und Fuß in `src/texts/layout.ts`. Ratgeber-Seiten: gemeinsame Texte, Stand-Datum und Inhaltstypen in `src/texts/guide.ts`, Texte je Seite in `src/texts/guides/<name>.ts`.
- `src/lib/score.ts`: das animierte Notenbeispiel im Hero der Startseite (Klaviersystem in B-Dur, Playhead, Klaviatur) als SVG plus CSS-Keyframes, zur Bauzeit erzeugt: Der Playhead wartet auf jeder Notenspalte, bis die richtigen Tasten gedrückt sind, einmal pro Durchlauf mit Fehlgriff; ohne Bewegung (`prefers-reduced-motion`) bleibt das Standbild. Eingebunden über `src/components/HeroScore.astro` (vier Takte breit, zwei Takte schmal); Schlüssel und Vorzeichen als Pfade aus Noto Music (OFL) in `src/lib/score-glyphs.ts`.
- `src/components/`: `Wordmark.astro`, `BrandMark.astro` (Inline-SVG aus `docs/marke/` im Repo `stavewise`); Vorlage der Ratgeber-Seiten (launch § 14.5, Variante A) als `GuidePage.astro` mit `AuthorLine.astro`, `AuthorBlock.astro`, `GuideCta.astro` und `GuideText.astro`, Stil in `src/styles/guide.css`. `src/assets/guides/demo-still.png` ist ein Standbild aus dem Demo-Clip (`docs/marke/04-demo-clip/` im Repo `stavewise`).
- `src/styles/tokens.css`: App-Tokens hell und dunkel nach `prefers-color-scheme` (`docs/konzept-v1.md` § 12.5); `src/styles/base.css`: Schriften und Komponenten aus dem Prototyp.
- `src/site.ts`: `siteUrl`, `supportMail`, `betaFormUrl` (Bewerbungsformular in Microsoft Forms), `playUrl` (Store-Eintrag je Sprache, mit Hook-Zelle samt UTM-Werten), `HOOK_CELLS` (Hook-Zellen der Meta-Anzeigen).
- `src/components/PlayBadge.astro`: das offizielle Google-Play-Badge (launch § 15.8) für Hero, Ratgeber und `/beta`, unverändert von Googles Badge-Seite als `public/badges/google-play-<lang>.svg`, 48 px hoch; Alt-Text und Mono-Notiz daneben in `src/texts/play.ts`.
- `public/fonts/`: Instrument Sans und JetBrains Mono als WOFF2 mit OFL-Texten, dazu TeX Gyre Schola (Claim und Subline im Hero; Teilmenge Latin, umbenannt in „Stavewise Schola“) mit GUST Font License; `public/favicon.svg`.
- `tests/dist/`: Tests gegen das Bauergebnis.
- `ops/nginx/`: vhost `stavewise.app.conf` (Maps, TLS, Weiterleitungen) und `stavewise-site.conf` (Wurzel `/opt/stavewise/web`, Sprachweiche, Kopfzeilen, Logs) für den VPS; `test/` und `test.sh` für `npm run test:nginx`.
- `ops/logrotate/stavewise-web`: Rohlogs 14 Tage.
- `ops/goaccess/`: GoAccess mit gekürzten IP-Adressen, stündlich per systemd-Timer, Bericht außerhalb der Website-Wurzel.

## Ausrollen

`.github/workflows/deploy.yml` baut bei Push auf `main` (oder von Hand per `workflow_dispatch`), führt `npm run check` aus und lädt `dist/` per `rsync` hoch. Auf dem VPS nimmt der Nutzer `deploy-stavewise` nur `rrsync -wo /opt/stavewise/web` an (wasseramseleo/stavewise#538 Punkt 10). Die vier Secrets `DEPLOY_SSH_KEY`, `DEPLOY_SSH_KNOWN_HOSTS`, `DEPLOY_SSH_HOST` und `DEPLOY_SSH_USER` (#538 Punkt 7) prüft `scripts/deploy-guard.sh`: Fehlt eines, endet der Lauf grün mit dem Hinweis „Deploy übersprungen: Secrets fehlen“ und sendet nichts. Der erste echte Lauf passiert erst nach dem Runbook [`docs/ops/vps.md`](docs/ops/vps.md), das den VPS Schritt für Schritt einrichtet (Deploy-Nutzer, Secrets, nginx, certbot, logrotate, GoAccess) und den ersten Deploy abnimmt. Wie `check.yml` läuft der Job nicht, solange das Repo privat ist.
