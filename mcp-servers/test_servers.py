import json
import subprocess
import sys

CASES = [
    (
        "fixture_generator.py",
        "generate_fixture",
        {"medicines": [{"name": "Napa", "dose": "500mg", "frequency": "1+0+1"}]},
        "synthetic",
    ),
    (
        "parse_validator.py",
        "validate_parse",
        {
            "medicines": [
                {
                    "name": "Napa",
                    "generic": "paracetamol",
                    "dose": "500mg",
                    "frequency": "1+0+1",
                }
            ]
        },
        "valid",
    ),
    (
        "schedule_builder.py",
        "build_schedule",
        {"medicines": [{"name": "Napa", "dose": "500mg", "frequency": "1+0+1"}]},
        "schedule",
    ),
    (
        "price_compare.py",
        "compare_prices",
        {
            "entries": [
                {"brand": "A", "generic": "paracetamol", "price": 12, "ceiling": 10},
                {"brand": "B", "generic": "paracetamol", "price": 9, "ceiling": 10},
            ]
        },
        "groups",
    ),
    (
        "duplicate_checker.py",
        "check_duplicates",
        {
            "medicines": [
                {"name": "Napa", "generic": "paracetamol"},
                {"name": "Ace", "generic": "paracetamol"},
            ]
        },
        "flags",
    ),
]

for script, tool, arguments, expected_key in CASES:
    requests = [
        {"jsonrpc": "2.0", "id": 1, "method": "initialize", "params": {}},
        {"jsonrpc": "2.0", "id": 2, "method": "tools/list", "params": {}},
        {
            "jsonrpc": "2.0",
            "id": 3,
            "method": "tools/call",
            "params": {"name": tool, "arguments": arguments},
        },
    ]
    completed = subprocess.run(
        [sys.executable, script],
        input="\n".join(json.dumps(item) for item in requests),
        capture_output=True,
        text=True,
        timeout=10,
        check=True,
    )
    responses = [json.loads(line) for line in completed.stdout.splitlines()]
    assert responses[0]["result"]["serverInfo"]["name"].startswith("oshudh-")
    assert responses[1]["result"]["tools"][0]["name"] == tool
    output = json.loads(responses[2]["result"]["content"][0]["text"])
    assert expected_key in output, (script, output)
    print(script, "OK", json.dumps(output, ensure_ascii=False)[:160])

print("All 5 MCP servers passed initialize, tools/list and tools/call.")
