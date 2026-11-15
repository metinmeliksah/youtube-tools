import {
  ALLOWED_ACTIONS,
  getPlaylistDuration,
  getPlaylistExport,
  getThumbnailData,
  isValidPlaylistId,
  isValidVideoId,
} from '../_lib/youtube.js'

const RATE_LIMIT_MAX = 30
const RATE_LIMIT_WINDOW_SEC = 60
const CACHE_TTL = 600

function normalizeCacheUrl(url) {
  const parsed = new URL(url)
  const params = new URLSearchParams()
  const action = parsed.searchParams.get('action') || ''
  params.set('action', action)

  const playlistId = parsed.searchParams.get('playlistId')
  const videoId = parsed.searchParams.get('videoId')

  if (playlistId) {
    params.set('playlistId', playlistId.trim())
  }
  if (videoId) {
    params.set('videoId', videoId.trim())
  }

  return `${parsed.origin}${parsed.pathname}?${params.toString()}`
}

export async function onRequest(context) {
  const { request, env } = context

  if (request.method !== 'GET') {
    return json(
      { error: 'method_not_allowed', message: 'Method not allowed' },
      405,
      {
        Allow: 'GET',
        'Cache-Control': 'no-store',
      }
    )
  }

  const url = new URL(request.url)
  const action = url.searchParams.get('action')

  if (!env.YOUTUBE_API_KEY) {
    return json(
      { error: 'missing_api_key', message: 'API key not configured' },
      500,
      { 'Cache-Control': 'no-store' }
    )
  }

  if (!action || !ALLOWED_ACTIONS.includes(action)) {
    return json(
      { error: 'invalid_action', message: 'Invalid action parameter' },
      400,
      { 'Cache-Control': 'no-store' }
    )
  }

  const rateLimit = await enforceRateLimit(request)
  if (!rateLimit.allowed) {
    return json(
      { error: 'rate_limited', message: 'Too many requests. Please try again shortly.' },
      429,
      {
        'Cache-Control': 'no-store',
        'Retry-After': String(RATE_LIMIT_WINDOW_SEC),
        'X-RateLimit-Limit': String(RATE_LIMIT_MAX),
        'X-RateLimit-Remaining': '0',
      }
    )
  }

  const rateHeaders = {
    'X-RateLimit-Limit': String(RATE_LIMIT_MAX),
    'X-RateLimit-Remaining': String(rateLimit.remaining),
  }

  const normalizedUrl = normalizeCacheUrl(request.url)
  const cacheKey = new Request(normalizedUrl)
  const cache = caches.default

  const cached = await cache.match(cacheKey)
  if (cached) {
    const response = new Response(cached.body, cached)
    response.headers.set('X-Cache', 'HIT')
    response.headers.set('Cache-Control', `public, max-age=${CACHE_TTL}`)
    response.headers.set('X-RateLimit-Limit', rateHeaders['X-RateLimit-Limit'])
    response.headers.set('X-RateLimit-Remaining', rateHeaders['X-RateLimit-Remaining'])
    return response
  }

  const referer = env.YOUTUBE_API_REFERER || `${url.origin}/`
  const apiOptions = { referer }
  let payload

  try {
    if (action === 'playlist-duration') {
      const playlistId = url.searchParams.get('playlistId')?.trim()
      if (!isValidPlaylistId(playlistId)) {
        return json({ error: 'invalid_playlist', message: 'Invalid playlist ID' }, 400, {
          'Cache-Control': 'no-store',
          ...rateHeaders,
        })
      }
      payload = await getPlaylistDuration(env.YOUTUBE_API_KEY, playlistId, apiOptions)
    } else if (action === 'playlist-export') {
      const playlistId = url.searchParams.get('playlistId')?.trim()
      if (!isValidPlaylistId(playlistId)) {
        return json({ error: 'invalid_playlist', message: 'Invalid playlist ID' }, 400, {
          'Cache-Control': 'no-store',
          ...rateHeaders,
        })
      }
      payload = await getPlaylistExport(env.YOUTUBE_API_KEY, playlistId, apiOptions)
    } else if (action === 'thumbnail') {
      const videoId = url.searchParams.get('videoId')?.trim()
      if (!isValidVideoId(videoId)) {
        return json({ error: 'invalid_video', message: 'Invalid video ID' }, 400, {
          'Cache-Control': 'no-store',
          ...rateHeaders,
        })
      }
      payload = await getThumbnailData(env.YOUTUBE_API_KEY, videoId, apiOptions)
    }
  } catch (error) {
    const code = error?.message

    if (code === 'private_or_missing') {
      return json(
        { error: 'private_or_missing', message: 'Resource is private or does not exist' },
        404,
        { 'Cache-Control': 'no-store', ...rateHeaders }
      )
    }

    if (code === 'quota_exceeded') {
      return json(
        { error: 'quota_exceeded', message: 'API quota exceeded' },
        503,
        { 'Cache-Control': 'no-store', ...rateHeaders }
      )
    }

    if (code === 'upstream_timeout') {
      return json(
        { error: 'upstream_timeout', message: 'Upstream request timed out' },
        504,
        { 'Cache-Control': 'no-store', ...rateHeaders }
      )
    }

    console.error('YouTube API error:', code || 'unknown')
    return json(
      { error: 'upstream_error', message: 'Failed to fetch data from YouTube API' },
      502,
      { 'Cache-Control': 'no-store', ...rateHeaders }
    )
  }

  const response = json(payload, 200, {
    'Cache-Control': `public, max-age=${CACHE_TTL}`,
    'X-Cache': 'MISS',
    ...rateHeaders,
  })

  // Cache only clean public 200 responses without Set-Cookie so Cloudflare Edge Cache stores them
  const cacheableResponse = new Response(response.clone().body, {
    status: 200,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': `public, max-age=${CACHE_TTL}`,
      'X-Content-Type-Options': 'nosniff',
      'X-Robots-Tag': 'noindex',
    },
  })

  context.waitUntil(cache.put(cacheKey, cacheableResponse))
  return response
}

function json(data, status = 200, extraHeaders = {}) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'X-Content-Type-Options': 'nosniff',
      'X-Frame-Options': 'DENY',
      'X-Robots-Tag': 'noindex',
      ...extraHeaders,
    },
  })
}

async function enforceRateLimit(request) {
  const rawIp = request.headers.get('CF-Connecting-IP') || 'unknown'
  const ipKey = encodeURIComponent(rawIp.slice(0, 64))
  const windowBucket = Math.floor(Date.now() / (RATE_LIMIT_WINDOW_SEC * 1000))
  const key = new Request(`https://rate-limit.local/${ipKey}/${windowBucket}`)
  const cache = caches.default

  const hit = await cache.match(key)
  const current = hit ? Number(await hit.text()) : 0

  if (current >= RATE_LIMIT_MAX) {
    return { allowed: false, remaining: 0 }
  }

  const nextCount = current + 1
  await cache.put(
    key,
    new Response(String(nextCount), {
      headers: { 'Cache-Control': `max-age=${RATE_LIMIT_WINDOW_SEC}` },
    })
  )

  return {
    allowed: true,
    remaining: Math.max(0, RATE_LIMIT_MAX - nextCount),
  }
}
