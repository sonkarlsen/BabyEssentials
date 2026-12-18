"""Sleep plan: when to nap and for how long, so night sleep starts at a chosen bedtime.

The plan is built only from the baby's own diary, the last 7 complete days:
when they usually wake in the morning, how many naps they take, how long a nap
lasts and how long they are usually awake between sleeps (the wake windows,
which grow during the day). It then spreads today's naps so the last wake
window ends at the target bedtime, and replans the rest of the day each time a
sleep is started or stopped.

It is a suggestion drawn from the diary, not medical advice, and it never
writes anything. Pure Python, so it can be tested without Home Assistant.
"""
from __future__ import annotations

from datetime import date, datetime, time, timedelta, tzinfo
from statistics import median

DAYS = 7
MIN_DAYS = 3                 # complete days needed before a plan is made
NIGHT_STARTS_BEFORE = time(7, 0)   # a sleep starting before this belongs to the night
MORNING_LATEST = time(11, 0)       # the night has ended by now
BEDTIME_EARLIEST = time(17, 0)     # night sleep starts after this ...
NIGHT_MIN = timedelta(hours=3)     # ... and lasts at least this long
DEFAULT_NAP_MIN = 45
SHIFT_STEP_MIN = 15          # gradual change of bedtime per evening
SHIFT_THRESHOLD_MIN = 20     # typical bedtime this much later than the target: suggest shifting
MAX_NAPS = 6


# Typical ranges by age, from the first column of each row up to the next.
# Wake windows: Cleveland Clinic. Naps and day sleep: Huckleberry's sleep chart.
# Total sleep per 24 h from 4 months: American Academy of Sleep Medicine (12-16 h; 11-14 h from 1 year).
# (from_month, naps, wake window minutes, day sleep minutes, total sleep hours)
AGE_GUIDE = (
    (0, (4, 6), (30, 60), (360, 480), (14, 17)),
    (1, (4, 5), (60, 120), (300, 360), (14, 17)),
    (3, (4, 5), (75, 150), (240, 300), (12, 16)),
    (4, (3, 4), (75, 150), (210, 270), (12, 16)),
    (5, (3, 4), (120, 240), (150, 210), (12, 16)),
    (6, (3, 3), (120, 240), (150, 210), (12, 16)),
    (7, (2, 3), (150, 270), (150, 210), (12, 16)),
    (9, (2, 2), (150, 270), (120, 180), (12, 16)),
    (10, (2, 2), (180, 360), (120, 180), (12, 16)),
    (12, (1, 2), (180, 360), (120, 180), (11, 14)),
    (18, (1, 1), (300, 360), (90, 150), (11, 14)),
)


def age_guide(birth: date | None, today: date) -> dict | None:
    if birth is None or birth > today:
        return None
    days = (today - birth).days
    months = days / 30.44
    row = [r for r in AGE_GUIDE if r[0] <= months][-1]
    return {"days": days, "weeks": days // 7, "months": int(months),
            "naps": list(row[1]), "wake_window_minutes": list(row[2]),
            "day_sleep_minutes": list(row[3]), "total_sleep_hours": list(row[4])}


def parse_date(value) -> date | None:
    if isinstance(value, date):
        return value
    try:
        return date.fromisoformat(str(value)[:10])
    except (TypeError, ValueError):
        return None


def _clamp(value: float, lo: float, hi: float) -> float:
    return max(lo, min(hi, value))


def parse_clock(value, default: time = time(21, 0)) -> time:
    """'21:00', '21:00:00' or a time; anything else gives the default."""
    if isinstance(value, time):
        return value.replace(second=0, microsecond=0)
    try:
        hour, minute = str(value).strip().split(":")[:2]
        return time(int(hour), int(minute))
    except (TypeError, ValueError):
        return default


def _parse(value: str) -> datetime:
    return datetime.fromisoformat(value.replace("Z", "+00:00"))


def _minutes(delta: timedelta) -> int:
    return round(delta.total_seconds() / 60)


def _round(dt: datetime, step: int = 5) -> datetime:
    """Planned times on whole 5 minutes: easier to read and to follow."""
    base = dt.replace(second=0, microsecond=0)
    extra = base.minute % step + (dt - base).total_seconds() / 60
    return base - timedelta(minutes=base.minute % step) + timedelta(minutes=step * round(extra / step))


def _clock(dt: datetime) -> str:
    return dt.strftime("%H:%M")


