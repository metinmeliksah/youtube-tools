import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useParams } from 'react-router-dom'
import { ArrowRightIcon, CopyIcon, ExternalLinkIcon } from '../components/Icons'
import { Layout } from '../components/Layout'
import { LoadingBlock, ToolHero } from '../components/UiBlocks'
import { useSEO } from '../hooks/useSEO'
import { useToast } from '../hooks/useToast'
import { fetchApi } from '../lib/api'
import { isSafeExternalUrl, parseVideoId, SUPPORTED_LOCALES } from '../utils/youtube'

export function ThumbnailPage() {
  const { locale } = useParams()
  const { t } = useTranslation()
  const [toast, showToast] = useToast()
  const [videoUrl, setVideoUrl] = useState('')
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(false)

  const currentLocale = locale && SUPPORTED_LOCALES.includes(locale) ? locale : 'en'
  useSEO(t('toolThumbTitle'), t('toolThumbDesc'), currentLocale)

  function showError(error) {
    if (error?.status === 429) {
      showToast('error', t('apiLimited'))
      return
    }
    if (error?.status === 404 || error?.message === 'private_or_missing') {
      showToast('error', t('privateOrMissing'))
      return
    }
    showToast('error', t('unexpected'))
  }

  async function onSubmit(event) {
    event.preventDefault()
    const id = parseVideoId(videoUrl)

    if (!id) {
      showToast('error', t('invalidVideo'))
      return
    }

    setLoading(true)
    setData(null)

    try {
      const result = await fetchApi('thumbnail', { videoId: id })
      setData(result)
    } catch (error) {
      showError(error)
    } finally {
      setLoading(false)
    }
  }

  function copyUrl(url) {
    navigator.clipboard
      .writeText(url)
      .then(() => showToast('ok', t('copied')))
      .catch(() => showToast('error', t('unexpected')))
  }

  const safeThumbnails = (data?.thumbnails || []).filter((thumb) => isSafeExternalUrl(thumb.url))

  return (
    <Layout toast={toast}>
      <ToolHero badge={t('navThumb')} title={t('toolThumbTitle')} desc={t('toolThumbDesc')}>
        <form className="hero-launch-form" onSubmit={onSubmit}>
          <input
            type="text"
            required
            placeholder={t('videoUrl')}
            value={videoUrl}
            onChange={(e) => setVideoUrl(e.target.value)}
            aria-label={t('videoUrl')}
          />
          <button className="btn" type="submit" disabled={loading}>
            <span>{t('fetch')}</span>
            <ArrowRightIcon />
          </button>
        </form>
      </ToolHero>

      <section className="tool-workspace" aria-live="polite">
        {loading && <LoadingBlock text={t('loading')} />}

        {!loading && safeThumbnails.length > 0 && (
          <>
            {data?.title && <h2 className="thumb-video-title">{data.title}</h2>}
            <div className="thumb-grid">
              {safeThumbnails.map((thumb) => (
                <article key={thumb.label} className="thumb-card">
                  <div className="thumb-img-wrap">
                    <img
                      src={thumb.url}
                      alt={`${data?.title || 'YouTube'} (${thumb.label})`}
                      loading="lazy"
                    />
                  </div>
                  <div className="thumb-meta">
                    <div className="thumb-info">
                      <span className="thumb-res-badge">{thumb.label}</span>
                      {thumb.width && thumb.height && (
                        <span className="thumb-dims">
                          {thumb.width} × {thumb.height}
                        </span>
                      )}
                    </div>
                    <div className="thumb-actions">
                      <button
                        type="button"
                        className="btn ghost small"
                        onClick={() => copyUrl(thumb.url)}
                      >
                        <CopyIcon />
                        <span>{t('copyUrl')}</span>
                      </button>
                      <a
                        href={thumb.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="btn small"
                      >
                        <ExternalLinkIcon />
                        <span>{t('open')}</span>
                      </a>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </>
        )}

        {!loading && !data && <p className="empty">{t('noData')}</p>}
      </section>
    </Layout>
  )
}
