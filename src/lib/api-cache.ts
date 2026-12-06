/**
 * Shared edge-cache & JSON response helper for `/api/booking/*` routes.
 * Uses Cloudflare Workers `caches.default` when present and gracefully
 * falls back to direct execution in Node dev / tests.
 */

interface EdgeCacheStorage {
  default: Cache;
}

function getEdgeCache(): Cache | null {
  try {
    const maybeCaches = (globalThis as unknown as { caches?: EdgeCacheStorage }).caches;
    return maybeCaches?.default ?? null;
  } catch {
    return null;
  }
}

function getWaitUntil(locals: unknown): ((p: Promise<unknown>) => void) | null {
  if (!locals || typeof locals !== 'object') return null;
  const ctx = (locals as { runtime?: { ctx?: { waitUntil?: (p: Promise<unknown>) => void } } })
    .runtime?.ctx;
  return typeof ctx?.waitUntil === 'function' ? (p) => ctx.waitUntil!(p) : null;
}

export function jsonResponse(body: unknown, status: number, cacheControl = 'no-store'): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': cacheControl,
      'X-Content-Type-Options': 'nosniff',
    },
  });
}

export async function handleCachedJsonEndpoint<T>(opts: {
  request: Request;
  cacheKeyUrl?: string;
  locals?: unknown;
  routeName: string;
  ttlSeconds: number;
  staleSeconds: number;
  fetcher: () => Promise<T>;
}): Promise<Response> {
  const cacheControl = `public, max-age=${opts.ttlSeconds}, s-maxage=${opts.ttlSeconds}, stale-while-revalidate=${opts.staleSeconds}`;
  const edgeCache = getEdgeCache();
  const cacheKey = new Request(opts.cacheKeyUrl ?? opts.request.url, { method: 'GET' });

  if (edgeCache) {
    const cached = await edgeCache.match(cacheKey);
    if (cached) {
      return cached;
    }
  }

  try {
    const data = await opts.fetcher();
    const response = jsonResponse(data, 200, cacheControl);
    if (edgeCache) {
      const writePromise = edgeCache.put(cacheKey, response.clone()).catch(() => {});
      const waitUntil = getWaitUntil(opts.locals);
      if (waitUntil) {
        waitUntil(writePromise);
      } else {
        await writePromise;
      }
    }
    return response;
  } catch (error) {
    console.error(
      JSON.stringify({
        event: 'booking_proxy_error',
        route: opts.routeName,
        message: error instanceof Error ? error.message : String(error),
      })
    );
    return jsonResponse({ error: 'booking_upstream_unavailable' }, 502);
  }
}
