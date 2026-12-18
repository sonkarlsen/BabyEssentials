"""Constants for BabyEssentials."""

DOMAIN = "babyes"
VERSION = "0.7.2"

STORAGE_KEY = "babyes.diary"
STORAGE_VERSION = 1

MAX_ML = 1000
MAX_FEED_NOTE = 250
MAX_SLEEP_NOTE = 500
MAX_PLAN_NOTE = 2000
MAX_PLAN_DAYS = 3
MAX_PLAN_NAPS = 8

CONF_NAME = "name"
DEFAULT_NAME = "Baby"
CONF_BEDTIME = "bedtime"
DEFAULT_BEDTIME = "21:00"
CONF_BIRTH_DATE = "birth_date"
CONF_GRADUAL = "gradual_bedtime"  # was "gradual" (on by default) in 0.7.0; a new key so it starts off

FRONTEND_URL = "/babyes_frontend"
CARD_FILE = "babyes-card.js"
# Registered with Home Assistant; it imports CARD_FILE using the file's current
# version, so card-only updates need a page reload, not a restart.
LOADER_FILE = "babyes-loader.js"
