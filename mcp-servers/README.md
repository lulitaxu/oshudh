# Oshudh MCP servers

Five small stdio MCP servers built for Oshudh development and testing. They run locally, store nothing, and never receive real prescription photos. The price tool only compares records the caller supplies; it contains no price data of its own. The duplicate checker flags duplicate brand or generic names only; it is not a drug interaction database and not medical advice.

## Servers

- `fixture_generator.py` (oshudh-fixture-generator): generates clearly labelled synthetic prescription fixtures for parser testing.
- `parse_validator.py` (oshudh-parse-validator): validates structured parse output, required fields, dose and frequency formats, and carries the uncertain-words list through.
- `schedule_builder.py` (oshudh-schedule-builder): turns 1+0+1 style frequencies into a daily schedule with Bangla slot labels.
- `price_compare.py` (oshudh-price-compare): compares caller-supplied price records by generic name, finds the cheapest option, and flags prices over a supplied ceiling.
- `duplicate_checker.py` (oshudh-duplicate-checker): flags duplicate brand or generic names inside one parsed prescription.

All five share `mcp_stdio.py`, a minimal MCP stdio transport handling initialize, tools/list and tools/call.

## Run

```bash
python3 fixture_generator.py
python3 parse_validator.py
python3 schedule_builder.py
python3 price_compare.py
python3 duplicate_checker.py
```

## Verify

```bash
python3 test_servers.py
```

Verified 2026-12-15: all 5 servers passed initialize, tools/list and a real tools/call each.