def _at(day: date, clock: time, tz: tzinfo) -> datetime:
    return datetime.combine(day, clock, tzinfo=tz)


def _intervals(records: list[dict], now: datetime, tz: tzinfo, since: datetime) -> list[tuple[datetime, datetime, bool]]:
    out = []
    for r in records:
        try:
            start = _parse(r["start"]).astimezone(tz)
            ongoing = r.get("end") is None
            end = now if ongoing else _parse(r["end"]).astimezone(tz)
        except (KeyError, TypeError, ValueError):
            continue
        if end > since and end > start:
            out.append((start, end, ongoing))
    return sorted(out)


def _morning_wake(iv, day: date, tz: tzinfo) -> datetime | None:
    """End of the night: the last sleep that started before 07:00 and ended in the morning."""
    lo, hi = _at(day, time(3, 0), tz), _at(day, MORNING_LATEST, tz)
    night_cut = _at(day, NIGHT_STARTS_BEFORE, tz)
    ends = [e for s, e, ongoing in iv if not ongoing and s < night_cut and lo <= e <= hi]
    return max(ends, default=None)


def _bedtime(iv, day: date, tz: tzinfo) -> datetime | None:
    """Start of the first long sleep in the evening."""
    lo = _at(day, BEDTIME_EARLIEST, tz)
    hi = _at(day + timedelta(days=1), time(2, 0), tz)
    for s, e, ongoing in iv:
        if lo <= s <= hi and (e - s >= NIGHT_MIN or ongoing and s >= _at(day, time(19, 0), tz)):
            return s
    return None


def _sleep_on(iv, day: date, tz: tzinfo) -> int:
    """Minutes asleep between midnight and midnight."""
    lo, hi = _at(day, time(0), tz), _at(day + timedelta(days=1), time(0), tz)
    return _minutes(sum((min(e, hi) - max(s, lo) for s, e, _ in iv if s < hi and e > lo), timedelta()))


def analyse_day(iv, day: date, tz: tzinfo) -> dict | None:
    wake, bed = _morning_wake(iv, day, tz), _bedtime(iv, day, tz)
    if wake is None or bed is None or bed <= wake:
        return None
    naps = [(s, e) for s, e, _ in iv if s >= wake and e <= bed]
    points = [wake, *[p for nap in naps for p in nap], bed]
    windows = [_minutes(points[i + 1] - points[i]) for i in range(0, len(points), 2)]
    return {
        "date": day.isoformat(),
        "wake": wake,
        "bedtime": bed,
        "naps": [_minutes(e - s) for s, e in naps],
        "windows": windows,
    }


def _clock_median(points: list[datetime], day: date, tz: tzinfo, base_day_offset: int = 0) -> datetime:
    """Median clock time of points, placed on day (handles bedtimes after midnight)."""
    mins = []
    for p in points:
        local = p.astimezone(tz)
        m = local.hour * 60 + local.minute
        if base_day_offset and local.hour < 12:  # a bedtime after midnight
            m += 24 * 60
        mins.append(m)
    return _at(day, time(0, 0), tz) + timedelta(minutes=round(median(mins)))


def _expected_windows(first: float, last: float, total_naps: int) -> list[float]:
    """Observed wake windows by position: they grow from the first to the last of the day."""
    count = total_naps + 1
    if count == 1:
        return [last]
    return [first + (last - first) * i / (count - 1) for i in range(count)]


def _spread(awake_minutes: float, expected: list[float]) -> list[float]:
    """Split the awake time so the windows keep the shape the baby is used to."""
    total = sum(expected)
    return [awake_minutes * w / total for w in expected] if total > 0 else []


def _choose(anchor: datetime, bedtime: datetime, done: int, nap_len: float, last_nap_len: float,
            first: float, last: float, usual_naps: int,
            nap_range: list[int] | None = None) -> tuple[int, list[float]] | None:
    """Pick how many more naps fit best, scored against the usual windows."""
    best = None
    available = _minutes(bedtime - anchor)
    for more in range(0, MAX_NAPS - done + 1):
        total = done + more
        sleep = 0.0 if more == 0 else nap_len * (more - 1) + last_nap_len
        awake = available - sleep
        if awake <= 0:
            break
        expected = _expected_windows(first, last, total)[done:]
        planned = _spread(awake, expected)
        score = sum(abs(p - e) / e for p, e in zip(planned, expected)) / len(expected)
        score += 0.05 * abs(total - usual_naps)  # prefer the usual number of naps on a tie
        if nap_range and not nap_range[0] <= total <= nap_range[1] + 1:
            score += 0.5  # outside what is usual for the age (one extra catnap is fine)
        if best is None or score < best[0]:
            best = (score, more, planned)
    return None if best is None else (best[1], best[2])


