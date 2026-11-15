import { useTranslation } from 'react-i18next'
import { isSafeExternalUrl } from '../utils/youtube'
import { CopyIcon, ExternalLinkIcon } from './Icons'

export function ToolHero({ badge, title, desc, children }) {
  return (
    <section className="hero tool-hero">
      {badge && (
        <div className="hero-eyebrow">
          <span className="hero-dot" aria-hidden="true" />
          <span>{badge}</span>
        </div>
      )}
      <h1>{title}</h1>
      <p className="hero-subtitle">{desc}</p>
      {children}
    </section>
  )
}

export function LoadingBlock({ text }) {
  return (
    <div className="loading" aria-live="polite">
      <div className="loading-bar" />
      <div className="skeleton-grid">
        <div className="skeleton" />
        <div className="skeleton short" />
      </div>
      <p>{text}</p>
    </div>
  )
}

export function LinkItem({ label, value, onCopy }) {
  const { t } = useTranslation()
  const safeHref = isSafeExternalUrl(value) ? value : '#'

  return (
    <article className="link-item">
      <div className="link-item-body">
        <h3>{label}</h3>
        <p>{value}</p>
      </div>
      <div className="link-actions">
        <a
          href={safeHref}
          target="_blank"
          rel="noopener noreferrer"
          className="btn ghost small"
        >
          <ExternalLinkIcon />
          <span>{t('open')}</span>
        </a>
        <button type="button" className="btn small" onClick={() => onCopy(value)}>
          <CopyIcon />
          <span>{t('copy')}</span>
        </button>
      </div>
    </article>
  )
}
