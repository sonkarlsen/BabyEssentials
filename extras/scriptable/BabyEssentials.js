// BabyEssentials widget for Scriptable (iPhone and iPad).
// Shows whether the baby is asleep or awake, a live timer since then,
// and starts or stops sleep when you tap the widget.
//
// Needs BabyEssentials 0.6.0 or newer (the Sleep switch).
// Setup: run the script once in Scriptable. It asks for your Home Assistant
// address and a long-lived access token and keeps them in the iOS Keychain.
// Then add a Scriptable widget to the home screen or lock screen and choose
// this script.
//
// Optional: if you have more than one baby or the switch is not found,
// put its entity id here, e.g. "switch.baby_sovn".
const ENTITY = "";

const KEY_URL = "babyessentials_ha_url";
const KEY_TOKEN = "babyessentials_ha_token";
const NB = /^(nb|no|nn)/i.test(Device.language());
const T = NB
  ? {
      asleep: "Sover", awake: "Våken", since: "fra", tapStart: "Trykk for å starte søvn", tapStop: "Trykk for å stoppe søvn",
      start: "Start søvn", stop: "Stopp søvn", cancel: "Avbryt", stopTitle: "Stoppe søvn?",
      stopText: "Har sovet {d}, fra {t}.", started: "Søvn startet", stopped: "Søvn stoppet",
      setupTitle: "Koble til Home Assistant", setupText: "Adressen du bruker i appen, og et langtidstoken (Profil → Sikkerhet → Langtidstokener).",
      address: "https://homeassistant.local:8123", token: "Langtidstoken", save: "Lagre",
      menu: "BabyEssentials", preview: "Forhåndsvis widget", settings: "Endre tilkobling",
      noSetup: "Kjør skriptet i Scriptable for å koble til.", noSwitch: "Fant ikke Søvn-bryteren. Krever BabyEssentials 0.6.0.",
      failed: "Ingen kontakt med Home Assistant", h: "t", min: "min", noSleep: "Ingen søvn registrert",
    }
  : {
      asleep: "Asleep", awake: "Awake", since: "since", tapStart: "Tap to start sleep", tapStop: "Tap to stop sleep",
      start: "Start sleep", stop: "Stop sleep", cancel: "Cancel", stopTitle: "Stop sleep?",
      stopText: "Has slept {d}, since {t}.", started: "Sleep started", stopped: "Sleep stopped",
      setupTitle: "Connect to Home Assistant", setupText: "The address you use in the app, and a long-lived access token (Profile → Security → Long-lived access tokens).",
      address: "https://homeassistant.local:8123", token: "Long-lived access token", save: "Save",
      menu: "BabyEssentials", preview: "Preview widget", settings: "Change connection",
      noSetup: "Run the script in Scriptable to connect.", noSwitch: "Sleep switch not found. Needs BabyEssentials 0.6.0.",
      failed: "No connection to Home Assistant", h: "h", min: "min", noSleep: "No sleep registered",
    };

// Colours follow light and dark mode.
const C = {
  bg: Color.dynamic(new Color("#F7F4F8"), new Color("#1C1A22")),
  night: Color.dynamic(new Color("#2E3260"), new Color("#141634")),
  ink: Color.dynamic(new Color("#1E1B24"), new Color("#F3EEF5")),
  inkNight: new Color("#F3EEF5"),
  muted: Color.dynamic(new Color("#6E6875"), new Color("#A9A2B0")),
  mutedNight: new Color("#B9B6DA"),
  moon: new Color("#FFF2C7"),
  sun: new Color("#F2A33A"),
};

/* ---------- Home Assistant ---------- */
function conn() {
  if (!Keychain.contains(KEY_URL) || !Keychain.contains(KEY_TOKEN)) return null;
  return { url: Keychain.get(KEY_URL).replace(/\/+$/, ""), token: Keychain.get(KEY_TOKEN) };
}

async function api(c, path, method = "GET", body = null) {
  const r = new Request(c.url + path);
  r.method = method;
  r.timeoutInterval = 10;
  r.headers = { Authorization: `Bearer ${c.token}`, "Content-Type": "application/json" };
  if (body) r.body = JSON.stringify(body);
  const out = await r.loadJSON();
  const code = r.response && r.response.statusCode;
  if (code && code >= 400) throw new Error(`HTTP ${code}`);
  return out;
}

