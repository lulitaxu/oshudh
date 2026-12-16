import { NextResponse } from "next/server";
import { z } from "zod";
import { rateLimit, peekRateLimit } from "@/lib/rate-limit";
import {
  SEARCH_RADIUS_M,
  buildPharmacyQuery,
  buildPhoneQuery,
  distanceM,
  parseOverpass,
  phonePattern,
} from "@/lib/pharmacy";

// POST /api/pharmacies
//   { lat, lng }   -> pharmacies within 2 km
//   { phone }      -> pharmacies in Bangladesh listing that number
// Locations and phone numbers are used for this one search and are not stored or logged.
export const maxDuration = 30;

const LIMITS = [
  { limit: 10, windowMs: 60 * 1000, global: 60 },
  { limit: 60, windowMs: 60 * 60 * 1000 },
];
// Public Overpass servers. Tried in order if one is busy or times out.
const OVERPASS_URLS = [
  "https://overpass.kumi.systems/api/interpreter",
  "https://overpass-api.de/api/interpreter",
];
const FALLBACK_RADIUS_M = 5000;
// Distances the user can choose (metres). Kept small so the Overpass query stays fast.
const ALLOWED_RANGES = [500, 1000, 2000, 5000];



// Overpass can answer 200 OK with an empty result and a "remark" when a query
// fails or times out. Treat that as an error, not as "no pharmacies".
async function runOverpass(query) {
  let lastErr = null;
  for (const url of OVERPASS_URLS) {
    try {
      const res = await fetch(url, {
        method: "POST",
        signal: AbortSignal.timeout(10000),
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: "data=" + encodeURIComponent(query),
      });
      if (!res.ok) throw new Error(`map data service ${res.status}`);
      const json = await res.json();
      if (json.remark && /error|timed out|runtime/i.test(json.remark)) {
        throw new Error(`overpass remark: ${json.remark}`);
      }
      return json;
    } catch (err) {
      lastErr = err;
      console.error("overpass failed at", url, err && err.message);
    }
  }
  throw lastErr || new Error("no map data service available");
}

async function runNominatim(from, radius) {
  const dLat = radius / 111320;
  const dLng = radius / (111320 * Math.cos((from.lat * Math.PI) / 180));
  const params = new URLSearchParams({
    q: "pharmacy",
    format: "jsonv2",
    limit: "40",
    bounded: "1",
    addressdetails: "0",
    extratags: "1",
    viewbox: [
      (from.lng - dLng).toFixed(6),
      (from.lat + dLat).toFixed(6),
      (from.lng + dLng).toFixed(6),
      (from.lat - dLat).toFixed(6),
    ].join(","),
  });
  const res = await fetch(`https://nominatim.openstreetmap.org/search?${params}`, {
    signal: AbortSignal.timeout(10000),
    headers: { "User-Agent": "Oshudh pharmacy finder (oshudh.vercel.app)" },
  });
  if (!res.ok) throw new Error(`nominatim ${res.status}`);
  const rows = await res.json();
  if (!Array.isArray(rows)) throw new Error("nominatim bad response");
  const out = [];
  for (const row of rows) {
    const lat = Number(row.lat);
    const lon = Number(row.lon);
    if (!Number.isFinite(lat) || !Number.isFinite(lon)) continue;
    const distance = Math.round(distanceM(from, { lat, lng: lon }));
    if (distance > radius) continue;
    const parts = String(row.display_name || "").split(",").map((s) => s.trim()).filter(Boolean);
    out.push({
      id: `${row.osm_type || "node"}-${row.osm_id || `${lat},${lon}`}`,
      name: String(row.name || parts[0] || "Pharmacy").slice(0, 80),
      lat,
      lon,
      address: parts.slice(1).join(", ").slice(0, 120),
      phone: String(row.extratags?.phone || row.extratags?.["contact:phone"] || "").slice(0, 40),
      hours: String(row.extratags?.opening_hours || "").slice(0, 80),
      distance,
    });
  }
  out.sort((a, b) => a.distance - b.distance);
  return out.slice(0, 50);
}

async function searchNearby(from, radius) {
  try {
    const json = await runOverpass(buildPharmacyQuery(from.lat, from.lng, radius));
    const pharmacies = parseOverpass(json, from);
    if (pharmacies.length > 0) return pharmacies;
  } catch (err) {
    console.error("overpass search failed, trying nominatim:", err && err.message);
  }
  return runNominatim(from, radius);
}


// Number() coercion preserved exactly (numeric strings from clients work,
// anything else becomes NaN and fails). Phone search is validated by
// phonePattern in lib/pharmacy.js, which owns the BD number rules.
const coordinate = (min, max) =>
  z.unknown().transform((v) => Number(v)).pipe(z.number().min(min).max(max));
const locationSchema = z
  .unknown()
  .transform((b) => (b && typeof b === "object" ? b : {}))
  .pipe(
    z.object({
      lat: coordinate(-90, 90),
      lng: coordinate(-180, 180),
    })
  );

function tooMany(retryAfter) {
  return NextResponse.json(
    { error: "Too many searches in a short time. Please wait a little." },
    { status: 429, headers: { "Retry-After": String(retryAfter) } }
  );
}

export async function POST(req) {
  const peek = await peekRateLimit(req, "pharmacy", LIMITS);
  if (!peek.ok) return tooMany(peek.retryAfter);

  let body;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Send a search." }, { status: 400 });
  }

  let query;
  let from = null;
  if (typeof body?.phone === "string") {
    const pattern = phonePattern(body.phone);
    if (!pattern) {
      return NextResponse.json(
        { error: "Enter a valid Bangladeshi phone number." },
        { status: 400 }
      );
    }
    query = buildPhoneQuery(pattern);
  } else {
    const parsed = locationSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Send a valid location." }, { status: 400 });
    }
    from = parsed.data;
    query = buildPharmacyQuery(from.lat, from.lng, SEARCH_RADIUS_M);
  }

  const rl = await rateLimit(req, "pharmacy", LIMITS);
  if (!rl.ok) return tooMany(rl.retryAfter);

  try {
    if (!from) {
      const json = await runOverpass(query);
      return NextResponse.json({ pharmacies: parseOverpass(json, null), radius_m: null });
    }
    const picked = ALLOWED_RANGES.includes(Number(body?.radius)) ? Number(body.radius) : null;
    if (picked) {
      const pharmacies = await searchNearby(from, picked);
      return NextResponse.json({ pharmacies, radius_m: picked });
    }
    let pharmacies = await searchNearby(from, SEARCH_RADIUS_M);
    let radius = SEARCH_RADIUS_M;
    if (pharmacies.length === 0) {
      pharmacies = await runNominatim(from, FALLBACK_RADIUS_M);
      radius = FALLBACK_RADIUS_M;
    }
    return NextResponse.json({ pharmacies, radius_m: radius });
  } catch (err) {
    console.error("pharmacies failed:", err && err.message);
    return NextResponse.json(
      { error: "Could not load pharmacies right now. Please try again." },
      { status: 503 }
    );
  }
}
