# Changelog

HACS asks for a restart of Home Assistant after every update, also when only the card has changed. Restart, then reload the dashboard. In older entries, "Restart needed: no" means that only the card changed.

## 0.9.1

Restart needed: **yes**, as after every update in HACS. Reload the dashboard afterwards.

### Card (Full)
- **Time awake between sleeps.** Choose **Sleep** in the log to see how long the baby was awake between one sleep and the next.

## 0.9.0

Restart needed: **yes**, as after every update in HACS. Reload the dashboard afterwards.

### Card (Full)
- **Uses the whole width.** In a wide section the card now fills it, so the log sits beside the day on a tablet in landscape. A size you have set yourself under **Layout** is kept.
- **The last 7 days on a tablet in landscape.** The space under the sky shows sleep and bottles for each day, with totals. Tap a day to see it in the log, where you can filter and edit it. Tap **Today** or **Show today** to go back.
- While the camera is on, the picture still fills the card, now across the whole section, with the log below it.

## 0.8.1

Restart needed: **no**. Reload the dashboard.

### Card (Normal and Full)
- **Today's sleep on the front.** The card shows the total since midnight: under the time, or above the next nap when the camera is on.
- **One total per day in the history.** Night and day sleep are no longer shown separately. Each day has one total, the week has one average, and the chosen day shows its total above the list.

## 0.8.0

Restart needed: **no**. Reload the dashboard.

### Card
- **Three cards to choose from.** Pick **Compact**, **Normal** or **Full** in the card's visual editor (`layout` in YAML). Cards you already have stay as they are: they are now called Compact.
- **Normal** draws the day as a sky from midnight to midnight, with sleep, bottles and planned naps on the arc, and a sun or moon at the current time. **Start/Stop sleep** and **Bottle** sit in the same card. Tap the time to open the history.
- **Full** is the same card with a log of sleep and bottles. Tap a line to edit it, filter on sleep or bottles, show yesterday, or add an earlier sleep or bottle. On a wide screen the log sits beside the card.
- **Camera (optional).** Choose a camera in the editor, and Normal and Full show the live picture while the camera is on, with sound, volume, 180° rotation and a large view. The sound is always off at first. On a tablet in landscape the picture fills most of the screen.
- In Normal and Full, the history shows the last 7 days with night and day sleep separately, and the export opens in its own pop-up.

## 0.7.2

Restart needed: **yes**.

### Sleep plan
- **Bedtime stays at the target.** Night sleep is now recognised even when the first stretch is short and she wakes once or twice (awake no more than 75 minutes at a time). Before, one such night could be read as a late nap and a bedtime after midnight.
- **Gradual bedtime is now off by default** and moves from the usual bedtime of the last 7 days, not from one night. The setting has a new name, so it starts off for everyone; turn it on under **Configure** if you want it.
- **One long nap:** when the baby usually has one long nap a day (75 minutes or more on at least half the days), the plan keeps it: one long nap near midday and short naps for the rest. A long nap already taken today counts, and an ongoing midday nap is expected to last as long as usual.
- Very short sleeps (under 15 minutes, a doze in the pram) no longer pull the planned nap length down.

## 0.7.1

Restart needed: **no**. Reload the dashboard.

### Card
- The sleep plan now sits inside the timeline, so **Show timeline** shows or hides both. Planned naps are drawn on the timeline as dashed blocks, with a mark at bedtime.
- In the history, the 24-hour dial on the Sleep tab shows today's recommended naps still to come as dashed arcs, and bedtime as a mark, when the sleep plan is switched on.

## 0.7.0

Restart needed: **yes**, once, to add the new sensor and service.

### Sleep plan
- New **Sleep plan** sensor. It looks at the last 7 complete days in the diary: when the baby usually wakes, how many naps they take, how long a nap lasts and how long they are awake between sleeps (the wake windows, which grow through the day). It then spreads the naps so the last wake window ends at the target bedtime, for today and tomorrow.
- The sensor's state is when the next sleep should start (a nap, or bedtime). Its attributes hold the whole plan: each nap with start, end, length and whether it is done, ongoing or planned, the wake windows, the typical day from the last 7 days and a few hints, such as how far the usual bedtime is from the target and a gentler bedtime for tonight if you prefer to move it 15 minutes at a time.
- The plan follows the day: it is calculated again when a sleep starts or stops, and every 5 minutes.
- Set the **target bedtime** under **Settings → Devices & services → BabyEssentials → Configure**. It is 21:00 by default.
- New service `babyes.get_sleep_plan` returns the same plan (optionally for another bedtime), and the card's WebSocket API has `babyes/plan`.
- **Built to run on its own, with no AI:** each window must stay inside the age's range, so the plan adds a short catnap rather than make a window too long. After a short nap (under 40 minutes) the next wake window is 15 % shorter. A nap that has run much longer than usual gives a hint, and a planned nap that passed without being logged shows as missed. With a birth date and less than 3 days of history, the plan is made from the age's ranges alone.
- **Gradual bedtime** (on by default, under **Configure**): bedtime moves 15 minutes per evening from last night's towards the target, instead of all at once. Turn it off to plan straight for the target.
- **Age:** enter the baby's birth date when you set up BabyEssentials, or later under **Configure**, and the plan stays inside what is usual for the age: wake windows, number of naps and total sleep. The ranges come from the Cleveland Clinic (wake windows), Huckleberry's sleep chart (naps and day sleep) and the American Academy of Sleep Medicine (total sleep per 24 hours). The hints say when the baby's own pattern is outside them.
- **Write a plan back:** the new service `babyes.set_sleep_plan` stores a recommended plan (days with naps and a bedtime, a note and who made it) in the diary, for example from an assistant that reads the sleep plan sensor through Home Assistant's MCP server. It shows in the sensor's `recommendation` attribute and on the card, and is replaced by the next one.
- **Card:** turn on **Show sleep plan** in the card's settings to see today's plan under the buttons: naps with times, done or now, and bedtime. A fresh recommendation is shown instead of the calculated plan, with who made it. It is off by default.
- A plan needs at least 3 complete days with a morning wake and an evening bedtime in the diary. The plan only reads the diary and changes nothing. It is drawn from the baby's own pattern and is not medical advice.

