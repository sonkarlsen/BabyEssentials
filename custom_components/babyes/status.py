"""Short status text for widgets: "Sover 1 t 20 min (fra 21:44)".

The clock time is included because phone widgets refresh only now and then;
"since 21:44" stays true even when the duration shown is a few minutes old.
"""
from __future__ import annotations

from homeassistant.util import dt as dt_util

from .store import Diary, parse, utcnow

TEXT = {
    "nb": {"asleep": "Sover", "awake": "Våken", "since": "fra", "h": "t", "min": "min"},
    "en": {"asleep": "Asleep", "awake": "Awake", "since": "since", "h": "h", "min": "min"},
}


def lang_of(hass) -> str:
    lang = str(getattr(hass.config, "language", "") or "en").lower()
    return "nb" if lang.split("-")[0] in ("nb", "no", "nn") else "en"


def duration_text(minutes: int, lang: str) -> str:
    t = TEXT[lang]
    h, m = divmod(max(0, int(minutes)), 60)
    if h and m:
        return f"{h} {t['h']} {m} {t['min']}"
    return f"{h} {t['h']}" if h else f"{m} {t['min']}"


def status(diary: Diary, lang: str) -> dict:
    """{'asleep', 'since' (ISO or None), 'minutes', 'duration', 'text'}."""
    t = TEXT[lang]
    current = diary.ongoing()
    if current:
        since = parse(current["start"])
    else:
        since = diary.latest_wake()
    asleep = current is not None
    label = t["asleep"] if asleep else t["awake"]
    if since is None:
        return {"asleep": asleep, "since": None, "minutes": None, "duration": None, "text": label}
    minutes = max(0, int((utcnow() - since).total_seconds() // 60))
    duration = duration_text(minutes, lang)
    clock = dt_util.as_local(since).strftime("%H:%M")
    return {
        "asleep": asleep,
        "since": since.isoformat(),
        "minutes": minutes,
        "duration": duration,
        "text": f"{label} {duration} ({t['since']} {clock})",
    }
