import hashlib
import json

from mcp_stdio import serve


def generate_fixture(arguments):
    medicines = arguments.get("medicines", [])
    if not medicines:
        raise ValueError("medicines must contain at least one entry")
    fixture = {
        "synthetic": True,
        "purpose": "parser testing only, not a real prescription",
        "patient_alias": arguments.get("patient_alias", "synthetic-patient"),
        "medicines": medicines,
        "uncertain_words": arguments.get("uncertain_words", []),
    }
    digest = hashlib.sha256(
        json.dumps(fixture, sort_keys=True, ensure_ascii=False).encode()
    ).hexdigest()
    fixture["fixture_id"] = "syn-" + digest[:12]
    return fixture


serve(
    "oshudh-fixture-generator",
    {
        "generate_fixture": {
            "definition": {
                "name": "generate_fixture",
                "description": "Generate a clearly labelled synthetic prescription fixture for parser testing.",
                "inputSchema": {
                    "type": "object",
                    "properties": {
                        "patient_alias": {"type": "string"},
                        "medicines": {"type": "array", "items": {"type": "object"}},
                        "uncertain_words": {"type": "array", "items": {"type": "string"}},
                    },
                    "required": ["medicines"],
                },
            },
            "handler": generate_fixture,
        }
    },
)
