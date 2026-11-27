# DISABLED LEGACY PRICE SCRIPTS

These scripts are archived and MUST NOT be run against the catalog.

- reset-prices-to-original.js: resets price to pre-uplift sourcePrice (undoes INFOGRA_PRICE_UPLIFT_2_PERCENT_V1)
- reverse-prices-9-percent.js: legacy 9% markup reversal math
- update-prices-9-percent.js: compounding x1.09 multiplier

The only approved price adjustment is INFOGRA_PRICE_UPLIFT_2_PERCENT_V1,
implemented idempotently in ../price-uplift-2pct.mjs.
Final selling price must always derive from the authoritative source price
times the approved adjustment policy - never current_price x factor.
