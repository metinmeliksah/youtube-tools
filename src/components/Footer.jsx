import { useTranslation } from 'react-i18next'
import { Link, useParams } from 'react-router-dom'
import brandLogo from '../../logo.png'
import { SUPPORTED_LOCALES } from '../utils/youtube'
import { ArrowRightIcon, GitHubIcon, LinkIcon, LinkedInIcon, MailIcon } from './Icons'

export function Footer() {
  const { t } = useTranslation()
  const { locale } = useParams()

  const currentLocale = locale && SUPPORTED_LOCALES.includes(locale) ? locale : 'en'
  const prefix = currentLocale === 'en' ? '' : `/${currentLocale}`

  const toolLinks = [
    { to: `${prefix}/playlist-duration`, label: t('toolDurationTitle') },
    { to: `${prefix}/playlist-export`, label: t('toolExportTitle') },
    { to: `${prefix}/thumbnail`, label: t('toolThumbTitle') },
    { to: `${prefix}/link-converter`, label: t('toolLinkLabTitle') },
    { to: `${prefix}/timestamp-url`, label: t('toolClipTitle') },
  ]

  return (
    <footer className="site-footer">
      <div className="footer-inner">
        <div className="footer-content">
          <div className="footer-brand-col">
            <Link to={prefix || '/'} className="footer-brand-link" aria-label={`Melikşah — ${t('appName')}`}>
              <img src={brandLogo} alt="Melikşah" className="footer-logo" />
            </Link>
            <p className="footer-desc">{t('footerDesc')}</p>

            <div className="footer-contact-compact" aria-label={t('footerContact')}>
              <div className="footer-contact-links">
                <a href="mailto:contact@metinmeliksah.com" className="footer-contact-item">
                  <MailIcon />
                  <span>contact@metinmeliksah.com</span>
                </a>
                <a
                  href="https://metinmeliksah.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="footer-contact-item"
                >
                  <LinkIcon />
                  <span>metinmeliksah.com</span>
                </a>
              </div>

              <div className="footer-social" aria-label={t('footerSocial')}>
                <a
                  href="https://github.com/metinmeliksah"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="social-link"
                  aria-label="GitHub"
                  title="GitHub"
                >
                  <GitHubIcon />
                </a>
                <a
                  href="https://linkedin.com/in/metinmeliksah"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="social-link"
                  aria-label="LinkedIn"
                  title="LinkedIn"
                >
                  <LinkedInIcon />
                </a>
              </div>
            </div>
          </div>

          <div className="footer-section">
            <h3 className="footer-title">{t('footerToolsTitle')}</h3>
            <nav className="footer-links" aria-label={t('footerToolsTitle')}>
              {toolLinks.map((item) => (
                <Link key={item.to} to={item.to} className="footer-link">
                  {item.label}
                </Link>
              ))}
            </nav>
          </div>

          <aside className="footer-section footer-resources-col" aria-label={t('footerResourcesTitle')}>
            <div className="footer-oss-eyebrow">
              <span className="hero-dot" aria-hidden="true" />
              <span>{t('openSourceBadge')}</span>
            </div>

            <p className="footer-oss-text">{t('footerOpenSourceNote')}</p>

            <div className="footer-oss-actions">
              <a
                href="https://meliksah.org"
                target="_blank"
                rel="noopener noreferrer"
                className="footer-visit-row"
              >
                <span className="footer-visit-label">{t('footerVisitCta')}</span>
                <span className="footer-visit-badge" aria-hidden="true">
                  <ArrowRightIcon />
                </span>
              </a>

              <a
                href="https://github.com/metinmeliksah/youtube-tools"
                target="_blank"
                rel="noopener noreferrer"
                className="footer-repo-link"
              >
                <GitHubIcon />
                <span>{t('sourceCode')}</span>
              </a>
            </div>
          </aside>
        </div>

        <div className="footer-bottom">
          <p className="footer-copyright">© 2026 Metin Melikşah Dermencioğlu</p>
        </div>
      </div>
    </footer>
  )
}