// The BabyEssentials Sleep switch is the switch with status/since/minutes attributes.
async function findSwitch(c) {
  if (ENTITY) return api(c, `/api/states/${ENTITY}`);
  const cached = Keychain.contains("babyessentials_entity") ? Keychain.get("babyessentials_entity") : "";
  if (cached) {
    try {
      const s = await api(c, `/api/states/${cached}`);
      if (s && s.entity_id) return s;
    } catch (_) { /* renamed or removed: search again */ }
  }
  const all = await api(c, "/api/states");
  const s = (all || []).find((e) => e.entity_id.startsWith("switch.") && e.attributes
    && "status" in e.attributes && "since" in e.attributes && "minutes" in e.attributes);
  if (s) Keychain.set("babyessentials_entity", s.entity_id);
  return s || null;
}

/* ---------- text ---------- */
const pad = (n) => String(n).padStart(2, "0");
const clock = (d) => `${pad(d.getHours())}:${pad(d.getMinutes())}`;
function dur(min) {
  const h = Math.floor(min / 60), m = min % 60;
  return h ? (m ? `${h} ${T.h} ${m} ${T.min}` : `${h} ${T.h}`) : `${m} ${T.min}`;
}
function read(s) {
  const asleep = s.state === "on";
  const since = s.attributes.since ? new Date(s.attributes.since) : null;
  return { asleep, since, name: String(s.attributes.friendly_name || "").replace(/\s*(Søvn|Sleep)$/i, "") };
}

/* ---------- widget ---------- */
function symbol(name, size, color) {
  const sym = SFSymbol.named(name);
  sym.applyFont(Font.systemFont(size));
  return { image: sym.image, color };
}

function build(state, error) {
  const fam = config.widgetFamily || "small";
  const w = new ListWidget();
  const asleep = state && state.asleep;
  const ink = asleep ? C.inkNight : C.ink;
  const muted = asleep ? C.mutedNight : C.muted;
  // Tapping the widget runs this script with ?action=toggle.
  w.url = `scriptable:///run/${encodeURIComponent(Script.name())}?action=toggle`;
  w.refreshAfterDate = new Date(Date.now() + 5 * 60 * 1000);

  // Lock screen
  if (fam.startsWith("accessory")) {
    if (error || !state) { w.addText(error || T.noSetup).font = Font.systemFont(11); return w; }
    if (fam === "accessoryInline") {
      const t = w.addText(`${asleep ? "☾" : "☀︎"} ${asleep ? T.asleep : T.awake}${state.since ? ` ${T.since} ${clock(state.since)}` : ""}`);
      return w;
    }
    if (fam === "accessoryCircular") {
      w.addAccessoryWidgetBackground = true;
      const sym = symbol(asleep ? "moon.zzz.fill" : "sun.max.fill", 16);
      const row = w.addStack(); row.addSpacer(); row.addImage(sym.image).imageSize = new Size(16, 16); row.addSpacer();
      if (state.since) {
        const d = w.addDate(state.since); d.applyTimerStyle(); d.font = Font.boldSystemFont(11); d.centerAlignText(); d.minimumScaleFactor = 0.6;
      }
      return w;
    }
    // accessoryRectangular
    const top = w.addStack(); top.centerAlignContent();
    const sym = symbol(asleep ? "moon.zzz.fill" : "sun.max.fill", 13);
    top.addImage(sym.image).imageSize = new Size(14, 14); top.addSpacer(4);
    top.addText(asleep ? T.asleep : T.awake).font = Font.boldSystemFont(14);
    if (state.since) {
      const d = w.addDate(state.since); d.applyTimerStyle(); d.font = Font.boldMonospacedSystemFont(20); d.minimumScaleFactor = 0.7;
      w.addText(`${T.since} ${clock(state.since)}`).font = Font.systemFont(11);
    }
    return w;
  }

  // Home screen
  if (asleep) {
    const g = new LinearGradient();
    g.colors = [new Color("#3A3F78"), new Color("#15173A")];
    g.locations = [0, 1];
    w.backgroundGradient = g;
  } else w.backgroundColor = C.bg;
  w.setPadding(14, 14, 14, 14);

  if (error || !state) {
    const t = w.addText(error || T.noSetup); t.font = Font.systemFont(13); t.textColor = C.ink;
    return w;
  }

  const top = w.addStack(); top.centerAlignContent();
  const name = top.addText((state.name || "Baby").toUpperCase());
  name.font = Font.semiboldSystemFont(11); name.textColor = muted; name.lineLimit = 1;
  top.addSpacer();
  const sym = symbol(asleep ? "moon.stars.fill" : "sun.max.fill", 20);
  const img = top.addImage(sym.image); img.imageSize = new Size(22, 22); img.tintColor = asleep ? C.moon : C.sun;

  w.addSpacer();
  const label = w.addText(asleep ? T.asleep : T.awake);
  label.font = Font.semiboldSystemFont(15); label.textColor = ink;
  if (state.since) {
    // A live timer: iOS counts it up every second without refreshing the widget.
    const d = w.addDate(state.since);
    d.applyTimerStyle(); d.font = Font.boldMonospacedSystemFont(fam === "small" ? 28 : 34); d.textColor = ink; d.minimumScaleFactor = 0.6; d.lineLimit = 1;
    const s = w.addText(`${T.since} ${clock(state.since)}`); s.font = Font.systemFont(12); s.textColor = muted;
  } else {
    const s = w.addText(T.noSleep); s.font = Font.systemFont(12); s.textColor = muted;
  }
  w.addSpacer(fam === "small" ? 6 : 8);
  const hint = w.addText(asleep ? T.tapStop : T.tapStart);
  hint.font = Font.semiboldSystemFont(11); hint.textColor = asleep ? C.moon : C.sun; hint.lineLimit = 1; hint.minimumScaleFactor = 0.8;
  return w;
}

