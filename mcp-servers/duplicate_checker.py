from mcp_stdio import serve


def check_duplicates(arguments):
    medicines = arguments.get("medicines", [])
    seen_names = {}
    seen_generics = {}
    flags = []
    for medicine in medicines:
        name = str(medicine.get("name", "")).strip().lower()
        generic = str(medicine.get("generic", "")).strip().lower()
        if name and name in seen_names:
            flags.append({"type": "duplicate_name", "value": name})
        if generic and generic in seen_generics:
            flags.append(
                {
                    "type": "duplicate_generic",
                    "value": generic,
                    "brands": [seen_generics[generic], medicine.get("name")],
                }
            )
        if name:
            seen_names[name] = medicine.get("name")
        if generic:
            seen_generics[generic] = medicine.get("name")
    return {
        "medicine_count": len(medicines),
        "flags": flags,
        "note": "Duplicate detection only. This is not a drug interaction database and not medical advice.",
    }


serve(
    "oshudh-duplicate-checker",
    {
        "check_duplicates": {
            "definition": {
                "name": "check_duplicates",
                "description": "Flag duplicate brand or generic names inside one parsed prescription.",
                "inputSchema": {
                    "type": "object",
                    "properties": {
                        "medicines": {"type": "array", "items": {"type": "object"}}
                    },
                    "required": ["medicines"],
                },
            },
            "handler": check_duplicates,
        }
    },
)
