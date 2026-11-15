export const LOCALE_OPTIONS = [
  { code: 'tr', label: 'TR' },
  { code: 'en', label: 'EN' },
  { code: 'zh', label: 'ZH' },
  { code: 'hi', label: 'HI' },
  { code: 'es', label: 'ES' },
  { code: 'fr', label: 'FR' },
  { code: 'ar', label: 'AR' },
  { code: 'bn', label: 'BN' },
  { code: 'pt', label: 'PT' },
  { code: 'ru', label: 'RU' },
]

export const SUPPORTED_LOCALES = LOCALE_OPTIONS.map((option) => option.code)

const PLAYLIST_ID_PATTERN = /^[A-Za-z0-9_-]{13,64}$/
const VIDEO_ID_PATTERN = /^[A-Za-z0-9_-]{11}$/

const YOUTUBE_HOSTNAMES = new Set([
  'youtube.com',
  'www.youtube.com',
  'm.youtube.com',
  'music.youtube.com',
  'youtu.be',
  'www.youtube-nocookie.com',
  'youtube-nocookie.com',
])

const SAFE_EXTERNAL_HOSTS = new Set([
  ...YOUTUBE_HOSTNAMES,
  'i.ytimg.com',
  'i1.ytimg.com',
  'i2.ytimg.com',
  'i3.ytimg.com',
  'i4.ytimg.com',
  'img.youtube.com',
])

export function normalizeLocale(locale) {
  const normalized = String(locale || '').toLowerCase().split('-')[0]
  return SUPPORTED_LOCALES.includes(normalized) ? normalized : 'en'
}

export function syncHtmlLocale(locale) {
  const safeLocale = normalizeLocale(locale)
  document.documentElement.lang = safeLocale
  document.documentElement.setAttribute('dir', safeLocale === 'ar' ? 'rtl' : 'ltr')
}

export function detectLocale() {
  const browser = (navigator.language || 'en').toLowerCase()
  const primary = browser.split('-')[0]
  return SUPPORTED_LOCALES.includes(primary) ? primary : 'en'
}

export function getCookie(name) {
  const value = `; ${document.cookie}`
  const parts = value.split(`; ${name}=`)
  if (parts.length !== 2) return null
  try {
    return decodeURIComponent(parts.pop().split(';').shift())
  } catch {
    return null
  }
}

export function setCookie(name, value, days) {
  const expires = new Date()
  expires.setTime(expires.getTime() + days * 24 * 60 * 60 * 1000)
  const secureFlag = window.location.protocol === 'https:' ? ';Secure' : ''
  document.cookie = `${name}=${encodeURIComponent(value)};expires=${expires.toUTCString()};path=/;SameSite=Lax${secureFlag}`
}

export function isValidPlaylistId(id) {
  return typeof id === 'string' && PLAYLIST_ID_PATTERN.test(id.trim())
}

export function isValidVideoId(id) {
  return typeof id === 'string' && VIDEO_ID_PATTERN.test(id.trim())
}

function normalizeUrlInput(input) {
  const trimmed = String(input || '').trim()
  if (!trimmed) return null
  if (/^https?:\/\//i.test(trimmed)) return trimmed
  if (/^(www\.|m\.|music\.)?(youtube\.com|youtu\.be|youtube-nocookie\.com)\//i.test(trimmed)) {
    return `https://${trimmed}`
  }
  return null
}

export function parsePlaylistId(input) {
  const trimmed = String(input || '').trim()
  if (!trimmed) return null

  if (!trimmed.includes('/') && !trimmed.includes('.') && isValidPlaylistId(trimmed)) {
    return trimmed
  }

  const normalized = normalizeUrlInput(trimmed)
  if (!normalized) return null

  try {
    const url = new URL(normalized)
    if (!YOUTUBE_HOSTNAMES.has(url.hostname.toLowerCase())) return null
    const id = url.searchParams.get('list')?.trim()
    return isValidPlaylistId(id) ? id : null
  } catch {
    return null
  }
}

export function parseVideoId(input) {
  const trimmed = String(input || '').trim()
  if (!trimmed) return null

  if (!trimmed.includes('/') && !trimmed.includes('.') && isValidVideoId(trimmed)) {
    return trimmed
  }

  const normalized = normalizeUrlInput(trimmed)
  if (!normalized) return null

  try {
    const url = new URL(normalized)
    const host = url.hostname.toLowerCase()
    if (!YOUTUBE_HOSTNAMES.has(host)) return null

    if (host === 'youtu.be') {
      const candidate = url.pathname.split('/').filter(Boolean)[0]
      return isValidVideoId(candidate) ? candidate : null
    }

    const vParam = url.searchParams.get('v')?.trim()
    if (isValidVideoId(vParam)) return vParam

    const pathMatch = url.pathname.match(/\/(?:shorts|embed|live)\/([^/?#]+)/)
    const candidate = pathMatch?.[1]?.trim()
    return isValidVideoId(candidate) ? candidate : null
  } catch {
    return null
  }
}

export function isSafeExternalUrl(rawUrl) {
  try {
    const parsed = new URL(String(rawUrl || ''))
    if (parsed.protocol !== 'https:') return false
    const host = parsed.hostname.toLowerCase()
    return SAFE_EXTERNAL_HOSTS.has(host)
  } catch {
    return false
  }
}

export function secondsToHuman(totalSeconds, labels = { d: 'd', h: 'h', m: 'm', s: 's' }) {
  const safeSeconds = Math.max(0, Math.floor(totalSeconds))
  const days = Math.floor(safeSeconds / 86400)
  const hours = Math.floor((safeSeconds % 86400) / 3600)
  const minutes = Math.floor((safeSeconds % 3600) / 60)
  const seconds = safeSeconds % 60

  const chunks = []
  if (days) chunks.push(`${days}${labels.d}`)
  if (hours || days) chunks.push(`${hours}${labels.h}`)
  if (minutes || hours || days) chunks.push(`${minutes}${labels.m}`)
  chunks.push(`${seconds}${labels.s}`)

  return chunks.join(' ')
}

export function secondsToDays(totalSeconds, hoursPerDay = 1) {
  const totalHours = totalSeconds / 3600
  return totalHours / hoursPerDay
}

export function toCsv(rows) {
  const esc = (value) => {
    let str = String(value ?? '')
    // Neutralize spreadsheet formula injection (=, +, -, @, tab, CR)
    if (/^[=+\-@\t\r]/.test(str)) {
      str = `'${str}`
    }
    if (str.includes(',') || str.includes('"') || str.includes('\n') || str.includes('\r')) {
      return `"${str.replace(/"/g, '""')}"`
    }
    return str
  }

  return rows.map((row) => row.map(esc).join(',')).join('\n')
}

export function downloadText(filename, content, mime = 'text/plain') {
  const blob = new Blob([content], { type: `${mime};charset=utf-8` })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  a.style.display = 'none'
  document.body.appendChild(a)
  a.click()
  document.body.removeChild(a)
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}