/* ---------- in the app ---------- */
async function setup() {
  const a = new Alert();
  a.title = T.setupTitle; a.message = T.setupText;
  a.addTextField(T.address, Keychain.contains(KEY_URL) ? Keychain.get(KEY_URL) : "");
  a.addSecureTextField(T.token, "");
  a.addAction(T.save); a.addCancelAction(T.cancel);
  if ((await a.present()) === -1) return false;
  const url = a.textFieldValue(0).trim(), token = a.textFieldValue(1).trim();
  if (!url || !token) return false;
  Keychain.set(KEY_URL, url); Keychain.set(KEY_TOKEN, token);
  if (Keychain.contains("babyessentials_entity")) Keychain.remove("babyessentials_entity");
  return true;
}

async function toggle(c, s) {
  const st = read(s);
  if (st.asleep) {
    const a = new Alert();
    a.title = T.stopTitle;
    if (st.since) a.message = T.stopText.replace("{d}", dur(Math.max(0, Math.floor((Date.now() - st.since) / 60000)))).replace("{t}", clock(st.since));
    a.addDestructiveAction(T.stop); a.addCancelAction(T.cancel);
    if ((await a.present()) === -1) return null;
  }
  await api(c, `/api/services/switch/${st.asleep ? "turn_off" : "turn_on"}`, "POST", { entity_id: s.entity_id });
  return st.asleep ? T.stopped : T.started;
}

async function done(text) {
  const a = new Alert(); a.title = text; a.addAction("OK"); await a.present();
}

/* ---------- main ---------- */
async function main() {
  let c = conn();
  if (config.runsInWidget) {
    let w;
    if (!c) w = build(null, T.noSetup);
    else {
      try {
        const s = await findSwitch(c);
        w = s ? build(read(s)) : build(null, T.noSwitch);
      } catch (e) { w = build(null, T.failed); }
    }
    Script.setWidget(w);
    return;
  }

  if (!c) { if (!(await setup())) return; c = conn(); }
  let s;
  try { s = await findSwitch(c); }
  catch (e) { await done(`${T.failed}\n${e.message || e}`); if (await setup()) return main(); return; }
  if (!s) { await done(T.noSwitch); return; }

  // From a widget tap: start or stop straight away.
  if (args.queryParameters && args.queryParameters.action === "toggle") {
    try { const msg = await toggle(c, s); if (msg) await done(msg); }
    catch (e) { await done(`${T.failed}\n${e.message || e}`); }
    return;
  }

  // Run from the app: a small menu.
  const st = read(s);
  const m = new Alert();
  m.title = T.menu;
  m.message = `${st.asleep ? T.asleep : T.awake}${st.since ? ` ${dur(Math.max(0, Math.floor((Date.now() - st.since) / 60000)))} (${T.since} ${clock(st.since)})` : ""}`;
  m.addAction(st.asleep ? T.stop : T.start);
  m.addAction(T.preview);
  m.addAction(T.settings);
  m.addCancelAction(T.cancel);
  const i = await m.present();
  if (i === 0) { try { const msg = await toggle(c, s); if (msg) await done(msg); } catch (e) { await done(`${T.failed}\n${e.message || e}`); } }
  else if (i === 1) { const fresh = await findSwitch(c); await build(read(fresh)).presentSmall(); }
  else if (i === 2) await setup();
}

await main();
Script.complete();