## 0.6.0

Restart needed: **yes**, once, to add the new entities.

### Phone widgets
- New **Sleep** switch: turn it on to start sleep and off to stop it. Use it in a companion app widget, a dashboard button or with voice. Tapping it twice or from a widget that is a little out of date never gives an error.
- New **Status** sensor: "Asleep 1 h 20 min (since 21:44)" or "Awake 45 min (since 07:58)", in Norwegian or English after your Home Assistant language. The switch has the same text in its `status` attribute, so an Android entity widget can show the status and toggle sleep in one tap.
- The clock time in the status stays correct even when a phone widget has not refreshed for a while.

## 0.5.0

Restart needed: **no**. Reload the dashboard.

### Card
- New **Export** tab in the history, to the right of Bottles (swipe or tap to get there). Choose Bottles, Bottles and sleep, or Sleep, and a period: 7 days, 30 days, All, or your own from and to dates.
- **Download CSV** saves a spreadsheet file with one row per sleep or bottle: type, date, start, end, duration, breast milk, formula, total and note, in local time. On a phone it opens the share sheet, so you can save it to Files or send it straight on.
- **Copy as text** copies the same rows, ready to paste into a message or another app.
- The file is made in the browser from the diary the card already has. Nothing new is stored or sent anywhere.

## 0.4.0

Restart needed: **no**. Reload the dashboard.

### Card
- Tap a bar in the 7-day bottle chart to see that day's total, breast milk and formula below the chart. Tap it again to hide it.
- Browse earlier weeks with the arrows in the week overview (Sleep) and the 7-day chart (Bottles). The day shown at the top stays the same.
- In the history, swipe left or right to switch between Sleep and Bottles.

## 0.3.1

Restart needed: **no** for the card; reload the dashboard. The new name shows under Devices & services after the next restart.

### Name
- BabyEs is now called **BabyEssentials**, in Home Assistant, HACS and the card picker, and the repository is now `sonkarlsen/BabyEssentials`. Nothing changes for an existing setup: the integration id (`babyes`), the card type (`custom:babyes-card`), the services (`babyes.*`), the entities and the stored diary keep their names, so automations and dashboards keep working.

### Card
- While the baby sleeps, the moon lights up: a pale moon on a night sky in your theme's sleep colour, with a slow glow and two twinkling stars, so you can see it at a glance. The sky is darkened just enough to keep the moon clearly readable in any theme. Animations stop with "reduce motion".
- After typing an amount, + and − first round to the step (5 ml by default), then move a whole step: 23, then + gives 25, then 30. − gives 20, then 15.

## 0.3.0

Restart needed: **no**. Reload the dashboard.

### Card
- Messages after saving a bottle or starting and stopping a sleep are shorter: 2 seconds, or 4 seconds when they offer Undo or Change. An × closes them at once, so the history is never blocked.
- Started a sleep late? Tap **Change** in the message after **Start sleep** and pick when the baby actually fell asleep: −5 to −45 minutes, or type the time.
- Breast milk and formula now have clearly different colours, each taken from your theme, with a colour dot next to the name.
- Tap the amount in a new or edited bottle to type it, for example 120 ml, instead of tapping + many times.
- Swipe the sheet down to close it, from the handle and title or from the content when it is scrolled to the top.

## 0.2.2

Restart needed: **no** if 0.2.1 is already installed and Home Assistant has been restarted once since. Coming from 0.2.0 or earlier: yes, once.

### Card
- Stopping a sleep now asks for confirmation first, showing how long the baby has slept. Starting a sleep is still one tap.
- The card is about 15 % lower: tighter spacing and slightly smaller text and buttons.

## 0.2.1

Restart needed: **yes**, once. After this, updates that only change the card need just a page reload.

### Card
- Bottles in the timeline now always stand out from sleep: the card picks the theme colour that differs most from the sleep colour when the theme's accent colour is too similar. Bottle marks are also taller and outlined, so they show on top of sleep periods.

### Integration
- Card updates now show after a page reload, without restarting Home Assistant.
- BabyEssentials now ships its own icon (light and dark), shown in Home Assistant 2026.3 and later, for example under Devices & services and in HACS updates.

## 0.2.0

### Card
- New layout: today's sleep and bottles side by side in one strip. Tap it to open the history.
- New "Show timeline": a 24-hour line with sleep periods and every bottle. The card remembers the choice on each device.
- The card now uses the colours of your Home Assistant theme (light and dark) instead of its own. `babyes-*` theme variables still override them.
- Times follow the time format in your Home Assistant profile (12 or 24 hours), also in English.
- Switching language in your profile updates the card right away, including an open pop-up.
- Pop-ups slide up and down, their content fades in, and amounts give a small bounce when changed. Turned off when your device asks for reduced motion.

### Integration
- Removed the import from the earlier stand-alone sleep and bottle integrations (the setup option and the `babyes.import_history` service). Entries that were already imported stay in BabyEssentials.

### Repository
- New logo (`images/logo.svg`) and social preview image.

## 0.1.0

- First version.
