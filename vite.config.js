import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import fs from 'fs'
import path from 'path'
import {
  ALLOWED_ACTIONS,
  getPlaylistDuration,
  getPlaylistExport,
  getThumbnailData,
  isValidPlaylistId,
  isValidVideoId,
} from './functions/_lib/youtube.js'

const SUPPORTED_LOCALES = ['en', 'tr', 'ru', 'pt', 'es', 'zh', 'hi', 'ar', 'bn', 'fr']

function loadDevVars() {
  const devVarsPath = path.resolve(process.cwd(), '.dev.vars')
  if (!fs.existsSync(devVarsPath)) return {}

  const content = fs.readFileSync(devVarsPath, 'utf-8')
  const vars = {}

  content.split('\n').forEach((line) => {
    const trimmed = line.trim()
    if (!trimmed || trimmed.startsWith('#')) return
    const [key, ...valueParts] = trimmed.split('=')
    if (key && valueParts.length) {
      let value = valueParts.join('=').trim()
      if (
        (value.startsWith('"') && value.endsWith('"')) ||
        (value.startsWith("'") && value.endsWith("'"))
      ) {
        value = value.slice(1, -1)
      }
      vars[key.trim()] = value
    }
  })

  return vars
}

function setHtmlLangAttributes(html, detectedLang) {
  return html.replace(/<html\b[^>]*>/i, (htmlTag) => {
    let updatedTag = htmlTag

    if (/\slang\s*=\s*("[^"]*"|'[^']*'|[^\s>]+)/i.test(updatedTag)) {
      updatedTag = updatedTag.replace(/(\slang\s*=\s*)("[^"]*"|'[^']*'|[^\s>]+)/i, `$1"${detectedLang}"`)
    } else {
      updatedTag = updatedTag.replace(/^<html/i, `<html lang="${detectedLang}"`)
    }

    if (detectedLang === 'ar') {
      if (/\sdir\s*=\s*("[^"]*"|'[^']*'|[^\s>]+)/i.test(updatedTag)) {
        updatedTag = updatedTag.replace(/(\sdir\s*=\s*)("[^"]*"|'[^']*'|[^\s>]+)/i, '$1"rtl"')
      } else {
        updatedTag = updatedTag.replace(/^<html/i, '<html dir="rtl"')
      }
    } else if (/\sdir\s*=\s*("[^"]*"|'[^']*'|[^\s>]+)/i.test(updatedTag)) {
      updatedTag = updatedTag.replace(/(\sdir\s*=\s*)("[^"]*"|'[^']*'|[^\s>]+)/i, '$1"ltr"')
    } else {
      updatedTag = updatedTag.replace(/^<html/i, '<html dir="ltr"')
    }

    return updatedTag
  })
}

function dynamicLangPlugin() {
  return {
    name: 'dynamic-lang',
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        if (req.url?.startsWith('/api/')) {
          return next()
        }

        const originalWrite = res.write
        const originalEnd = res.end
        const chunks = []

        res.write = function (chunk) {
          chunks.push(Buffer.from(chunk))
          return true
        }

        res.end = function (chunk) {
          if (chunk) {
            chunks.push(Buffer.from(chunk))
          }

          const contentType = res.getHeader('content-type')
          if (contentType && String(contentType).includes('text/html')) {
            let html = Buffer.concat(chunks).toString('utf8')
            const pathname = (req.url || '/').split('?')[0]
            const firstSegment = pathname.split('/').filter(Boolean)[0]
            const detectedLang =
              firstSegment && SUPPORTED_LOCALES.includes(firstSegment) ? firstSegment : 'en'

            html = setHtmlLangAttributes(html, detectedLang)
            res.setHeader('Content-Length', Buffer.byteLength(html))
            originalWrite.call(res, html)
            originalEnd.call(res)
          } else {
            for (const c of chunks) {
              originalWrite.call(res, c)
            }
            originalEnd.call(res)
          }
        }

        next()
      })
    },
  }
}

function sendJson(res, status, data, extraHeaders = {}) {
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'X-Content-Type-Options': 'nosniff',
    'Cache-Control': 'no-store',
    ...extraHeaders,
  })
  res.end(JSON.stringify(data))
}

function devYouTubeApiPlugin(getApiKey) {
  return {
    name: 'dev-youtube-api',
    configureServer(server) {
      server.middlewares.use('/api/youtube', async (req, res) => {
        if (req.method !== 'GET') {
          return sendJson(res, 405, { error: 'method_not_allowed', message: 'Method not allowed' }, { Allow: 'GET' })
        }

        const apiKey = getApiKey()
        if (!apiKey) {
          return sendJson(res, 500, {
            error: 'missing_api_key',
            message: 'YOUTUBE_API_KEY is not configured in .dev.vars',
          })
        }

        const url = new URL(req.url || '/', 'http://localhost')
        const action = url.searchParams.get('action')

        if (!action || !ALLOWED_ACTIONS.includes(action)) {
          return sendJson(res, 400, { error: 'invalid_action', message: 'Invalid action parameter' })
        }

        try {
          if (action === 'playlist-duration') {
            const playlistId = url.searchParams.get('playlistId')?.trim()
            if (!isValidPlaylistId(playlistId)) {
              return sendJson(res, 400, { error: 'invalid_playlist', message: 'Invalid playlist ID' })
            }
            const result = await getPlaylistDuration(apiKey, playlistId)
            return sendJson(res, 200, result)
          }

          if (action === 'playlist-export') {
            const playlistId = url.searchParams.get('playlistId')?.trim()
            if (!isValidPlaylistId(playlistId)) {
              return sendJson(res, 400, { error: 'invalid_playlist', message: 'Invalid playlist ID' })
            }
            const result = await getPlaylistExport(apiKey, playlistId)
            return sendJson(res, 200, result)
          }

          if (action === 'thumbnail') {
            const videoId = url.searchParams.get('videoId')?.trim()
            if (!isValidVideoId(videoId)) {
              return sendJson(res, 400, { error: 'invalid_video', message: 'Invalid video ID' })
            }
            const result = await getThumbnailData(apiKey, videoId)
            return sendJson(res, 200, result)
          }
        } catch (error) {
          const code = error?.message
          if (code === 'private_or_missing') {
            return sendJson(res, 404, { error: 'private_or_missing', message: 'Resource is private or does not exist' })
          }
          if (code === 'quota_exceeded') {
            return sendJson(res, 503, { error: 'quota_exceeded', message: 'API quota exceeded' })
          }
          if (code === 'upstream_timeout') {
            return sendJson(res, 504, { error: 'upstream_timeout', message: 'Upstream request timed out' })
          }
          return sendJson(res, 502, { error: 'upstream_error', message: 'Failed to fetch data from YouTube API' })
        }
      })
    },
  }
}

export default defineConfig(({ mode }) => {
  const getApiKey = () => {
    const devVars = mode === 'development' ? loadDevVars() : {}
    return devVars.YOUTUBE_API_KEY || process.env.YOUTUBE_API_KEY || ''
  }

  return {
    plugins: [react(), dynamicLangPlugin(), devYouTubeApiPlugin(getApiKey)],
    publicDir: 'public',
  }
})
