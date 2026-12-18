"""Set up BabyEssentials from the UI. The name you enter stays in your Home Assistant only."""
from __future__ import annotations

try:
    import probatio as vol  # Home Assistant 2026+
except ImportError:
    import voluptuous as vol

from homeassistant import config_entries
from homeassistant.core import callback
from homeassistant.helpers.selector import DateSelector, TimeSelector

from .const import CONF_BEDTIME, CONF_BIRTH_DATE, CONF_GRADUAL, CONF_NAME, DEFAULT_BEDTIME, DEFAULT_NAME, DOMAIN
from .planner import parse_clock, parse_date


def _name(value) -> str:
    return (str(value or "").strip() or DEFAULT_NAME)[:40]


class BabyEssentialsConfigFlow(config_entries.ConfigFlow, domain=DOMAIN):
    VERSION = 1

    async def async_step_user(self, user_input=None):
        await self.async_set_unique_id(DOMAIN)
        self._abort_if_unique_id_configured()
        if user_input is not None:
            name = _name(user_input.get(CONF_NAME))
            options = {CONF_NAME: name, CONF_BEDTIME: DEFAULT_BEDTIME, CONF_GRADUAL: False}
            if birth := parse_date(user_input.get(CONF_BIRTH_DATE)):
                options[CONF_BIRTH_DATE] = birth.isoformat()
            return self.async_create_entry(title=name, data={CONF_NAME: name}, options=options)
        return self.async_show_form(step_id="user", data_schema=vol.Schema({
            vol.Required(CONF_NAME, default=DEFAULT_NAME): str,
            vol.Optional(CONF_BIRTH_DATE): DateSelector(),
        }))

    @staticmethod
    @callback
    def async_get_options_flow(config_entry):
        return BabyEssentialsOptionsFlow()


class BabyEssentialsOptionsFlow(config_entries.OptionsFlow):
    async def async_step_init(self, user_input=None):
        if user_input is not None:
            name = _name(user_input.get(CONF_NAME))
            bedtime = parse_clock(user_input.get(CONF_BEDTIME), parse_clock(DEFAULT_BEDTIME)).strftime("%H:%M")
            self.hass.config_entries.async_update_entry(self.config_entry, title=name)
            data = {CONF_NAME: name, CONF_BEDTIME: bedtime, CONF_GRADUAL: bool(user_input.get(CONF_GRADUAL, False))}
            if birth := parse_date(user_input.get(CONF_BIRTH_DATE)):
                data[CONF_BIRTH_DATE] = birth.isoformat()
            return self.async_create_entry(data=data)
        options = self.config_entry.options
        current = options.get(CONF_NAME) or self.config_entry.data.get(CONF_NAME, DEFAULT_NAME)
        bedtime = parse_clock(options.get(CONF_BEDTIME) or DEFAULT_BEDTIME).strftime("%H:%M:00")
        return self.async_show_form(step_id="init", data_schema=vol.Schema({
            vol.Required(CONF_NAME, default=current): str,
            vol.Required(CONF_BEDTIME, default=bedtime): TimeSelector(),
            vol.Required(CONF_GRADUAL, default=options.get(CONF_GRADUAL, False)): bool,
            vol.Optional(CONF_BIRTH_DATE, description={"suggested_value": options.get(CONF_BIRTH_DATE)}): DateSelector(),
        }))