def build_plan(records: list[dict], now: datetime, tz: tzinfo, bedtime_clock: time = time(21, 0),
               days: int = DAYS, birth: date | None = None) -> dict:
    now = now.astimezone(tz)
    today = now.date()
    iv = _intervals(records, now, tz, _at(today - timedelta(days=days + 1), time(0, 0), tz))

    history = [d for i in range(days, 0, -1) if (d := analyse_day(iv, today - timedelta(days=i), tz))]
    if len(history) < MIN_DAYS:
        return {"ready": False, "reason": "not_enough_data", "days_used": len(history), "days_needed": MIN_DAYS,
                "target_bedtime": bedtime_clock.strftime("%H:%M")}

    all_naps = [n for d in history for n in d["naps"]]
    nap_len = median(all_naps) if all_naps else DEFAULT_NAP_MIN
    last_naps = [d["naps"][-1] for d in history if len(d["naps"]) >= 2]
    last_nap_len = min(nap_len, median(last_naps)) if last_naps else nap_len
    usual_naps = round(median(len(d["naps"]) for d in history))
    first_w = median(d["windows"][0] for d in history)
    last_w = median(d["windows"][-1] for d in history)
    typical_wake = _clock_median([d["wake"] for d in history], today, tz)
    typical_bed = _clock_median([d["bedtime"] for d in history], today, tz, base_day_offset=1)
    day_sleep = median(sum(d["naps"]) for d in history)
    totals = [_sleep_on(iv, today - timedelta(days=i), tz) for i in range(days, 0, -1)]
    total_sleep = median(t for t in totals if t > 0) if any(totals) else 0
    observed = {"naps": usual_naps, "first": round(first_w), "last": round(last_w), "day_sleep": round(day_sleep),
                "total": round(total_sleep)}

    # Age: keep the plan inside the usual range for the baby's age, as close to their own pattern as that allows.
    guide = age_guide(birth, today)
    age_advice = []
    if guide:
        lo, hi = guide["wake_window_minutes"]
        first_w, last_w = _clamp(first_w, lo, hi), _clamp(last_w, lo, hi)
        if last_w < first_w:
            last_w = first_w
        n_lo, n_hi = guide["naps"]
        if not n_lo <= usual_naps <= n_hi:
            age_advice.append({"code": "naps_for_age", "usual": usual_naps, "range": guide["naps"]})
            usual_naps = int(_clamp(usual_naps, n_lo, n_hi))
        if observed["first"] < lo or observed["last"] > hi or observed["last"] < lo:
            age_advice.append({"code": "wake_windows_for_age", "usual": [observed["first"], observed["last"]],
                               "range": guide["wake_window_minutes"]})
        t_lo, t_hi = guide["total_sleep_hours"]
        if total_sleep and not t_lo * 60 <= total_sleep <= t_hi * 60:
            age_advice.append({"code": "total_sleep_for_age", "minutes": round(total_sleep),
                               "range_hours": guide["total_sleep_hours"]})

    stats = {"nap": nap_len, "last_nap": last_nap_len, "naps": usual_naps, "first": first_w, "last": last_w,
             "nap_range": guide["naps"] if guide else None}
    current = next(((s, e) for s, e, ongoing in iv if ongoing), None)

    # Which day comes first? Once night sleep has started (or bedtime is long past), start tomorrow.
    first_day = today
    target_today = _at(today, bedtime_clock, tz)
    if (_bedtime(iv, today, tz) is not None or (now >= target_today and current is None)
            or now >= target_today + timedelta(hours=3)):
        first_day = today + timedelta(days=1)

    plans = []
    for offset in range(2):
        day = first_day + timedelta(days=offset)
        typical_wake_on = _at(day, time(typical_wake.hour, typical_wake.minute), tz)
        items: list[dict] = []
        wake = _morning_wake(iv, day, tz) if day == today else None
        if wake is not None:
            anchor, wake_status = wake, "done"
        elif day == today and current is not None and current[0] < _at(today, NIGHT_STARTS_BEFORE, tz):
            anchor, wake_status = max(typical_wake_on, now), "planned"  # still asleep from the night
        else:
            anchor, wake_status = typical_wake_on, "planned"
        wake_time = anchor
        if day == today:
            bed = _at(day, bedtime_clock, tz)
            for s, e, ongoing in iv:
                if anchor <= s < bed:
                    end = max(s + timedelta(minutes=nap_len), now) if ongoing else e
                    items.append({"start": s, "end": end, "status": "ongoing" if ongoing else "done"})
                    anchor = end
        plans.append(_day_plan(day, anchor, wake_time, wake_status, items, tz, bedtime_clock, stats))

    upcoming = [(n, p) for p in plans for n in p["naps"] if n["status"] == "planned" and _parse(n["start"]) > now]
    if upcoming and _parse(upcoming[0][0]["start"]) < _parse(plans[0]["bedtime"]):
        n = upcoming[0][0]
        nxt = {"kind": "nap", "start": n["start"], "clock": n["start_clock"], "minutes": n["minutes"]}
    else:
        nxt = {"kind": "bedtime", "start": plans[0]["bedtime"], "clock": _clock(_parse(plans[0]["bedtime"]))}

    advice = []
    late = _minutes(typical_bed - target_today)
    if late >= SHIFT_THRESHOLD_MIN:
        gradual = target_today + timedelta(minutes=late - SHIFT_STEP_MIN)
        advice.append({"code": "shift_earlier", "minutes": late, "step_minutes": SHIFT_STEP_MIN,
                       "tonight_gradual": _clock(gradual)})
    elif late <= -SHIFT_THRESHOLD_MIN:
        advice.append({"code": "later_than_usual", "minutes": -late})
    advice.extend(age_advice)
    windows = plans[0]["wake_windows"]
    if windows and max(windows) > max(last_w, first_w) * 1.3:
        advice.append({"code": "long_window", "minutes": max(windows), "usual_minutes": round(last_w)})

    return {
        "ready": True,
        "target_bedtime": bedtime_clock.strftime("%H:%M"),
        "generated_at": now.isoformat(),
        "next": nxt,
        "days": plans,
        "advice": advice,
        "days_used": len(history),
        "age": guide,
        "observed": observed,
        "typical": {
            "wake": _clock(typical_wake),
            "bedtime": _clock(typical_bed),
            "naps": usual_naps,
            "nap_minutes": round(nap_len),
            "day_sleep_minutes": round(day_sleep),
            "first_wake_window_minutes": round(first_w),
            "last_wake_window_minutes": round(last_w),
        },
        "history": [{
            "date": d["date"], "wake": _clock(d["wake"]), "bedtime": _clock(d["bedtime"]),
            "naps": d["naps"], "wake_windows": d["windows"],
        } for d in history],
    }


