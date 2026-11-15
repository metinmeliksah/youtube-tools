import { useEffect } from 'react'
import { useTranslation } from 'react-i18next'
import { Link, NavLink, useLocation, useNavigate, useParams } from 'react-router-dom'
import brandLogo from '../../logo.png'
import { useTheme } from '../hooks/useTheme'
import { LOCALE_OPTIONS, SUPPORTED_LOCALES, setCookie, syncHtmlLocale } from '../utils/youtube'
import { GlobeIcon, ThemeIcon } from './Icons'

export function Header() {
  const { t, i18n } = useTranslation()
  const { locale } = useParams()
  const navigate = useNavigate()
  const location = useLocation()
  const [theme, switchTheme] = useTheme()

  const currentLocale = locale && SUPPORTED_LOCALES.includes(locale) ? locale : 'en'
  const prefix = currentLocale === 'en' ? '' : `/${currentLocale}`

  useEffect(() => {
    i18n.changeLanguage(currentLocale)
    syncHtmlLocale(currentLocale)
  }, [currentLocale, i18n])

  function switchLocale(nextLocale) {
    if (!SUPPORTED_LOCALES.includes(nextLocale)) return

    setCookie('yttools-language', nextLocale, 365)

    let pathWithoutLocale = location.pathname
    const localePattern = new RegExp(`^/(${SUPPORTED_LOCALES.join('|')})(/|$)`)
    pathWithoutLocale = pathWithoutLocale.replace(localePattern, '/')

    if (pathWithoutLocale === '/') {
      pathWithoutLocale = ''
    }

    if (nextLocale === 'en') {
      navigate(`${pathWithoutLocale || '/'}${location.search}`, { replace: true })
    } else {
      navigate(`/${nextLocale}${pathWithoutLocale || ''}${location.search}`, { replace: true })
    }
  }

  const navItems = [
    { to: `${prefix || '/'}`, label: t('navHome'), end: true },
    { to: `${prefix}/playlist-duration`, label: t('navDuration') },
    { to: `${prefix}/playlist-export`, label: t('navExport') },
    { to: `${prefix}/thumbnail`, label: t('navThumb') },
    { to: `${prefix}/link-converter`, label: t('navLinks') },
    { to: `${prefix}/timestamp-url`, label: t('navTimestamp') },
  ]

  const themeLabel =
    theme === 'light' ? t('themeLight') : theme === 'dark' ? t('themeDark') : t('themeSystem')

  return (
    <header className="topbar">
      <div className="topbar-inner">
        <div className="topbar-row">
          <Link to={prefix || '/'} className="brand-mark" aria-label={`Melikşah — ${t('appName')}`}>
            <img src={brandLogo} alt="Melikşah" className="brand-logo" />
            <span className="brand-divider" aria-hidden="true" />
            <span className="brand-badge">{t('appName')}</span>
          </Link>

          <nav className="topbar-nav" aria-label={t('navTools')}>
            {navItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) => `nav-link${isActive ? ' is-active' : ''}`}
              >
                {item.label}
              </NavLink>
            ))}
          </nav>

          <div className="topbar-controls">
            <div className="lang-select-wrap">
              <GlobeIcon />
              <select
                className="control-select"
                value={currentLocale}
                onChange={(e) => switchLocale(e.target.value)}
                aria-label={t('language')}
              >
                {LOCALE_OPTIONS.map((option) => (
                  <option key={option.code} value={option.code}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>

            <button
              type="button"
              className="icon-btn"
              onClick={switchTheme}
              aria-label={`${t('themeToggle')}: ${themeLabel}`}
              title={`${t('themeToggle')}: ${themeLabel}`}
            >
              <ThemeIcon theme={theme} />
              <span className="theme-chip">{themeLabel}</span>
            </button>
          </div>
        </div>
      </div>
    </header>
  )
}
