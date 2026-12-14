from mcp_stdio import serve


def compare_prices(arguments):
    entries = arguments.get("entries", [])
    if not entries:
        raise ValueError("entries must contain at least one price record")
    by_generic = {}
    for entry in entries:
        generic = str(entry.get("generic", "")).strip().lower()
        if not generic or entry.get("price") is None:
            raise ValueError("every entry needs a generic name and a price")
        by_generic.setdefault(generic, []).append(entry)
    groups = []
    for generic, options in sorted(by_generic.items()):
        ranked = sorted(options, key=lambda item: float(item["price"]))
        cheapest = ranked[0]
        ceiling = cheapest.get("ceiling")
        groups.append(
            {
                "generic": generic,
                "cheapest_brand": cheapest.get("brand"),
                "cheapest_price": float(cheapest["price"]),
                "ceiling_price": float(ceiling) if ceiling is not None else None,
                "over_ceiling": bool(
                    ceiling is not None and float(cheapest["price"]) > float(ceiling)
                ),
                "saving_vs_most_expensive": round(
                    float(ranked[-1]["price"]) - float(cheapest["price"]), 2
                ),
                "options_checked": len(ranked),
            }
        )
    return {"groups": groups, "source": "caller-supplied price records only"}


serve(
    "oshudh-price-compare",
    {
        "compare_prices": {
            "definition": {
                "name": "compare_prices",
                "description": "Compare caller-supplied medicine price records by generic name and flag prices over a supplied ceiling.",
                "inputSchema": {
                    "type": "object",
                    "properties": {
                        "entries": {"type": "array", "items": {"type": "object"}}
                    },
                    "required": ["entries"],
                },
            },
            "handler": compare_prices,
        }
    },
)