def _day_plan(day: date, anchor: datetime, wake_time: datetime, wake_status: str, items: list[dict],
              tz: tzinfo, bedtime_clock: time, stats: dict) -> dict:
    """Fill the rest of one day with naps so the last wake window ends at bedtime."""
    bedtime = _at(day, bedtime_clock, tz)
    done = len(items)
    windows: list[int] = []
    chosen = _choose(anchor, bedtime, done, stats["nap"], stats["last_nap"], stats["first"], stats["last"],
                     stats["naps"], stats["nap_range"])
    if chosen:
        more, planned = chosen
        point = anchor
        for i, window in enumerate(planned):
            start = _round(point + timedelta(minutes=window))
            windows.append(_minutes(start - point) if i < more else _minutes(bedtime - point))
            point = start
            if i < more:
                length = stats["last_nap"] if i == more - 1 else stats["nap"]
                end = _round(point + timedelta(minutes=length))
                items.append({"start": point, "end": end, "status": "planned"})
                point = end
    naps = [{
        "start": it["start"].isoformat(), "end": it["end"].isoformat(),
        "start_clock": _clock(it["start"]), "end_clock": _clock(it["end"]),
        "minutes": _minutes(it["end"] - it["start"]), "status": it["status"],
    } for it in items]
    return {
        "date": day.isoformat(),
        "wake": {"time": wake_time.isoformat(), "clock": _clock(wake_time), "status": wake_status},
        "naps": naps,
        "wake_windows": windows,
        "day_sleep_minutes": sum(n["minutes"] for n in naps),
        "bedtime": bedtime.isoformat(),
    }
