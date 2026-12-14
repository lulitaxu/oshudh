from mcp_stdio import serve

SLOTS = [
    ("morning", "সকাল", "08:00"),
    ("noon", "দুপুর", "13:00"),
    ("evening", "বিকেল", "17:00"),
    ("night", "রাত", "21:00"),
]


def build_schedule(arguments):
    schedule = []
    for medicine in arguments.get("medicines", []):
        frequency = str(medicine.get("frequency", "")).strip()
        parts = frequency.split("+")
        if len(parts) == 3:
            slot_indexes = [0, 1, 3]
        elif len(parts) == 4:
            slot_indexes = [0, 1, 2, 3]
        else:
            raise ValueError(
                "frequency must look like 1+0+1 or 1+1+1+1 for "
                + str(medicine.get("name", "a medicine"))
            )
        doses = []
        for part, slot_index in zip(parts, slot_indexes):
            count = int(part)
            if count > 0:
                key, bangla, time = SLOTS[slot_index]
                doses.append(
                    {"slot": key, "bangla_label": bangla, "time": time, "tablets": count}
                )
        schedule.append(
            {
                "name": medicine.get("name"),
                "dose": medicine.get("dose"),
                "duration_days": medicine.get("duration_days"),
                "doses": doses,
            }
        )
    return {"schedule": schedule}


serve(
    "oshudh-schedule-builder",
    {
        "build_schedule": {
            "definition": {
                "name": "build_schedule",
                "description": "Turn 1+0+1 style frequencies into a daily schedule with Bangla slot labels.",
                "inputSchema": {
                    "type": "object",
                    "properties": {
                        "medicines": {"type": "array", "items": {"type": "object"}}
                    },
                    "required": ["medicines"],
                },
            },
            "handler": build_schedule,
        }
    },
)
