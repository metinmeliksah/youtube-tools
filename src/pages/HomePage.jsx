import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Link, useNavigate, useParams } from 'react-router-dom'
import {
  ArrowRightIcon,
  BoltIcon,
  ChevronDownIcon,
  ClockIcon,
  ExportIcon,
  ImageIcon,
  LinkIcon,
  PlayIcon,
  ShieldIcon,
} from '../components/Icons'
import { Layout } from '../components/Layout'
import { useSEO } from '../hooks/useSEO'
import { useToast } from '../hooks/useToast'
import { parsePlaylistId, SUPPORTED_LOCALES } from '../utils/youtube'

export function HomePage() {
  const { locale } = useParams()
  const { t } = useTranslation()
  const navigate = useNavigate()
  const [quickUrl, setQuickUrl] = useState('')
  const [openFaq, setOpenFaq] = useState(0)
  const [toast, showToast] = useToast()

  const currentLocale = locale && SUPPORTED_LOCALES.includes(locale) ? locale : 'en'
  const prefix = currentLocale === 'en' ? '' : `/${currentLocale}`

  useSEO(t('heroTitle'), t('heroSubtitle'), currentLocale)

  function handleQuickAnalyze(event) {
    event.preventDefault()
    const playlistId = parsePlaylistId(quickUrl)
    if (!playlistId) {
      showToast('error', t('invalidPlaylist'))
      return
    }
    navigate(`${prefix}/playlist-duration?list=${encodeURIComponent(playlistId)}`)
  }

  const tools = [
    {
      title: t('toolDurationTitle'),
      desc: t('toolDurationDesc'),
      icon: <ClockIcon />,
      path: `${prefix}/playlist-duration`,
      featured: true,
    },
    {
      title: t('toolExportTitle'),
      desc: t('toolExportDesc'),
      icon: <ExportIcon />,
      path: `${prefix}/playlist-export`,
    },
    {
      title: t('toolThumbTitle'),
      desc: t('toolThumbDesc'),
      icon: <ImageIcon />,
      path: `${prefix}/thumbnail`,
    },
    {
      title: t('toolLinkLabTitle'),
      desc: t('toolLinkLabDesc'),
      icon: <LinkIcon />,
      path: `${prefix}/link-converter`,
    },
    {
      title: t('toolClipTitle'),
      desc: t('toolClipDesc'),
      icon: <PlayIcon />,
      path: `${prefix}/timestamp-url`,
    },
  ]

  const steps = [
    { title: t('step1Title'), desc: t('step1Desc') },
    { title: t('step2Title'), desc: t('step2Desc') },
    { title: t('step3Title'), desc: t('step3Desc') },
    { title: t('step4Title'), desc: t('step4Desc') },
  ]

  const features = [
    { title: t('feature1Title'), desc: t('feature1Desc'), icon: <ClockIcon /> },
    { title: t('feature2Title'), desc: t('feature2Desc'), icon: <BoltIcon /> },
    { title: t('feature3Title'), desc: t('feature3Desc'), icon: <ExportIcon /> },
    { title: t('feature4Title'), desc: t('feature4Desc'), icon: <LinkIcon /> },
    { title: t('feature5Title'), desc: t('feature5Desc'), icon: <ImageIcon /> },
    { title: t('feature6Title'), desc: t('feature6Desc'), icon: <ShieldIcon /> },
  ]

  const faqs = [
    { q: t('faq1Q'), a: t('faq1A') },
    { q: t('faq2Q'), a: t('faq2A') },
    { q: t('faq3Q'), a: t('faq3A') },
    { q: t('faq4Q'), a: t('faq4A') },
  ]

  const [featuredTool, ...secondaryTools] = tools

  return (
    <Layout toast={toast}>
      <section className="hero">
        <div className="hero-eyebrow">
          <span className="hero-dot" aria-hidden="true" />
          <span>{t('heroTopline')}</span>
        </div>

        <h1>{t('heroTitle')}</h1>
        <p className="hero-subtitle">{t('heroSubtitle')}</p>

        <form className="hero-launch-form" onSubmit={handleQuickAnalyze}>
          <input
            type="text"
            value={quickUrl}
            onChange={(e) => setQuickUrl(e.target.value)}
            placeholder={t('playlistUrl')}
            aria-label={t('playlistUrl')}
          />
          <button type="submit" className="btn">
            <span>{t('analyze')}</span>
            <ArrowRightIcon />
          </button>
        </form>

        <div className="hero-badges">
          <span className="hero-badge">{t('heroBadgeFast')}</span>
          <span className="hero-badge">{t('heroBadgeExport')}</span>
          <span className="hero-badge">{t('heroBadgeNoLogin')}</span>
        </div>
      </section>

      <section className="page-section" id="tools">
        <div className="section-head">
          <h2>{t('toolsTitle')}</h2>
          <p>{t('tagline')}</p>
        </div>

        <Link to={featuredTool.path} className="tool-spotlight">
          <div className="tool-spotlight-main">
            <div className="tool-icon">{featuredTool.icon}</div>
            <div className="tool-spotlight-copy">
              <h3>{featuredTool.title}</h3>
              <p>{featuredTool.desc}</p>
            </div>
          </div>
          <span className="tool-spotlight-cta">
            <span>{t('ctaStart')}</span>
            <ArrowRightIcon />
          </span>
        </Link>

        <div className="tools-list">
          {secondaryTools.map((tool) => (
            <Link key={tool.path} to={tool.path} className="tool-row">
              <div className="tool-icon">{tool.icon}</div>
              <div className="tool-row-body">
                <h3>{tool.title}</h3>
                <p>{tool.desc}</p>
              </div>
              <span className="tool-arrow" aria-hidden="true">
                <ArrowRightIcon />
              </span>
            </Link>
          ))}
        </div>
      </section>

      <section className="page-section" id="steps">
        <div className="section-head">
          <h2>{t('stepsTitle')}</h2>
          <p>{t('stepsDesc')}</p>
        </div>

        <div className="steps-timeline">
          {steps.map((step, index) => (
            <article key={step.title} className="step-item">
              <div className="step-index">{String(index + 1).padStart(2, '0')}</div>
              <h3>{step.title}</h3>
              <p>{step.desc}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="page-section" id="features">
        <div className="section-head">
          <h2>{t('featuresTitle')}</h2>
          <p>{t('featuresDesc')}</p>
        </div>

        <div className="features-list">
          {features.map((feature) => (
            <article key={feature.title} className="feature-item">
              <div className="feature-icon">{feature.icon}</div>
              <div className="feature-item-copy">
                <h3>{feature.title}</h3>
                <p>{feature.desc}</p>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="page-section faq-section" id="faq">
        <div className="section-head">
          <h2>{t('faqTitle')}</h2>
          <p>{t('helpDesc')}</p>
        </div>

        <div className="faq-list">
          {faqs.map((item, index) => {
            const isOpen = openFaq === index
            return (
              <article key={item.q} className={`faq-item${isOpen ? ' is-open' : ''}`}>
                <button
                  type="button"
                  className="faq-trigger"
                  aria-expanded={isOpen}
                  onClick={() => setOpenFaq(isOpen ? -1 : index)}
                >
                  <span className="faq-trigger-left">
                    <span className="faq-index">{String(index + 1).padStart(2, '0')}</span>
                    <span className="faq-question">{item.q}</span>
                  </span>
                  <span className="faq-chevron" aria-hidden="true">
                    <ChevronDownIcon />
                  </span>
                </button>
                {isOpen && (
                  <div className="faq-answer">
                    <p>{item.a}</p>
                  </div>
                )}
              </article>
            )
          })}
        </div>
      </section>
    </Layout>
  )
}
