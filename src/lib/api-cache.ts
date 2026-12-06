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
  try {
    const cfContext = (locals as { cfContext?: { waitUntil?: (p: Promise<unknown>) => void } })
      .cfContext;
    return typeof cfContext?.waitUntil === 'function' ? (p) => cfContext.waitUntil!(p) : null;
  } catch {
    return null;
  }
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
    try {
      const cached = await edgeCache.match(cacheKey);
      if (cached) {
        return cached;
      }
    } catch {
      // Edge cache lookup failure must not block upstream fetches.
    }
  }

  let data: T;
  try {
    data = await opts.fetcher();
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

  const response = jsonResponse(data, 200, cacheControl);
  if (edgeCache) {
    try {
      const writePromise = edgeCache.put(cacheKey, response.clone()).catch(() => {});
      const waitUntil = getWaitUntil(opts.locals);
      if (waitUntil) {
        waitUntil(writePromise);
      } else {
        await writePromise;
      }
    } catch {
      // Cache write / waitUntil scheduling must never turn a 200 payload into 502.
    }
  }
  return response;
}
