const SUPPORTED_LOCALES = ['en', 'tr', 'ru', 'pt', 'es', 'zh', 'hi', 'ar', 'bn', 'fr']

const STATIC_EXT_PATTERN = /\.(?:svg|png|jpe?g|webp|gif|ico|txt|xml|js|css|woff2?|map|json)$/i

const CSP_POLICY = [
  "default-src 'self'",
  "script-src 'self'",
  "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
  "font-src 'self' https://fonts.gstatic.com",
  "img-src 'self' data: https://*.ytimg.com https://img.youtube.com",
  "connect-src 'self'",
  "object-src 'none'",
  "frame-src 'none'",
  "frame-ancestors 'none'",
  "base-uri 'self'",
  "form-action 'self'",
].join('; ')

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

function applySecurityHeaders(headers, isHttps) {
  headers.set('X-Content-Type-Options', 'nosniff')
  headers.set('X-Frame-Options', 'DENY')
  headers.set('Referrer-Policy', 'strict-origin-when-cross-origin')
  headers.set('Cross-Origin-Opener-Policy', 'same-origin')
  headers.set('Cross-Origin-Resource-Policy', 'same-origin')
  headers.set(
    'Permissions-Policy',
    'accelerometer=(), camera=(), geolocation=(), gyroscope=(), magnetometer=(), microphone=(), payment=(), usb=()'
  )
  headers.set('Content-Security-Policy', CSP_POLICY)

  if (isHttps) {
    headers.set('Strict-Transport-Security', 'max-age=31536000; includeSubDomains')
  }
}

export async function onRequest(context) {
  const { request, next } = context
  const url = new URL(request.url)
  const pathname = url.pathname
  const isHttps = url.protocol === 'https:'

  if (pathname.startsWith('/api/')) {
    return next()
  }

  if (pathname.startsWith('/assets/') || STATIC_EXT_PATTERN.test(pathname)) {
    const assetResponse = await next()
    const headers = new Headers(assetResponse.headers)
    headers.set('X-Content-Type-Options', 'nosniff')
    headers.set('Cross-Origin-Resource-Policy', 'same-origin')
    return new Response(assetResponse.body, {
      status: assetResponse.status,
      statusText: assetResponse.statusText,
      headers,
    })
  }

  const pathParts = pathname.split('/').filter(Boolean)
  const firstSegment = pathParts[0]
  const detectedLang = firstSegment && SUPPORTED_LOCALES.includes(firstSegment) ? firstSegment : 'en'

  const response = await next()
  const newHeaders = new Headers(response.headers)
  applySecurityHeaders(newHeaders, isHttps)

  if (response.headers.get('content-type')?.includes('text/html')) {
    const html = setHtmlLangAttributes(await response.text(), detectedLang)
    return new Response(html, {
      status: response.status,
      statusText: response.statusText,
      headers: newHeaders,
    })
  }

  return new Response(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers: newHeaders,
  })
}
