"""switch: start (on) and stop (off) sleep. Made for phone widgets and voice.

Its status attribute ("Sover 1 t 20 min (fra 21:44)") lets an Android entity
widget show the status and toggle sleep with one tap.
"""
from __future__ import annotations

from homeassistant.components.switch import SwitchEntity
from homeassistant.exceptions import ServiceValidationError

from .const import DOMAIN
from .entity import BabyEssentialsEntity
from .runtime import get_runtime
from .status import lang_of, status
from .store import DiaryError


async def async_setup_entry(hass, entry, async_add_entities) -> None:
    async_add_entities([SleepSwitch(get_runtime(hass), "sleep")])


class SleepSwitch(BabyEssentialsEntity, SwitchEntity):
    @property
    def is_on(self) -> bool:
        return self._diary.ongoing() is not None

    @property
    def icon(self) -> str:
        return "mdi:sleep" if self.is_on else "mdi:weather-sunny"

    @property
    def extra_state_attributes(self):
        s = status(self._diary, lang_of(self.hass))
        return {"status": s["text"], "since": s["since"], "minutes": s["minutes"]}

    async def _call(self, action) -> None:
        try:
            await action()
        except DiaryError as err:
            # Starting while already asleep (or stopping while awake) is a no-op, not an error,
            # so a widget tapped twice or out of date never shows a failure.
            if err.code in ("already_sleeping", "not_sleeping"):
                self.async_write_ha_state()
                return
            raise ServiceValidationError(str(err), translation_domain=DOMAIN, translation_key=err.code,
                                         translation_placeholders=err.placeholders) from err

    async def async_turn_on(self, **kwargs) -> None:
        await self._call(self._diary.start_sleep)

    async def async_turn_off(self, **kwargs) -> None:
        await self._call(self._diary.stop_sleep)
