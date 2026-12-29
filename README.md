<p align="center"><img src="images/logo.svg" alt="BabyEssentials logo" width="128"></p>

# BabyEssentials

A local sleep and bottle diary for Home Assistant, with a dashboard card.
English and Norwegian (bokmål). [Norsk nedenfor](#norsk).

- Start and stop sleep, register bottles (breast milk and formula), edit and delete entries. Tap an amount to type it, and change the start of a sleep you started late straight from the message after **Start sleep**.
- Three cards to choose from in the visual editor: [compact, normal and full](#the-three-cards), with the camera built in if you want.
- The card shows how long the baby has slept or been awake, today's sleep and bottles, and an optional 24-hour timeline of sleep and bottles ("Show timeline").
- History with a 24-hour dial, week overview and 7-day charts. Browse earlier weeks, tap a bar to see that day's breast milk and formula, and swipe to switch between Sleep and Bottles.
- Export sleep, bottles or both for any period to a CSV file, or copy it as text, from the history.
- Follows your Home Assistant profile: language, 12/24-hour clock, and the colours of your theme (light and dark).
- Entities and services for automations.
- Everything is stored locally in Home Assistant (`/config/.storage/babyes.diary`) and included in backups. Nothing is sent anywhere.

BabyEssentials was called BabyEs before version 0.3.1. Its id in Home Assistant is still `babyes`, so the card type, services and entities keep that name.

## Install

1. In HACS, open **⋮ → Custom repositories**, add `https://github.com/sonkarlsen/BabyEssentials` with type **Integration**.
2. Install **BabyEssentials** and restart Home Assistant.
3. Go to **Settings → Devices & services → Add integration → BabyEssentials**. Enter a name (shown on the card) and, if you like, the birth date (used by the sleep plan).

The dashboard card is served by the integration, so no dashboard resource is needed. Add it to a dashboard:

```yaml
type: custom:babyes-card
layout: normal  # compact, normal or full (optional, compact by default)
step: 5        # ml per tap (optional)
sleep_plan: true  # show the sleep plan (optional, off by default)
name: Baby     # optional, overrides the name from the integration
camera: camera.nursery  # optional, for normal and full
```

### The three cards

Choose the card in the visual editor, or with `layout`:

<p align="center"><img src="images/cards.png" alt="The compact, normal and full cards side by side"></p>

| Card | `layout` | What it shows |
|---|---|---|
| Compact | `compact` | A small card with the status, today's sleep and bottles, and a timeline you can show or hide. The default. |
| Normal | `normal` | The day as a sky with sleep, bottles and planned naps, or the camera while it is on. Tap the time to open the history. |
| Full | `full` | Normal, with a log of sleep and bottles you can filter and edit. Beside the card on wide screens, below it on phones. Fills a wide section, and shows the last 7 days on a tablet in landscape. |

With a `camera`, Normal and Full show the live picture while the camera is on, and the sky while it is off. The sound starts off. Volume and 180° rotation are remembered on each device.

Updates show up in HACS. HACS asks for a restart of Home Assistant after every update. Restart, then reload the dashboard. The [changelog](CHANGELOG.md) says what is new.

## Entities

| Entity | Description |
|---|---|
| `binary_sensor.<name>_sleeping` | On while asleep |
| `switch.<name>_sleep` | Sleep: turn on to start, off to stop. For phone widgets and voice. Attribute `status` |
| Status | "Asleep 1 h 20 min (since 21:44)" or "Awake 45 min (since 07:58)", for phone widgets |
| Sleep today / this week | Minutes |
| Asleep for / awake for | Minutes, current period |
| Last bottle | Time of the last bottle, amounts as attributes |
| Bottles today / this week | ml, plus breast milk and formula today |
| Number of bottles today / this week | Count |

Entity ids depend on the name you choose and your language.

## Phone widgets

The Status sensor and the Sleep switch are made for the Home Assistant companion app's home-screen widgets:

- **iPhone:** add a **Custom widget** with the Sleep switch and the Status sensor. Tap the switch's icon to start or stop sleep.
- **Android:** add an **Entity widget** for the Sleep switch, show the attribute `status`, and set the tap action to **Toggle**. One widget shows the status and starts or stops sleep.

Widgets refresh only every so often, so the status includes the clock time ("since 21:44"), which stays correct between refreshes.

### Ready-made iPhone widget (Scriptable)

[`extras/scriptable/BabyEssentials.js`](extras/scriptable/BabyEssentials.js) is a widget for the free [Scriptable](https://apps.apple.com/app/scriptable/id1405459188) app: asleep or awake, a live timer and the clock time, in light and dark mode, for the home screen and the lock screen. Tap it to start sleep, or to stop it after a confirmation.

1. In Scriptable, create a new script named **BabyEssentials** and paste in the file.
2. Run it once. Enter your Home Assistant address and a long-lived access token (Profile → Security). They are kept in the iOS Keychain.
3. Add a Scriptable widget, edit it and choose the script.

## Sleep plan

The **Sleep plan** sensor suggests when to nap and for how long, so night sleep starts at your target bedtime (21:00 by default; change it under **Configure** on the integration). It uses the last 7 complete days in the diary: the usual morning wake, number of naps, nap length and wake windows. The naps are spread so the wake windows keep growing through the day, like they usually do, and the last one ends at bedtime. The plan covers today and tomorrow and moves along when you start or stop a sleep.

- State: when the next sleep should start (nap or bedtime).
- Attributes: `next_kind`, `next_clock`, `days` (per day: `wake`, `naps` with `start_clock`, `end_clock`, `minutes`, `status` done/ongoing/planned, `wake_windows`, `bedtime`), `typical`, `advice`, `history` (the 7 days it is based on).
- `babyes.get_sleep_plan` returns the same plan, optionally for another `bedtime`.

Add the baby's birth date under **Configure** to keep the plan inside the usual ranges for the age (wake windows from the Cleveland Clinic, naps and day sleep from Huckleberry's sleep chart, total sleep from the American Academy of Sleep Medicine). The `age` and `advice` attributes show the ranges and when the baby's own pattern is outside them.

`babyes.set_sleep_plan` stores a recommended plan in the diary (`days` with `naps` [`start`, `end`] and `bedtime`, plus `note` and `source`), for example from an assistant that reads the sensor through Home Assistant's MCP server. It shows in the `recommendation` attribute and on the card. Show the plan on the card with **Show sleep plan** in the card's settings (`sleep_plan: true`); it is off by default.

The plan keeps every wake window inside the age's range (adding a short catnap if needed), shortens the next window after a short nap, and with **Move bedtime gradually** (on by default) moves bedtime 15 minutes per evening towards the target. With a birth date it can start from the age's ranges before there are 3 days of history.

It needs at least 3 complete days in the diary, or a birth date. It is a suggestion drawn from your baby's own pattern, not medical advice.

## Services

- `babyes.start_sleep` (optional `start`)
- `babyes.stop_sleep`
- `babyes.add_feed` (`breast_milk_ml`, `formula_ml`, optional `timestamp`, `note`)
- `babyes.get_sleep_plan` (optional `bedtime`), returns the sleep plan
- `babyes.set_sleep_plan` (`days`, optional `note`, `source`), stores a recommended plan

## Theming, language and clock

The card uses the colours of your active Home Assistant theme, in light and dark mode: card background, text and dividers from the theme, sleep in the theme's `primary-color` and bottles in its `accent-color`. If those two look too similar, bottles use another colour from the theme that stands out from the sleep colour. Formula gets a third theme colour that differs from both, so breast milk and formula are easy to tell apart. To give BabyEssentials its own colours, add any of these variables to your theme: `babyes-sleep-color`, `babyes-feed-color`, `babyes-milk-color`, `babyes-formula-color`, `babyes-card-color`.

The language follows the language in your Home Assistant profile (Norwegian or English; other languages use English) and changes as soon as you switch it. Times follow the **Time format** in your profile (12 or 24 hours), like the rest of Home Assistant.

Animations respect the "reduce motion" setting of your device.

---

## Norsk

En lokal dagbok for søvn og flasker i Home Assistant, med eget dashbordkort.

- Start og stopp søvn, registrer flasker (brystmelk og MME), rediger og slett. Trykk på en mengde for å skrive den inn, og endre starttiden på en søvn du startet for sent rett fra meldingen etter **Start søvn**.
- Tre kort å velge mellom i den visuelle editoren: kompakt, normal og full, med kamera innebygd om du vil.
- Kortet viser hvor lenge babyen har sovet eller vært våken, dagens søvn og flasker, og en tidslinje for døgnet som du kan vise eller skjule («Vis tidslinje»).
- Historikk med døgnur, ukeoversikt og grafer for de siste 7 dagene. Bla tilbake til tidligere uker, trykk på en søyle for å se brystmelk og MME den dagen, og sveip for å bytte mellom Søvn og Flaske.
- Eksporter søvn, flasker eller begge for en valgfri periode til en CSV-fil, eller kopier som tekst, fra historikken.
- Følger profilen din i Home Assistant: språk, 12/24-timersklokke og fargene i temaet ditt (lyst og mørkt).
- Entiteter og tjenester til automasjoner.
- Alt lagres lokalt i Home Assistant (`/config/.storage/babyes.diary`) og er med i sikkerhetskopiene. Ingenting sendes noe sted.

BabyEssentials het BabyEs før versjon 0.3.1. ID-en i Home Assistant er fortsatt `babyes`, så korttypen, tjenestene og entitetene heter det samme som før.

### Installering

1. I HACS: **⋮ → Egendefinerte repositorier**, legg til `https://github.com/sonkarlsen/BabyEssentials` med type **Integrasjon**.
2. Installer **BabyEssentials** og start Home Assistant på nytt.
3. Gå til **Innstillinger → Enheter og tjenester → Legg til integrasjon → BabyEssentials**. Skriv inn et navn (vises på kortet) og gjerne fødselsdatoen (brukes av søvnplanen).

Kortet leveres av integrasjonen, så du trenger ikke legge til en ressurs. Legg det i dashbordet:

```yaml
type: custom:babyes-card
layout: normal  # compact, normal eller full (valgfritt, compact er standard)
step: 5
camera: camera.barnerom  # valgfritt, for normal og full
```

Velg kort i den visuelle editoren, eller med `layout`:

- **Kompakt** (`compact`): lite kort med status, dagens søvn og flasker, og en tidslinje du kan vise eller skjule. Dette er standard.
- **Normal** (`normal`): døgnet som en himmel med søvn, flasker og planlagte lurer, eller kameraet når det er på. Trykk på tiden for å åpne historikken.
- **Full** (`full`): som normal, med en logg over søvn og flasker som du kan filtrere og redigere. Loggen ligger ved siden av kortet på brede skjermer og under det på mobil. Kortet fyller hele bredden av seksjonen, og viser de siste 7 dagene på et liggende nettbrett.

Med et kamera viser normal og full direktebildet når kameraet er på, og himmelen når det er av. Lyden er av til du slår den på. Volum og 180° rotasjon huskes på hver enhet.

Oppdateringer vises i HACS. HACS ber om omstart av Home Assistant etter hver oppdatering. Start på nytt, og last så dashbordet på nytt. [Endringsloggen](CHANGELOG.md) sier hva som er nytt.

### Søvnplan

Sensoren **Søvnplan** foreslår når babyen bør sove og hvor lenge, så nattesøvnen starter ved ønsket leggetid (21:00 som standard, endres under **Konfigurer** på integrasjonen). Den bruker de siste 7 hele dagene i dagboka: vanlig tid for å våkne, antall lurer, lengden på lurene og våkenvinduene. Lurene fordeles så våkenvinduene blir lengre utover dagen, slik de pleier, og det siste slutter ved leggetid. Planen gjelder i dag og i morgen og flytter seg når du starter eller stopper en søvn.

Tilstanden er når neste søvn bør starte (lur eller leggetid). Hele planen ligger i attributtene, og `babyes.get_sleep_plan` gir den samme planen. Legg inn fødselsdatoen under **Konfigurer**, så holder planen seg innenfor det som er vanlig for alderen. Med `babyes.set_sleep_plan` kan en assistent, for eksempel via Home Assistants MCP-server, lagre en anbefalt plan som vises på kortet. Slå på **Vis søvnplan** i kortets innstillinger for å se planen på kortet. Planen trenger minst 3 hele dager i dagboka. Den er et forslag ut fra babyens eget mønster, ikke medisinske råd.

### Tema, språk og klokke

Kortet bruker fargene i temaet du har valgt i Home Assistant: søvn i temaets `primary-color` og flasker i `accent-color`. Er de to for like, får flaskene en annen farge fra temaet som skiller seg tydelig fra søvnfargen. MME får en tredje farge fra temaet som skiller seg fra begge, så brystmelk og MME er lette å skille. Vil du ha egne farger, kan du legge til `babyes-sleep-color`, `babyes-feed-color`, `babyes-milk-color`, `babyes-formula-color` eller `babyes-card-color` i temaet.

Språket følger profilen din og byttes med en gang du endrer det. Klokkeslett følger **Tidsformat** i profilen (12 eller 24 timer), som resten av Home Assistant.
