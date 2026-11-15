const API_BASE = 'https://www.googleapis.com/youtube/v3'
const FETCH_TIMEOUT_MS = 10000
const MAX_PLAYLIST_PAGES = 20

export const ALLOWED_ACTIONS = ['playlist-duration', 'playlist-export', 'thumbnail']

export function isValidPlaylistId(id) {
  return typeof id === 'string' && /^[A-Za-z0-9_-]{13,64}$/.test(id.trim())
}

export function isValidVideoId(id) {
  return typeof id === 'string' && /^[A-Za-z0-9_-]{11}$/.test(id.trim())
}

export async function getPlaylistDuration(apiKey, playlistId, options = {}) {
  const [playlistItems, playlistTitle] = await Promise.all([
    getPlaylistItems(apiKey, playlistId, options),
    getPlaylistTitle(apiKey, playlistId, options),
  ])

  const ids = playlistItems.map((item) => item.videoId).filter(Boolean)

  if (!ids.length) {
    throw new Error('private_or_missing')
  }

  const details = await getVideoDetails(apiKey, ids, options)
  const totalSeconds = ids.reduce((sum, id) => sum + (details[id]?.durationSeconds || 0), 0)

  return {
    playlistId,
    playlistTitle,
    totalVideos: ids.length,
    totalSeconds,
  }
}

export async function getPlaylistExport(apiKey, playlistId, options = {}) {
  const [playlistItems, playlistTitle] = await Promise.all([
    getPlaylistItems(apiKey, playlistId, options),
    getPlaylistTitle(apiKey, playlistId, options),
  ])

  const ids = playlistItems.map((item) => item.videoId).filter(Boolean)

  if (!ids.length) {
    throw new Error('private_or_missing')
  }

  const details = await getVideoDetails(apiKey, ids, options)

  const items = playlistItems
    .filter((item) => item.videoId)
    .map((item) => {
      const info = details[item.videoId]
      const durationSeconds = info?.durationSeconds || 0
      return {
        videoId: item.videoId,
        title: item.title,
        channelTitle: item.channelTitle,
        durationSeconds,
        durationLabel: toDurationLabel(durationSeconds),
        url: `https://www.youtube.com/watch?v=${item.videoId}`,
      }
    })

  return {
    playlistId,
    playlistTitle,
    totalVideos: items.length,
    items,
  }
}

export async function getThumbnailData(apiKey, videoId, options = {}) {
  const query = new URLSearchParams({
    part: 'snippet',
    id: videoId,
    key: apiKey,
  })

  const data = await fetchJson(`${API_BASE}/videos?${query.toString()}`, options)
  const item = data?.items?.[0]

  if (!item) {
    throw new Error('private_or_missing')
  }

  const thumb = item.snippet?.thumbnails || {}
  const preferred = [
    ['maxres', thumb.maxres],
    ['standard', thumb.standard],
    ['high', thumb.high],
    ['medium', thumb.medium],
    ['default', thumb.default],
  ]

  const thumbnails = preferred
    .filter((entry) => entry[1]?.url)
    .map(([label, value]) => ({
      label,
      url: value.url,
      width: value.width,
      height: value.height,
    }))

  return {
    videoId,
    title: item.snippet?.title || '',
    thumbnails,
  }
}

async function getPlaylistTitle(apiKey, playlistId, options) {
  const query = new URLSearchParams({
    part: 'snippet',
    id: playlistId,
    key: apiKey,
  })

  const data = await fetchJson(`${API_BASE}/playlists?${query.toString()}`, options)
  return data?.items?.[0]?.snippet?.title || ''
}

async function getPlaylistItems(apiKey, playlistId, options) {
  const collected = []
  let pageToken = ''
  let pageCount = 0

  do {
    const query = new URLSearchParams({
      part: 'contentDetails,snippet',
      playlistId,
      maxResults: '50',
      key: apiKey,
    })

    if (pageToken) query.set('pageToken', pageToken)

    const data = await fetchJson(`${API_BASE}/playlistItems?${query.toString()}`, options)
    const nextItems = (data.items || []).map((item) => ({
      videoId: item?.contentDetails?.videoId,
      title: item?.snippet?.title || 'Unknown title',
      channelTitle: item?.snippet?.videoOwnerChannelTitle || item?.snippet?.channelTitle || 'Unknown',
    }))

    collected.push(...nextItems)
    pageToken = data.nextPageToken || ''
    pageCount += 1
  } while (pageToken && pageCount < MAX_PLAYLIST_PAGES)

  return collected
}

async function getVideoDetails(apiKey, ids, options) {
  const result = {}
  const uniqueIds = [...new Set(ids)]

  for (const chunk of chunkBy(uniqueIds, 50)) {
    const query = new URLSearchParams({
      part: 'contentDetails',
      id: chunk.join(','),
      key: apiKey,
    })

    const data = await fetchJson(`${API_BASE}/videos?${query.toString()}`, options)

    for (const item of data.items || []) {
      result[item.id] = {
        durationSeconds: parseIsoDuration(item?.contentDetails?.duration),
      }
    }
  }

  return result
}

async function fetchJson(url, options = {}) {
  const controller = new AbortController()
  const timeoutId = setTimeout(() => controller.abort(), FETCH_TIMEOUT_MS)

  const headers = {}
  if (options.referer) {
    headers.Referer = options.referer
  }

  let response
  try {
    response = await fetch(url, {
      headers,
      signal: controller.signal,
    })
  } catch (err) {
    if (err?.name === 'AbortError') {
      throw new Error('upstream_timeout')
    }
    throw new Error('upstream')
  } finally {
    clearTimeout(timeoutId)
  }

  if (response.status === 404) {
    throw new Error('private_or_missing')
  }

  if (response.status === 403) {
    const data = await response.json().catch(() => ({}))
    const reason = data?.error?.errors?.[0]?.reason
    if (reason === 'quotaExceeded' || reason === 'dailyLimitExceeded') {
      throw new Error('quota_exceeded')
    }
  }

  if (!response.ok) {
    throw new Error('upstream')
  }

  return response.json()
}

function chunkBy(arr, size) {
  const chunks = []
  for (let i = 0; i < arr.length; i += size) {
    chunks.push(arr.slice(i, i + size))
  }
  return chunks
}

function parseIsoDuration(value = '') {
  const match = value.match(/PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?/)
  if (!match) return 0

  const hours = Number(match[1] || 0)
  const minutes = Number(match[2] || 0)
  const seconds = Number(match[3] || 0)

  return hours * 3600 + minutes * 60 + seconds
}

function toDurationLabel(totalSeconds) {
  const safe = Math.max(0, Math.floor(totalSeconds))
  const hours = Math.floor(safe / 3600)
  const minutes = Math.floor((safe % 3600) / 60)
  const seconds = safe % 60

  return [hours, minutes, seconds]
    .map((part) => String(part).padStart(2, '0'))
    .join(':')
}
