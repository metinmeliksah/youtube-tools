import { useEffect } from 'react'
import { SUPPORTED_LOCALES, syncHtmlLocale } from '../utils/youtube'

export function useSEO(title, description, locale) {
  useEffect(() => {
    syncHtmlLocale(locale)
    document.title = title ? `${title} — Melikşah` : 'YouTube Tools — Melikşah'

    let metaDesc = document.querySelector('meta[name="description"]')
    if (!metaDesc) {
      metaDesc = document.createElement('meta')
      metaDesc.name = 'description'
      document.head.appendChild(metaDesc)
    }
    metaDesc.content = description || ''

    const baseUrl = window.location.origin || 'https://yt.meliksah.org'
    const currentPath = window.location.pathname || '/'
    const pathnameWithoutLocale = currentPath.replace(/^\/[a-z]{2}(\/|$)/, '$1') || '/'
    const cleanSuffix = pathnameWithoutLocale !== '/' ? pathnameWithoutLocale : ''

    let canonical = document.querySelector('link[rel="canonical"]')
    if (!canonical) {
      canonical = document.createElement('link')
      canonical.rel = 'canonical'
      document.head.appendChild(canonical)
    }
    canonical.href = `${baseUrl}${currentPath === '/' ? '' : currentPath}`

    SUPPORTED_LOCALES.forEach((lang) => {
      let linkTag = document.querySelector(`link[hreflang="${lang}"]`)
      if (!linkTag) {
        linkTag = document.createElement('link')
        linkTag.rel = 'alternate'
        linkTag.hreflang = lang
        document.head.appendChild(linkTag)
      }
      linkTag.href = `${baseUrl}${lang === 'en' ? '' : `/${lang}`}${cleanSuffix}`
    })

    let xDefault = document.querySelector('link[hreflang="x-default"]')
    if (!xDefault) {
      xDefault = document.createElement('link')
      xDefault.rel = 'alternate'
      xDefault.hreflang = 'x-default'
      document.head.appendChild(xDefault)
    }
    xDefault.href = `${baseUrl}${cleanSuffix}`
  }, [title, description, locale])
}
