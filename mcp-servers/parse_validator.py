import re

from mcp_stdio import serve

FREQUENCY = re.compile(r"^[0-9](\+[0-9]){2,3}$")
DOSE = re.compile(r"^[0-9]+(\.[0-9]+)?\s*(mg|mcg|g|ml|iu)$", re.IGNORECASE)


def validate_parse(arguments):
    medicines = arguments.get("medicines", [])
    errors = []
    warnings = []
    if not medicines:
        errors.append("medicines is empty")
    for index, medicine in enumerate(medicines):
        label = medicine.get("name") or "medicine " + str(index + 1)
        for field in ("name", "dose", "frequency"):
            if not medicine.get(field):
                errors.append(label + ": missing " + field)
        if medicine.get("dose") and not DOSE.match(str(medicine["dose"]).strip()):
            warnings.append(label + ": dose format not recognised: " + str(medicine["dose"]))
        if medicine.get("frequency") and not FREQUENCY.match(
            str(medicine["frequency"]).strip()
        ):
            warnings.append(
                label + ": frequency format not recognised: " + str(medicine["frequency"])
            )
        if not medicine.get("generic"):
            warnings.append(label + ": generic name missing")
    return {
        "valid": not errors,
        "medicine_count": len(medicines),
        "errors": errors,
        "warnings": warnings,
        "uncertain_words": arguments.get("uncertain_words", []),
    }


serve(
    "oshudh-parse-validator",
    {
        "validate_parse": {
            "definition": {
                "name": "validate_parse",
                "description": "Validate structured prescription parse output before it is shown to a user.",
                "inputSchema": {
                    "type": "object",
                    "properties": {
                        "medicines": {"type": "array", "items": {"type": "object"}},
                        "uncertain_words": {"type": "array", "items": {"type": "string"}},
                    },
                    "required": ["medicines"],
                },
            },
            "handler": validate_parse,
        }
    },
)
