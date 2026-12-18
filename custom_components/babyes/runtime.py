"""Access to the loaded diary, shared by the WebSocket API, services and entities."""
from __future__ import annotations

from homeassistant.util import dt as dt_util

from .const import DEFAULT_BEDTIME, DOMAIN
from .planner import build_plan, parse_clock, parse_date


def get_runtime(hass) -> dict | None:
    """{'diary', 'name', 'bedtime', 'birth_date', 'entry'} or None when not loaded."""
    return hass.data.get(DOMAIN, {}).get("runtime")


def sleep_plan(runtime: dict, bedtime=None) -> dict:
    """Plan for the next two days from the last 7 days of sleep. Reads only."""
    clock = parse_clock(bedtime or runtime.get("bedtime") or DEFAULT_BEDTIME, parse_clock(DEFAULT_BEDTIME))
    return build_plan(runtime["diary"].sleep, dt_util.now(), dt_util.get_default_time_zone(), clock,
                      birth=parse_date(runtime.get("birth_date")), gradual=runtime.get("gradual", False))
