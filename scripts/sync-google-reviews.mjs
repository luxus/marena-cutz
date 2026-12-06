#!/usr/bin/env node
/**
 * Sync Google rating & review count from Google Places API (New).
 *
 * Usage:
 *   GOOGLE_PLACES_API_KEY=... GOOGLE_PLACE_ID=... node scripts/sync-google-reviews.mjs [--write] [--update-d1]
 */
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const seedPath = path.join(root, 'seed/seed.json');

const writeSeed = process.argv.includes('--write');
const updateD1 = process.argv.includes('--update-d1');

async function fetchPlaceDetails(placeId, apiKey) {
  const endpoint = `https://places.googleapis.com/v1/places/${encodeURIComponent(placeId)}`;
  const res = await fetch(endpoint, {
    headers: {
      Accept: 'application/json',
      'X-Goog-Api-Key': apiKey,
      'X-Goog-FieldMask': 'rating,userRatingCount,googleMapsUri',
    },
    signal: AbortSignal.timeout(8000),
  });
  if (!res.ok) {
    const body = await res.text().catch(() => '');
    throw new Error(`Google Places API returned HTTP ${res.status}: ${body.slice(0, 300)}`);
  }
  return res.json();
}

function validatePlacePayload(payload) {
  const rawRating = payload?.rating;
  const rawCount = payload?.userRatingCount;

  if (typeof rawRating !== 'number' || !Number.isFinite(rawRating) || rawRating < 1 || rawRating > 5) {
    throw new Error(`Invalid Google rating received: ${String(rawRating)}`);
  }
  if (typeof rawCount !== 'number' || !Number.isInteger(rawCount) || rawCount <= 0) {
    throw new Error(`Invalid Google review count received: ${String(rawCount)}`);
  }

  let mapsUri = null;
  if (typeof payload?.googleMapsUri === 'string' && payload.googleMapsUri.startsWith('https://')) {
    try {
      const parsed = new URL(payload.googleMapsUri);
      if (parsed.protocol === 'https:') {
        mapsUri = parsed.toString();
      }
    } catch {
      mapsUri = null;
    }
  }

  return {
    rating: Number(rawRating.toFixed(1)),
    count: rawCount,
    mapsUri,
  };
}

function updateSeedJson(result) {
  const seed = JSON.parse(fs.readFileSync(seedPath, 'utf8'));
  const entries = seed?.content?.site_config;
  if (!Array.isArray(entries)) {
    throw new Error('seed/seed.json does not contain content.site_config array');
  }

  let changed = false;
  for (const entry of entries) {
    if (!entry?.data || typeof entry.data !== 'object') continue;
    if (entry.data.google_rating !== result.rating) {
      entry.data.google_rating = result.rating;
      changed = true;
    }
    if (entry.data.google_review_count !== result.count) {
      entry.data.google_review_count = result.count;
      changed = true;
    }
    if (result.mapsUri && entry.data.google_reviews_url !== result.mapsUri) {
      entry.data.google_reviews_url = result.mapsUri;
      changed = true;
    }
  }

  if (changed) {
    fs.writeFileSync(seedPath, `${JSON.stringify(seed, null, 2)}\n`, 'utf8');
  }
  return changed;
}

function updateRemoteD1(result) {
  const setClauses = [
    `google_rating = ${result.rating}`,
    `google_review_count = ${result.count}`,
  ];
  if (result.mapsUri) {
    const escapedUrl = result.mapsUri.replace(/'/g, "''");
    setClauses.push(`google_reviews_url = '${escapedUrl}'`);
  }
  const sql = `UPDATE ec_site_config SET ${setClauses.join(', ')} WHERE slug = 'main';`;
  execFileSync('npx', ['wrangler', 'd1', 'execute', 'marena-cutz', '--remote', '--command', sql], {
    cwd: root,
    stdio: 'inherit',
  });
}

async function main() {
  const apiKey = process.env.GOOGLE_PLACES_API_KEY?.trim();
  const placeId = process.env.GOOGLE_PLACE_ID?.trim();
  if (!apiKey || !placeId) {
    throw new Error('GOOGLE_PLACES_API_KEY and GOOGLE_PLACE_ID environment variables are required.');
  }

  const raw = await fetchPlaceDetails(placeId, apiKey);
  const result = validatePlacePayload(raw);

  if (writeSeed) {
    const changed = updateSeedJson(result);
    console.error(`seed/seed.json ${changed ? 'updated' : 'already up to date'}`);
  }
  if (updateD1) {
    updateRemoteD1(result);
  }

  console.log(JSON.stringify({ ...result, writeSeed, updateD1 }, null, 2));
}

main().catch((err) => {
  console.error(err instanceof Error ? err.message : String(err));
  process.exit(1);
});
