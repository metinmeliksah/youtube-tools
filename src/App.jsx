import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Navigate, Route, Routes, useLocation, useNavigate, useParams } from 'react-router-dom'
import { HomePage } from './pages/HomePage'
import { LinkConverterPage } from './pages/LinkConverterPage'
import { PlaylistDurationPage } from './pages/PlaylistDurationPage'
import { PlaylistExportPage } from './pages/PlaylistExportPage'
import { ThumbnailPage } from './pages/ThumbnailPage'
import { TimestampUrlPage } from './pages/TimestampUrlPage'
import {
  detectLocale,
  getCookie,
  LOCALE_OPTIONS,
  setCookie,
  SUPPORTED_LOCALES,
  syncHtmlLocale,
} from './utils/youtube'

function LocaleRoute({ children }) {
  const { locale } = useParams()
  const location = useLocation()
  const navigate = useNavigate()
  const { t } = useTranslation()

  const isInvalidLocale = Boolean(locale && !SUPPORTED_LOCALES.includes(locale))
  const urlLocale = locale && SUPPORTED_LOCALES.includes(locale) ? locale : null
  const activeLocale = urlLocale || 'en'

  const [dismissedPrompt, setDismissedPrompt] = useState(false)
  const [suggestedLocale] = useState(() => {
    const saved = getCookie('yttools-language')
    const browser = detectLocale()

    if (saved) {
      if (urlLocale && urlLocale !== saved) return browser
      return null
    }

    if (urlLocale && browser !== urlLocale && browser !== 'en') {
      return browser
    }

    return null
  })

  useEffect(() => {
    if (isInvalidLocale) return
    syncHtmlLocale(activeLocale)
  }, [activeLocale, isInvalidLocale])

  useEffect(() => {
    if (isInvalidLocale) return
    const saved = getCookie('yttools-language')
    const browser = detectLocale()

    if (saved) {
      if (!urlLocale && saved !== 'en') {
        const pathWithoutLocale = location.pathname.replace(/^\/[a-z]{2}(?=\/|$)/, '')
        navigate(`/${saved}${pathWithoutLocale || ''}${location.search}`, { replace: true })
      }
      return
    }

    if (urlLocale) {
      if (browser === urlLocale || browser === 'en') {
        setCookie('yttools-language', urlLocale, 365)
      }
      return
    }

    if (browser !== 'en') {
      const pathWithoutLocale = location.pathname.replace(/^\/[a-z]{2}(?=\/|$)/, '')
      setCookie('yttools-language', browser, 365)
      navigate(`/${browser}${pathWithoutLocale || ''}${location.search}`, { replace: true })
    } else {
      setCookie('yttools-language', 'en', 365)
    }
  }, [isInvalidLocale, location.pathname, location.search, navigate, urlLocale])

  if (isInvalidLocale) {
    return <Navigate to="/" replace />
  }

  function keepCurrentLanguage() {
    setCookie('yttools-language', activeLocale, 365)
    setDismissedPrompt(true)
  }

  function switchToBrowserLanguage() {
    if (!suggestedLocale) return
    setCookie('yttools-language', suggestedLocale, 365)
    const pathWithoutLocale = location.pathname.replace(/^\/[a-z]{2}(?=\/|$)/, '')
    const prefix = suggestedLocale === 'en' ? '' : `/${suggestedLocale}`
    navigate(`${prefix}${pathWithoutLocale || '/'}${location.search}`, { replace: true })
    setDismissedPrompt(true)
  }

  const showPrompt =
    !dismissedPrompt && Boolean(suggestedLocale) && suggestedLocale !== activeLocale

  const currentLangName =
    LOCALE_OPTIONS.find((opt) => opt.code === activeLocale)?.label || 'EN'
  const browserLangName =
    LOCALE_OPTIONS.find((opt) => opt.code === suggestedLocale)?.label ||
    (suggestedLocale ? suggestedLocale.toUpperCase() : '')

  return (
    <>
      {children}
      {showPrompt && (
        <aside className="locale-banner" role="dialog" aria-label={t('language')}>
          <div className="locale-banner-text">
            <strong>{t('languageDetected', { lang: browserLangName })}</strong>
            <p>
              {t('languageDetectedDesc', {
                current: currentLangName,
                browser: browserLangName,
              })}
            </p>
          </div>
          <div className="locale-banner-actions">
            <button type="button" className="btn ghost small" onClick={keepCurrentLanguage}>
              {t('keepCurrent', { lang: currentLangName })}
            </button>
            <button type="button" className="btn small" onClick={switchToBrowserLanguage}>
              {t('switchToBrowser', { lang: browserLangName })}
            </button>
          </div>
        </aside>
      )}
    </>
  )
}

function App() {
  return (
    <Routes>
      <Route path="/" element={<LocaleRoute><HomePage /></LocaleRoute>} />
      <Route path="/:locale" element={<LocaleRoute><HomePage /></LocaleRoute>} />
      <Route path="/:locale/playlist-duration" element={<LocaleRoute><PlaylistDurationPage /></LocaleRoute>} />
      <Route path="/:locale/playlist-export" element={<LocaleRoute><PlaylistExportPage /></LocaleRoute>} />
      <Route path="/:locale/thumbnail" element={<LocaleRoute><ThumbnailPage /></LocaleRoute>} />
      <Route path="/:locale/link-converter" element={<LocaleRoute><LinkConverterPage /></LocaleRoute>} />
      <Route path="/:locale/timestamp-url" element={<LocaleRoute><TimestampUrlPage /></LocaleRoute>} />
      <Route path="/playlist-duration" element={<LocaleRoute><PlaylistDurationPage /></LocaleRoute>} />
      <Route path="/playlist-export" element={<LocaleRoute><PlaylistExportPage /></LocaleRoute>} />
      <Route path="/thumbnail" element={<LocaleRoute><ThumbnailPage /></LocaleRoute>} />
      <Route path="/link-converter" element={<LocaleRoute><LinkConverterPage /></LocaleRoute>} />
      <Route path="/timestamp-url" element={<LocaleRoute><TimestampUrlPage /></LocaleRoute>} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}

export default App
