/* BabyEssentials Card
 * Sleep and bottle diary card for Home Assistant. Served by the BabyEssentials
 * integration itself, so no dashboard resource is needed.
 *
 * Talks only to the BabyEssentials WebSocket API (babyes/*). Stores nothing itself,
 * except whether the timeline is shown and the camera's volume and rotation
 * (localStorage, per device).
 * "Undo" only deletes the single entry this card created seconds earlier.
 * Language, 12/24-hour clock and colours follow the user's Home Assistant
 * profile and theme.
 *
 *   type: custom:babyes-card
 *   layout: compact   # optional: compact, normal or full
 *   name: Baby   # optional, defaults to the name set in the integration
 *   step: 5      # ml per tap, optional
 *   sleep_plan: true   # optional, shows the sleep plan (off by default)
 *   camera: camera.nursery   # optional, for normal and full
 *
 * The export in the history builds a CSV file in the browser from the
 * diary the card already has; nothing extra is sent to or stored on the server.
 */
(() => {
  "use strict";
  const TAG = "babyes-card";
  const VERSION = "0.9.1";
  if (customElements.get(TAG)) return;

  /* ---------- language ---------- */
  const TEXT = {
    nb: {
      asleep: "{name} sover", awake: "{name} er våken", since: "siden {t}", loading: "Henter …",
      asleepShort: "Sover", awakeShort: "Våken", sinceClock: "Siden kl. {t}", sleepWord: "søvn",
      period1Today: "1 periode i dag", periodsToday: "{n} perioder i dag", noSleepToday: "Ingen søvn i dag",
      lastAt: "Siste kl. {t}", noBottleToday: "Ingen flasker i dag",
      showTimeline: "Vis tidslinje", hideTimeline: "Skjul tidslinje",
      confirmStopTitle: "Stoppe søvn?", confirmStopText: "{name} har sovet i {d}, siden kl. {t}. Søvnen avsluttes nå.",
      timelineAria: "Døgnet i dag: søvn og flasker", legendSleep: "Søvn", legendFeed: "Flaske",
      loadFailed: "Kunne ikke hente data", noSleepYet: "Ingen søvn registrert ennå",
      startSleep: "Start søvn", stopSleep: "Stopp søvn", newBottle: "Ny flaske",
      lastBottle: "Siste flaske", today: "I dag", noneYet: "Ingen ennå", mlAt: "{ml} ml kl. {t}",
      historyAria: "Historikk og grafer. Siste flaske {last}. I dag {ml} ml og {sleep} søvn",
      undo: "Angre", retry: "Prøv igjen", undone: "Angret", dismiss: "Lukk varselet",
      changeStart: "Endre", changeStartAria: "Endre når søvnen startet", adjustTitle: "Når sovnet {name}?",
      adjustText: "Søvnen ble registrert kl. {t}. Velg når {name} faktisk sovnet.", minEarlier: "−{n} min",
      startAt: "Sovnet kl.", saveStart: "Lagre, sovnet kl. {t}", startChanged: "Søvnen startet kl. {t}",
      typeAmount: "{label} i ml. Skriv inn mengden.",
      sleepStarted: "Søvn startet {t}", sleepStopped: "Søvn stoppet {t}", mlSaved: "{ml} ml er lagret",
      feedChanged: "Flasken er endret", sleepAdded: "Søvn er lagt til", sleepChanged: "Søvnen er endret",
      feedDeleted: "Flasken er slettet", sleepDeleted: "Søvnperioden er slettet",
      editBottle: "Rediger flaske", addSleep: "Legg til søvn", editSleep: "Rediger søvn",
      back: "Tilbake", close: "Lukk", sameAsLast: "Som sist: {b} + {f} ml",
      breast: "Brystmelk", formula: "MME", less: "{step} ml mindre {label}", more: "{step} ml mer {label}",
      time: "Tidspunkt", now: "Nå", earlier: "Tidligere", noteOpt: "Notat (valgfritt)",
      feedNotePh: "F.eks. drakk alt", sleepNotePh: "F.eks. i vogna",
      chooseAmount: "Velg mengde", save: "Lagre {ml} ml", saveChangeMl: "Lagre endring, {ml} ml",
      fellAsleep: "Sovnet", wokeUp: "Våknet", emptyStill: " (tomt = sover fortsatt)",
      noOverlap: "Perioder kan ikke overlappe hverandre.", saveChange: "Lagre endring",
      delete: "Slett", cancel: "Avbryt", yesDelete: "Ja, slett",
      confirmFeed: "Vil du slette denne flasken for godt? Dette kan ikke angres.",
      confirmSleep: "Vil du slette denne søvnperioden for godt? Dette kan ikke angres.",
      history: "Historikk", tabSleep: "Søvn", tabFeed: "Flaske", todayLong: "I dag, {d}",
      prevDay: "Forrige dag", nextDay: "Neste dag", slept: "Sovet",
      period1: "1 periode", periods: "{n} perioder", week: "Uka", ongoing: "Pågår", noNote: "Uten notat",
      nowWord: "nå", editSleepAria: "Rediger søvn {a} til {b}",
      noSleepDay: "Ingen søvn registrert denne dagen.", addPastSleep: "Legg til søvn som er over",
      total: "Totalt", bottle1: "1 flaske", bottles: "{n} flasker", last7: "Siste 7 dager",
      vsPrev: "{p} % fra uka før", barAria: "{d}: {t} ml totalt, {b} ml brystmelk, {f} ml MME",
      prevWeek: "Forrige uke", nextWeek: "Neste uke", barHint: "Trykk på en søyle for å se dagen",
      editFeedAria: "Rediger flaske kl. {t}", feedLine: "{b} brystmelk, {f} MME",
      noFeedDay: "Ingen flasker registrert denne dagen.",
      dialToday: "Søvn i dag på døgnet", dialSleep: "Søvnperioder på døgnet", dialFeed: "Flasker på døgnet",
      pickAmount: "Velg en mengde.", validTime: "Velg et gyldig tidspunkt.", chooseStart: "Velg når søvnen startet.",
      validWake: "Velg et gyldig tidspunkt for oppvåkning.", chooseWake: "Velg når søvnen sluttet.",
      wakeAfter: "Våknet må være etter sovnet.", noConn: "Ingen tilkobling til Home Assistant.",
      unknownErr: "Ukjent feil",
      notSetup: "BabyEssentials er ikke satt opp. Legg den til under Innstillinger → Enheter og tjenester.",
      h: "t", min: "min", cfgName: "Navn (valgfritt)", cfgStep: "Steg per trykk", cfgPlan: "Vis søvnplan",
      planTitle: "Søvnplan", legendPlan: "Planlagt", planTo: "Mot legging kl. {t}", planNap: "Lur", planNapNow: "Lur nå", planBed: "Legging",
      planDone: "ferdig", planNotReady: "Søvnplanen trenger minst {n} hele dager i dagboka ({have} så langt).",
      planRec: "Anbefaling fra {src}, {t}", planTomorrow: "I morgen", planMissing: "Søvnplan krever BabyEssentials 0.7.0 eller nyere.",
      // normal and full
      sleptFor: "{name} har sovet i", awakeFor: "{name} har vært våken i", statusNow: "Status nå",
      skyAria: "I dag fra midnatt til midnatt, {d} søvn", yesterdayAt: "i går", yesterday: "I går",
      planWait: "Søvnplanen er ikke klar ennå", skyNap: "Neste lur {t}", skyBed: "Legging {t}", noMoreNapsToday: "Ingen flere lurer i dag", showPlan: "Vis hele søvnplanen",
      napsLeft1: "1 lur til", napsLeft: "{n} lurer til", noMoreNaps: "Ingen flere lurer", bedAround: "legging ca. {t}", skipped: "hoppet over",
      log: "Logg", logFilter: "Vis i loggen", all: "Alle", nothingToday: "Ingen registreringer i dag", showYesterday: "Vis i går", hideYesterday: "Skjul i går", showToday: "Vis i dag", nothingDay: "Ingen registreringer denne dagen", weekRow: "{d}: {x} søvn, {n} ml på flaske. Vis i loggen",
      mixed: "blandet", formulaShort: "MME", night: "Natt", morningNap: "Morgenlur",
      add: "Legg til", addPast: "Legg til tidligere", pastSleep: "Søvn som er over", pastSleepHint: "Når babyen sovnet og våknet", pastFeed: "Flaske tidligere", pastFeedHint: "Mengde og tidspunkt",
      exportDiary: "Eksporter dagboka", choose: "Velg", prev7: "Forrige 7 dager", next7: "Neste 7 dager",
      sleepToday: "Søvn i dag", sleepAvg: "Søvn per døgn, i snitt", weekBefore: "uka før {x}", totalCol: "totalt", sleepRow: "{d}: {x} søvn totalt",
      perDay: "Per dag med flaske", ofDays: "{n} av 7 dager",
      camOn: "Kamera på", camOff: "Kamera av", camConnecting: "Kobler til …", camFailed: "Video utilgjengelig", camLarge: "Vis kameraet stort", camExit: "Lukk stor visning",
      camVolume: "Kameravolum", camMute: "Demp kameralyden", camUnmute: "Slå på kameralyden", camFlip: "Snu bildet 180°", camPercent: "{n} prosent",
      camTapSound: "Trykk for å slå på lyd igjen", camNoTrack: "Finner ikke lydspor i strømmen", camNoPlayer: "Ingen lydspiller tilgjengelig ennå",
      camHwSlider: "Bruk volumknappene og trykk på høyttaleren for lyd", camHw: "Bruk volumknappene på enheten", camSoundFail: "Kunne ikke starte lyd",
      cfgLayout: "Kort", lay_compact: "Kompakt", lay_compact_d: "Standard. Lite kort med status, tidslinje og knapper", lay_normal: "Normal", lay_normal_d: "Døgnet som en himmel, eller kamera når det er på",
      lay_full: "Full", lay_full_d: "Som normal, med logg over søvn og flasker", cfgCamera: "Kamera (valgfritt)", cfgCameraHelp: "Vises i normal og full når kameraet er på.",
      cardDesc: "Søvn og flaske i ett kort: start/stopp søvn, ny flaske, historikk og grafer.",
      err_invalid_time: "Ugyldig dato eller klokkeslett.", err_no_timezone: "Tidspunktet må ha tidssone.",
      err_time_required: "Dato og klokkeslett må fylles ut.",
      err_feed_future: "En flaske kan ikke være mer enn én time frem i tid.",
      err_sleep_future: "Søvn kan ikke starte eller slutte i fremtiden.",
      err_end_before_start: "Våknet må være etter sovnet.",
      err_too_long: "En søvnperiode kan ikke være lengre enn 48 timer.",
      err_ongoing_too_old: "En pågående søvn kan ikke ha startet for mer enn 48 timer siden.",
      err_end_required: "Velg når søvnen sluttet.", err_cannot_reopen: "En avsluttet søvnperiode må ha sluttid.",
      err_overlap: "Perioden overlapper en annen søvnperiode.", err_already_sleeping: "En søvn pågår allerede.",
      err_not_sleeping: "Det er ingen pågående søvn å stoppe.",
      err_amount_invalid: "Mengder må være hele tall mellom 0 og 1000 ml.", err_amount_zero: "Registrer minst 1 ml.",
      err_note_too_long: "Notatet er for langt.", err_not_found: "Fant ikke registreringen. Last inn historikken på nytt.",
      err_conflict: "Registreringen er endret på en annen enhet. Åpne den på nytt.",
      err_not_ready: "BabyEssentials er ikke satt opp eller laster fortsatt.",
      err_storage_error: "Kunne ikke lagre. Prøv igjen.",
      tabExport: "Eksport", expWhat: "Hva vil du eksportere?", expFeed: "Flaske", expBoth: "Flaske og søvn", expSleep: "Søvn",
      expPeriod: "Periode", exp7: "7 dager", exp30: "30 dager", expAll: "Alt", expFrom: "Fra og med", expTo: "Til og med",
      expContains: "Eksporten inneholder {x}.", expEmpty: "Ingen registreringer i denne perioden.", expAnd: " og ",
      sleep1: "1 søvnperiode", sleeps: "{n} søvnperioder",
      expBadRange: "Velg en fra-dato som er før eller lik til-datoen.", expDownload: "Last ned CSV", expCopy: "Kopier som tekst",
      expSaved: "CSV-filen er laget.", expCopied: "Kopiert. Lim inn der du vil.", expCopyFail: "Kunne ikke kopiere. Bruk «Last ned CSV».",
      expHint: "Tider er lokal tid. Søvn som krysser midnatt tas med når den overlapper perioden.",
      csvType: "Type", csvDate: "Dato", csvStart: "Start", csvEnd: "Slutt", csvDur: "Varighet (min)",
      csvBreast: "Brystmelk (ml)", csvFormula: "MME (ml)", csvTotal: "Totalt (ml)", csvNote: "Notat", csvSleep: "Søvn", csvBottle: "Flaske",
    },
    en: {
      asleep: "{name} is asleep", awake: "{name} is awake", since: "since {t}", loading: "Loading …",
      asleepShort: "Asleep", awakeShort: "Awake", sinceClock: "Since {t}", sleepWord: "sleep",
      period1Today: "1 period today", periodsToday: "{n} periods today", noSleepToday: "No sleep today",
      lastAt: "Last at {t}", noBottleToday: "No bottles today",
      showTimeline: "Show timeline", hideTimeline: "Hide timeline",
      confirmStopTitle: "Stop sleep?", confirmStopText: "{name} has slept for {d}, since {t}. The sleep ends now.",
      timelineAria: "Today on a 24-hour line: sleep and bottles", legendSleep: "Sleep", legendFeed: "Bottle",
      loadFailed: "Could not load data", noSleepYet: "No sleep registered yet",
      startSleep: "Start sleep", stopSleep: "Stop sleep", newBottle: "New bottle",
      lastBottle: "Last bottle", today: "Today", noneYet: "None yet", mlAt: "{ml} ml at {t}",
      historyAria: "History and charts. Last bottle {last}. Today {ml} ml and {sleep} of sleep",
      undo: "Undo", retry: "Try again", undone: "Undone", dismiss: "Dismiss",
      changeStart: "Change", changeStartAria: "Change when the sleep started", adjustTitle: "When did {name} fall asleep?",
      adjustText: "The sleep was registered at {t}. Choose when {name} actually fell asleep.", minEarlier: "−{n} min",
      startAt: "Fell asleep at", saveStart: "Save, asleep at {t}", startChanged: "Sleep started at {t}",
      typeAmount: "{label} in ml. Type the amount.",
      sleepStarted: "Sleep started {t}", sleepStopped: "Sleep stopped {t}", mlSaved: "{ml} ml saved",
      feedChanged: "Bottle updated", sleepAdded: "Sleep added", sleepChanged: "Sleep updated",
      feedDeleted: "Bottle deleted", sleepDeleted: "Sleep period deleted",
      editBottle: "Edit bottle", addSleep: "Add sleep", editSleep: "Edit sleep",
      back: "Back", close: "Close", sameAsLast: "Same as last: {b} + {f} ml",
      breast: "Breast milk", formula: "Formula", less: "{step} ml less {label}", more: "{step} ml more {label}",
      time: "Time", now: "Now", earlier: "Earlier", noteOpt: "Note (optional)",
      feedNotePh: "E.g. finished it", sleepNotePh: "E.g. in the pram",
      chooseAmount: "Choose amount", save: "Save {ml} ml", saveChangeMl: "Save change, {ml} ml",
      fellAsleep: "Fell asleep", wokeUp: "Woke up", emptyStill: " (empty = still asleep)",
      noOverlap: "Periods cannot overlap.", saveChange: "Save change",
      delete: "Delete", cancel: "Cancel", yesDelete: "Yes, delete",
      confirmFeed: "Delete this bottle permanently? This cannot be undone.",
      confirmSleep: "Delete this sleep period permanently? This cannot be undone.",
      history: "History", tabSleep: "Sleep", tabFeed: "Bottles", todayLong: "Today, {d}",
      prevDay: "Previous day", nextDay: "Next day", slept: "Slept",
      period1: "1 period", periods: "{n} periods", week: "This week", ongoing: "Ongoing", noNote: "No note",
      nowWord: "now", editSleepAria: "Edit sleep {a} to {b}",
      noSleepDay: "No sleep registered this day.", addPastSleep: "Add a finished sleep",
      total: "Total", bottle1: "1 bottle", bottles: "{n} bottles", last7: "Last 7 days",
      vsPrev: "{p} % vs. the week before", barAria: "{d}: {t} ml in total, {b} ml breast milk, {f} ml formula",
      prevWeek: "Previous week", nextWeek: "Next week", barHint: "Tap a bar to see that day",
      editFeedAria: "Edit bottle at {t}", feedLine: "{b} breast milk, {f} formula",
      noFeedDay: "No bottles registered this day.",
      dialToday: "Sleep today on a 24-hour clock", dialSleep: "Sleep periods on a 24-hour clock", dialFeed: "Bottles on a 24-hour clock",
      pickAmount: "Choose an amount.", validTime: "Choose a valid time.", chooseStart: "Choose when the sleep started.",
      validWake: "Choose a valid wake-up time.", chooseWake: "Choose when the sleep ended.",
      wakeAfter: "Wake-up must be after falling asleep.", noConn: "No connection to Home Assistant.",
      unknownErr: "Unknown error",
      notSetup: "BabyEssentials is not set up. Add it under Settings → Devices & services.",
      h: "h", min: "min", cfgName: "Name (optional)", cfgStep: "Step per tap", cfgPlan: "Show sleep plan",
      planTitle: "Sleep plan", legendPlan: "Planned", planTo: "Towards bedtime at {t}", planNap: "Nap", planNapNow: "Nap now", planBed: "Bedtime",
      planDone: "done", planNotReady: "The sleep plan needs at least {n} complete days in the diary ({have} so far).",
      planRec: "Recommended by {src}, {t}", planTomorrow: "Tomorrow", planMissing: "The sleep plan needs BabyEssentials 0.7.0 or newer.",
      // normal and full
      sleptFor: "{name} has slept for", awakeFor: "{name} has been awake for", statusNow: "Status now",
      skyAria: "Today from midnight to midnight, {d} of sleep", yesterdayAt: "yesterday", yesterday: "Yesterday",
      planWait: "The sleep plan is not ready yet", skyNap: "Next nap {t}", skyBed: "Bedtime {t}", noMoreNapsToday: "No more naps today", showPlan: "Show the whole sleep plan",
      napsLeft1: "1 nap left", napsLeft: "{n} naps left", noMoreNaps: "No more naps", bedAround: "bedtime around {t}", skipped: "skipped",
      log: "Log", logFilter: "Show in the log", all: "All", nothingToday: "No entries today", showYesterday: "Show yesterday", hideYesterday: "Hide yesterday", showToday: "Show today", nothingDay: "No entries this day", weekRow: "{d}: {x} of sleep, {n} ml of bottles. Show in the log",
      mixed: "mixed", formulaShort: "formula", night: "Night", morningNap: "Morning nap",
      add: "Add", addPast: "Add an earlier entry", pastSleep: "A finished sleep", pastSleepHint: "When the baby fell asleep and woke up", pastFeed: "An earlier bottle", pastFeedHint: "Amount and time",
      exportDiary: "Export the diary", choose: "Choose", prev7: "Previous 7 days", next7: "Next 7 days",
      sleepToday: "Sleep today", sleepAvg: "Sleep per day, average", weekBefore: "week before {x}", totalCol: "total", sleepRow: "{d}: {x} of sleep in total",
      perDay: "Per day with bottles", ofDays: "{n} of 7 days",
      camOn: "Camera on", camOff: "Camera off", camConnecting: "Connecting …", camFailed: "Video unavailable", camLarge: "Show the camera larger", camExit: "Close the large view",
      camVolume: "Camera volume", camMute: "Mute the camera", camUnmute: "Turn on the camera's sound", camFlip: "Rotate the picture 180°", camPercent: "{n} percent",
      camTapSound: "Tap to turn the sound on again", camNoTrack: "No sound in the stream", camNoPlayer: "No player available yet",
      camHwSlider: "Use the volume buttons, and tap the speaker for sound", camHw: "Use the volume buttons on the device", camSoundFail: "Could not start the sound",
      cfgLayout: "Card", lay_compact: "Compact", lay_compact_d: "Default. Small card with status, timeline and buttons", lay_normal: "Normal", lay_normal_d: "The day as a sky, or the camera when it is on",
      lay_full: "Full", lay_full_d: "Like normal, with a log of sleep and bottles", cfgCamera: "Camera (optional)", cfgCameraHelp: "Shown in normal and full while the camera is on.",
      cardDesc: "Sleep and bottles in one card: start/stop sleep, new bottle, history and charts.",
      err_invalid_time: "Invalid date or time.", err_no_timezone: "The time must include a time zone.",
      err_time_required: "Date and time are required.",
      err_feed_future: "A bottle cannot be more than one hour in the future.",
      err_sleep_future: "Sleep cannot start or end in the future.",
      err_end_before_start: "Wake-up must be after falling asleep.",
      err_too_long: "A single sleep period cannot exceed 48 hours.",
      err_ongoing_too_old: "An ongoing sleep cannot have started more than 48 hours ago.",
      err_end_required: "Choose when the sleep ended.", err_cannot_reopen: "A finished sleep period must keep its end time.",
      err_overlap: "The period overlaps another sleep period.", err_already_sleeping: "A sleep is already in progress.",
      err_not_sleeping: "There is no ongoing sleep to stop.",
      err_amount_invalid: "Amounts must be whole numbers between 0 and 1000 ml.", err_amount_zero: "Register at least 1 ml.",
      err_note_too_long: "The note is too long.", err_not_found: "The entry was not found. Reload the history.",
      err_conflict: "The entry was changed on another device. Open it again.",
      err_not_ready: "BabyEssentials is not set up or still loading.",
      err_storage_error: "Could not save. Try again.",
      tabExport: "Export", expWhat: "What do you want to export?", expFeed: "Bottles", expBoth: "Bottles and sleep", expSleep: "Sleep",
      expPeriod: "Period", exp7: "7 days", exp30: "30 days", expAll: "All", expFrom: "From", expTo: "To (inclusive)",
      expContains: "The export contains {x}.", expEmpty: "No entries in this period.", expAnd: " and ",
      sleep1: "1 sleep period", sleeps: "{n} sleep periods",
      expBadRange: "Choose a start date on or before the end date.", expDownload: "Download CSV", expCopy: "Copy as text",
      expSaved: "The CSV file is ready.", expCopied: "Copied. Paste it wherever you like.", expCopyFail: "Could not copy. Use \"Download CSV\".",
      expHint: "Times are local time. Sleep that crosses midnight is included when it overlaps the period.",
      csvType: "Type", csvDate: "Date", csvStart: "Start", csvEnd: "End", csvDur: "Duration (min)",
      csvBreast: "Breast milk (ml)", csvFormula: "Formula (ml)", csvTotal: "Total (ml)", csvNote: "Note", csvSleep: "Sleep", csvBottle: "Bottle",
    },
  };
  let LANG = "nb", LOCALE = "nb-NO", H12 = false;
  const langOf = (hass) => String(hass?.locale?.language || hass?.language || navigator.language || "en").toLowerCase();
  // Changes whenever the user switches language or clock format in their HA profile.
  const localeKey = (hass) => `${langOf(hass)}|${hass?.locale?.time_format || ""}`;
  const pickLang = (hass) => {
    const l = langOf(hass);
    LANG = /^(nb|no|nn)\b/.test(l) ? "nb" : "en";
    LOCALE = LANG === "nb" ? "nb-NO" : l;
    // Same rule as the Home Assistant frontend: the profile's time format wins.
    // "language" follows the HA language, "system" follows the browser/OS.
    const tf = String(hass?.locale?.time_format || "language");
    if (tf === "12") H12 = true;
    else if (tf === "24") H12 = false;
    else {
      try { H12 = new Date(2023, 0, 1, 22).toLocaleString(tf === "system" ? undefined : l).includes("10"); }
      catch (_) { H12 = false; }
    }
  };
  const t = (key, vars = {}) => String(TEXT[LANG][key] ?? TEXT.en[key] ?? key).replace(/\{(\w+)\}/g, (_, k) => vars[k] ?? "");

  /* ---------- helpers ---------- */
  const esc = (v) => String(v ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  const pad = (n) => String(n).padStart(2, "0");
  const dayKey = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  const fromKey = (k) => { const [y, m, d] = k.split("-").map(Number); return new Date(y, m - 1, d, 0, 0, 0, 0); };
  const addDays = (k, n) => { const d = fromKey(k); d.setDate(d.getDate() + n); return dayKey(d); };
  const mondayOf = (k) => addDays(k, -((fromKey(k).getDay() + 6) % 7));
  const fmt = (d, o) => new Intl.DateTimeFormat(LOCALE, o).format(d);
  const hm = (ms) => fmt(new Date(ms), { hour: H12 ? "numeric" : "2-digit", minute: "2-digit", hourCycle: H12 ? "h12" : "h23" });
  // Short hour marks for the dial and the timeline: "00 06 12 18" or "12a 6a 12p 6p".
  const hourLabel = (h) => (H12 ? `${h % 12 || 12}${h % 24 < 12 ? "a" : "p"}` : pad(h));
  const clock = (min) => { const v = Math.max(0, Math.floor(min)); return `${Math.floor(v / 60)}:${pad(v % 60)}`; };
  const dur = (min) => { const v = Math.max(0, Math.round(min)); const h = Math.floor(v / 60), m = v % 60; return h ? (m ? `${h} ${t("h")} ${m} ${t("min")}` : `${h} ${t("h")}`) : `${m} ${t("min")}`; };
  const localInput = (d) => `${dayKey(d)}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
  const errText = (e) => {
    const code = e?.code || e?.error?.code;
    if (code && TEXT.en[`err_${code}`]) return t(`err_${code}`);
    return String(e?.message || e?.error?.message || e?.error || e || t("unknownErr")).slice(0, 240);
  };
  const num = (v) => (Number.isFinite(Number(v)) ? Number(v) : 0);
  const clampMl = (v) => Math.max(0, Math.min(1000, Math.round(num(v))));
  const dayStart = (k) => fromKey(k).getTime();
  const dayEnd = (k) => fromKey(addDays(k, 1)).getTime();
  // "16.–22. nov." / "Nov 16 – 22" for a week that is not the current one.
  const spanLabel = (a, b) => {
    const o = { day: "numeric", month: "short" };
    try { return new Intl.DateTimeFormat(LOCALE, o).formatRange(fromKey(a), fromKey(b)); }
    catch (_) { return `${fmt(fromKey(a), o)} – ${fmt(fromKey(b), o)}`; }
  };

  // "2026-12-10 21:45" in local time, for the CSV export (sorts and parses everywhere).
  const stamp = (ms) => { const d = new Date(ms); return `${dayKey(d)} ${pad(d.getHours())}:${pad(d.getMinutes())}`; };
  const isDay = (k) => /^\d{4}-\d{2}-\d{2}$/.test(String(k || ""));
  // One CSV cell: quoted when needed; a leading = + - @ is neutralised so a note never runs as a spreadsheet formula.
  const cell = (v, sep) => {
    let s = String(v ?? "");
    if (/^[=+\-@\t\r]/.test(s) && !/^-?\d+$/.test(s)) s = `'${s}`;
    return /["\r\n]/.test(s) || s.includes(sep) ? `"${s.replace(/"/g, '""')}"` : s;
  };
  const TABS = ["sleep", "feed", "export"];
  const LAYOUTS = ["compact", "normal", "full"];

  const range = (r, now) => [Date.parse(r.start), r.end ? Date.parse(r.end) : now];
  const minutesIn = (records, a, b, now) => {
    let ms = 0;
    for (const r of records) { const [f, to] = range(r, now); ms += Math.max(0, Math.min(to, b) - Math.max(f, a)); }
    return ms / 60000;
  };
  const segmentsOfDay = (records, k, now) => {
    const a = dayStart(k), b = dayEnd(k), out = [];
    for (const r of records) {
      const [f, to] = range(r, now);
      if (f >= b || to <= a) continue;
      const s = Math.max(f, a), e = Math.min(to, b);
      out.push([(s - a) / 3600000, (e - a) / 3600000, !r.end]);
    }
    return out;
  };

  /* ---------- colours ---------- */
  // Bottles use a theme colour that clearly differs from the sleep colour.
  // accent-color is used when it is different enough; otherwise the most
  // different of the theme's other named colours.
  let paint = null;
  const toRgb = (value) => {
    const s = String(value || "").trim();
    if (!s) return null;
    paint = paint || document.createElement("canvas").getContext("2d");
    paint.fillStyle = "#010203";
    paint.fillStyle = s;
    const out = paint.fillStyle;
    if (out === "#010203") return null; // not a colour the browser understands
    if (out[0] === "#") return [1, 3, 5].map((i) => parseInt(out.slice(i, i + 2), 16));
    const m = out.match(/rgba?\(([^)]+)\)/);
    return m ? m[1].split(",").slice(0, 3).map((x) => Number(x)) : null;
  };
  const hsl = ([r, g, b]) => {
    r /= 255; g /= 255; b /= 255;
    const max = Math.max(r, g, b), min = Math.min(r, g, b), l = (max + min) / 2, d = max - min;
    if (!d) return [0, 0, l];
    let h = max === r ? ((g - b) / d) % 6 : max === g ? (b - r) / d + 2 : (r - g) / d + 4;
    h *= 60; if (h < 0) h += 360;
    return [h, d / (1 - Math.abs(2 * l - 1)), l];
  };
  // 0 = looks the same, 1 = opposite hues (or very different lightness).
  const colourGap = (a, b) => {
    const A = hsl(a), B = hsl(b);
    const dh = Math.abs(A[0] - B[0]) % 360;
    const hue = A[1] > 0.2 && B[1] > 0.2 ? Math.min(dh, 360 - dh) / 180 : 0;
    return Math.max(hue, Math.abs(A[2] - B[2]) * 1.6);
  };
  const FEED_CANDIDATES = ["--accent-color", "--amber-color", "--orange-color", "--yellow-color", "--warning-color",
    "--deep-orange-color", "--blue-color", "--light-blue-color", "--cyan-color", "--teal-color", "--green-color",
    "--indigo-color", "--purple-color", "--pink-color", "--red-color"];
  const pickFeedColour = (el) => {
    const cs = getComputedStyle(el);
    if (cs.getPropertyValue("--babyes-feed-color").trim()) return ""; // the theme chose one explicitly
    const sleep = toRgb(cs.getPropertyValue("--babyes-sleep-color")) || toRgb(cs.getPropertyValue("--primary-color"));
    if (!sleep) return "";
    let best = null;
    FEED_CANDIDATES.forEach((name, i) => {
      const raw = cs.getPropertyValue(name).trim();
      const rgb = toRgb(raw);
      if (!rgb || hsl(rgb)[1] < 0.25) return;
      const gap = colourGap(sleep, rgb);
      const score = i === 0 && gap >= 0.33 ? 9 : gap - i * 0.01; // a clearly different accent always wins
      if (!best || score > best.score) best = { raw, score };
    });
    return best ? best.raw : "";
  };
  // Moonlight while asleep: a night sky made from the theme's sleep colour,
  // darkened just enough that the pale moon on it has at least 4.5:1 contrast,
  // and a moon tinted slightly towards the same colour.
  const lum = ([r, g, b]) => {
    const f = (c) => { c /= 255; return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; };
    return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
  };
  const contrast = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
  const mix = (a, b, w) => a.map((v, i) => Math.round(v * (1 - w) + b[i] * w));
  const hex = (c) => `#${c.map((v) => v.toString(16).padStart(2, "0")).join("")}`;
  const pickNightColours = (el) => {
    const cs = getComputedStyle(el);
    const sleep = toRgb(cs.getPropertyValue("--be-sleep")) || [3, 169, 244];
    const moon = mix([255, 247, 222], sleep, 0.12);
    const deep = [10, 14, 30];
    let sky = sleep;
    for (let w = 0.25; w <= 1; w += 0.05) { sky = mix(sleep, deep, w); if (contrast(moon, sky) >= 4.5) break; }
    const vars = { "--be-night-sky": hex(sky), "--be-moon": hex(moon) };
    return { key: `${vars["--be-night-sky"]}|${vars["--be-moon"]}`, vars };
  };
  // Formula gets its own theme colour, as far as possible from both the
  // breast-milk colour and the sleep colour, so the two never look alike.
  const pickFormulaColour = (el) => {
    const cs = getComputedStyle(el);
    if (cs.getPropertyValue("--babyes-formula-color").trim()) return "";
    const milk = toRgb(cs.getPropertyValue("--be-milk"));
    if (!milk) return "";
    const sleep = toRgb(cs.getPropertyValue("--be-sleep"));
    let best = null;
    FEED_CANDIDATES.forEach((name, i) => {
      const raw = cs.getPropertyValue(name).trim();
      const rgb = toRgb(raw);
      if (!rgb || hsl(rgb)[1] < 0.25) return;
      const gap = Math.min(colourGap(milk, rgb), sleep ? colourGap(sleep, rgb) * 1.15 : 1);
      const score = gap - i * 0.005;
      if (!best || score > best.score) best = { raw, score, gap };
    });
    return best && best.gap >= 0.2 ? best.raw : "";
  };

  /* ---------- 24 h dial ---------- */
  const pt = (c, h, r) => { const a = (h / 24) * Math.PI * 2; return [c + r * Math.sin(a), c - r * Math.cos(a)]; };
  const arc = (c, a, b, r) => {
    if (b - a < 0.05) b = a + 0.05;
    if (b - a > 23.98) b = a + 23.98;
    const p = pt(c, a, r), q = pt(c, b, r);
    return `M${p[0].toFixed(2)} ${p[1].toFixed(2)}A${r} ${r} 0 ${b - a > 12 ? 1 : 0} 1 ${q[0].toFixed(2)} ${q[1].toFixed(2)}`;
  };
  function dial({ size, view = 280, r = 108, width = 20, segs = [], marks = [], planned = [], bed = null, hand = null, ticks = true, labels = true, track, segColor, handColor, label }) {
    const c = view / 2;
    let s = `<svg width="${size}" height="${size}" viewBox="0 0 ${view} ${view}" role="img" aria-label="${esc(label)}">`;
    s += `<circle cx="${c}" cy="${c}" r="${r}" fill="none" stroke="${track}" stroke-width="${width}"/>`;
    if (ticks) for (let h = 0; h < 24; h++) {
      const major = h % 6 === 0, a = pt(c, h, r - width / 2 - (major ? 16 : 12)), b = pt(c, h, r - width / 2 - 6);
      s += `<line x1="${a[0].toFixed(1)}" y1="${a[1].toFixed(1)}" x2="${b[0].toFixed(1)}" y2="${b[1].toFixed(1)}" stroke="var(--be-line)" stroke-width="${major ? 2 : 1.2}" stroke-linecap="round"/>`;
    }
    for (const [a, b, live] of segs) s += `<path d="${arc(c, a, b, r)}" fill="none" stroke="${segColor}" stroke-width="${width}" stroke-linecap="round"${live ? ' opacity=".55"' : ""}/>`;
    // Recommended naps still to come: dashed, on the same ring; bedtime as a short bar across it.
    for (const [a, b] of planned) s += `<path d="${arc(c, a, b, r)}" fill="none" stroke="${segColor}" stroke-width="${(width * 0.5).toFixed(1)}" stroke-dasharray="5 4" stroke-linecap="butt" opacity=".9"/>`;
    if (bed !== null) {
      const a = pt(c, bed, r - width / 2 - 2), b = pt(c, bed, r + width / 2 + 2);
      s += `<line x1="${a[0].toFixed(1)}" y1="${a[1].toFixed(1)}" x2="${b[0].toFixed(1)}" y2="${b[1].toFixed(1)}" stroke="var(--be-sleep-ink)" stroke-width="4" stroke-linecap="round"/>`;
    }
    for (const m of marks) {
      const L = Math.max(10, m.total / 4), r0 = r - L / 2, rm = r0 + L * (m.total ? m.breast / m.total : 0), r1 = r + L / 2;
      const A = pt(c, m.h, r0), M = pt(c, m.h, rm), B = pt(c, m.h, r1);
      if (m.breast) s += `<line x1="${A[0].toFixed(1)}" y1="${A[1].toFixed(1)}" x2="${M[0].toFixed(1)}" y2="${M[1].toFixed(1)}" stroke="var(--be-milk)" stroke-width="11" stroke-linecap="round"/>`;
      if (m.formula) s += `<line x1="${M[0].toFixed(1)}" y1="${M[1].toFixed(1)}" x2="${B[0].toFixed(1)}" y2="${B[1].toFixed(1)}" stroke="var(--be-formula)" stroke-width="11" stroke-linecap="round"/>`;
    }
    if (hand !== null) {
      const a = pt(c, hand, r - width / 2 - 12), b = pt(c, hand, r + width / 2 + 2);
      s += `<line x1="${a[0].toFixed(1)}" y1="${a[1].toFixed(1)}" x2="${b[0].toFixed(1)}" y2="${b[1].toFixed(1)}" stroke="${handColor}" stroke-width="${view > 200 ? 3 : 5}" stroke-linecap="round"/>`;
    }
    if (labels) for (const h of [0, 6, 12, 18]) {
      const p = pt(c, h, r + width / 2 + 13);
      s += `<text x="${p[0].toFixed(1)}" y="${p[1].toFixed(1)}" text-anchor="middle" dominant-baseline="middle" font-size="13" fill="var(--be-muted)">${esc(hourLabel(h))}</text>`;
    }
    return s + "</svg>";
  }

  const ICON = {
    stop: "M7 7h10v10H7z",
    moon: "M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z",
    plus: "M12 5v14M5 12h14",
    minus: "M5 12h14",
    close: "M6 6l12 12M18 6 6 18",
    check: "M20 6 9 17l-5-5",
    left: "m15 18-6-6 6-6",
    right: "m9 18 6-6-6-6",
    pencil: "M4 20h4L19 9a2.8 2.8 0 0 0-4-4L4 16z",
    sun: "M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M6.3 17.7l-1.4 1.4M19.1 4.9l-1.4 1.4",
    bottle: "M8 2h8M9 2v2.8a4 4 0 0 1-.7 2.2l-.6.9A4 4 0 0 0 7 10.2V20a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2v-9.8a4 4 0 0 0-.7-2.3l-.6-.9A4 4 0 0 1 15 4.8V2M7 15h10",
    down: "m6 9 6 6 6-6",
  };
  const icon = (n, size = 20) => `<svg class="ico" width="${size}" height="${size}" viewBox="0 0 24 24" aria-hidden="true"><path d="${ICON[n]}"/></svg>`;

  /* ---------- styles ---------- */
  const CSS = `
  :host{display:block;
    /* All colours come from the active Home Assistant theme (light and dark).
       babyes-* variables in a theme can override them. */
    --be-card:var(--babyes-card-color,var(--ha-card-background,var(--card-background-color,#fff)));
    --be-ink:var(--primary-text-color,#212121);--be-muted:var(--secondary-text-color,#727272);
    --be-line:var(--divider-color,rgba(0,0,0,.12));
    --be-sleep:var(--babyes-sleep-color,var(--primary-color,#03a9f4));
    /* --be-feed-auto: a theme colour picked in JS to differ clearly from the sleep colour */
    --be-feed:var(--babyes-feed-color,var(--be-feed-auto,var(--accent-color,#ff9800)));
    --be-sleep-ink:color-mix(in srgb,var(--be-sleep) 72%,var(--be-ink));
    --be-feed-ink:color-mix(in srgb,var(--be-feed) 62%,var(--be-ink));
    --be-milk:var(--babyes-milk-color,var(--be-feed));
    /* --be-formula-auto: a second theme colour picked in JS, far from both milk and sleep */
    --be-formula:var(--babyes-formula-color,var(--be-formula-auto,color-mix(in srgb,var(--be-feed) 50%,var(--be-ink))));
    --be-soft:color-mix(in srgb,var(--be-ink) 5%,var(--be-card));
    --be-sheet:var(--primary-background-color,#fafafa);--be-section:var(--be-card);
    --be-field:color-mix(in srgb,var(--be-ink) 7%,var(--be-section));
    --be-accent:var(--primary-color,#03a9f4);--be-on-accent:var(--text-primary-color,#fff);
    --be-ok:color-mix(in srgb,var(--success-color,#43a047) 18%,var(--be-card));--be-ok-ink:var(--be-ink);
    --be-danger:var(--error-color,#db4437);
    font-variant-numeric:tabular-nums}
  *{box-sizing:border-box}
  button{font:inherit;color:inherit;cursor:pointer;-webkit-tap-highlight-color:transparent}
  button:disabled{cursor:default;opacity:.45}
  button:focus-visible,input:focus-visible,textarea:focus-visible{outline:2px solid var(--be-accent);outline-offset:2px}
  .ico{fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round;flex:none}
  /* card: background, border, radius and shadow come from ha-card / the theme */
  ha-card.be{overflow:hidden;color:var(--be-ink)}
  .top{padding:12px 14px 0;display:flex;flex-direction:column}
  .slot{margin-top:10px}
  .head{display:flex;justify-content:space-between;align-items:flex-start;gap:12px}
  .state{display:flex;flex-direction:column;min-width:0}
  .eyebrow{font-size:12px;line-height:16px;letter-spacing:.06em;text-transform:uppercase;font-weight:600;color:var(--be-sleep-ink);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
  .headline{margin:0;font-size:22px;line-height:1.2;font-weight:600;letter-spacing:-.01em}
  .sub{font-size:14px;color:var(--be-muted)}
  .badge{position:relative;width:40px;height:40px;flex:none;border-radius:50%;display:grid;place-items:center;background:color-mix(in srgb,var(--be-sleep) 14%,var(--be-card));color:var(--be-sleep-ink)}
  /* asleep: a lit moon on a night sky in the theme's sleep colour, a slow breathing glow
     and two twinkling stars, so it reads at a glance without any text */
  .top{position:relative}
  .top>*{position:relative}
  .top.night::before{content:"";position:absolute;top:-60px;right:-60px;width:220px;height:200px;border-radius:50%;pointer-events:none;
    background:radial-gradient(closest-side,color-mix(in srgb,var(--be-sleep) 24%,transparent),transparent);animation:be-glow 4s ease-in-out infinite;animation-delay:var(--be-phase,0s)}
  .badge.night{width:44px;height:44px;margin:-2px -2px 0 0;background:radial-gradient(circle at 35% 30%,color-mix(in srgb,var(--be-night-sky) 80%,var(--be-moon)),var(--be-night-sky) 70%);color:var(--be-moon);
    box-shadow:0 0 0 3px color-mix(in srgb,var(--be-sleep) 22%,transparent),0 0 18px 3px color-mix(in srgb,var(--be-sleep) 45%,transparent);animation:be-halo 4s ease-in-out infinite;animation-delay:var(--be-phase,0s)}
  .badge.night .ico{fill:currentColor;stroke:currentColor;filter:drop-shadow(0 0 4px color-mix(in srgb,var(--be-moon) 70%,transparent))}
  .badge.night i{position:absolute;width:3px;height:3px;border-radius:50%;background:var(--be-moon);animation:be-twinkle 2.6s ease-in-out infinite}
  .badge.night i:nth-of-type(1){top:9px;right:9px;animation-delay:calc(var(--be-phase,0s) * .65)}
  .badge.night i:nth-of-type(2){bottom:10px;left:10px;width:2px;height:2px;animation-delay:calc(var(--be-phase,0s) * .65 - 1.3s)}
  @keyframes be-halo{0%,100%{box-shadow:0 0 0 3px color-mix(in srgb,var(--be-sleep) 18%,transparent),0 0 12px 2px color-mix(in srgb,var(--be-sleep) 32%,transparent)}
    50%{box-shadow:0 0 0 5px color-mix(in srgb,var(--be-sleep) 26%,transparent),0 0 26px 6px color-mix(in srgb,var(--be-sleep) 55%,transparent)}}
  @keyframes be-glow{0%,100%{opacity:.65}50%{opacity:1}}
  @keyframes be-twinkle{0%,100%{opacity:.25;transform:scale(.7)}50%{opacity:1;transform:scale(1)}}
  .strip{width:100%;min-height:48px;display:flex;align-items:center;gap:8px;padding:6px 6px 6px 12px;border:0;border-radius:12px;background:var(--be-soft);text-align:left;transition:background-color .15s ease}
  .strip:hover{background:color-mix(in srgb,var(--be-ink) 8%,var(--be-card))}
  .halves{flex:1;min-width:0;display:grid;grid-template-columns:repeat(2,minmax(0,1fr))}
  .half{min-width:0;display:flex;flex-direction:column;gap:2px}
  .half:first-child{padding-right:12px}
  .half+.half{padding-left:12px;border-left:1px solid var(--be-line)}
  .half .v{font-size:14px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
  .half .v strong{font-weight:600}
  .half .s{font-size:13px;color:var(--be-muted);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
  .half .s b{color:var(--be-feed-ink);font-weight:600}
  .strip>.ico{color:var(--be-muted)}
  .toast{min-height:48px;display:flex;align-items:center;gap:8px;padding:0 4px 0 14px;border-radius:12px;background:var(--be-ok);color:var(--be-ok-ink);font-size:14px;font-weight:600;animation:be-pop .28s ease}
  .toast.err{background:color-mix(in srgb,var(--be-danger) 16%,var(--be-card))}
  .toast span{flex:1;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
  .toast button{min-height:40px;padding:0 10px;border:0;border-radius:10px;background:transparent;color:inherit;font-size:14px;font-weight:700;text-decoration:underline;flex:none}
  .toast button:hover{background:color-mix(in srgb,var(--be-ink) 8%,transparent)}
  .toast button.x{width:40px;padding:0;display:grid;place-items:center;text-decoration:none}
  .toast button.x .ico{stroke-width:2.2}
  .tl-toggle{align-self:flex-end;min-height:36px;margin:0 -6px 0 0;padding:0 6px;border:0;border-radius:8px;background:none;color:var(--be-sleep-ink);font-size:13px;font-weight:600;display:flex;align-items:center;gap:2px}
  .tl-toggle .ico{transition:transform .28s ease}
  .tl-toggle[aria-expanded=true] .ico{transform:rotate(180deg)}
  .tl-wrap{display:grid;grid-template-rows:0fr;transition:grid-template-rows .34s cubic-bezier(.2,.8,.2,1)}
  .tl-wrap.open{grid-template-rows:1fr}
  .tl-wrap>div{overflow:hidden;min-height:0}
  .tl{display:flex;flex-direction:column;gap:4px;padding:2px 0 4px;opacity:0;transform:translateY(-4px);transition:opacity .2s ease,transform .3s ease}
  .tl-wrap.open .tl{opacity:1;transform:none;transition-delay:.08s}
  .track{position:relative;height:22px;margin:3px 0}
  .track .bg{position:absolute;inset:0;border-radius:8px;background:var(--be-soft);overflow:hidden}
  .track i{position:absolute;top:0;bottom:0;border-radius:6px;background:var(--be-sleep)}
  .track i.live{opacity:.6;border-radius:6px 0 0 6px}
  /* bottle ticks: taller than the track, with a ring in the card colour so they stand out on sleep blocks */
  .track b{position:absolute;top:-4px;bottom:-4px;width:6px;margin-left:-3px;border-radius:3px;background:var(--be-feed);box-shadow:0 0 0 2px var(--be-card)}
  .track u{position:absolute;top:-2px;bottom:-2px;width:2px;margin-left:-1px;border-radius:1px;background:var(--be-ink)}
  .hours{display:flex;justify-content:space-between;font-size:11px;color:var(--be-muted)}
  .legend{display:flex;gap:16px;font-size:13px;color:var(--be-muted)}
  .legend span{display:flex;align-items:center;gap:6px}
  .legend i{width:10px;height:10px;border-radius:3px;background:var(--be-sleep)}
  .legend b{width:6px;height:14px;border-radius:3px;background:var(--be-feed)}
  .plan{padding:10px 0 4px;margin-top:6px;border-top:1px solid var(--be-line);display:grid;gap:6px}
  .dialkey{display:flex;justify-content:center;gap:16px;margin-top:8px;font-size:13px;color:var(--be-muted)}
  .dialkey span{display:flex;align-items:center;gap:6px}
  .dialkey em{width:16px;height:0;border-top:3px dashed var(--be-sleep)}
  .dialkey s{width:4px;height:12px;border-radius:2px;background:var(--be-sleep-ink)}
  .track em{position:absolute;top:2px;bottom:2px;border-radius:5px;border:1.5px dashed var(--be-sleep);box-sizing:border-box}
  .track s{position:absolute;top:0;bottom:0;width:3px;margin-left:-1.5px;border-radius:2px;background:var(--be-sleep-ink)}
  .legend em{width:12px;height:10px;border-radius:3px;border:1.5px dashed var(--be-sleep);box-sizing:border-box}
  .plan-h{display:flex;justify-content:space-between;align-items:baseline;gap:8px}
  .plan-h b{font-size:15px}.plan-h span,.plan .note,.plan .msg{font-size:13px;color:var(--be-muted)}
  .plan ol{list-style:none;margin:0;padding:0}
  .plan li{display:flex;align-items:center;gap:10px;min-height:36px;font-size:14px}
  .plan li i{width:10px;height:10px;border-radius:50%;border:2px solid var(--be-sleep);box-sizing:border-box;flex:none}
  .plan li.ongoing i,.plan li.done i{background:var(--be-sleep)}.plan li.done,.plan li.missed{color:var(--be-muted)}
  .plan li.bed i{width:12px;height:12px;background:var(--be-sleep-ink);border-color:var(--be-sleep-ink)}
  .plan li span{flex:1}.plan li time{font-variant-numeric:tabular-nums;font-weight:600}
  .actions{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));margin-top:4px;border-top:1px solid var(--be-line)}
  .act{min-height:44px;border:0;background:none;display:flex;align-items:center;justify-content:center;gap:8px;font-size:14px;font-weight:600;transition:background-color .15s ease}
  .act:hover{background:var(--be-soft)}
  .act:active{background:color-mix(in srgb,var(--be-ink) 9%,var(--be-card))}
  .act.sleep{color:var(--be-sleep-ink)}
  .act.feed{color:var(--be-feed-ink);border-left:1px solid var(--be-line)}
  .msg{font-size:14px;color:var(--be-muted)}
  /* bottom sheet */
  dialog.sheet{position:fixed;inset:auto 0 0 0;margin:0 auto;width:min(560px,100vw);max-width:100vw;max-height:92dvh;padding:0;border:0;border-radius:28px 28px 0 0;background:var(--be-sheet);color:var(--be-ink);overflow:hidden}
  dialog.sheet::backdrop{background:rgba(20,20,24,.45)}
  .sheet-in{display:flex;flex-direction:column;max-height:92dvh}
  .sheet-top{padding:10px 16px 12px;display:flex;flex-direction:column;gap:12px;touch-action:none;cursor:grab}
  .sheet-top button{cursor:pointer}
  dialog.sheet.dragging{animation:none;cursor:grabbing}
  dialog.sheet.dragout::backdrop{animation:be-fade-out .22s ease forwards}
  .grab{align-self:center;width:40px;height:5px;border-radius:3px;background:var(--be-line)}
  .titlebar{display:flex;justify-content:space-between;align-items:center;gap:8px}
  .titlebar h2{margin:0;font-size:22px;font-weight:700}
  .round{width:44px;height:44px;border:0;border-radius:50%;background:var(--be-section);display:grid;place-items:center;flex:none}
  .scroll{overflow-y:auto;overscroll-behavior:contain;padding:0 16px calc(24px + env(safe-area-inset-bottom));display:flex;flex-direction:column;gap:12px}
  .section{padding:16px;border-radius:24px;background:var(--be-section);display:flex;flex-direction:column;gap:12px}
  .section.bare{background:transparent;padding:0}
  .list{padding:4px 16px}
  .seg{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:4px;padding:4px;border-radius:999px;background:var(--be-field)}
  .seg button{min-height:42px;border:0;border-radius:999px;background:transparent;color:var(--be-muted);font-size:15px;font-weight:600}
  .seg button[aria-selected=true],.seg button[aria-pressed=true]{background:var(--be-section);color:var(--be-ink);box-shadow:0 1px 3px rgba(0,0,0,.12)}
  .seg.three{grid-template-columns:repeat(3,minmax(0,1fr))}
  .seg.small button{min-height:46px;padding:4px 6px;font-size:14px;line-height:1.15}
  .seg.inline{display:inline-grid;grid-template-columns:auto auto}
  .seg.inline button{padding:0 16px}
  .nav{display:flex;align-items:center;justify-content:space-between}
  .nav strong{font-size:15px}
  .nav .round{background:transparent}
  .chip{align-self:flex-start;min-height:40px;padding:0 14px;border:1px solid var(--be-line);border-radius:999px;background:transparent;font-size:14px;font-weight:600}
  .stepper{display:flex;align-items:center;gap:8px;padding:6px 6px 6px 18px;border-radius:999px}
  .stepper.milk{background:color-mix(in srgb,var(--be-milk) 18%,var(--be-section))}
  .stepper.formula{background:color-mix(in srgb,var(--be-formula) 20%,var(--be-section))}
  .stepper .name{flex:1;min-width:0;font-size:17px;font-weight:600;display:flex;align-items:center;gap:8px}
  .stepper .name::before{content:"";width:10px;height:10px;border-radius:50%;flex:none;background:var(--be-milk)}
  .stepper.formula .name::before{background:var(--be-formula)}
  .t-milk span::before,.t-formula span::before{content:"";display:inline-block;width:8px;height:8px;margin-right:6px;border-radius:50%;background:var(--be-milk)}
  .t-formula span::before{background:var(--be-formula)}
  .stepper .val{width:96px;display:flex;align-items:baseline;justify-content:center;gap:3px;font-size:24px;font-weight:700}.stepper .val small{font-size:14px;font-weight:500}
  /* the number is a field: tap it to type an amount */
  .stepper .val input{width:3.4ch;min-width:0;padding:2px 0;border:0;border-bottom:2px dashed color-mix(in srgb,var(--be-ink) 28%,transparent);border-radius:0;background:transparent;color:inherit;font:inherit;text-align:center;font-variant-numeric:tabular-nums;cursor:text;-moz-appearance:textfield}
  .stepper .val input:focus{outline:none;border-bottom-style:solid;border-bottom-color:var(--be-accent)}
  .stepper .val input::-webkit-inner-spin-button,.stepper .val input::-webkit-outer-spin-button{-webkit-appearance:none;margin:0}
  .chips{display:flex;flex-wrap:wrap;gap:8px}
  .chips .chip{align-self:auto}
  .chip[aria-pressed=true]{border-color:var(--be-accent);background:color-mix(in srgb,var(--be-accent) 14%,var(--be-section));color:var(--be-ink)}
  .field input[type=time]{max-width:180px;font-size:20px;font-weight:600}
  .stepper button{width:48px;height:48px;border:0;border-radius:50%;background:var(--be-section);display:grid;place-items:center}
  .row{display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap}
  label.field{display:flex;flex-direction:column;gap:6px;font-size:14px;color:var(--be-muted)}
  .field input{min-height:48px;padding:10px 14px;border:1px solid var(--be-line);border-radius:14px;background:var(--be-section);color:var(--be-ink);font:inherit;font-size:16px;width:100%}
  .save{min-height:56px;border:0;border-radius:999px;background:var(--be-accent);color:var(--be-on-accent);font-size:17px;font-weight:700;transition:transform .12s ease}
  .save:active:not(:disabled){transform:scale(.98)}
  .danger{min-height:52px;border:1px solid var(--be-danger);border-radius:999px;background:transparent;color:var(--be-danger);font-size:16px;font-weight:600}
  .ghost{min-height:48px;border:0;border-radius:999px;background:var(--be-field);font-size:15px;font-weight:600}
  .error{padding:12px 14px;border-radius:14px;background:color-mix(in srgb,var(--be-danger) 14%,var(--be-section));color:var(--be-ink);font-size:14px}
  .dialwrap{position:relative;width:220px;height:220px;align-self:center}
  .dialmid{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center}
  .dialmid span{font-size:13px;color:var(--be-muted)}.dialmid strong{font-size:26px}
  .totals{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:6px;text-align:center}
  .totals div{padding:10px 4px;border-radius:16px}.totals span{display:block;font-size:13px;color:var(--be-muted)}.totals strong{font-size:18px}
  .t-milk{background:color-mix(in srgb,var(--be-milk) 18%,var(--be-section))}.t-formula{background:color-mix(in srgb,var(--be-formula) 20%,var(--be-section))}
  .hdr{display:flex;justify-content:space-between;align-items:baseline;gap:8px}.hdr h3{margin:0;font-size:16px;font-weight:700}.hdr span{font-size:14px;color:var(--be-muted)}
  .week{display:grid;grid-template-columns:34px minmax(0,1fr) 74px;align-items:center;gap:8px;min-height:26px}
  .week .d{font-size:13px;color:var(--be-muted)}.week .d.today{color:var(--be-ink);font-weight:700}
  .week .bar{position:relative;height:12px;border-radius:6px;background:var(--be-field);overflow:hidden}
  .week .bar i{position:absolute;top:0;bottom:0;border-radius:6px;background:var(--be-sleep)}
  .week .t{font-size:13px;text-align:right;color:var(--be-muted)}
  .bars{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:8px;align-items:end;height:130px;border-bottom:1px solid var(--be-line)}
  .bars .b{height:100%;display:flex;flex-direction:column;justify-content:flex-end;align-items:center;gap:6px}
  .bars .stack{width:min(100%,26px);display:flex;flex-direction:column;border-radius:6px 6px 2px 2px;overflow:hidden}
  .bars .stack i{display:block}
  .bars .lab{font-size:12px;color:var(--be-muted)}.bars .lab.today{color:var(--be-ink);font-weight:700}
  /* each bar is a button: tap it to see that day's total, breast milk and formula */
  .bars button.b{padding:0;border:0;border-radius:8px;background:none}
  .bars .stack{transition:opacity .2s ease}
  .bars.picking .b:not([aria-pressed=true]) .stack{opacity:.4}
  .bars .b[aria-pressed=true] .lab{color:var(--be-ink);font-weight:700}
  .pick{display:flex;flex-direction:column;gap:8px;animation:be-pop .22s ease}
  .pick .hdr h3::first-letter{text-transform:uppercase}
  .totals.three{grid-template-columns:repeat(3,minmax(0,1fr))}
  .t-total{background:var(--be-field)}
  .hint{margin:0;font-size:13px;text-align:center;color:var(--be-muted)}
  /* week header with arrows to browse earlier weeks */
  .wnav{display:flex;align-items:center;gap:4px;margin:-6px -8px 0}
  .wnav .round{width:40px;height:40px;background:transparent}
  .wnav .mid{flex:1;min-width:0;display:flex;flex-direction:column;align-items:center;text-align:center}
  .wnav h3{margin:0;font-size:16px;font-weight:700}
  .wnav span{font-size:13px;color:var(--be-muted)}
  .item{width:100%;min-height:58px;display:flex;align-items:center;gap:10px;padding:0;border:0;border-top:1px solid var(--be-line);background:transparent;text-align:left}
  .item:first-child{border-top:0}
  .item .tm{width:48px;font-size:15px;color:var(--be-muted)}
  .item .main{flex:1;min-width:0;display:flex;flex-direction:column}
  .item .main span{font-size:13px;color:var(--be-muted);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
  .item .main strong{font-size:16px;font-weight:600}
  .item .dur{font-size:16px;font-weight:600}
  .item .ico{color:var(--be-muted)}
  .add-row{width:100%;min-height:52px;border:0;border-top:1px solid var(--be-line);background:transparent;color:var(--be-sleep-ink);font-size:15px;font-weight:600}
  .exp h3{margin:0;font-size:16px;font-weight:700}
  .exp .dates{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}
  .exp .dates input{min-width:0;padding:10px}
  .exp .sum{margin:0;font-size:15px;color:var(--be-ink)}
  .exp .ok{padding:12px 14px;border-radius:14px;background:var(--be-ok);color:var(--be-ok-ink);font-size:14px;font-weight:600}
  .exp .btns{display:flex;flex-direction:column;gap:8px}
  .empty{padding:18px 4px;text-align:center;font-size:14px;color:var(--be-muted)}
  /* motion: the sheet slides up, its content rises in a short stagger, and it slides down when closed */
  @keyframes be-pop{from{opacity:0;transform:translateY(4px)}to{opacity:1;transform:none}}
  @keyframes be-sheet-in{from{transform:translateY(100%)}to{transform:none}}
  @keyframes be-sheet-out{from{transform:none}to{transform:translateY(100%)}}
  @keyframes be-fade-in{from{opacity:0}to{opacity:1}}
  @keyframes be-fade-out{from{opacity:1}to{opacity:0}}
  @keyframes be-rise{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:none}}
  @keyframes be-bump{0%{transform:scale(1)}40%{transform:scale(1.14)}100%{transform:scale(1)}}
  dialog.sheet[open]{animation:be-sheet-in .44s cubic-bezier(.32,.72,0,1)}
  dialog.sheet[open]::backdrop{animation:be-fade-in .3s ease}
  dialog.sheet.closing{animation:be-sheet-out .26s cubic-bezier(.4,0,1,1) forwards}
  dialog.sheet.closing::backdrop{animation:be-fade-out .26s ease forwards}
  .intro .scroll>*,.intro .section.bare>*{animation:be-rise .42s cubic-bezier(.2,.8,.2,1) both}
  .intro .scroll>*:nth-child(1),.intro .section.bare>*:nth-child(1){animation-delay:.08s}
  .intro .scroll>*:nth-child(2),.intro .section.bare>*:nth-child(2){animation-delay:.12s}
  .intro .scroll>*:nth-child(3),.intro .section.bare>*:nth-child(3){animation-delay:.16s}
  .intro .section.bare>*:nth-child(4){animation-delay:.2s}
  .intro .section.bare>*:nth-child(n+5){animation-delay:.24s}
  .swap .scroll{animation:be-fade-in .22s ease}
  /* switching between Sleep and Bottles slides in from the side it came from */
  @keyframes be-from-right{from{opacity:0;transform:translateX(40px)}to{opacity:1;transform:none}}
  @keyframes be-from-left{from{opacity:0;transform:translateX(-40px)}to{opacity:1;transform:none}}
  .swipe-next .scroll{animation:be-from-right .3s cubic-bezier(.2,.8,.2,1)}
  .swipe-prev .scroll{animation:be-from-left .3s cubic-bezier(.2,.8,.2,1)}
  .stepper .val.bump{animation:be-bump .18s ease}
  @media (prefers-reduced-motion:reduce){*,*::backdrop{animation:none!important;transition:none!important}}
  `;

  class BabyEssentialsCard extends HTMLElement {
    constructor() {
      super();
      this.attachShadow({ mode: "open" });
      this._config = { name: "", step: 5, layout: "compact" };
      this._hass = null;
      this._backendName = "";
      this._sleep = [];
      this._feeds = [];
      this._loaded = false;
      this._loadErr = "";
      this._busy = false;
      this._toast = null;
      this._toastTimer = null;
      this._pane = null;
      this._form = null;
      this._tab = "sleep";
      this._view = dayKey(new Date());
      this._wk = this._view;   // the day the week overview / 7-day chart is anchored to
      this._pick = null;       // the bottle bar tapped in the 7-day chart
      this._exp = null;        // export choices: { kind, from, to, msg, err }
      this._unsub = null;
      this._started = false;
      this._gen = 0;
      this._tick = null;
      this._localeKey = "";
      this._bump = "";
      this._closeTimer = null;
      this._introTimer = null;
      let tl = false;
      try { tl = localStorage.getItem("babyes-card-timeline") === "1"; } catch (_) { /* private mode */ }
      this._timeline = tl;

      this.shadowRoot.innerHTML = `<style>${CSS}</style><style id="sky" media="not all">${SKY_CSS}</style><div id="card"></div><dialog class="sheet" id="sheet"></dialog>`;
      this._cardEl = this.shadowRoot.getElementById("card");
      this._sheet = this.shadowRoot.getElementById("sheet");
      this.shadowRoot.addEventListener("click", (e) => this._onClick(e));
      this.shadowRoot.addEventListener("input", (e) => this._onInput(e));
      this.shadowRoot.addEventListener("focusin", (e) => this._onFocus(e));
      this.shadowRoot.addEventListener("change", (e) => this._onChange(e));
      // Enter in an amount field closes the keyboard instead of doing nothing.
      this.shadowRoot.addEventListener("keydown", (e) => { if (e.key === "Enter" && e.target?.dataset?.ml) e.target.blur(); });
      this._sheet.addEventListener("close", () => {
        if (this._sheet.open) return; // opened again before the event arrived
        clearTimeout(this._closeTimer); clearTimeout(this._introTimer);
        this._sheet.classList.remove("closing", "intro", "swap", "swipe-next", "swipe-prev", "dragging", "dragout");
        this._sheet.style.transform = ""; this._sheet.style.transition = "";
        this._pane = null; this._form = null; this._sheet.innerHTML = "";
      });
      this._initSwipe();
      // Escape and a tap on the dimmed backdrop close with the slide-down animation.
      this._sheet.addEventListener("cancel", (e) => { e.preventDefault(); this._closeSheet(); });
      this._sheet.addEventListener("click", (e) => { if (e.target === this._sheet) this._closeSheet(); });
    }

    // Swipe the sheet down to close it: from the handle and title anywhere,
    // and from the content when it is scrolled to the top.
    // In the history, swipe left or right to switch between Sleep and Bottles.
    _initSwipe() {
      const sheet = this._sheet;
      let d = null;
      const content = () => sheet.querySelector(".scroll");
      const begin = (x, y, target, touch) => {
        if (!sheet.open || sheet.classList.contains("closing")) return;
        if (target.closest?.("input,textarea,select")) return;
        const scroll = target.closest?.(".scroll");
        d = { x0: x, y0: y, x, y, t0: performance.now(), scroll, on: false, dir: "", canH: touch && this._pane === "history" };
      };
      const move = (x, y, ev) => {
        if (!d) return;
        d.x = x; d.y = y;
        const dx = x - d.x0, dy = y - d.y0;
        // Decide once, on the first clear movement, whether this is a sideways or a vertical gesture.
        if (!d.dir) {
          const ax = Math.abs(dx), ay = Math.abs(dy);
          if (ax < 10 && ay < 8) return;
          d.dir = ax > ay ? "h" : "v";
          if (d.dir === "h" && !d.canH) { d = null; return; }
        }
        if (d.dir === "h") {
          // The content follows the finger a little; less when there is no tab on that side.
          const sc = content();
          const tabs = this._tabs, ti = tabs.indexOf(this._tab);
          const can = dx < 0 ? ti < tabs.length - 1 : ti > 0;
          if (sc) { sc.style.transition = "none"; sc.style.transform = `translateX(${(dx * (can ? 0.35 : 0.1)).toFixed(1)}px)`; }
          if (ev.cancelable) ev.preventDefault(); // keep the content from scrolling while swiping sideways
          return;
        }
        if (!d.on) {
          if (dy < 0) { d = null; return; } // scrolling up: leave it to the content
          if (d.scroll && d.scroll.scrollTop > 0) { d = null; return; }
          d.on = true;
          d.y0 = y; // start from here, so the sheet does not jump
          d.t0 = performance.now();
          sheet.classList.add("dragging");
          sheet.style.transition = "none";
        }
        if (ev.cancelable) ev.preventDefault();
        sheet.style.transform = `translateY(${Math.max(0, y - d.y0)}px)`;
      };
      const end = () => {
        if (!d) return;
        const g = d; d = null;
        if (g.dir === "h") {
          this._dragJustEnded = true;
          setTimeout(() => { this._dragJustEnded = false; }, 60);
          const dx = g.x - g.x0;
          const speed = Math.abs(dx) / Math.max(1, performance.now() - g.t0);
          const far = Math.abs(dx) > 60 || (speed > 0.4 && Math.abs(dx) > 30);
          if (far && this._pane === "history" && this._switchTab(dx < 0 ? 1 : -1)) return;
          const sc = content();
          if (sc) {
            sc.style.transition = "transform .25s cubic-bezier(.32,.72,0,1)";
            sc.style.transform = "";
            setTimeout(() => { sc.style.transition = ""; }, 260);
          }
          return;
        }
        if (!g.on) return;
        this._dragJustEnded = true;
        setTimeout(() => { this._dragJustEnded = false; }, 60);
        const dy = Math.max(0, g.y - g.y0);
        const speed = dy / Math.max(1, performance.now() - g.t0);
        sheet.classList.remove("dragging");
        if (dy > Math.min(140, sheet.offsetHeight * 0.3) || (speed > 0.6 && dy > 30)) {
          sheet.classList.add("dragout");
          sheet.style.transition = "transform .22s cubic-bezier(.4,0,1,1)";
          sheet.style.transform = "translateY(100%)";
          clearTimeout(this._closeTimer);
          this._closeTimer = setTimeout(() => { if (sheet.open) sheet.close(); }, 220);
        } else {
          sheet.style.transition = "transform .3s cubic-bezier(.32,.72,0,1)";
          sheet.style.transform = "";
          setTimeout(() => { if (!sheet.classList.contains("dragout")) sheet.style.transition = ""; }, 320);
        }
      };
      sheet.addEventListener("touchstart", (e) => { if (e.touches.length === 1) begin(e.touches[0].clientX, e.touches[0].clientY, e.target, true); else d = null; }, { passive: true });
      sheet.addEventListener("touchmove", (e) => { if (e.touches.length === 1) move(e.touches[0].clientX, e.touches[0].clientY, e); }, { passive: false });
      sheet.addEventListener("touchend", end);
      sheet.addEventListener("touchcancel", end);
      // Mouse: drag the handle or title bar.
      sheet.addEventListener("pointerdown", (e) => {
        if (e.pointerType !== "mouse" || e.button !== 0 || !e.target.closest?.(".sheet-top") || e.target.closest("button")) return;
        begin(e.clientX, e.clientY, e.target, false);
        const mv = (ev) => move(ev.clientX, ev.clientY, ev);
        const up = () => { window.removeEventListener("pointermove", mv); window.removeEventListener("pointerup", up); end(); };
        window.addEventListener("pointermove", mv);
        window.addEventListener("pointerup", up);
      });
      // A drag that ends over the backdrop must not count as a tap on it.
      sheet.addEventListener("click", (e) => { if (this._dragJustEnded) e.stopImmediatePropagation(); }, true);
    }

    static getStubConfig() { return { layout: "compact", step: 5 }; }
    static getConfigForm() {
      return {
        schema: [
          { name: "layout", default: "compact", selector: { select: { mode: "box", options: LAYOUTS.map((v) => ({ value: v, label: t(`lay_${v}`), description: t(`lay_${v}_d`) })) } } },
          { name: "name", selector: { text: {} } },
          { name: "step", selector: { number: { min: 1, max: 50, mode: "box", unit_of_measurement: "ml" } } },
          { name: "sleep_plan", selector: { boolean: {} } },
          { name: "camera", selector: { entity: { filter: { domain: "camera" } } } },
        ],
        computeLabel: (s) => ({ layout: t("cfgLayout"), name: t("cfgName"), step: t("cfgStep"), sleep_plan: t("cfgPlan"), camera: t("cfgCamera") })[s.name],
        computeHelper: (s) => (s.name === "camera" ? t("cfgCameraHelp") : undefined),
      };
    }
    getCardSize() { return { compact: 3, normal: 6, full: 12 }[this._config.layout]; }
    // The full card puts the log beside the day, so it asks for the whole width of a wide section.
    getGridOptions() { return { columns: this._config.layout === "full" ? "full" : 12, rows: "auto", min_columns: 6 }; }

    // The larger layouts have the export as its own pop-up instead of a tab.
    get _tabs() { return this._config.layout === "compact" ? TABS : TABS.slice(0, 2); }
    get _name() { return this._config.name || this._backendName || "Baby"; }

    setConfig(config) {
      if (!config || typeof config !== "object") throw new Error("BabyEssentials: invalid configuration.");
      const step = Math.trunc(num(config.step ?? 5));
      this._config = { name: String(config.name || ""), step: Math.max(1, Math.min(50, step || 5)), sleep_plan: config.sleep_plan === true,
        layout: LAYOUTS.includes(config.layout) ? config.layout : "compact", camera: String(config.camera || "") };
      const large = this._config.layout !== "compact";
      if (large !== !!this._large) {
        this._large = large;
        if (this._sheet.open) this._sheet.close();
        this._sheet.classList.remove("small");
        this.shadowRoot.getElementById("sky").media = large ? "" : "not all";
        this._tab = "sleep"; this._exp = null;
        for (const k of Object.keys(SKY)) { if (large) this[k] = SKY[k]; else delete this[k]; }
      }
      this._syncCamera();
      if (this._config.sleep_plan && this._loaded && !this._plan) this._reloadPlan();
      this._renderCard();
    }
    set hass(h) {
      this._hass = h;
      // Re-render everything (card and an open sheet) when the user changes
      // language or 12/24-hour format in their Home Assistant profile.
      const key = localeKey(h);
      if (key !== this._localeKey) {
        this._localeKey = key;
        pickLang(h);
        this._renderCard();
        if (this._pane) this._renderSheet();
      }
      // A different theme or light/dark mode can change which bottle colour stands out.
      const themeKey = `${JSON.stringify(h?.selectedTheme ?? "")}|${h?.themes?.theme ?? ""}|${!!h?.themes?.darkMode}`;
      if (themeKey !== this._themeKey) {
        this._themeKey = themeKey;
        // Let Home Assistant apply the new theme variables first.
        clearTimeout(this._themeTimer);
        this._themeTimer = setTimeout(() => this._applyFeedColour(), 60);
      }
      this._syncCamera();
      if (this.isConnected) this._start();
    }
    _applyFeedColour() {
      if (!this.isConnected) return;
      const c = pickFeedColour(this);
      if (c !== this._feedColour) {
        this._feedColour = c;
        if (c) this.style.setProperty("--be-feed-auto", c);
        else this.style.removeProperty("--be-feed-auto");
      }
      const night = pickNightColours(this);
      if (night.key !== this._nightKey) {
        this._nightKey = night.key;
        for (const [k, v] of Object.entries(night.vars)) this.style.setProperty(k, v);
      }
      const f = pickFormulaColour(this);
      if (f === this._formulaColour) return;
      this._formulaColour = f;
      if (f) this.style.setProperty("--be-formula-auto", f);
      else this.style.removeProperty("--be-formula-auto");
    }
    get hass() { return this._hass; }
    connectedCallback() {
      // Several cards share one module-level language; make sure this one is current.
      if (this._hass && localeKey(this._hass) !== this._localeKey) { this._localeKey = localeKey(this._hass); pickLang(this._hass); }
      this._applyFeedColour();
      this._syncCamera();
      this._start();
      if (!this._tick) this._tick = setInterval(() => { if (this._config.sleep_plan && this._loaded && Date.now() - (this._planAt || 0) > 300000) this._reloadPlan(false); this._renderCard(); if (this._pane === "history" && this._tab !== "export") this._renderSheet(); }, 30000);
      this._renderCard();
    }
    disconnectedCallback() {
      this._gen++;
      clearInterval(this._tick); this._tick = null;
      clearTimeout(this._toastTimer);
      clearTimeout(this._closeTimer);
      clearTimeout(this._introTimer);
      clearTimeout(this._themeTimer);
      if (this._unsub) { try { this._unsub(); } catch (_) { /* gone */ } }
      this._unsub = null;
      this._started = false;
      this._dropCamera();
      if (this._sheet.open) this._sheet.close();
    }

    /* ---------- data ---------- */
    async _ws(msg) {
      if (!this._hass) throw new Error(t("noConn"));
      return this._hass.callWS(msg);
    }
    async _reload() {
      try {
        const snap = await this._ws({ type: "babyes/list" });
        this._sleep = Array.isArray(snap?.sleep) ? snap.sleep : [];
        this._feeds = Array.isArray(snap?.feeds) ? snap.feeds : [];
        this._backendName = String(snap?.name || "");
        this._loaded = true;
        this._loadErr = "";
        if (this._config.sleep_plan) await this._reloadPlan(false);
      } catch (e) {
        const code = e?.code || e?.error?.code;
        this._loadErr = code === "unknown_command" || code === "not_ready" ? t("notSetup") : errText(e);
      }
      this._renderCard();
      // On the Export tab only the summary is refreshed, so a date being typed keeps its focus.
      if (this._pane === "history") { if (this._tab === "export") this._syncExport(); else this._renderSheet(); }
    }
    // The sleep plan is only fetched when it is switched on in the card's settings.
    async _reloadPlan(render = true) {
      try {
        this._plan = await this._ws({ type: "babyes/plan" });
        this._planAt = Date.now();
      } catch (e) {
        const code = e?.code || e?.error?.code;
        this._plan = { missing: code === "unknown_command" };
      }
      if (render) this._renderCard();
    }
    _planHtml() {
      this._planned = null;
      if (!this._config.sleep_plan || !this._plan) return "";
      const p = this._plan;
      const box = (inner) => `<div class="plan" aria-label="${esc(t("planTitle"))}">${inner}</div>`;
      if (p.missing) return box(`<span class="msg">${esc(t("planMissing"))}</span>`);
      if (!p.ready) return box(`<div class="plan-h"><b>${esc(t("planTitle"))}</b></div><span class="msg">${esc(t("planNotReady", { n: p.days_needed ?? 3, have: p.days_used ?? 0 }))}</span>`);
      const now = Date.now();
      let day = p.days?.[0];
      let head = t("planTo", { t: p.target_bedtime });
      let note = "";
      // A recommendation written back to Home Assistant (e.g. by an assistant) wins for its day while it is fresh.
      const rec = p.recommendation;
      const recDay = rec && Date.now() - Date.parse(rec.updated_at) < 36 * 3600000 ? rec.days?.find((d) => d.date === day?.date) : null;
      let items;
      if (recDay) {
        items = recDay.naps.map((n) => ({ a: Date.parse(n.start), b: Date.parse(n.end) }));
        items = items.map((n) => ({ ...n, status: n.b <= now ? "done" : n.a <= now ? "ongoing" : "planned" }));
        if (recDay.bedtime) head = t("planTo", { t: hm(Date.parse(recDay.bedtime)) });
        note = t("planRec", { src: rec.source || "assistant", t: hm(Date.parse(rec.updated_at)) }) + (rec.note ? ` · ${rec.note}` : "");
      } else {
        items = (day?.naps || []).map((n) => ({ a: Date.parse(n.start), b: Date.parse(n.end), status: n.status }));
      }
      const bed = recDay?.bedtime ? Date.parse(recDay.bedtime) : Date.parse(day?.bedtime);
      this._planned = day?.date === dayKey(new Date()) ? { naps: items.filter((n) => n.status === "planned"), bed } : null;
      const isTomorrow = day && day.date !== dayKey(new Date());
      const rows = items.map((n) => `<li class="${n.status}"><i></i><span>${esc(n.status === "ongoing" ? t("planNapNow") : t("planNap"))}${n.status === "done" ? ` · ${esc(t("planDone"))}` : ""}</span><time>${esc(hm(n.a))}–${esc(hm(n.b))}</time></li>`).join("")
        + (Number.isFinite(bed) ? `<li class="bed"><i></i><span>${esc(t("planBed"))}</span><time>${esc(hm(bed))}</time></li>` : "");
      return box(`<div class="plan-h"><b>${esc(isTomorrow ? `${t("planTitle")} · ${t("planTomorrow")}` : t("planTitle"))}</b><span>${esc(head)}</span></div><ol>${rows}</ol>${note ? `<span class="note">${esc(note)}</span>` : ""}`);
    }
    async _start() {
      // Start once per connection; hass updates arrive constantly and must not re-fetch.
      if (!this._hass || this._started) return;
      this._started = true;
      const gen = this._gen;
      await this._reload();
      try {
        const unsub = await this._hass.connection.subscribeMessage(() => { if (gen === this._gen) this._reload(); }, { type: "babyes/subscribe" });
        if (gen !== this._gen) unsub(); else this._unsub = unsub;
      } catch (e) {
        if (!this._loadErr) this._loadErr = errText(e);
        this._renderCard();
      }
    }

    /* ---------- camera (normal and full) ---------- */
    // The picture lives in its own element outside the re-rendered part of the card,
    // so the stream keeps running when the status is redrawn.
    _syncCamera() {
      const id = this._config.layout === "compact" ? "" : this._config.camera;
      const state = id ? this._hass?.states?.[id]?.state : null;
      const on = this.isConnected && !!state && !CAMERA_OFF.includes(state);
      if (on && this._camPane?.entity === id) { this._camPane.setHass(this._hass); return; }
      if (!on && !this._camPane) return;
      this._dropCamera();
      if (on) {
        this._camState = "camConnecting";
        const pane = this._camPane = cameraPane(id);
        this.append(pane);
        pane.connect(() => this._hass, (label) => {
          if (this._camPane !== pane) return;
          this._camState = label;
          const el = this.shadowRoot.querySelector(".rk-onair span");
          if (el) el.textContent = t(label);
        });
      }
      this._renderCard();
    }
    _dropCamera() {
      const pane = this._camPane;
      if (!pane) return;
      this._camPane = null;
      pane.dispose();
      pane.remove();
    }
    _moreInfo(entityId) {
      this.dispatchEvent(new CustomEvent("hass-more-info", { bubbles: true, composed: true, detail: { entityId } }));
    }

    /* ---------- derived ---------- */
    _ongoing() { return this._sleep.find((r) => r.end === null || r.end === undefined) || null; }
    _lastWake() {
      let best = null;
      for (const r of this._sleep) if (r.end) { const v = Date.parse(r.end); if (Number.isFinite(v) && (best === null || v > best)) best = v; }
      return best;
    }
    _lastFeed() {
      let best = null;
      for (const e of this._feeds) { const v = Date.parse(e.timestamp); if (Number.isFinite(v) && (!best || v > best.t)) best = { t: v, e }; }
      return best;
    }
    _feedTotals(k) {
      const out = { breast: 0, formula: 0, total: 0, count: 0 };
      for (const e of this._feeds) {
        if (e.local_date !== k) continue;
        out.breast += num(e.breast_milk_ml); out.formula += num(e.formula_ml);
        out.total += num(e.total_ml ?? num(e.breast_milk_ml) + num(e.formula_ml)); out.count += 1;
      }
      return out;
    }

    /* ---------- card ---------- */
    _renderCard() {
      if (!this._cardEl) return;
      this._applyFeedColour();
      const name = this._name;
      const now = Date.now();
      const today = dayKey(new Date());
      const ready = this._loaded;
      const ongoing = this._ongoing();
      let headline, since;
      if (!ready) { headline = "–"; since = this._loadErr ? t("loadFailed") : t("loading"); }
      else if (ongoing) { const s = Date.parse(ongoing.start); headline = `${t("asleepShort")} · ${dur((now - s) / 60000)}`; since = t("sinceClock", { t: hm(s) }); }
      else {
        const w = this._lastWake();
        headline = w === null ? t("awakeShort") : `${t("awakeShort")} · ${dur((now - w) / 60000)}`;
        since = w === null ? t("noSleepYet") : t("sinceClock", { t: hm(w) });
      }

      const segs = ready ? segmentsOfDay(this._sleep, today, now) : [];
      const last = this._lastFeed();
      const todayFeed = this._feedTotals(today);
      const todaySleep = ready ? minutesIn(this._sleep, dayStart(today), Math.min(dayEnd(today), now), now) : 0;
      const lastToday = last && dayKey(new Date(last.t)) === today;

      // The strip and the toast share one slot, so the card never jumps in height.
      let slot;
      if (this._toast) {
        const ts = this._toast;
        slot = `<div class="toast${ts.error ? " err" : ""}">${icon(ts.error ? "close" : "check", 19)}<span>${esc(ts.text)}</span>`
          + (ts.adjust ? `<button type="button" data-action="adjust-start" aria-label="${esc(t("changeStartAria"))}" ${this._busy ? "disabled" : ""}>${esc(t("changeStart"))}</button>` : "")
          + (ts.undo ? `<button type="button" data-action="undo" ${this._busy ? "disabled" : ""}>${esc(t("undo"))}</button>` : "")
          + `<button type="button" class="x" data-action="dismiss-toast" aria-label="${esc(t("dismiss"))}">${icon("close", 18)}</button></div>`;
      } else if (this._loadErr && !ready) {
        slot = `<div class="toast err">${icon("close", 19)}<span>${esc(this._loadErr)}</span><button type="button" data-action="retry">${esc(t("retry"))}</button></div>`;
      } else {
        const lastTxt = last ? t("mlAt", { ml: num(last.e.total_ml ?? num(last.e.breast_milk_ml) + num(last.e.formula_ml)), t: hm(last.t) }) : t("noneYet");
        const sleepTxt = dur(todaySleep);
        const sleepSub = segs.length === 0 ? t("noSleepToday") : segs.length === 1 ? t("period1Today") : t("periodsToday", { n: segs.length });
        const feedCount = todayFeed.count === 1 ? t("bottle1") : t("bottles", { n: todayFeed.count });
        const feedSub = last ? `${esc(t("lastAt", { t: "\u0000" })).replace("\u0000", `<b>${esc(hm(last.t))}</b>`)}` : esc(t("noBottleToday"));
        slot = `<button type="button" class="strip" data-action="open-history" aria-haspopup="dialog" aria-label="${esc(t("historyAria", { last: lastTxt, ml: todayFeed.total, sleep: sleepTxt }))}" ${!ready ? "disabled" : ""}>
          <span class="halves">
            <span class="half"><span class="v"><strong>${esc(sleepTxt)}</strong> ${esc(t("sleepWord"))}</span><span class="s">${esc(sleepSub)}</span></span>
            <span class="half"><span class="v"><strong>${esc(todayFeed.total)} ml</strong>${todayFeed.count ? ` · ${esc(feedCount)}` : ""}</span><span class="s">${todayFeed.count || lastToday ? feedSub : esc(t("noBottleToday"))}</span></span>
          </span>${icon("right", 18)}</button>`;
      }

      // 24-hour timeline: sleep blocks, a tick per bottle and a "now" line.
      const pct = (h) => Math.max(0, Math.min(100, (h / 24) * 100)).toFixed(2);
      const blocks = segs.map(([a, b, live]) => `<i${live ? ' class="live"' : ""} style="left:${pct(a)}%;width:${Math.max(0.8, ((b - a) / 24) * 100).toFixed(2)}%"></i>`).join("");
      const ticks = ready ? this._feeds.filter((e) => e.local_date === today)
        .map((e) => (Date.parse(e.timestamp) - dayStart(today)) / 3600000).filter((h) => h >= 0 && h < 24)
        .map((h) => `<b style="left:${pct(h)}%"></b>`).join("") : "";
      const nowLine = `<u style="left:${pct((now - dayStart(today)) / 3600000)}%"></u>`;
      const open = this._timeline;
      // The sleep plan lives in the timeline: planned naps as outlined blocks, bedtime as a mark, the list below.
      const planHtml = ready ? this._planHtml() : "";
      const pl = this._planned;
      const hOf = (ms) => (ms - dayStart(today)) / 3600000;
      const planned = pl ? pl.naps.map((n) => `<em style="left:${pct(hOf(n.a))}%;width:${Math.max(0.8, ((n.b - n.a) / 3600000 / 24) * 100).toFixed(2)}%"></em>`).join("")
        + (Number.isFinite(pl.bed) && hOf(pl.bed) < 24 ? `<s style="left:${pct(hOf(pl.bed))}%"></s>` : "") : "";
      const timeline = `<div class="tl-wrap${open ? " open" : ""}" id="tl"><div><div class="tl" role="img" aria-label="${esc(t("timelineAria"))}">
          <div class="track"><div class="bg">${blocks}${planned}</div>${ticks}${nowLine}</div>
          <div class="hours" aria-hidden="true">${[0, 6, 12, 18, 24].map((h) => `<span>${esc(hourLabel(h))}</span>`).join("")}</div>
          <div class="legend" aria-hidden="true"><span><i></i>${esc(t("legendSleep"))}</span><span><b></b>${esc(t("legendFeed"))}</span>${pl ? `<span><em></em>${esc(t("legendPlan"))}</span>` : ""}</div>
        </div>${planHtml}</div></div>`;

      this._cardEl.innerHTML = `<ha-card class="be">
        <div class="top${ongoing ? " night" : ""}" style="--be-phase:${-((now % 4000) / 1000).toFixed(2)}s">
          <div class="head"><div class="state"><span class="eyebrow">${esc(name)}</span><h2 class="headline">${esc(headline)}</h2><span class="sub">${esc(since)}</span></div>
            <span class="badge${ongoing ? " night" : ""}" aria-hidden="true">${icon(ongoing ? "moon" : "sun", ongoing ? 22 : 20)}${ongoing ? "<i></i><i></i>" : ""}</span></div>
          <div class="slot" role="status" aria-live="polite">${slot}</div>
          <button type="button" class="tl-toggle" data-action="timeline" aria-expanded="${open}" aria-controls="tl" ${!ready ? "disabled" : ""}>${esc(open ? t("hideTimeline") : t("showTimeline"))}${icon("down", 16)}</button>
          ${timeline}
        </div>
        <div class="actions">
          <button type="button" class="act sleep" data-action="toggle-sleep" ${!ready || this._busy ? "disabled" : ""}>${icon(ongoing ? "sun" : "moon", 20)}${esc(ongoing ? t("stopSleep") : t("startSleep"))}</button>
          <button type="button" class="act feed" data-action="open-feed" aria-haspopup="dialog" ${!ready ? "disabled" : ""}>${icon("bottle", 20)}${esc(t("newBottle"))}</button>
        </div>
      </ha-card>`;
    }

    _toggleTimeline() {
      this._timeline = !this._timeline;
      try { localStorage.setItem("babyes-card-timeline", this._timeline ? "1" : "0"); } catch (_) { /* private mode */ }
      // Toggle classes in place (no re-render) so the open/close animates.
      const wrap = this.shadowRoot.getElementById("tl");
      const btn = this.shadowRoot.querySelector(".tl-toggle");
      if (!wrap || !btn) { this._renderCard(); return; }
      wrap.classList.toggle("open", this._timeline);
      btn.setAttribute("aria-expanded", String(this._timeline));
      btn.firstChild.textContent = this._timeline ? t("hideTimeline") : t("showTimeline");
    }

    // Short-lived: 2 s, 4 s when it offers Undo or Change, 8 s for errors. The × closes it at once.
    _showToast(text, undo = null, error = false, adjust = null) {
      clearTimeout(this._toastTimer);
      this._toast = { text, undo, error, adjust };
      this._renderCard();
      const ms = error ? 8000 : undo || adjust ? 4000 : 2000;
      this._toastTimer = setTimeout(() => this._dismissToast(), ms);
    }
    _dismissToast() {
      clearTimeout(this._toastTimer);
      if (!this._toast) return;
      this._toast = null;
      this._renderCard();
    }

    /* ---------- sheet ---------- */
    _openPane(pane, form = null) {
      clearTimeout(this._closeTimer);
      this._sheet.classList.remove("closing");
      this._pane = pane;
      this._form = form;
      this._renderSheet();
      this._animate("intro", 700);
      if (!this._sheet.open) { try { this._sheet.showModal(); } catch (_) { this._sheet.setAttribute("open", ""); } }
    }
    // Plays a one-off sheet animation class (content stagger or tab cross-fade).
    _animate(cls, ms) {
      clearTimeout(this._introTimer);
      this._sheet.classList.remove("intro", "swap", "swipe-next", "swipe-prev");
      void this._sheet.offsetWidth; // restart the animation
      this._sheet.classList.add(cls);
      this._introTimer = setTimeout(() => this._sheet.classList.remove(cls), ms);
    }
    _closeSheet() {
      if (!this._sheet.open || this._sheet.classList.contains("closing")) return;
      const reduce = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
      if (reduce) { this._sheet.close(); return; }
      this._sheet.classList.add("closing");
      this._closeTimer = setTimeout(() => { if (this._sheet.open) this._sheet.close(); }, 260);
    }
    _renderSheet() {
      const p = this._pane;
      if (!p) return;
      let title = "", body = "", top = "";
      if (p === "feed" || p === "edit-feed") { title = p === "feed" ? t("newBottle") : t("editBottle"); body = this._feedForm(); }
      else if (p === "edit-sleep" || p === "add-sleep") { title = p === "add-sleep" ? t("addSleep") : t("editSleep"); body = this._sleepForm(); }
      else if (p === "history") { title = this._name; top = this._historyTop(); body = this._historyBody(); }
      else if (p === "adjust-start") {
        const rec = this._sleep.find((r) => r.id === this._form.id);
        if (!rec || rec.end) { this._closeSheet(); return; } // ended or deleted elsewhere
        title = t("adjustTitle", { name: this._name });
        body = this._adjustForm();
      }
      else if (p === "confirm-stop") {
        const o = this._ongoing();
        if (!o) { this._closeSheet(); return; } // the sleep already ended elsewhere
        const s = Date.parse(o.start);
        title = t("confirmStopTitle");
        body = `<div class="section bare">
          <p class="msg" style="margin:0;font-size:15px;color:var(--be-ink)">${esc(t("confirmStopText", { name: this._name, d: dur((Date.now() - s) / 60000), t: hm(s) }))}</p>
          <div class="row" style="flex-wrap:nowrap"><button type="button" class="ghost" style="flex:1" data-action="close">${esc(t("cancel"))}</button>
          <button type="button" class="save" style="flex:1;min-height:48px;font-size:16px" data-action="confirm-stop" ${this._busy ? "disabled" : ""}>${esc(t("stopSleep"))}</button></div>
        </div>`;
      }
      const back = p === "edit-feed" || p === "edit-sleep" || p === "add-sleep";
      const scrollTop = this._sheet.querySelector(".scroll")?.scrollTop || 0;
      this._sheet.setAttribute("aria-label", title);
      this._sheet.innerHTML = `<div class="sheet-in">
        <div class="sheet-top"><span class="grab" aria-hidden="true"></span>
          <div class="titlebar">${back ? `<button type="button" class="round" data-action="back" aria-label="${esc(t("back"))}">${icon("left")}</button>` : ""}<h2 style="flex:1">${esc(title)}</h2>
          <button type="button" class="round" data-action="close" aria-label="${esc(t("close"))}">${icon("close")}</button></div>${top}</div>
        <div class="scroll">${body}</div></div>`;
      if (p === "history") { const sc = this._sheet.querySelector(".scroll"); if (sc) sc.scrollTop = scrollTop; }
    }

    _feedForm() {
      const f = this._form, step = this._config.step;
      const total = f.breast + f.formula;
      const last = this._lastFeed();
      const isNew = this._pane === "feed";
      const lastChip = isNew && last
        ? `<button type="button" class="chip" data-action="use-last">${esc(t("sameAsLast", { b: num(last.e.breast_milk_ml), f: num(last.e.formula_ml) }))}</button>` : "";
      const stepper = (key, label, cls) => `<div class="stepper ${cls}"><span class="name">${esc(label)}</span>
        <button type="button" data-action="step" data-key="${key}" data-d="-1" aria-label="${esc(t("less", { step, label }))}">${icon("minus")}</button>
        <span class="val${this._bump === key ? " bump" : ""}"><input type="text" inputmode="numeric" pattern="[0-9]*" maxlength="4" autocomplete="off" data-ml="${key}" value="${esc(f[key])}" aria-label="${esc(t("typeAmount", { label }))}"><small>ml</small></span>
        <button type="button" data-action="step" data-key="${key}" data-d="1" aria-label="${esc(t("more", { step, label }))}">${icon("plus")}</button></div>`;
      const timeField = `<label class="field">${esc(t("time"))}<input type="datetime-local" data-field="time" value="${esc(f.time)}"></label>`;
      const timeRow = isNew
        ? `<div class="row"><div class="seg inline" role="group" aria-label="${esc(t("time"))}">
             <button type="button" data-action="when" data-v="now" aria-pressed="${f.when === "now"}">${esc(t("now"))}</button>
             <button type="button" data-action="when" data-v="earlier" aria-pressed="${f.when === "earlier"}">${esc(t("earlier"))}</button></div></div>
           ${f.when === "earlier" ? timeField : ""}`
        : timeField;
      const label = total === 0 ? t("chooseAmount") : (isNew ? t("save", { ml: total }) : t("saveChangeMl", { ml: total }));
      return `<div class="section bare">
        ${lastChip}${stepper("breast", t("breast"), "milk")}${stepper("formula", t("formula"), "formula")}
        ${timeRow}
        <label class="field">${esc(t("noteOpt"))}<input type="text" maxlength="250" data-field="note" value="${esc(f.note)}" placeholder="${esc(t("feedNotePh"))}"></label>
        ${f.error ? `<div class="error" role="alert">${esc(f.error)}</div>` : ""}
        <button type="button" class="save" data-action="save-feed" ${total === 0 || this._busy ? "disabled" : ""}>${esc(label)}</button>
        ${isNew ? "" : this._deleteControls("feed")}
      </div>`;
    }

    _sleepForm() {
      const f = this._form;
      const isAdd = this._pane === "add-sleep";
      return `<div class="section bare">
        <label class="field">${esc(t("fellAsleep"))}<input type="datetime-local" data-field="start" value="${esc(f.start)}"></label>
        <label class="field">${esc(t("wokeUp") + (f.ongoing ? t("emptyStill") : ""))}<input type="datetime-local" data-field="end" value="${esc(f.end)}"></label>
        <label class="field">${esc(t("noteOpt"))}<input type="text" maxlength="500" data-field="note" value="${esc(f.note)}" placeholder="${esc(t("sleepNotePh"))}"></label>
        <p class="msg" style="color:var(--be-muted);margin:0">${esc(t("noOverlap"))}</p>
        ${f.error ? `<div class="error" role="alert">${esc(f.error)}</div>` : ""}
        <button type="button" class="save" data-action="save-sleep" ${this._busy ? "disabled" : ""}>${esc(isAdd ? t("addSleep") : t("saveChange"))}</button>
        ${isAdd ? "" : this._deleteControls("sleep")}
      </div>`;
    }

    // Quick fix for a sleep that was started late: pick "−15 min" or type the time.
    _adjustForm() {
      const f = this._form;
      const chosen = this._adjustTarget();
      const chips = [5, 10, 15, 20, 30, 45].map((n) => `<button type="button" class="chip" data-action="adjust-by" data-n="${n}" aria-pressed="${f.by === n}">${esc(t("minEarlier", { n }))}</button>`).join("");
      return `<div class="section bare">
        <p class="msg" style="margin:0;font-size:15px;color:var(--be-ink)">${esc(t("adjustText", { t: hm(f.base), name: this._name }))}</p>
        <div class="chips">${chips}</div>
        <label class="field">${esc(t("startAt"))}<input type="time" data-field="time" data-adjust="1" value="${esc(f.time)}"></label>
        ${f.error ? `<div class="error" role="alert">${esc(f.error)}</div>` : ""}
        <button type="button" class="save" data-action="save-start" ${this._busy || chosen === null ? "disabled" : ""}>${esc(chosen === null ? t("validTime") : t("saveStart", { t: hm(chosen) }))}</button>
      </div>`;
    }
    // The chosen start as a timestamp: that time on the registered day, or the day before if it is still ahead.
    _adjustTarget() {
      const m = /^(\d{1,2}):(\d{2})/.exec(this._form?.time || "");
      if (!m) return null;
      const d = new Date(this._form.base);
      d.setHours(Number(m[1]), Number(m[2]), 0, 0);
      if (d.getTime() > Date.now() + 60000) d.setDate(d.getDate() - 1);
      return d.getTime();
    }
    async _saveStart() {
      const f = this._form;
      const at = this._adjustTarget();
      if (at === null) { f.error = t("validTime"); this._renderSheet(); return; }
      const rec = this._sleep.find((r) => r.id === f.id);
      if (!rec) { this._closeSheet(); return; }
      await this._run(async () => {
        try {
          await this._ws({ type: "babyes/sleep/update", entry_id: rec.id, expected_updated_at: rec.updated_at, start: new Date(at).toISOString(), end: null, note: rec.note || "" });
          this._closeSheet();
          await this._reload();
          this._showToast(t("startChanged", { t: hm(at) }));
        } catch (err) { if (this._form) { this._form.error = errText(err); this._renderSheet(); } else this._showToast(errText(err), null, true); }
      });
    }

    _deleteControls(kind) {
      const f = this._form;
      if (!f.confirmDelete) return `<button type="button" class="danger" data-action="ask-delete">${esc(t("delete"))}</button>`;
      return `<div class="error" role="alert">${esc(kind === "feed" ? t("confirmFeed") : t("confirmSleep"))}</div>
        <div class="row" style="flex-wrap:nowrap"><button type="button" class="ghost" style="flex:1" data-action="cancel-delete">${esc(t("cancel"))}</button>
        <button type="button" class="danger" style="flex:1" data-action="confirm-delete" data-kind="${kind}" ${this._busy ? "disabled" : ""}>${esc(t("yesDelete"))}</button></div>`;
    }

    _historyTop() {
      const today = dayKey(new Date());
      const k = this._view;
      const long = fmt(fromKey(k), { weekday: "long", day: "numeric", month: "long" });
      const label = k === today ? t("todayLong", { d: long }) : long;
      const tabs = `<div class="seg three" role="tablist" aria-label="${esc(t("history"))}">
          <button type="button" role="tab" data-action="tab" data-v="sleep" aria-selected="${this._tab === "sleep"}">${esc(t("tabSleep"))}</button>
          <button type="button" role="tab" data-action="tab" data-v="feed" aria-selected="${this._tab === "feed"}">${esc(t("tabFeed"))}</button>
          <button type="button" role="tab" data-action="tab" data-v="export" aria-selected="${this._tab === "export"}">${esc(t("tabExport"))}</button></div>`;
      if (this._tab === "export") return tabs;
      return `${tabs}
        <div class="nav"><button type="button" class="round" data-action="day" data-d="-1" aria-label="${esc(t("prevDay"))}">${icon("left")}</button>
          <strong>${esc(label)}</strong>
          <button type="button" class="round" data-action="day" data-d="1" aria-label="${esc(t("nextDay"))}" ${k >= today ? "disabled" : ""}>${icon("right")}</button></div>`;
    }

    _historyBody() {
      if (this._tab === "export") return this._exportBody();
      return this._tab === "sleep" ? this._sleepHistory() : this._feedHistory();
    }

    // Sleep, Bottles, Export from left to right: dir 1 moves right, -1 left. Returns false at the edge.
    _switchTab(dir) {
      const tabs = this._tabs, i = tabs.indexOf(this._tab) + dir;
      if (i < 0 || i >= tabs.length) return false;
      this._tab = tabs[i];
      this._renderSheet();
      this._animate(dir > 0 ? "swipe-next" : "swipe-prev", 320);
      return true;
    }

    // Header of the week overview / 7-day chart, with arrows to earlier and later weeks.
    _weekNav(title, sub, canNext) {
      return `<div class="wnav"><button type="button" class="round" data-action="week" data-d="-1" aria-label="${esc(t("prevWeek"))}">${icon("left")}</button>
        <div class="mid"><h3>${esc(title)}</h3>${sub ? `<span>${esc(sub)}</span>` : ""}</div>
        <button type="button" class="round" data-action="week" data-d="1" aria-label="${esc(t("nextWeek"))}" ${canNext ? "" : "disabled"}>${icon("right")}</button></div>`;
    }

    _sleepHistory() {
      const now = Date.now(), k = this._view, today = dayKey(new Date());
      const segs = segmentsOfDay(this._sleep, k, now);
      const total = minutesIn(this._sleep, dayStart(k), Math.min(dayEnd(k), now), now);
      const hand = k === today ? (now - dayStart(k)) / 3600000 : null;
      // Today, with the sleep plan switched on: recommended naps still to come and bedtime on the dial.
      const pl = k === today && this._config.sleep_plan ? (this._planHtml(), this._planned) : null;
      const hOf = (ms) => (ms - dayStart(k)) / 3600000;
      const planned = pl ? pl.naps.map((n) => [Math.max(hOf(n.a), 0), Math.min(hOf(n.b), 24)]).filter(([a, b]) => b > a) : [];
      const bedH = pl && Number.isFinite(pl.bed) && hOf(pl.bed) < 24 ? hOf(pl.bed) : null;
      const big = dial({ size: 220, segs, planned, bed: bedH, hand, track: "var(--be-field)", segColor: "var(--be-sleep)", handColor: "var(--be-ink)", label: t("dialSleep") });
      const planKey = planned.length || bedH !== null
        ? `<div class="dialkey"><span><em></em>${esc(t("legendPlan"))}</span>${bedH !== null ? `<span><s></s>${esc(t("planBed"))} ${esc(hm(pl.bed))}</span>` : ""}</div>` : "";
      const mon = mondayOf(this._wk);
      let weekTotal = 0;
      const rows = Array.from({ length: 7 }, (_, i) => {
        const d = addDays(mon, i);
        const future = d > today;
        const m = future ? 0 : minutesIn(this._sleep, dayStart(d), Math.min(dayEnd(d), now), now);
        weekTotal += m;
        const bars = future ? "" : segmentsOfDay(this._sleep, d, now).map(([a, b]) => `<i style="left:${(a / 24 * 100).toFixed(1)}%;width:${Math.max(0.6, (b - a) / 24 * 100).toFixed(1)}%"></i>`).join("");
        return `<div class="week"><span class="d${d === k ? " today" : ""}">${esc(fmt(fromKey(d), { weekday: "short" }))}</span><span class="bar">${bars}</span><span class="t">${future ? "–" : esc(dur(m))}</span></div>`;
      }).join("");
      const recs = this._sleep.filter((r) => { const [f, to] = range(r, now); return f < dayEnd(k) && to > dayStart(k); })
        .sort((a, b) => String(b.start).localeCompare(String(a.start)));
      const items = recs.map((r) => {
        const s = Date.parse(r.start), e = r.end ? Date.parse(r.end) : null;
        const startTxt = dayKey(new Date(s)) === k ? hm(s) : `${fmt(new Date(s), { weekday: "short" })} ${hm(s)}`;
        const endTxt = e === null ? t("nowWord") : (dayKey(new Date(e)) === k ? hm(e) : `${fmt(new Date(e), { weekday: "short" })} ${hm(e)}`);
        const note = e === null ? t("ongoing") : (r.note || t("noNote"));
        return `<button type="button" class="item" data-action="edit-sleep" data-id="${esc(r.id)}" aria-label="${esc(t("editSleepAria", { a: startTxt, b: endTxt }))}">
          <span class="main"><strong>${esc(startTxt)} – ${esc(endTxt)}</strong><span>${esc(note)}</span></span>
          <span class="dur">${esc(dur(((e ?? now) - s) / 60000))}</span>${icon("pencil", 17)}</button>`;
      }).join("");
      const count = recs.length === 1 ? t("period1") : t("periods", { n: recs.length });
      return `<div class="section"><div class="dialwrap">${big}<div class="dialmid"><span>${esc(t("slept"))}</span><strong>${esc(dur(total))}</strong><span>${esc(count)}</span></div></div>${planKey}</div>
        <div class="section">${this._weekNav(mon === mondayOf(today) ? t("week") : spanLabel(mon, addDays(mon, 6)), dur(weekTotal), mon < mondayOf(today))}${rows}</div>
        <div class="section list">${items || `<div class="empty">${esc(t("noSleepDay"))}</div>`}
          <button type="button" class="add-row" data-action="add-sleep">${esc(t("addPastSleep"))}</button></div>`;
    }

    _feedHistory() {
      const now = Date.now(), k = this._view, today = dayKey(new Date());
      const dayEntries = this._feeds.filter((e) => e.local_date === k).sort((a, b) => String(b.timestamp).localeCompare(String(a.timestamp)));
      const marks = dayEntries.map((e) => {
        const ts = Date.parse(e.timestamp);
        const breast = num(e.breast_milk_ml), formula = num(e.formula_ml);
        return { h: (ts - dayStart(k)) / 3600000, breast, formula, total: breast + formula };
      }).filter((m) => m.h >= 0 && m.h < 24);
      const tot = this._feedTotals(k);
      const hand = k === today ? (now - dayStart(k)) / 3600000 : null;
      const big = dial({ size: 220, marks, hand, track: "var(--be-field)", segColor: "var(--be-milk)", handColor: "var(--be-ink)", label: t("dialFeed") });
      const end = this._wk;
      const keys = Array.from({ length: 7 }, (_, i) => addDays(end, i - 6));
      const vals = keys.map((d) => this._feedTotals(d));
      const ceiling = Math.max(1, ...vals.map((v) => v.total));
      const thisSum = vals.reduce((a, v) => a + v.total, 0);
      const prevSum = keys.reduce((a, d) => a + this._feedTotals(addDays(d, -7)).total, 0);
      const cmp = prevSum ? t("vsPrev", { p: `${thisSum >= prevSum ? "+" : ""}${Math.round((thisSum - prevSum) / prevSum * 100)}` }) : "";
      const bars = keys.map((d, i) => {
        const v = vals[i];
        const h = Math.round(v.total / ceiling * 104);
        const bh = v.total ? Math.round(h * v.breast / v.total) : 0;
        const lab = d === today ? t("today") : fmt(fromKey(d), { weekday: "short" });
        return `<button type="button" class="b" data-action="pick-bar" data-d="${d}" aria-pressed="${d === this._pick}" aria-label="${esc(t("barAria", { d: lab, t: v.total, b: v.breast, f: v.formula }))}"><span class="stack" style="height:${Math.max(2, h)}px">
          <i style="height:${h - bh}px;background:var(--be-formula)"></i><i style="height:${bh}px;background:var(--be-milk)"></i></span>
          <span class="lab${d === k ? " today" : ""}">${esc(lab)}</span></button>`;
      }).join("");
      // The tapped bar: that day's total, breast milk and formula.
      const pi = this._pick ? keys.indexOf(this._pick) : -1;
      let pick = `<p class="hint">${esc(t("barHint"))}</p>`;
      if (pi >= 0) {
        const v = vals[pi], pd = keys[pi];
        const pl = fmt(fromKey(pd), { weekday: "long", day: "numeric", month: "long" });
        pick = `<div class="pick"><div class="hdr"><h3>${esc(pd === today ? t("todayLong", { d: pl }) : pl)}</h3><span>${esc(v.count === 1 ? t("bottle1") : t("bottles", { n: v.count }))}</span></div>
          <div class="totals three"><div class="t-total"><span>${esc(t("total"))}</span><strong>${esc(v.total)} ml</strong></div>
          <div class="t-milk"><span>${esc(t("breast"))}</span><strong>${esc(v.breast)} ml</strong></div>
          <div class="t-formula"><span>${esc(t("formula"))}</span><strong>${esc(v.formula)} ml</strong></div></div></div>`;
      }
      const items = dayEntries.map((e) => {
        const ts = Date.parse(e.timestamp);
        const b = num(e.breast_milk_ml), f = num(e.formula_ml);
        return `<button type="button" class="item" data-action="edit-feed" data-id="${esc(e.id)}" aria-label="${esc(t("editFeedAria", { t: hm(ts) }))}">
          <span class="tm">${esc(hm(ts))}</span>
          <span class="main"><strong>${esc(b + f)} ml</strong><span>${esc(t("feedLine", { b, f }))}${e.note ? `. ${esc(e.note)}` : ""}</span></span>${icon("pencil", 17)}</button>`;
      }).join("");
      const count = tot.count === 1 ? t("bottle1") : t("bottles", { n: tot.count });
      return `<div class="section"><div class="dialwrap">${big}<div class="dialmid"><span>${esc(k === today ? t("today") : t("total"))}</span><strong>${esc(tot.total)} ml</strong><span>${esc(count)}</span></div></div>
          <div class="totals"><div class="t-milk"><span>${esc(t("breast"))}</span><strong>${esc(tot.breast)} ml</strong></div><div class="t-formula"><span>${esc(t("formula"))}</span><strong>${esc(tot.formula)} ml</strong></div></div></div>
        <div class="section">${this._weekNav(end === today ? t("last7") : spanLabel(keys[0], end), [`${thisSum} ml`, cmp].filter(Boolean).join(" · "), end < today)}
          <div class="bars${pi >= 0 ? " picking" : ""}">${bars}</div>${pick}</div>
        <div class="section list">${items || `<div class="empty">${esc(t("noFeedDay"))}</div>`}</div>`;
    }

    /* ---------- export ---------- */
    // The first day with any entry, for the "All" choice.
    _firstDay() {
      let first = null;
      for (const r of this._sleep) { const v = Date.parse(r.start); if (Number.isFinite(v) && (first === null || v < first)) first = v; }
      for (const e of this._feeds) { const v = Date.parse(e.timestamp); if (Number.isFinite(v) && (first === null || v < first)) first = v; }
      return dayKey(first === null ? new Date() : new Date(first));
    }
    // The entries in the chosen period, or null when the dates are not valid.
    _exportPick() {
      const ex = this._exp;
      if (!isDay(ex.from) || !isDay(ex.to) || ex.from > ex.to) return null;
      const a = dayStart(ex.from), b = dayEnd(ex.to), now = Date.now();
      const sleep = ex.kind === "feed" ? [] : this._sleep.filter((r) => { const [f, to] = range(r, now); return f < b && to > a; });
      const feeds = ex.kind === "sleep" ? [] : this._feeds.filter((e) => e.local_date >= ex.from && e.local_date <= ex.to);
      return { sleep, feeds };
    }
    _exportCsv() {
      const pick = this._exportPick();
      if (!pick) return "";
      // Semicolon in Norwegian so Excel opens it in columns; comma otherwise.
      const sep = LANG === "nb" ? ";" : ",";
      const rows = [];
      for (const r of pick.sleep) {
        const s = Date.parse(r.start), e = r.end ? Date.parse(r.end) : null;
        rows.push([s, [t("csvSleep"), dayKey(new Date(s)), stamp(s), e === null ? "" : stamp(e), e === null ? "" : Math.round((e - s) / 60000), "", "", "", r.note || ""]]);
      }
      for (const f of pick.feeds) {
        const s = Date.parse(f.timestamp), b = num(f.breast_milk_ml), m = num(f.formula_ml);
        rows.push([s, [t("csvBottle"), f.local_date || dayKey(new Date(s)), stamp(s), "", "", b, m, b + m, f.note || ""]]);
      }
      rows.sort((x, y) => x[0] - y[0]);
      const head = ["csvType", "csvDate", "csvStart", "csvEnd", "csvDur", "csvBreast", "csvFormula", "csvTotal", "csvNote"].map((k) => t(k));
      return [head, ...rows.map((r) => r[1])].map((r) => r.map((v) => cell(v, sep)).join(sep)).join("\r\n") + "\r\n";
    }
    _exportLive() {
      const ex = this._exp, pick = this._exportPick();
      let sum, can = false;
      if (!pick) sum = `<div class="error" role="alert">${esc(t("expBadRange"))}</div>`;
      else {
        const parts = [];
        if (ex.kind !== "feed") parts.push(pick.sleep.length === 1 ? t("sleep1") : t("sleeps", { n: pick.sleep.length }));
        if (ex.kind !== "sleep") parts.push(pick.feeds.length === 1 ? t("bottle1") : t("bottles", { n: pick.feeds.length }));
        can = pick.sleep.length + pick.feeds.length > 0;
        sum = `<p class="sum">${esc(can ? t("expContains", { x: parts.join(t("expAnd")) }) : t("expEmpty"))}</p>`;
      }
      const msg = ex.msg ? `<div class="${ex.err ? "error" : "ok"}" role="status">${esc(ex.msg)}</div>` : "";
      return `${sum}${msg}<div class="btns">
        <button type="button" class="save" data-action="exp-download" ${can ? "" : "disabled"}>${esc(t("expDownload"))}</button>
        <button type="button" class="ghost" data-action="exp-copy" ${can ? "" : "disabled"}>${esc(t("expCopy"))}</button></div>`;
    }
    _exportBody() {
      const today = dayKey(new Date());
      if (!this._exp) this._exp = { kind: "both", from: addDays(today, -6), to: today, msg: "", err: false };
      const ex = this._exp;
      const kinds = [["feed", "expFeed"], ["both", "expBoth"], ["sleep", "expSleep"]].map(([v, k]) =>
        `<button type="button" data-action="exp-kind" data-v="${v}" aria-pressed="${ex.kind === v}">${esc(t(k))}</button>`).join("");
      const presets = [["7", "exp7"], ["30", "exp30"], ["all", "expAll"]].map(([v, k]) => {
        const on = ex.to === today && ex.from === (v === "all" ? this._firstDay() : addDays(today, 1 - Number(v)));
        return `<button type="button" class="chip" data-action="exp-range" data-v="${v}" aria-pressed="${on}">${esc(t(k))}</button>`;
      }).join("");
      return `<div class="section exp"><h3>${esc(t("expWhat"))}</h3>
          <div class="seg three small" role="group" aria-label="${esc(t("expWhat"))}">${kinds}</div></div>
        <div class="section exp"><h3>${esc(t("expPeriod"))}</h3>
          <div class="chips">${presets}</div>
          <div class="dates"><label class="field">${esc(t("expFrom"))}<input type="date" data-exp="from" value="${esc(ex.from)}" max="${esc(today)}"></label>
            <label class="field">${esc(t("expTo"))}<input type="date" data-exp="to" value="${esc(ex.to)}" max="${esc(today)}"></label></div>
          <p class="hint" style="text-align:left">${esc(t("expHint"))}</p></div>
        <div class="section exp" id="exp-live">${this._exportLive()}</div>`;
    }
    // Updates the summary, buttons and quick choices in place, without touching the date fields.
    _syncExport() {
      const live = this._sheet.querySelector("#exp-live");
      if (!live || !this._exp) return;
      live.innerHTML = this._exportLive();
      const today = dayKey(new Date());
      this._sheet.querySelectorAll("[data-action=exp-range]").forEach((b) => {
        const v = b.dataset.v;
        b.setAttribute("aria-pressed", String(this._exp.to === today && this._exp.from === (v === "all" ? this._firstDay() : addDays(today, 1 - Number(v)))));
      });
    }
    _exportName() { const ex = this._exp; return `babyessentials-${ex.kind}-${ex.from}_${ex.to}.csv`; }
    _exportDone(text, err = false) {
      if (!this._exp) return;
      this._exp.msg = text; this._exp.err = err;
      this._syncExport();
    }
    async _exportDownload() {
      const csv = this._exportCsv();
      if (!csv) return;
      const name = this._exportName();
      // BOM so Excel reads æ, ø and å correctly.
      const blob = new Blob(["\ufeff" + csv], { type: "text/csv;charset=utf-8" });
      // On phones the share sheet works where downloads often do not (Save to Files, or send it on).
      try {
        const file = new File([blob], name, { type: "text/csv" });
        if (window.matchMedia?.("(pointer: coarse)").matches && navigator.canShare?.({ files: [file] })) {
          await navigator.share({ files: [file], title: name });
          this._exportDone(t("expSaved"));
          return;
        }
      } catch (err) {
        if (err?.name === "AbortError") return; // the user closed the share sheet
      }
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url; a.download = name; a.style.display = "none";
      this._sheet.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 10000);
      this._exportDone(t("expSaved"));
    }
    async _exportCopy() {
      const csv = this._exportCsv();
      if (!csv) return;
      let ok = false;
      try { if (navigator.clipboard && window.isSecureContext) { await navigator.clipboard.writeText(csv); ok = true; } } catch (_) { /* fall back below */ }
      if (!ok) {
        // Plain http has no clipboard API: copy from a hidden field inside the open dialog.
        const ta = document.createElement("textarea");
        ta.value = csv; ta.setAttribute("readonly", "");
        ta.style.cssText = "position:fixed;top:0;left:0;width:1px;height:1px;opacity:0";
        this._sheet.appendChild(ta);
        ta.select();
        try { ok = document.execCommand("copy"); } catch (_) { ok = false; }
        ta.remove();
      }
      this._exportDone(ok ? t("expCopied") : t("expCopyFail"), !ok);
    }

    /* ---------- events ---------- */
    _onInput(e) {
      const el = e.target;
      if (el.dataset?.exp && this._exp) {
        this._exp[el.dataset.exp] = el.value;
        this._exp.msg = "";
        this._syncExport();
        return;
      }
      if (!this._form) return;
      if (el.dataset?.ml) {
        // Typed amount: digits only, 0–1000 ml. Update the save button in place so the field keeps focus.
        const digits = el.value.replace(/\D/g, "").slice(0, 4);
        if (digits !== el.value) el.value = digits;
        this._form[el.dataset.ml] = clampMl(digits || 0);
        this._form.error = "";
        this._syncFeedSave();
        return;
      }
      if (!el.dataset?.field) return;
      this._form[el.dataset.field] = el.value;
      if (el.dataset.adjust) {
        this._form.by = null;
        this._sheet.querySelectorAll("[data-action=adjust-by]").forEach((b) => b.setAttribute("aria-pressed", "false"));
        const at = this._adjustTarget(), btn = this._sheet.querySelector("[data-action=save-start]");
        if (btn) { btn.disabled = this._busy || at === null; btn.textContent = at === null ? t("validTime") : t("saveStart", { t: hm(at) }); }
      }
    }
    _syncFeedSave() {
      const f = this._form, btn = this._sheet.querySelector("[data-action=save-feed]");
      if (!f || !btn) return;
      const total = f.breast + f.formula;
      btn.disabled = total === 0 || this._busy;
      btn.textContent = total === 0 ? t("chooseAmount") : (this._pane === "feed" ? t("save", { ml: total }) : t("saveChangeMl", { ml: total }));
    }
    // Tapping the number selects it, so typing replaces it.
    _onFocus(e) {
      const el = e.target;
      if (el?.dataset?.ml) setTimeout(() => { try { el.select(); } catch (_) { /* gone */ } }, 0);
    }
    _onChange(e) {
      const el = e.target;
      if (el?.dataset?.ml && this._form) el.value = String(this._form[el.dataset.ml]); // show the clamped value
    }

    async _onClick(e) {
      const el = e.target.closest?.("[data-action]");
      if (!el || el.disabled) return;
      const a = el.dataset.action;
      const step = this._config.step;
      switch (a) {
        case "retry": this._reload(); return;
        // Starting sleep is instant; stopping asks first.
        case "toggle-sleep": return this._ongoing() ? this._openPane("confirm-stop") : this._toggleSleep();
        case "confirm-stop": this._closeSheet(); return this._toggleSleep();
        case "undo": return this._undo();
        case "dismiss-toast": this._dismissToast(); return;
        case "adjust-start": {
          const rec = this._sleep.find((r) => r.id === this._toast?.adjust && !r.end);
          this._dismissToast();
          if (!rec) return;
          const base = Date.parse(rec.start), d = new Date(base);
          return this._openPane("adjust-start", { id: rec.id, base, time: `${pad(d.getHours())}:${pad(d.getMinutes())}`, by: null, error: "" });
        }
        case "adjust-by": {
          const n = Number(el.dataset.n), d = new Date(this._form.base - n * 60000);
          this._form.by = n; this._form.time = `${pad(d.getHours())}:${pad(d.getMinutes())}`; this._form.error = "";
          this._renderSheet(); return;
        }
        case "save-start": return this._saveStart();
        case "open-feed":
          return this._openPane("feed", { breast: 0, formula: 0, when: "now", time: localInput(new Date(Date.now() - 30 * 60000)), note: "", error: "" });
        case "open-history": this._view = this._wk = dayKey(new Date()); this._pick = null; return this._openPane("history");
        case "timeline": return this._toggleTimeline();
        case "close": this._closeSheet(); return;
        case "back": this._form = null; this._pane = "history"; this._renderSheet(); this._animate("swap", 260); return;
        case "use-last": { const l = this._lastFeed(); if (l) { this._form.breast = clampMl(l.e.breast_milk_ml); this._form.formula = clampMl(l.e.formula_ml); this._renderSheet(); } return; }
        case "step": {
          // A typed amount off the step (23) first snaps to it (+ → 25, − → 20), then moves a whole step.
          const cur = clampMl(this._form[el.dataset.key]), dir = Number(el.dataset.d);
          const off = cur % step;
          this._form[el.dataset.key] = clampMl(off ? (dir > 0 ? cur - off + step : cur - off) : cur + dir * step);
          this._bump = el.dataset.key; this._renderSheet(); this._bump = "";
          return;
        }
        case "when": this._form.when = el.dataset.v; this._renderSheet(); return;
        case "save-feed": return this._saveFeed();
        case "save-sleep": return this._saveSleep();
        case "tab": {
          const to = TABS.indexOf(el.dataset.v), from = TABS.indexOf(this._tab);
          if (to >= 0 && to !== from) { this._tab = TABS[to]; this._renderSheet(); this._animate(to > from ? "swipe-next" : "swipe-prev", 320); }
          return;
        }
        case "exp-kind": this._exp.kind = el.dataset.v; this._exp.msg = ""; this._renderSheet(); return;
        case "exp-range": {
          const today = dayKey(new Date()), v = el.dataset.v;
          this._exp.to = today;
          this._exp.from = v === "all" ? this._firstDay() : addDays(today, 1 - Number(v));
          this._exp.msg = ""; this._renderSheet(); return;
        }
        case "exp-download": return this._exportDownload();
        case "exp-copy": return this._exportCopy();
        case "day": { const n = addDays(this._view, Number(el.dataset.d)); if (n <= dayKey(new Date())) { this._view = this._wk = n; this._pick = null; this._renderSheet(); this._animate("swap", 260); } return; }
        // Browse weeks without leaving the chosen day; never past today.
        case "week": {
          const today = dayKey(new Date());
          let n = addDays(this._wk, 7 * Number(el.dataset.d));
          if (n > today) n = today;
          if (n !== this._wk) { this._wk = n; this._pick = null; this._renderSheet(); }
          return;
        }
        case "pick-bar": this._pick = this._pick === el.dataset.d ? null : el.dataset.d; this._renderSheet(); return;
        case "edit-feed": {
          const it = this._feeds.find((x) => x.id === el.dataset.id); if (!it) return;
          return this._openPane("edit-feed", { id: it.id, updated_at: it.updated_at, breast: clampMl(it.breast_milk_ml), formula: clampMl(it.formula_ml), time: localInput(new Date(it.timestamp)), note: it.note || "", error: "", confirmDelete: false });
        }
        case "edit-sleep": {
          const it = this._sleep.find((x) => x.id === el.dataset.id); if (!it) return;
          return this._openPane("edit-sleep", { id: it.id, updated_at: it.updated_at, ongoing: !it.end, start: localInput(new Date(it.start)), end: it.end ? localInput(new Date(it.end)) : "", note: it.note || "", error: "", confirmDelete: false });
        }
        case "add-sleep": {
          const end = new Date(); const start = new Date(end.getTime() - 90 * 60000);
          return this._openPane("add-sleep", { start: localInput(start), end: localInput(end), note: "", error: "" });
        }
        case "ask-delete": this._form.confirmDelete = true; this._renderSheet(); return;
        case "cancel-delete": this._form.confirmDelete = false; this._renderSheet(); return;
        case "confirm-delete": return this._delete(el.dataset.kind);
        default: return;
      }
    }

    async _run(fn) {
      if (this._busy) return null;
      this._busy = true;
      this._renderCard();
      try { return await fn(); }
      finally { this._busy = false; this._renderCard(); }
    }

    async _toggleSleep() {
      const ongoing = this._ongoing();
      await this._run(async () => {
        try {
          if (ongoing) {
            await this._ws({ type: "babyes/sleep/stop" });
            await this._reload();
            this._showToast(t("sleepStopped", { t: hm(Date.now()) }));
          } else {
            const rec = await this._ws({ type: "babyes/sleep/start" });
            await this._reload();
            this._showToast(t("sleepStarted", { t: hm(Date.now()) }), rec?.id ? { kind: "sleep", id: rec.id } : null, false, rec?.id || null);
          }
        } catch (err) { this._showToast(errText(err), null, true); }
      });
    }

    async _undo() {
      const u = this._toast?.undo;
      if (!u) return;
      await this._run(async () => {
        try {
          // Deletes only the single entry created by this card moments ago.
          await this._ws({ type: u.kind === "feed" ? "babyes/feed/delete" : "babyes/sleep/delete", entry_id: u.id });
          await this._reload();
          this._showToast(t("undone"));
        } catch (err) { this._showToast(errText(err), null, true); }
      });
    }

    _feedPayload(f, isNew) {
      const breast = clampMl(f.breast), formula = clampMl(f.formula);
      if (breast + formula === 0) throw new Error(t("pickAmount"));
      let ts;
      if (isNew && f.when === "now") ts = new Date().toISOString();
      else {
        const d = new Date(f.time);
        if (!f.time || Number.isNaN(d.getTime())) throw new Error(t("validTime"));
        ts = d.toISOString();
      }
      return { breast_milk_ml: breast, formula_ml: formula, timestamp: ts, note: String(f.note || "").slice(0, 250) };
    }

    async _saveFeed() {
      const f = this._form, isNew = this._pane === "feed";
      let payload;
      try { payload = this._feedPayload(f, isNew); } catch (err) { f.error = errText(err); this._renderSheet(); return; }
      await this._run(async () => {
        try {
          if (isNew) {
            const rec = await this._ws({ type: "babyes/feed/add", ...payload });
            this._closeSheet();
            await this._reload();
            this._showToast(t("mlSaved", { ml: payload.breast_milk_ml + payload.formula_ml }), rec?.id ? { kind: "feed", id: rec.id } : null);
          } else {
            await this._ws({ type: "babyes/feed/update", entry_id: f.id, expected_updated_at: f.updated_at, ...payload });
            await this._reload();
            this._pane = "history"; this._form = null; this._renderSheet();
            this._showToast(t("feedChanged"));
          }
        } catch (err) { if (this._form) { this._form.error = errText(err); this._renderSheet(); } else this._showToast(errText(err), null, true); }
      });
    }

    async _saveSleep() {
      const f = this._form, isAdd = this._pane === "add-sleep";
      const s = new Date(f.start), e = f.end ? new Date(f.end) : null;
      const fail = (key) => { f.error = t(key); this._renderSheet(); };
      if (!f.start || Number.isNaN(s.getTime())) return fail("chooseStart");
      if (f.end && Number.isNaN(e.getTime())) return fail("validWake");
      if (!e && (isAdd || !f.ongoing)) return fail("chooseWake");
      if (e && e <= s) return fail("wakeAfter");
      await this._run(async () => {
        try {
          const note = String(f.note || "").slice(0, 500);
          if (isAdd) await this._ws({ type: "babyes/sleep/add", start: s.toISOString(), end: e.toISOString(), note });
          else await this._ws({ type: "babyes/sleep/update", entry_id: f.id, expected_updated_at: f.updated_at, start: s.toISOString(), end: e ? e.toISOString() : null, note });
          await this._reload();
          this._pane = "history"; this._form = null; this._renderSheet();
          this._showToast(isAdd ? t("sleepAdded") : t("sleepChanged"));
        } catch (err) { if (this._form) { this._form.error = errText(err); this._renderSheet(); } }
      });
    }

    async _delete(kind) {
      const f = this._form;
      if (!f?.id || !f.confirmDelete) return;
      await this._run(async () => {
        try {
          await this._ws({ type: kind === "feed" ? "babyes/feed/delete" : "babyes/sleep/delete", entry_id: f.id });
          await this._reload();
          this._pane = "history"; this._form = null; this._renderSheet();
          this._showToast(kind === "feed" ? t("feedDeleted") : t("sleepDeleted"));
        } catch (err) { if (this._form) { this._form.error = errText(err); this._renderSheet(); } }
      });
    }
  }

  /* ---------- normal and full ----------
   * Two larger layouts on top of the same diary, forms and sync as the compact card.
   * normal: the status card, with the day drawn as a sky, or the camera when it is on.
   * full: the same card with the log beside or below it.
   * SKY holds the methods that differ; setConfig puts them on the card when one of the
   * two is chosen, so the compact layout runs exactly as before. */
  const SKY = {};
  Object.assign(ICON, {
    dl: "M12 3v12m-4-4 4 4 4-4M5 21h14",
    nap: "M4 18h16M7 14a5 5 0 0 1 10 0M12 4v2M4.5 7.5 6 9M19.5 7.5 18 9",
    flip: "M21 11a9 9 0 0 0-16-5L3 9m0-6v6h6M3 13a9 9 0 0 0 16 5l2-3m0 6v-6h-6",
    soundOff: "M11 4L5 9H2v6h3l6 5zM16 9l6 6m0-6-6 6",
    soundOn: "M11 4L5 9H2v6h3l6 5zM15 8a6 6 0 0 1 0 8M18 5a10 10 0 0 1 0 14",
    expand: "M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5",
    camoff: "M2 2l20 20M16 16v1a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2h2m4 0h4a2 2 0 0 1 2 2v3.3l1 1L22 7v10",
  });
  const HOUR = 3600000;
  const night = (ms) => { const h = new Date(ms).getHours(); return h >= 18 || h < 6; };
  // Local calendar days, including the short and long days at DST changes.
  const winOf = (k) => [fromKey(k).getTime(), fromKey(addDays(k, 1)).getTime()];
  const curDay = (now = Date.now()) => dayKey(new Date(now));
  const dayAxis = () => [0, 6, 12, 18, 24].map((h) => `<span>${H12 ? hourLabel(h) : `${pad(h)}:00`}</span>`).join("");
  const overlap = (r, a, b, now) => { const [f, to] = range(r, now); return Math.max(0, Math.min(to, b) - Math.max(f, a)); };
  const pctOf = (ms, a, b) => {
    if (ms <= a) return 0;
    if (ms >= b) return 100;
    if (b - a === 24 * HOUR) return (ms - a) / (24 * HOUR) * 100;
    // Space the six-hour marks equally even on a day with 23 or 25 hours.
    const d = new Date(ms), slot = Math.floor(d.getHours() / 6);
    const left = d.setHours(slot * 6, 0, 0, 0), right = d.setHours(slot * 6 + 6, 0, 0, 0);
    return (slot + (ms - left) / (right - left)) * 25;
  };
  const spanHm = (a, b) => `${hm(a)}–${hm(b)}`;
  const sleepKind = (s) => t(night(s) ? "night" : new Date(s).getHours() < 11 ? "morningNap" : "planNap");
  // Short form for tight columns: "8 h 42", "25 min".
  const short = (ms) => { const v = Math.max(0, Math.round(ms / 60000)), h = Math.floor(v / 60), m = v % 60; return h ? `${h} ${t("h")} ${pad(m)}` : `${m} ${t("min")}`; };
  const whenDay = (ms) => {
    const k = dayKey(new Date(ms)), today = dayKey(new Date());
    if (k === today) return "";
    if (k === addDays(today, -1)) return t("yesterdayAt");
    return fmt(new Date(ms), { weekday: "short" });
  };
  const mins = (ms) => dur(ms / 60000);

  // The day as a sky: midnight at the left foot, noon at the top, midnight at the right foot.
  // Hours run 0-24 and are placed with pctOf, so the days with 23 or 25 hours fit too.
  const arcAt = (t, k = 0) => { const a = Math.PI * (1 - t / 24); return [169 + (152 + k) * Math.cos(a), 150 - (124 + k) * Math.sin(a)]; };
  const arcLine = (a, z) => {
    const n = Math.max(2, Math.ceil((z - a) * 6));
    return Array.from({ length: n + 1 }, (_, i) => { const [x, y] = arcAt(a + (z - a) * i / n); return `${i ? "L" : "M"}${x.toFixed(1)} ${y.toFixed(1)}`; }).join("");
  };
  // Drawn just outside the line, so the line and the sleep under it stay visible.
  const orb = (asleep, x, y) => `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)})">${asleep
    ? '<path transform="translate(-13 -13) scale(1.08)" d="M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5z" fill="#f2d48a"/>'
    : `<g transform="scale(.82)"><g stroke="#f6d07a" stroke-width="2.6" stroke-linecap="round">${Array.from({ length: 8 }, (_, i) => `<path transform="rotate(${i * 45})" d="M0-14.5V-18"/>`).join("")}</g><circle r="10" fill="#f6d07a"/></g>`}</g>`;
  // Rounded ends reach 0.4 h past the line, so it is drawn that much shorter; short naps become a dot.
  const arcSpan = (a, z) => z - a > 0.9 ? arcLine(a + 0.4, z - 0.4) : arcLine((a + z) / 2 - 0.02, (a + z) / 2 + 0.02);
  const skyArc = (d, asleep, aria) => `<svg class="rk-arc" viewBox="-14 -18 366 190" fill="none" stroke-linecap="round" role="img" aria-label="${esc(aria)}">
      <path d="${arcLine(0, 24)}" stroke="#fff" stroke-opacity=".1" stroke-width="13"/>
      ${d.plan.map(([a, z]) => `<path d="${arcLine(a + 0.12, Math.max(a + 0.14, z - 0.12))}" stroke="#93a3ad" stroke-width="13"/><path d="${arcLine(a + 0.12, Math.max(a + 0.14, z - 0.12))}" stroke="var(--rk-sky)" stroke-width="9.5"/>`).join("")}
      ${d.sleep.map(([a, z]) => `<path d="${arcSpan(a, z)}" stroke="#b9c9d3" stroke-width="13"/>`).join("")}
      ${d.feeds.map((t) => { const [a, b] = arcAt(t, -10), [x, y] = arcAt(t, 10), p = `M${a.toFixed(1)} ${b.toFixed(1)}L${x.toFixed(1)} ${y.toFixed(1)}`; return `<path d="${p}" stroke="var(--rk-sky)" stroke-width="9"/><path d="${p}" stroke="#3fc4b0" stroke-width="4.5"/>`; }).join("")}
      ${orb(asleep, ...arcAt(d.now, asleep ? 21 : 26))}</svg>`;
  // The same day as a straight line under the video.
  const at = (h) => (h / 0.24).toFixed(2) + "%";
  const skyBar = (d, asleep, aria) => `<div class="rk-bar" role="img" aria-label="${esc(aria)}"><div>${d.sleep.map(([a, z]) => `<i style="left:${at(a)};width:${at(z - a)}"></i>`).join("")}${d.plan.map(([a, z]) => `<em style="left:${at(a)};width:${at(z - a)}"></em>`).join("")}${d.feeds.map((t) => `<b style="left:${at(t)}"></b>`).join("")}</div><svg viewBox="-21 -21 42 42" style="left:${at(d.now)}">${orb(asleep, 0, 0)}</svg></div>`;

  /* ---------- the sleep plan, as data ---------- */
  SKY._planData = function () {
    const p = this._plan;
    if (!this._config.sleep_plan || !p) return { state: "none" };
    if (p.missing) return { state: "missing" };
    if (!p.ready) return { state: "notready", need: p.days_needed ?? 3, have: p.days_used ?? 0 };
    const now = Date.now(), day = p.days?.[0];
    const rec = p.recommendation;
    const recDay = rec && now - Date.parse(rec.updated_at) < 36 * HOUR ? rec.days?.find((d) => d.date === day?.date) : null;
    let items, note = "";
    if (recDay) {
      items = recDay.naps.map((n) => ({ a: Date.parse(n.start), b: Date.parse(n.end) }))
        .map((n) => ({ ...n, status: n.b <= now ? "done" : n.a <= now ? "ongoing" : "planned" }));
      note = t("planRec", { src: rec.source || "assistant", t: hm(Date.parse(rec.updated_at)) }) + (rec.note ? `. ${rec.note}` : "");
    } else items = (day?.naps || []).map((n) => ({ a: Date.parse(n.start), b: Date.parse(n.end), status: n.status }));
    items = items.filter((n) => Number.isFinite(n.a) && Number.isFinite(n.b));
    const bed = recDay?.bedtime ? Date.parse(recDay.bedtime) : Date.parse(day?.bedtime);
    return { state: "ok", items, bed: Number.isFinite(bed) ? bed : null, note, tomorrow: !!day && day.date !== dayKey(new Date()) };
  };

  /* ---------- the card ---------- */
  SKY._renderCard = function () {
    if (!this._cardEl) return;
    this._applyFeedColour();
    const now = Date.now(), ready = this._loaded, ongoing = this._ongoing(), cam = !!this._camPane;

    // Status card
    let lbl, big, sub = "";
    if (!ready) { lbl = this._loadErr ? t("loadFailed") : t("loading"); big = "–"; }
    else if (ongoing) { lbl = t("sleptFor", { name: this._name }); big = mins(now - Date.parse(ongoing.start)); }
    else {
      const w = this._lastWake();
      if (w === null) { lbl = this._name; big = t("awakeShort"); sub = t("noSleepYet"); }
      else { lbl = t("awakeFor", { name: this._name }); big = mins(now - w); }
    }
    const dis = !ready || this._busy ? " disabled" : "";
    const tone = ongoing || !ready ? "night" : "day";
    const camTop = cam
      ? `<div class="rk-cam"><slot name="camera"></slot>
          <span class="rk-pill rk-onair"><i></i><span>${esc(t(this._camState || "camConnecting"))}</span></span>
          <button type="button" class="rk-full" data-action="camera-large" aria-label="${esc(t("camLarge"))}">${icon("expand", 20)}</button></div>`
      : "";
    const camOff = cam || !this._config.camera ? "" : `<span class="rk-off" role="img" aria-label="${esc(t("camOff"))}">${icon("camoff", 20)}</span>`;

    // Toast (started, stopped, saved, undo, change start)
    let toast = "";
    if (this._toast) {
      const ts = this._toast;
      toast = `<div class="rk-toast" role="status" aria-live="polite"><div class="toast${ts.error ? " err" : ""}">${icon(ts.error ? "close" : "check", 19)}<span>${esc(ts.text)}</span>`
        + (ts.adjust ? `<button type="button" data-action="adjust-start" aria-label="${esc(t("changeStartAria"))}"${this._busy ? " disabled" : ""}>${esc(t("changeStart"))}</button>` : "")
        + (ts.undo ? `<button type="button" data-action="undo"${this._busy ? " disabled" : ""}>${esc(t("undo"))}</button>` : "")
        + `<button type="button" class="x" data-action="dismiss-toast" aria-label="${esc(t("dismiss"))}">${icon("close", 18)}</button></div></div>`;
    }
    if (!ready) {
      this._cardEl.innerHTML = `<div class="rk-wrap"><div class="rk${this._config.layout === "full" ? "" : " solo"}"><div class="rk-left"><section class="rk-hero wait ${tone}${cam ? " cam" : ""}" aria-label="${esc(t("statusNow"))}">${camTop}${camOff}
          <div class="rk-now"><span class="rk-lbl">${esc(lbl)}</span><h2 class="rk-big">${esc(big)}</h2></div>
          ${this._loadErr ? `<div class="rk-btns one"><button type="button" class="rk-main" data-action="retry">${esc(t("retry"))}</button></div>` : ""}</section>${toast}</div></div></div>`;
      return;
    }

    // The day from midnight to midnight
    const [A, B] = winOf(curDay(now));
    const plan = this._planData();
    const hours = (ms) => pctOf(ms, A, B) * 0.24;
    const sky = {
      now: hours(now),
      sleep: this._sleep.map((x) => range(x, now)).filter(([f, to]) => to > A && f < B && to > f).map(([f, to]) => [hours(f), hours(to)]),
      plan: plan.state === "ok" ? plan.items.filter((n) => n.status === "planned" && n.b > now && n.a < B).map((n) => [hours(Math.max(n.a, now)), hours(n.b)]) : [],
      feeds: this._feeds.map((e) => Date.parse(e.timestamp)).filter((ms) => ms >= A && ms < B).map(hours),
    };
    const slept = mins(this._sleep.reduce((s, r) => s + overlap(r, A, B, now), 0));
    const tlAria = t("skyAria", { d: slept });
    const sum = `<span class="rk-sum">${esc(t("sleepToday"))} <b>${esc(slept)}</b></span>`;
    // Next nap (or bedtime) opens the plan
    let next = "";
    if (plan.state === "ok" || plan.state === "notready") {
      const n = plan.state === "ok" ? plan.items.find((x) => x.status === "planned" && x.b > now) : null;
      const what = plan.state === "notready" ? t("planWait")
        : n ? t("skyNap", { t: hm(n.a) }) : plan.bed && plan.bed > now ? t("skyBed", { t: hm(plan.bed) }) : t("noMoreNapsToday");
      next = `<button type="button" class="rk-next" data-action="open-plan" aria-haspopup="dialog" aria-label="${esc(`${what}. ${t("showPlan")}`)}">
          <span>${esc(what)}</span>${icon("right", 18)}</button>`;
    }

    // Log: everything since midnight, and the day before on request. A day tapped in the week shows only that day.
    const cur = curDay(now), day = this._logDay && this._logDay < cur && this._logDay > addDays(cur, -7) ? this._logDay : null;
    const [from, until] = day ? winOf(day) : [this._more ? fromKey(addDays(cur, -1)).getTime() : A, B];
    const show = this._logShow || "all";
    const entries = [
      ...(show === "feed" ? [] : this._sleep).filter((r) => { const [f, to] = range(r, now); return to > from && f < until; })
        .map((r) => { const s = Date.parse(r.start), e = r.end ? Date.parse(r.end) : null; return { at: s, sleep: true, r, s, e }; }),
      ...(show === "sleep" ? [] : this._feeds).filter((e) => { const ms = Date.parse(e.timestamp); return ms >= from && ms < until; })
        .map((e) => ({ at: Date.parse(e.timestamp), sleep: false, e })),
    ].sort((x, y) => y.at - x.at);
    // The icon says what it is; the text for screen readers says it in words.
    // Filtered on sleep, a line between two sleeps says how long the baby was awake.
    let split = false;
    const rows = entries.map((x, i) => {
      let head = "";
      const later = show === "sleep" && i ? entries[i - 1] : null;
      if (later && x.e !== null && later.s - x.e >= 60000) head = `<div class="rk-gap"><span>${esc(t("awakeShort"))}</span><span class="num">${esc(mins(later.s - x.e))}</span></div>`;
      if (!day && !split && (x.sleep ? x.e ?? now : x.at) < A) { split = true; head += `<h3 class="rk-cap">${esc(t("yesterday"))}</h3>`; }
      if (x.sleep) {
        const span = x.e === null ? `${hm(x.s)} – ${t("nowWord")}` : `${hm(x.s)} – ${hm(x.e)}`;
        return `${head}<button type="button" class="rk-it" data-action="edit-sleep" data-id="${esc(x.r.id)}" aria-label="${esc(`${t("editSleep")}, ${sleepKind(x.s).toLowerCase()} ${span}`)}">
          <span class="rk-ic${x.e === null ? " live" : ""}">${icon(night(x.s) ? "moon" : "nap", 22)}</span><span class="num">${esc(span)}</span>
          <strong class="num">${esc(mins((x.e ?? now) - x.s))}</strong>${icon("pencil", 19)}</button>`;
      }
      const b = num(x.e.breast_milk_ml), f = num(x.e.formula_ml), what = b && f ? t("mixed") : f ? t("formulaShort") : "";
      return `${head}<button type="button" class="rk-it" data-action="edit-feed" data-id="${esc(x.e.id)}" aria-label="${esc(`${t("editFeedAria", { t: hm(x.at) })}, ${b + f} ml${what ? `, ${what}` : ""}`)}">
          <span class="rk-ic f">${icon("bottle", 22)}</span><span class="num">${esc(hm(x.at))}${what ? ` <span class="rk-mut">${what}</span>` : ""}</span>
          <strong class="num">${esc(`${b + f} ml`)}</strong>${icon("pencil", 19)}</button>`;
    }).join("") || `<p class="rk-empty">${esc(t(day ? { sleep: "noSleepDay", feed: "noFeedDay" }[show] || "nothingDay" : { sleep: "noSleepToday", feed: "noBottleToday" }[show] || "nothingToday"))}</p>`;
    const filter = [["all", t("all")], ["sleep", t("legendSleep")], ["feed", t("legendFeed")]]
      .map(([v, label]) => `<button type="button" data-action="log-show" data-v="${v}" aria-pressed="${v === show}">${esc(label)}</button>`).join("");

    const last = this._lastFeed();
    const lastMl = last ? num(last.e.total_ml ?? num(last.e.breast_milk_ml) + num(last.e.formula_ml)) : 0, lastDay = last ? whenDay(last.t) : "";
    const lastTxt = !last ? t("noneYet") : lastDay ? `${lastMl} ml ${lastDay} ${hm(last.t)}` : t("mlAt", { ml: lastMl, t: hm(last.t) });
    const pen = ongoing ? `<button type="button" class="rk-pen" data-action="adjust-ongoing" aria-label="${esc(t("changeStartAria"))}"${dis}>${icon("pencil", 19)}</button>` : "";
    const nowBox = (sum) => `<div class="rk-now"><span class="rk-lbl">${esc(lbl)}</span><div class="rk-time${big.length > 9 ? " long" : ""}"><h2 class="rk-big"><button type="button" class="rk-hist" data-action="open-history" aria-haspopup="dialog" aria-label="${esc(`${big}. ${t("history")}`)}" title="${esc(t("history"))}">${esc(big)}</button></h2>${pen}</div>${sub ? `<span class="rk-lbl">${esc(sub)}</span>` : sum}</div>`;
    const btns = `<div class="rk-btns"><button type="button" class="rk-main" data-action="toggle-sleep"${dis}>${esc(t(ongoing ? "stopSleep" : "startSleep"))}</button>
          <button type="button" class="rk-feed" data-action="open-feed" aria-haspopup="dialog" aria-label="${esc(`${t("newBottle")}. ${t("lastBottle")}: ${lastTxt}`)}"><b>${icon("plus", 18)}${esc(t("legendFeed"))}</b><small>${esc(lastTxt)}</small></button></div>`;
    const hero = `<section class="rk-hero ${tone}${cam ? " cam" : ""}" aria-label="${esc(t("statusNow"))}">${cam
      ? `${camTop}${skyBar(sky, !!ongoing, tlAria)}<div class="rk-row">${nowBox("")}<div class="rk-side">${sum}${next}</div></div>`
      : `${camOff}<div class="rk-sky">${skyArc(sky, !!ongoing, tlAria)}${nowBox(sum)}<div class="rk-feet"><span aria-hidden="true">${hourLabel(0)}</span>${next}<span aria-hidden="true">${hourLabel(24)}</span></div></div>`}${btns}</section>`;

    const title = day ? fmt(fromKey(day), { weekday: "short", day: "numeric", month: "short" }) : t("log");
    const log = this._config.layout !== "full" ? "" : `
      <section class="rk-list" aria-label="${esc(t("log"))}"><div class="rk-lhead"><h2>${esc(title.charAt(0).toUpperCase() + title.slice(1))}</h2><div class="rk-seg" role="group" aria-label="${esc(t("logFilter"))}">${filter}</div></div>${rows}
          <div class="rk-foot"><button type="button" class="rk-txt" data-action="add-past" aria-haspopup="dialog" aria-label="${esc(t("addPast"))}">${icon("plus", 18)}${esc(t("add"))}</button>
            ${day ? `<button type="button" class="rk-txt" data-action="log-day">${esc(t("showToday"))}</button>`
              : `<button type="button" class="rk-txt rk-more" data-action="toggle-more" aria-pressed="${!!this._more}">${esc(t(this._more ? "hideYesterday" : "showYesterday"))}</button>`}
            <button type="button" class="rk-txt" data-action="open-history" aria-haspopup="dialog">${esc(t("history"))}</button></div>
      </section>`;
    this._cardEl.innerHTML = `<div class="rk-wrap"><div class="rk${cam ? " withcam" : ""}${log ? "" : " solo"}"><div class="rk-left">${hero}${log && !cam ? this._weekPanel(day || cur, sky.plan, now) : ""}${toast}</div>${log}</div></div>`;
  };

  // The last 7 days under the sky, only shown on a lying tablet (see the styles). Tap a day to see it in the log.
  SKY._weekPanel = function (pick, plan, now) {
    const cur = curDay(now);
    const days = Array.from({ length: 7 }, (_, i) => addDays(cur, -i)).map((k) => ({ k, ml: this._feedTotals(k).total, ...this._dayStats(k, now) }));
    const past = days.filter((s) => s.total && s.k !== cur);
    const avg = past.length ? mins(past.reduce((sum, s) => sum + s.total, 0) / past.length) : "–";
    const rows = days.map((s) => {
      const label = s.k === cur ? t("today") : fmt(fromKey(s.k), { weekday: "short" }), [a, b] = winOf(s.k);
      return `<button type="button" class="rk-wk${s.k === pick ? " on" : ""}" data-action="log-day" data-d="${s.k}" aria-pressed="${s.k === pick}" aria-label="${esc(t("weekRow", { d: label, x: mins(s.total), n: s.ml }))}">
          <span class="d">${esc(label)}</span>
          <span class="bar">${s.blocks.map((x) => `<i style="left:${x.l.toFixed(1)}%;width:${x.w.toFixed(1)}%"></i>`).join("")}${s.k === cur ? plan.map(([f, z]) => `<em style="left:${at(f)};width:${at(z - f)}"></em>`).join("") : ""}${this._feeds.filter((e) => e.local_date === s.k).map((e) => `<b style="left:${pctOf(Date.parse(e.timestamp), a, b).toFixed(1)}%"></b>`).join("")}</span>
          <strong class="t num">${esc(s.total ? short(s.total) : "–")}</strong><strong class="t num">${s.ml ? `${s.ml} ml` : "–"}</strong></button>`;
    }).join("");
    return `<section class="rk-week" aria-label="${esc(t("last7"))}"><div class="rk-whead"><h2>${esc(t("last7"))}</h2><span class="num">${esc(t("sleepAvg"))} <b>${esc(avg)}</b></span></div>
        <div class="rk-wkhead num" aria-hidden="true"><span></span><span class="hrs">${dayAxis()}</span><span>${icon("moon", 16)}</span><span>${icon("bottle", 16)}</span></div>
        <div class="rk-wks">${rows}</div></section>`;
  };

  /* ---------- camera ---------- */
  const CAMERA_OFF = ["off", "unavailable", "unknown", "disconnected", "offline", "error"];
  const CAM_CSS = `
  :host{display:block;position:relative;aspect-ratio:16/9;background:#141a1f;color:#fff;overflow:hidden}
  *{box-sizing:border-box}
  .stage{position:absolute;inset:0;margin:auto;overflow:hidden}
  .feed{position:absolute;inset:0;overflow:hidden}
  .feed>*{display:block;--ha-card-border-radius:0;--ha-card-border-width:0;--ha-card-box-shadow:none}
  .inverted .feed{transform:rotate(180deg)}
  .fail{position:absolute;inset:0;margin:auto;opacity:.7}
  [hidden]{display:none!important}
  .ico{fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round;flex:none}
  button{font:inherit;cursor:pointer;-webkit-tap-highlight-color:transparent;display:flex;align-items:center;justify-content:center;min-width:44px;height:44px;padding:0;gap:4px;border:0;border-radius:24px;background:#0d1217d9;color:#fff;pointer-events:auto}
  :is(button,input):focus-visible{outline:2px solid #c3e9fa;outline-offset:2px}
  .tools{position:absolute;bottom:10px;left:10px;right:62px;display:flex;justify-content:space-between;align-items:center;gap:6px;pointer-events:none}
  .flip{padding-inline:12px;font-size:13px}
  .flip[aria-pressed=true]{background:#c3e9fa;color:#12212c}
  .sound{display:flex;align-items:center;min-width:0;max-width:100%;padding-right:12px;gap:3px;background:#0d1217d9;border-radius:24px;pointer-events:auto}
  .sound button{background:none}
  input{appearance:none;-webkit-appearance:none;cursor:pointer;width:clamp(68px,14vw,156px);min-width:36px;max-width:100%;height:40px;padding:0;margin:0 5px;touch-action:pan-y;background:linear-gradient(to right,#c3e9fa var(--fill),#ffffff66 var(--fill)) no-repeat center/100% 4px}
  input::-webkit-slider-thumb{appearance:none;-webkit-appearance:none;width:16px;height:16px;border-radius:50%;background:#f4f6f8}
  input::-moz-range-thumb{width:16px;height:16px;border-radius:50%;background:#f4f6f8;border:0}
  output{font-size:13px;font-weight:600;font-variant-numeric:tabular-nums;text-align:center;width:45px;white-space:nowrap}
  .hint{position:absolute;left:0;bottom:50px;padding:5px 10px;background:#0d1217e6;font-size:13px;border-radius:12px}
  .exit{display:none}
  .wrap{position:absolute;inset:0;container-type:inline-size}
  /* large view: the same player in the top layer, so sound and rotation carry over */
  :host(:popover-open){position:fixed;inset:0;width:100dvw;height:100dvh;max-width:none;max-height:none;aspect-ratio:auto;margin:0;padding:0;border:0;background:#080b10}
  :host(:popover-open) .stage{width:min(100dvw,177.7778dvh);height:min(100dvh,56.25dvw)}
  :host(:popover-open) .feed{pointer-events:none}
  :host(:popover-open) .tools{right:10px}
  :host(:popover-open) .flip{margin-left:auto}
  :host(:popover-open) .exit{display:flex}
  @container (max-width:460px){
    .tools{top:8px;align-items:end;justify-content:flex-end}
    .sound{position:absolute;right:-52px;top:0}
    :host(:popover-open) .sound{right:0}
    output{display:none}
  }`;
  function cameraPane(entity) {
    const pane = document.createElement("div");
    pane.slot = "camera";
    pane.entity = entity;
    const root = pane.attachShadow({ mode: "open" });
    root.innerHTML = `<style>${CAM_CSS}</style><div class="wrap"><div class="stage"><div class="feed"></div>
      <div class="tools" hidden><div class="sound"><button type="button" class="mute"></button><input type="range" min="0" max="100" step="1"><output aria-hidden="true"></output></div>
        <button type="button" class="flip">${icon("flip", 20)}<span>180°</span></button>
        <button type="button" class="exit">${icon("close", 20)}</button>
        <span class="hint" role="status" hidden></span></div></div></div>`;
    const $ = (sel) => root.querySelector(sel);
    const stage = $(".stage"), feed = $(".feed"), tools = $(".tools"), mute = $(".mute"), slider = $("input"), out = $("output"), flip = $(".flip"), exit = $(".exit"), hint = $(".hint");
    const key = `babyes-card-camera.${entity}`;
    const readPref = (k) => { try { return localStorage.getItem(`${key}.${k}`); } catch (_) { return null; } };
    const remember = (k, v) => { try { localStorage.setItem(`${key}.${k}`, String(v)); } catch (_) { /* private mode */ } };
    let flipped = readPref("rotation") === "180", level = Math.min(100, Math.max(1, Number(readPref("volume")) || 40)), audible = false;
    let media = null, timer, graph = null, noticeTimer, disposed = false, generation = 0, card = null;

    const note = (key_) => {
      clearTimeout(noticeTimer);
      hint.textContent = t(key_); hint.hidden = false;
      noticeTimer = setTimeout(() => { hint.hidden = true; }, 3500);
    };
    const name = (el, key_) => { el.title = t(key_); el.setAttribute("aria-label", t(key_)); };
    const reflect = () => {
      const v = audible ? level : 0;
      stage.classList.toggle("inverted", flipped);
      flip.setAttribute("aria-pressed", String(flipped));
      name(flip, "camFlip"); name(exit, "camExit");
      mute.innerHTML = icon(audible ? "soundOn" : "soundOff", 20);
      name(mute, audible ? "camMute" : "camUnmute");
      slider.value = String(v);
      slider.setAttribute("aria-label", t("camVolume"));
      slider.setAttribute("aria-valuetext", t("camPercent", { n: v }));
      slider.style.setProperty("--fill", `${v}%`);
      out.textContent = `${v} %`;
    };

    // Home Assistant may supply HLS or WebRTC, including a separate invisible audio
    // player. Keep exactly one audio source, also when it swaps players on reconnect.
    const findMedia = (node, items = []) => {
      if (node.shadowRoot) findMedia(node.shadowRoot, items);
      for (const el of node.children) {
        if (el.matches("audio,video")) items.push(el);
        else if (!el.matches("style,svg,script")) findMedia(el, items);
      }
      return items;
    };
    const audioTrack = (m) => m?.srcObject?.getAudioTracks?.().find((x) => x.readyState !== "ended");
    const silent = (m) => {
      if (m.srcObject?.getAudioTracks) return !audioTrack(m);
      if (m.readyState >= 2 && m.audioTracks) return !m.audioTracks.length;
      if (m.readyState >= 2 && typeof m.mozHasAudio === "boolean") return !m.mozHasAudio;
      return false;
    };
    const quiet = () => {
      generation++;
      if (media) media.muted = true;
      if (!graph) return;
      graph.source.disconnect(); graph.gain.disconnect(); graph.context.close().catch(() => {}); graph = null;
    };
    const blocked = (id, key_) => {
      if (disposed || id !== generation) return;
      audible = false; quiet(); reflect(); note(key_);
    };
    const apply = (gesture, fromSlider = false) => {
      if (disposed) return;
      if (gesture) hint.hidden = true;
      const items = findMedia(feed);
      const usable = items.filter((m) => !silent(m));
      const next = usable.find((m) => audioTrack(m)) || usable.find((m) => m.readyState >= 2) || usable[0] || null;
      for (const item of items) if (item !== next && !item.muted) item.muted = true;
      if (next !== media || (graph && graph.track !== audioTrack(next))) { quiet(); media = next; gesture = true; }
      if (!audible) { quiet(); reflect(); return; }
      if (!media) { blocked(generation, items.length ? "camNoTrack" : "camNoPlayer"); return; }
      if (!gesture && (graph || !media.muted)) return;
      hint.hidden = true;
      const id = ++generation, value = level / 100;
      try {
        // Some tablets only allow changing the hardware volume. Use a gain node for
        // WebRTC when the native volume setter has no effect.
        let native = true;
        try { media.volume = value; native = Math.abs(media.volume - value) < 0.005; } catch (_) { native = false; }
        const Audio = window.AudioContext || window.webkitAudioContext;
        if (!native && !graph && audioTrack(media) && Audio) {
          const context = new Audio();
          try {
            const track = audioTrack(media), source = context.createMediaStreamSource(new MediaStream([track])), gain = context.createGain();
            source.connect(gain); gain.connect(context.destination);
            graph = { context, source, gain, track };
          } catch (_) { context.close().catch(() => {}); }
        }
        if (graph) {
          media.muted = true;
          graph.gain.gain.value = value;
          graph.context.resume().catch(() => blocked(id, "camTapSound"));
        } else {
          if (!native) {
            if (fromSlider) { blocked(id, "camHwSlider"); return; }
            note("camHw"); level = 100;
          }
          media.muted = false;
        }
        if (media.paused) media.play()?.catch(() => blocked(id, "camTapSound"));
        reflect();
      } catch (_) { blocked(id, "camSoundFail"); }
    };
    mute.onclick = () => { audible = !audible; apply(true); };
    slider.oninput = () => {
      audible = Number(slider.value) > 0;
      if (audible) { level = Number(slider.value); remember("volume", level); }
      apply(true, true);
    };
    flip.onclick = () => { flipped = !flipped; remember("rotation", flipped ? 180 : 0); reflect(); };

    const leave = () => {
      if (!pane.hasAttribute("popover")) return;
      if (pane.matches(":popover-open")) pane.hidePopover();
      pane.removeAttribute("popover");
    };
    exit.onclick = leave;
    pane.addEventListener("toggle", (e) => { if (e.newState === "closed" && !pane.matches(":popover-open")) leave(); });
    // False when there is no picture yet or the browser lacks popovers; the caller then opens Home Assistant's own view.
    pane.enlarge = () => {
      if (!card || !pane.showPopover) return false;
      try { pane.setAttribute("popover", "auto"); pane.showPopover(); exit.focus({ preventScroll: true }); return true; }
      catch (_) { pane.removeAttribute("popover"); return false; }
    };
    pane.setHass = (hass) => { if (card && card.hass !== hass) card.hass = hass; if (pane.lang !== LANG) { pane.lang = LANG; reflect(); } };
    pane.dispose = () => { disposed = true; clearInterval(timer); clearTimeout(noticeTimer); quiet(); leave(); };
    pane.connect = async (hass, say) => {
      try {
        const helpers = await window.loadCardHelpers();
        if (disposed) return;
        const el = helpers.createCardElement({ type: "picture-entity", entity, camera_image: entity, camera_view: "live", show_name: false, show_state: false, aspect_ratio: "16:9", fit_mode: "contain", tap_action: { action: "more-info" } });
        if (el.localName === "hui-error-card") throw new Error("camera card");
        el.hass = hass();
        feed.append(el);
        card = el;
        tools.hidden = false;
        say("camOn");
        timer = setInterval(() => { if (audible) apply(false); }, 900);
      } catch (_) {
        if (disposed) return;
        feed.innerHTML = icon("camoff", 40).replace("ico", "ico fail");
        say("camFailed");
      }
    };
    pane.lang = LANG;
    reflect();
    return pane;
  }

  /* ---------- popups and history ---------- */
  const SMALL = ["plan", "export", "add-past", "confirm-stop", "adjust-start"];
  SKY._smallSheet = function (title, body) {
    this._sheet.setAttribute("aria-label", title);
    this._sheet.innerHTML = `<div class="sheet-in"><div class="sheet-top"><span class="grab" aria-hidden="true"></span>
        <div class="titlebar"><h2 style="flex:1">${esc(title)}</h2><button type="button" class="round" data-action="close" aria-label="${esc(t("close"))}">${icon("close")}</button></div></div>
      <div class="scroll">${body}</div></div>`;
  };
  SKY._renderSheet = function () {
    const p = this._pane;
    if (!p) return;
    this._sheet.classList.toggle("small", SMALL.includes(p));
    // Opened from the card, an edit closes when it is saved instead of falling back to the history.
    if (p === "history" && this._fromMain) { this._fromMain = false; this._form = null; this._closeSheet(); return; }
    if (p === "plan") return this._smallSheet(t("planTitle"), this._planBody());
    if (p === "export") return this._smallSheet(t("exportDiary"), this._exportBody());
    if (p === "add-past") return this._smallSheet(t("addPast"), `<div class="section bare rk-pick">
        <button type="button" class="rk-choice" data-action="add-sleep">${icon("moon", 20)}<span><b>${esc(t("pastSleep"))}</b><small>${esc(t("pastSleepHint"))}</small></span></button>
        <button type="button" class="rk-choice" data-action="feed-earlier">${icon("bottle", 20)}<span><b>${esc(t("pastFeed"))}</b><small>${esc(t("pastFeedHint"))}</small></span></button></div>`);
    BabyEssentialsCard.prototype._renderSheet.call(this);
    if (this._fromMain) this._sheet.querySelector("[data-action=back]")?.remove();
  };

  SKY._planBody = function () {
    const d = this._planData(), now = Date.now();
    if (d.state === "missing") return `<p class="msg">${esc(t("planMissing"))}</p>`;
    if (d.state === "notready") return `<div class="section bare"><p class="msg">${esc(t("planNotReady", { n: d.need, have: d.have }))}</p>
        <button type="button" class="save" data-action="close">${esc(t("close"))}</button></div>`;
    if (d.state !== "ok") return "";
    const left = d.items.filter((n) => n.status === "planned").length;
    const head = [left ? (left === 1 ? t("napsLeft1") : t("napsLeft", { n: left })) : t("noMoreNaps"), d.bed ? t("bedAround", { t: hm(d.bed) }) : ""].filter(Boolean).join(", ");
    const row = (span, kind, len, cls) => `<div class="rk-prow ${cls}"><span class="num">${esc(span)}</span><span class="k"><i></i>${esc(kind)}</span><span class="num">${esc(len)}</span></div>`;
    const rows = d.items.map((n) => n.status === "ongoing" ? row(`${hm(n.a)} – ${t("nowWord")}`, t("planNapNow"), mins(now - n.a), "on")
      : n.status === "done" ? row(spanHm(n.a, n.b), `${t("planNap")}, ${t("planDone")}`, mins(n.b - n.a), "done")
      : n.status === "missed" ? row(spanHm(n.a, n.b), `${t("planNap")}, ${t("skipped")}`, "", "done")
      : row(spanHm(n.a, n.b), t("planNap"), mins(n.b - n.a), "plan")).join("")
      + (d.bed ? row(hm(d.bed), t("planBed"), "", "bed") : "");
    return `<div class="section bare"><p class="rk-sub num">${esc((d.tomorrow ? `${t("planTomorrow")}: ` : "") + head)}.</p>
        <div class="rk-plist${H12 ? " h12" : ""}">${rows}</div>${d.note ? `<p class="rk-sub">${esc(d.note)}</p>` : ""}
        <button type="button" class="save" data-action="close">${esc(t("close"))}</button></div>`;
  };

  // Export: what, period (7, 30, all, or own dates), and the two ways out.
  SKY._exportBody = function () {
    const today = dayKey(new Date());
    if (!this._exp) this._exp = { kind: "both", from: addDays(today, -6), to: today, msg: "", err: false, range: "7" };
    const ex = this._exp;
    const seg = (act, list, on) => list.map(([v, label]) => `<button type="button" data-action="${act}" data-v="${v}" aria-pressed="${on(v)}">${esc(label)}</button>`).join("");
    const kinds = seg("exp-kind", [["both", t("expAll")], ["sleep", t("tabSleep")], ["feed", t("expFeed")]], (v) => ex.kind === v);
    const periods = seg("exp-range", [["7", t("exp7")], ["30", t("exp30")], ["all", t("expAll")], ["custom", t("choose")]], (v) => (ex.range || "7") === v);
    const dates = ex.range === "custom" ? `<div class="dates"><label class="field">${esc(t("expFrom"))}<input type="date" data-exp="from" value="${esc(ex.from)}" max="${esc(today)}"></label>
        <label class="field">${esc(t("expTo"))}<input type="date" data-exp="to" value="${esc(ex.to)}" max="${esc(today)}"></label></div>` : "";
    return `<div class="section bare exp">
        <div class="rk-f"><span>${esc(t("expWhat"))}</span><div class="seg three small" role="group" aria-label="${esc(t("expWhat"))}">${kinds}</div></div>
        <div class="rk-f"><span>${esc(t("expPeriod"))}</span><div class="seg four small" role="group" aria-label="${esc(t("expPeriod"))}">${periods}</div></div>
        ${dates}<div id="exp-live">${this._exportLive()}</div></div>`;
  };
  SKY._syncExport = function () {
    const live = this._sheet.querySelector("#exp-live");
    if (live && this._exp) live.innerHTML = this._exportLive();
  };

  SKY._historyTop = function () {
    return `<div class="seg" role="tablist" aria-label="${esc(t("history"))}">
        <button type="button" role="tab" data-action="tab" data-v="sleep" aria-selected="${this._tab === "sleep"}">${esc(t("tabSleep"))}</button>
        <button type="button" role="tab" data-action="tab" data-v="feed" aria-selected="${this._tab === "feed"}">${esc(t("tabFeed"))}</button></div>`;
  };
  const rangeNav = (title, sub, canNext) => `<div class="wnav"><button type="button" class="round" data-action="week" data-d="-1" aria-label="${esc(t("prev7"))}">${icon("left")}</button>
      <div class="mid"><h3>${esc(title)}</h3><span class="num">${esc(sub)}</span></div>
      <button type="button" class="round" data-action="week" data-d="1" aria-label="${esc(t("next7"))}" ${canNext ? "" : "disabled"}>${icon("right")}</button></div>`;
  const tile = (label, value, sub) => `<div class="rk-tile"><span>${esc(label)}</span><strong class="num">${esc(value)}</strong><span class="num">${esc(sub)}</span></div>`;

  // Sleep: the last 7 days from midnight to midnight, one total per day.
  SKY._dayStats = function (k, now) {
    const [a, b] = winOf(k);
    let total = 0;
    const blocks = [];
    for (const r of this._sleep) {
      const o = overlap(r, a, b, now);
      if (!o) continue;
      const [f, to] = range(r, now), l = pctOf(f, a, b);
      total += o;
      blocks.push({ l, w: Math.max(0.6, pctOf(to, a, b) - l) });
    }
    return { total, blocks };
  };
  const exportBtn = () => `<button type="button" class="rk-exp" data-action="open-export">${icon("dl", 18)}${esc(t("exportDiary"))}</button>`;
  SKY._sleepHistory = function () {
    const now = Date.now(), cur = curDay(now);
    const end = this._wkS && this._wkS < cur ? this._wkS : cur;
    const pick = this._viewS || end;
    const days = Array.from({ length: 7 }, (_, i) => addDays(end, -i));
    const stats = days.map((k) => ({ k, ...this._dayStats(k, now) }));
    // Today is not over yet, so it stays out of the average.
    const avg = (list) => { const xs = list.filter((s) => s.total && s.k !== cur); return xs.length ? mins(xs.reduce((s, x) => s + x.total, 0) / xs.length) : "–"; };
    const prev = Array.from({ length: 7 }, (_, i) => ({ k: addDays(end, -7 - i), ...this._dayStats(addDays(end, -7 - i), now) }));
    const label = (k) => k === cur ? t("today") : fmt(fromKey(k), { weekday: "short" });
    const rows = stats.map((s) => `<button type="button" class="rk-wk${s.k === pick ? " on" : ""}" data-action="pick-day" data-d="${s.k}" aria-pressed="${s.k === pick}"
        aria-label="${esc(t("sleepRow", { d: label(s.k), x: mins(s.total) }))}">
        <span class="d">${esc(label(s.k))}</span>
        <span class="bar">${s.blocks.map((x) => `<i style="left:${x.l.toFixed(1)}%;width:${x.w.toFixed(1)}%"></i>`).join("")}</span>
        <strong class="t num">${esc(s.total ? short(s.total) : "–")}</strong></button>`).join("");
    const [a, b] = winOf(pick);
    const recs = this._sleep.filter((r) => overlap(r, a, b, now) > 0).sort((x, y) => Date.parse(y.start) - Date.parse(x.start));
    const items = recs.map((r) => {
      const [f, to] = range(r, now);
      const s = Math.max(f, a), e = Math.min(to, b);
      const span = `${hm(s)}–${e === b ? (H12 ? hm(b) : "24:00") : r.end ? hm(e) : t("nowWord")}`;
      return `<button type="button" class="item" data-action="edit-sleep" data-id="${esc(r.id)}" aria-label="${esc(`${t("editSleep")} ${span}`)}">
          <span class="main"><strong class="num">${esc(span)}</strong>${r.note ? `<span>${esc(r.note)}</span>` : ""}</span>
          <span class="dur num">${esc(mins(e - s))}</span>${icon("pencil", 17)}</button>`;
    }).join("");
    const sum = recs.reduce((s, r) => s + overlap(r, a, b, now), 0);
    const title = pick === cur ? t("today") : fmt(fromKey(pick), { weekday: "long", day: "numeric", month: "long" });
    return `<div class="section">
        ${rangeNav(end === cur ? t("last7") : spanLabel(days[6], end), spanLabel(days[6], end), end < cur)}
        <div class="rk-tiles one">${tile(t("sleepAvg"), avg(stats), t("weekBefore", { x: avg(prev) }))}</div>
        <div class="rk-wkhead num" aria-hidden="true"><span></span><span class="hrs">${dayAxis()}</span><span>${esc(t("totalCol"))}</span></div>
        <div class="rk-wks">${rows}</div>
      </div>
      <div class="section list"><div class="rk-lhd"><h3 class="rk-lh">${esc(title.charAt(0).toUpperCase() + title.slice(1))}</h3>${sum ? `<span class="num">${esc(mins(sum))}</span>` : ""}</div>${items || `<div class="empty">${esc(t("noSleepDay"))}</div>`}
        <button type="button" class="add-row" data-action="add-sleep">${esc(t("addPastSleep"))}</button></div>${exportBtn()}`;
  };

  // Bottles: the last 7 days, ml on every bar, the chosen day's bottles below.
  SKY._feedHistory = function () {
    const today = dayKey(new Date());
    const end = this._wk && this._wk < today ? this._wk : today;
    const keys = Array.from({ length: 7 }, (_, i) => addDays(end, i - 6));
    const vals = keys.map((d) => this._feedTotals(d));
    const sum = vals.reduce((s, v) => s + v.total, 0);
    const prev = keys.reduce((s, d) => s + this._feedTotals(addDays(d, -7)).total, 0);
    const withMl = vals.filter((v) => v.total > 0).length;
    const ceiling = Math.max(1, ...vals.map((v) => v.total));
    let pick = this._pick && keys.includes(this._pick) ? this._pick : null;
    if (!pick) pick = [...keys].reverse().find((d, i) => vals[6 - i].total > 0) || end;
    const lab = (d) => d === today ? t("today") : fmt(fromKey(d), { weekday: "short" });
    const bars = keys.map((d, i) => {
      const v = vals[i], h = v.total ? Math.max(3, Math.round(v.total / ceiling * 112)) : 0, fh = v.total ? Math.round(h * v.formula / v.total) : 0;
      return `<button type="button" class="b${d === pick ? " on" : ""}" data-action="pick-bar" data-d="${d}" aria-pressed="${d === pick}" aria-label="${esc(t("barAria", { d: lab(d), t: v.total, b: v.breast, f: v.formula }))}">
          <span class="v num">${v.total ? v.total : "–"}</span>
          <span class="stack" style="height:${h}px"><i style="height:${fh}px;background:var(--be-formula)"></i><i style="flex:1;background:var(--be-milk)"></i></span>
          <span class="lab">${esc(lab(d))}</span></button>`;
    }).join("");
    const dayEntries = this._feeds.filter((e) => e.local_date === pick).sort((a, b) => String(b.timestamp).localeCompare(String(a.timestamp)));
    const pv = this._feedTotals(pick);
    const items = dayEntries.map((e) => {
      const ts = Date.parse(e.timestamp), b = num(e.breast_milk_ml), f = num(e.formula_ml);
      return `<button type="button" class="item" data-action="edit-feed" data-id="${esc(e.id)}" aria-label="${esc(t("editFeedAria", { t: hm(ts) }))}">
          <span class="tm num">${esc(hm(ts))}</span>
          <span class="main"><strong>${esc(b && f ? `${t("breast")} + ${t("formula")}` : f ? t("formula") : t("breast"))}</strong>${e.note ? `<span>${esc(e.note)}</span>` : ""}</span>
          <span class="dur num">${esc(`${b + f} ml`)}</span>${icon("pencil", 17)}</button>`;
    }).join("");
    const pl = fmt(fromKey(pick), { weekday: "long", day: "numeric", month: "long" });
    return `<div class="section">
        ${rangeNav(end === today ? t("last7") : spanLabel(keys[0], end), spanLabel(keys[0], end), end < today)}
        <div class="rk-tiles">${tile(t("total"), `${sum} ml`, t("weekBefore", { x: `${prev} ml` }))}${tile(t("perDay"), withMl ? `${Math.round(sum / withMl)} ml` : "–", t("ofDays", { n: withMl }))}</div>
        <div class="rk-bars">${bars}</div>
        <div class="rk-lg" aria-hidden="true"><span><i class="milk"></i>${esc(t("breast"))}</span><span><i class="formula"></i>${esc(t("formula"))}</span></div>
      </div>
      <div class="section list"><div class="rk-lhd"><h3 class="rk-lh">${esc(pl.charAt(0).toUpperCase() + pl.slice(1))}</h3><span class="num">${esc(`${pv.total} ml`)}</span></div>
        ${items || `<div class="empty">${esc(t("noFeedDay"))}</div>`}</div>${exportBtn()}`;
  };

  /* ---------- actions ---------- */
  SKY._onClick = async function (e) {
    const el = e.target.closest?.("[data-action]");
    if (el && !el.disabled) {
      const a = el.dataset.action, v = el.dataset.v;
      switch (a) {
        case "open-plan": this._fromMain = true; return this._openPane("plan");
        case "open-export": this._fromMain = true; return this._openPane("export");
        case "add-past": this._fromMain = true; return this._openPane("add-past");
        case "feed-earlier":
          this._fromMain = true;
          return this._openPane("feed", { breast: 0, formula: 0, when: "earlier", time: localInput(new Date(Date.now() - 30 * 60000)), note: "", error: "" });
        case "log-show":
          this._logShow = v;
          this._renderCard();
          this._cardEl.querySelector(`[data-action=log-show][data-v="${v}"]`)?.focus({ preventScroll: true });
          return;
        case "toggle-more": this._more = !this._more; return this._renderCard();
        case "log-day": {
          const d = el.dataset.d, day = d && d !== curDay() && d !== this._logDay ? d : null;
          this._logDay = day; this._more = false;
          this._renderCard();
          this._cardEl.querySelector(`.rk-week [data-d="${d || curDay()}"]`)?.focus({ preventScroll: true });
          return;
        }
        case "adjust-ongoing": {
          const o = this._ongoing();
          if (!o) return;
          const base = Date.parse(o.start), d = new Date(base);
          this._fromMain = true;
          return this._openPane("adjust-start", { id: o.id, base, time: `${pad(d.getHours())}:${pad(d.getMinutes())}`, by: null, error: "" });
        }
        case "camera-large": if (!this._camPane?.enlarge()) this._moreInfo(this._config.camera); return;
        case "pick-day": this._viewS = el.dataset.d; this._renderSheet(); return;
        case "week":
          if (this._pane === "history" && this._tab === "sleep") {
            const cur = curDay(), was = this._wkS && this._wkS < cur ? this._wkS : cur;
            let n = addDays(was, 7 * Number(el.dataset.d));
            if (n > cur) n = cur;
            if (n !== was) { this._wkS = n; this._viewS = n; this._renderSheet(); }
            return;
          }
          break;
        case "exp-range":
          if (this._exp) {
            this._exp.range = v;
            if (v === "custom") { this._exp.msg = ""; this._renderSheet(); return; }
          }
          break;
        case "open-history": this._fromMain = false; this._tab = "sleep"; this._wkS = null; this._viewS = null; break;
        case "edit-sleep": case "edit-feed": case "add-sleep": this._fromMain = this._pane !== "history"; break;
        case "open-feed": this._fromMain = true; break;
        default: break;
      }
    }
    return BabyEssentialsCard.prototype._onClick.call(this, e);
  };

  /* ---------- styles ---------- */
  const SKY_CSS = `
  .rk-wrap{container-type:inline-size;container-name:diary;font-variant-numeric:normal}
  .rk-hist{padding:0;border:0;background:none;letter-spacing:inherit;border-radius:12px;min-height:44px;pointer-events:auto}
  .num{font-variant-numeric:tabular-nums}
  .rk .num{font-variant-numeric:normal}
  .rk{display:grid;gap:12px;color:var(--be-ink)}
  .rk.solo{display:block;max-width:900px;margin-inline:auto}
  .rk.solo .rk-left{position:relative;top:auto}
  .rk-left{min-width:0;position:relative;container-type:inline-size;container-name:hero}
  .rk-hero{position:relative;box-sizing:border-box;border-radius:var(--ha-card-border-radius,26px);overflow:hidden;color:#f5f1e8;background:var(--rk-sky);padding:18px 14px 14px}
  .rk-hero.night{--rk-sky:#2b3440}
  .rk-hero.day{--rk-sky:#3b5563}
  .rk-hero.cam{padding:0 0 14px}
  .rk-off{position:absolute;left:16px;top:14px;display:flex;opacity:.7}
  .rk-pill{display:inline-flex;align-items:center;gap:8px;font-size:13px}
  .rk-sky{position:relative;container-type:inline-size;container-name:sky;max-width:520px;margin:auto}
  .rk-arc{display:block;width:100%;height:auto;overflow:visible}
  .rk-lbl{display:block;font-size:15px;color:#e4e6e2}
  .rk-big{margin:0;font-weight:600;white-space:nowrap}
  .rk-sky .rk-now{position:absolute;left:0;right:0;top:23.5cqw;text-align:center;pointer-events:none}
  .rk-sky .rk-lbl{font-size:clamp(15px,4.4cqw,24px)}
  @container sky (max-width:300px){.rk-sky .rk-lbl{font-size:13px}}
  .rk-sky .rk-time{position:relative;display:inline-block}
  .rk-sky .rk-big{font-size:clamp(38px,13.6cqw,84px);line-height:1.1;letter-spacing:-.03em}
  .rk-sky .rk-time.long .rk-big{font-size:clamp(24px,9.4cqw,60px);line-height:1.45}
  .rk-sum{display:block;font-size:14px;color:#d5dad8;white-space:nowrap}
  .rk-sum b{font-weight:600;color:#f5f1e8}
  .rk-sky .rk-sum{font-size:clamp(14px,3.9cqw,21px)}
  .rk-pen{width:44px;height:44px;padding:0;border:0;background:none;color:#e4e6e2;display:grid;place-items:center;flex:none;pointer-events:auto}
  .rk-sky .rk-pen{position:absolute;left:100%;top:50%;transform:translateY(-50%)}
  .rk-feet{display:flex;justify-content:space-between;align-items:center;min-height:44px;margin-top:-8px;padding:0 8px;font-size:12.5px;color:#d5dad8}
  .rk-next{display:inline-flex;align-items:center;gap:3px;min-height:44px;padding:0 10px;border:0;background:none;color:#f5f1e8;font-size:15px;font-weight:600}
  .rk-btns{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}
  .rk-btns.one{grid-template-columns:minmax(0,1fr)}
  .rk-btns button{min-height:58px;padding:0 8px;border:0;border-radius:18px;display:grid;place-content:center;justify-items:center;gap:1px;font-size:16px;font-weight:650}
  .rk-main{background:#f3efe4;color:#1b1f24}
  .rk-feed{background:#0f6358;color:#fff}
  .rk-feed b{font-weight:650;display:flex;align-items:center;gap:6px}.rk-feed .ico{stroke-width:2.2}
  .rk-feed small{font-size:13px;font-weight:400;color:#d3ebe6}
  .rk-btns button:disabled{opacity:.6}
  :is(.rk-btns button,.rk-pen,.rk-next,.rk-full,.rk-hist):focus-visible{outline:2px solid #f3efe4;outline-offset:-4px}
  .rk-main:focus-visible{outline-color:#1b1f24}
  .rk-bar{position:relative;margin:38px 20px 0;height:14px}
  .rk-bar>div{position:absolute;inset:0;border-radius:7px;background:#ffffff1a}
  .rk-bar :is(i,em,b){position:absolute;top:0;bottom:0;border-radius:7px}
  .rk-bar i{background:#b9c9d3;min-width:4px}
  .rk-bar em{border:1.75px solid #93a3ad;box-sizing:border-box}
  .rk-bar b{top:-3px;bottom:-3px;width:4.5px;margin-left:-2px;background:#3fc4b0;box-shadow:0 0 0 2px var(--rk-sky)}
  .rk-bar svg{position:absolute;width:42px;height:42px;top:50%;margin:-45px 0 0 -21px;fill:none}
  .rk-row{display:flex;justify-content:space-between;align-items:flex-end;gap:6px;padding:11px 6px 10px 18px}
  .rk-row .rk-time{display:flex;align-items:center}
  .rk-row .rk-big{font-size:26px;line-height:1.2;letter-spacing:-.02em}
  .rk-row .rk-pen{margin:-8px 0}
  .rk-side{display:flex;flex-direction:column;align-items:flex-end;min-width:0}
  .rk-row .rk-lbl{text-wrap:balance}
  .rk-row .rk-sum{padding-right:10px;font-size:15px}
  .rk-row .rk-next{white-space:nowrap}
  .rk-hero.cam .rk-btns{padding:0 14px}
  .rk-hero.cam .rk-btns button{min-height:54px}
  .rk-hero.wait .rk-now{padding:34px 4px 18px}
  .rk-hero.wait.cam .rk-now{padding:14px 18px 4px}
  .rk-hero.wait .rk-big{font-size:34px}
  @keyframes rk-breathe{0%,100%{opacity:.55}50%{opacity:1}}
  .rk-cam{position:relative;background:#141a1f;min-height:120px}
  .rk-onair{position:absolute;left:12px;top:12px;padding:4px 10px 4px 8px;border-radius:999px;background:#0d1217cc;color:#f3efe4}
  @container (max-width:440px){.rk-onair{max-width:calc(100% - 170px);font-size:12px;left:9px;top:10px}.rk-onair i{flex:none}}
  .rk-onair i{width:8px;height:8px;border-radius:50%;background:#e35d5d}
  .rk-full{position:absolute;right:10px;bottom:10px;width:44px;height:44px;border:0;border-radius:50%;background:#0d1217cc;color:#f3efe4;display:grid;place-items:center}
  .rk-toast{margin-top:10px}
  .rk-lg{display:flex;flex-wrap:wrap;gap:6px 16px;font-size:12px;color:var(--be-muted)}
  .rk-lg span{display:flex;align-items:center;gap:6px}
  .rk-lg i{width:12px;height:10px;border-radius:3px;background:var(--be-sleep)}
  .rk-lg i.milk{background:var(--be-milk)}.rk-lg i.formula{background:var(--be-formula)}
  .rk-mut{color:var(--be-muted)}
  .rk-list{background:var(--be-card);border:var(--ha-card-border-width,1px) solid var(--ha-card-border-color,var(--be-line));border-radius:var(--ha-card-border-radius,22px)}
  .rk-prow .k{display:flex;align-items:center;gap:8px;min-width:0;font-size:14px;color:var(--be-muted)}
  .rk-lhead{display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:6px}
  .rk-lhead h2{margin:0;font-size:20px;font-weight:600}
  .rk-seg{display:flex;padding:2px;border-radius:999px;background:var(--be-field)}
  .rk-seg button{min-height:44px;padding:0 14px;border:0;border-radius:999px;background:transparent;color:var(--be-muted);font-size:14.5px;font-weight:600}
  .rk-seg button[aria-pressed=true]{background:color-mix(in srgb,var(--be-ink) 16%,var(--be-card));color:var(--be-ink)}
  .rk-cap{margin:0;padding:16px 2px 6px;font-size:14px;font-weight:600;color:var(--be-muted);border-bottom:1px solid var(--be-line)}
  .rk-it{width:100%;min-height:52px;padding:0 2px;border:0;border-bottom:1px solid var(--be-line);background:transparent;display:grid;grid-template-columns:22px minmax(0,1fr) auto 20px;align-items:center;gap:12px;text-align:left;color:var(--be-ink);font-size:16px}
  .rk-it strong{font-weight:600}.rk-it .ico{color:var(--be-muted)}
  .rk-gap{display:flex;justify-content:space-between;gap:12px;padding:7px 34px 7px 36px;border-bottom:1px solid var(--be-line);font-size:14px;color:var(--be-muted)}
  .rk-ic{display:flex}.rk-ic .ico{color:var(--be-sleep-ink)}
  .rk-ic.f .ico{color:color-mix(in srgb,var(--be-milk) 70%,var(--be-ink))}
  .rk-ic.live{animation:rk-breathe 4s ease-in-out infinite}
  .rk-empty{margin:0;padding:14px 2px;font-size:14px;color:var(--be-muted);border-bottom:1px solid var(--be-line)}
  .rk-txt{min-height:44px;padding:0 2px;border:0;background:transparent;color:var(--be-sleep-ink);font-size:15px;font-weight:600;display:flex;align-items:center;gap:6px}
  .rk-exp{min-height:48px;margin-top:12px;border:0;background:none;display:flex;align-items:center;justify-content:center;gap:8px;font-size:15px;font-weight:600;color:var(--be-muted)}
  .rk-list{min-width:0;padding:12px 14px 4px;display:grid;align-content:start}
  .rk-foot{display:flex;justify-content:space-between;gap:8px;padding:2px 0}
  @container (max-width:345px){.rk-seg button{padding:0 10px;font-size:13.5px}.rk-it{font-size:15px;gap:9px}.rk-gap{padding-inline:33px 31px}}
  @container diary (max-width:345px){.rk-row{padding:11px 2px 10px 14px;gap:0}.rk-row .rk-big{font-size:22px}.rk-row .rk-pen{width:36px}.rk-row .rk-next{font-size:14px;padding:0 6px}.rk-row :is(.rk-lbl,.rk-sum){font-size:13px}.rk-row .rk-sum{padding-right:6px}}
  @container diary (min-width:700px){
    .rk{max-width:1240px;gap:14px;margin-inline:auto}
    .rk-hero:not(.cam){padding:26px 22px 22px}
    .rk-off{left:22px;top:20px}
    .rk-btns{gap:12px;max-width:560px;margin:auto}
    .rk-btns button{min-height:66px;font-size:18px}
    .rk-feed small{font-size:14.5px}
    .rk-feet{font-size:14px}
    .rk-next{font-size:17px}
    .rk-hero.cam{padding-bottom:20px}
    .rk-hero.cam .rk-btns{max-width:none;padding:0 20px}
    .rk-hero.cam .rk-btns button{min-height:60px}
    .rk-bar{margin:24px 30px 0;height:18px}
    .rk-row{padding:16px 16px 14px 28px}
    .rk-row :is(.rk-lbl,.rk-sum){font-size:17px}
    .rk-row .rk-big{font-size:34px}
  }
  /* wide and lying down: the log stands beside the sky */
  @media (orientation:landscape){@container diary (min-width:900px){
    .rk:has(.rk-list){grid-template-columns:minmax(0,1.62fr) minmax(330px,1fr);align-items:start}
    .rk-sky,.rk-hero:not(.cam) .rk-btns{max-width:640px}
  }}
  @media (orientation:landscape) and (min-height:700px){@container diary (min-width:900px){.rk-left{position:sticky;top:calc(var(--header-height,56px) + 8px)}}}
  /* A lying tablet has room under the sky for the last 7 days. The sky shrinks a little on lower screens, so all of it fits. */
  .rk-week{display:none}
  @media (orientation:landscape) and (min-height:700px){@container diary (min-width:900px){
    .rk:has(.rk-week){--row:44px;--week:calc(7*var(--row) + 89px)}
    .rk:has(.rk-week) .rk-sky{max-width:clamp(380px,calc((100dvh - var(--header-height,56px) - env(safe-area-inset-top,0px) - 212px - var(--week))/.519),640px)}
    .rk:has(.rk-week) .rk-list{align-self:stretch;display:flex;flex-direction:column}
    .rk:has(.rk-week) .rk-foot{margin-top:auto}
    .rk:has(.rk-week) .rk-more[aria-pressed=false]{display:none}
    .rk:has(.rk-week) .rk-toast{position:absolute;top:12px;left:50%;transform:translateX(-50%);z-index:2;margin:0;width:max-content;max-width:min(560px,calc(100% - 24px))}
    .rk-week{display:block;margin-top:14px;padding:12px 14px 8px;background:var(--be-card);border:var(--ha-card-border-width,1px) solid var(--ha-card-border-color,var(--be-line));border-radius:var(--ha-card-border-radius,22px)}
    .rk-whead{display:flex;align-items:baseline;justify-content:space-between;gap:12px;margin-bottom:10px;font-size:14px;color:var(--be-muted)}
    .rk-whead h2{margin:0;font-size:20px;line-height:1.3;font-weight:600;color:var(--be-ink)}.rk-whead b{font-weight:600;color:var(--be-ink)}
    .rk-week :is(.rk-wkhead,.rk-wk){grid-template-columns:44px minmax(0,1fr) 72px 58px;gap:12px}
    .rk-week .rk-wkhead>span:nth-child(n+3){display:flex;justify-content:flex-end}
    .rk-week .rk-wkhead{align-items:end;margin-bottom:5px}
    .rk-week .rk-wks{gap:0}
    .rk-week .rk-wk{min-height:var(--row);padding:0 8px;margin:0 -8px}
    .rk-week .rk-wk .bar{height:18px;overflow:visible}
    .rk-week .bar :is(em,b){position:absolute;box-sizing:border-box}
    .rk-week .bar em{inset-block:0;border:1.5px solid color-mix(in srgb,var(--be-sleep) 55%,transparent);border-radius:5px}
    .rk-week .bar b{inset-block:-3px;width:4px;margin-left:-2px;border-radius:2px;background:color-mix(in srgb,#3fc4b0 78%,var(--be-ink));box-shadow:0 0 0 1.5px var(--be-card)}
  }}
  @media (orientation:landscape) and (min-height:700px) and (max-height:899px){@container diary (min-width:900px){.rk:has(.rk-week){--row:38px}}}
  @media (orientation:landscape) and (max-height:559px){@container diary (min-width:700px){.rk.withcam{display:block;max-width:max(520px,calc((100dvh - var(--header-height,56px) - 64px)*16/9))}.withcam .rk-list{margin-top:14px}}}
  /* baby monitor: a lying tablet with the camera on. The video takes the screen, the rest is one strip. */
  @media (orientation:landscape) and (min-height:560px){@container diary (min-width:900px){
    .rk.withcam,.rk.solo.withcam{display:block;max-width:none;--w:min(100%,calc((100dvh - var(--header-height,56px) - 122px)*16/9))}
    .withcam .rk-left{position:relative;top:auto;width:var(--w);margin:auto}
    .withcam .rk-list{width:var(--w);box-sizing:border-box;margin:14px auto 0}
    .withcam .rk-hero:not(.wait){padding:0;display:grid;grid-template-columns:auto minmax(110px,1fr) auto auto;align-items:center;column-gap:18px}
    .withcam .rk-cam{grid-column:1/-1}
    .withcam .rk-row{display:contents}
    .withcam .rk-hero:not(.wait) .rk-now{grid-column:1;grid-row:2;padding-left:20px;display:flex;align-items:center;gap:8px;white-space:nowrap}
    .withcam .rk-row .rk-lbl{font-size:15px}
    .withcam .rk-row .rk-big{font-size:25px}
    .withcam .rk-bar{grid-column:2;grid-row:2;margin:0;height:14px}
    .withcam .rk-side{grid-column:3;grid-row:2}
    .withcam .rk-row .rk-sum{padding:0;font-size:13px;line-height:1.3}
    .withcam .rk-row .rk-next{margin:-10px 0;padding:0;font-size:15px}
    .withcam .rk-hero .rk-btns{grid-column:4;grid-row:2;grid-template-columns:auto auto;gap:8px;padding:8px 10px 8px 0}
    .withcam .rk-hero .rk-btns button{min-height:44px;padding:0 18px;border-radius:14px;font-size:15px;gap:0;line-height:1.2}
    .withcam .rk-feed small{font-size:12px}
    .withcam .rk-toast{position:absolute;top:12px;left:50%;transform:translateX(-50%);z-index:2;margin:0;width:max-content;max-width:min(560px,calc(100% - 320px))}
    @container hero (max-width:1010px){.withcam .rk-row .rk-lbl{display:none}.withcam .rk-hero:not(.wait){column-gap:12px}}
    @container hero (max-width:800px){.withcam .rk-bar{visibility:hidden}.withcam .rk-hero:not(.wait){grid-template-columns:auto minmax(0,1fr) auto auto}.withcam .rk-hero .rk-btns button{padding:0 12px}}
  }}
  /* small popups: plan, export, add, stop, change start */
  dialog.sheet.small{inset:auto 0 max(12px,env(safe-area-inset-bottom)) 0;width:min(560px,calc(100vw - 24px));border-radius:24px}
  dialog.sheet.small .sheet-in{max-height:85dvh}
  dialog.sheet.small .scroll{padding-bottom:18px}
  .rk-sub{margin:0;font-size:14px;color:var(--be-muted)}
  .rk-plist{display:flex;flex-direction:column}
  .rk-prow{min-height:52px;display:grid;grid-template-columns:104px minmax(0,1fr) auto;align-items:center;gap:10px;border-bottom:1px solid var(--be-line);color:var(--be-muted)}
  .h12 .rk-prow{grid-template-columns:146px minmax(0,1fr) auto}
  .item .tm{white-space:nowrap}
  .small .exp .sum{margin-bottom:10px}
  .rk-prow .k i{width:10px;height:10px;border-radius:50%;box-sizing:border-box;border:1.5px dashed var(--be-sleep);flex:none}
  .rk-prow.done .k i,.rk-prow.on .k i{border-style:solid;background:var(--be-sleep)}
  .rk-prow.on{color:var(--be-ink);font-weight:600}.rk-prow.on .k{color:var(--be-ink)}
  .rk-prow.bed .k i{border-radius:3px;border:0;background:var(--be-sleep-ink)}
  .rk-pick{gap:8px}
  .rk-choice{min-height:64px;padding:10px 14px;border:1px solid var(--be-line);border-radius:18px;background:transparent;display:flex;align-items:center;gap:12px;text-align:left}
  .rk-choice .ico{color:var(--be-sleep-ink)}
  .rk-choice span{display:flex;flex-direction:column}.rk-choice b{font-size:16px}.rk-choice small{font-size:13px;color:var(--be-muted)}
  .rk-f{display:flex;flex-direction:column;gap:8px}.rk-f>span{font-size:14px;color:var(--be-muted)}
  .seg.four{grid-template-columns:repeat(4,minmax(0,1fr))}
  .small .exp .btns{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}
  .small .exp .btns :is(.save,.ghost){min-height:50px;font-size:15px}
  /* history */
  .rk-tiles{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}
  .rk-tiles.one{grid-template-columns:minmax(0,1fr)}
  .rk-tile{padding:12px;border-radius:16px;background:var(--be-field);display:flex;flex-direction:column;gap:2px}
  .rk-tile span{font-size:13px;color:var(--be-muted)}.rk-tile strong{font-size:22px;font-weight:600}
  .rk-wkhead,.rk-wk{display:grid;grid-template-columns:44px minmax(0,1fr) 72px;gap:8px;align-items:center}
  .rk-wkhead{font-size:12px;color:var(--be-muted)}.rk-wkhead>span:last-child{text-align:right}
  .rk-wkhead .hrs{display:block;position:relative;height:17px}
  .rk-wkhead .hrs span{position:absolute;top:0;white-space:nowrap}
  .rk-wkhead .hrs span:nth-child(2){left:25%;transform:translateX(-50%)}
  .rk-wkhead .hrs span:nth-child(3){left:50%;transform:translateX(-50%)}
  .rk-wkhead .hrs span:nth-child(4){left:75%;transform:translateX(-50%)}
  .rk-wkhead .hrs span:last-child{right:0}
  .rk-wkhead .hrs{container-type:inline-size}
  @container (max-width:240px){.rk-wkhead .hrs span:nth-child(even){display:none}}
  .rk-wks{display:flex;flex-direction:column;gap:4px}
  .rk-wk{min-height:46px;padding:0 4px;margin:0 -4px;border:0;border-radius:10px;background:transparent;text-align:left;color:var(--be-ink)}
  .rk-wk.on{background:var(--be-field)}
  .rk-wk .d{font-size:14px}.rk-wk.on .d{font-weight:700}
  .rk-wk .bar{position:relative;height:16px;border-radius:6px;background:var(--be-field);overflow:hidden}
  .rk-wk.on .bar{background:var(--be-card)}
  .rk-wk .bar i{position:absolute;top:0;bottom:0;border-radius:5px;background:var(--be-sleep)}
  .rk-wk .t{font-size:15px;font-weight:600;text-align:right;white-space:nowrap}
  .rk-lh{margin:10px 0 2px;font-size:17px;font-weight:600}
  .rk-lhd{display:flex;justify-content:space-between;align-items:baseline;gap:8px}.rk-lhd span{font-size:14px;color:var(--be-muted)}
  .rk-bars{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:6px;align-items:end;height:170px;border-bottom:1px solid var(--be-line)}
  .rk-bars .b{height:100%;padding:0 0 6px;border:0;border-radius:10px;background:transparent;display:flex;flex-direction:column;justify-content:flex-end;align-items:center;gap:4px;color:var(--be-ink)}
  .rk-bars .b.on{background:var(--be-field)}
  .rk-bars .v{font-size:12px;font-weight:600}.rk-bars .lab{font-size:12px;color:var(--be-muted)}.rk-bars .b.on .lab{color:var(--be-ink);font-weight:700}
  .rk-bars .stack{width:24px;display:flex;flex-direction:column;border-radius:6px 6px 2px 2px;overflow:hidden}
  .rk-bars .stack i{display:block}
  @media (prefers-reduced-motion:reduce){.rk-ic.live{animation:none!important}}
  `;

  customElements.define(TAG, BabyEssentialsCard);
  window.customCards = window.customCards || [];
  if (!window.customCards.some((c) => c.type === TAG)) {
    pickLang({ language: document.documentElement.lang });
    window.customCards.push({ type: TAG, name: "BabyEssentials", description: t("cardDesc"), preview: false });
  }
  console.info(`%c BABYESSENTIALS CARD %c ${VERSION} `, "background:#3E3A45;color:#F3EEF1;font-weight:bold", "background:#C9AEBC;color:#2A2430");
})();
