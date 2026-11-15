import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useParams } from 'react-router-dom'
import { ArrowRightIcon } from '../components/Icons'
import { Layout } from '../components/Layout'
import { LinkItem, ToolHero } from '../components/UiBlocks'
import { useSEO } from '../hooks/useSEO'
import { useToast } from '../hooks/useToast'
import { parseVideoId, SUPPORTED_LOCALES } from '../utils/youtube'

export function LinkConverterPage() {
  const { locale } = useParams()
  const { t } = useTranslation()
  const [toast, showToast] = useToast()
  const [videoUrl, setVideoUrl] = useState('')
  const [data, setData] = useState(null)

  const currentLocale = locale && SUPPORTED_LOCALES.includes(locale) ? locale : 'en'
  useSEO(t('toolLinkLabTitle'), t('toolLinkLabDesc'), currentLocale)

  function copyToClipboard(text) {
    navigator.clipboard
      .writeText(text)
      .then(() => showToast('ok', t('copied')))
      .catch(() => showToast('error', t('unexpected')))
  }

  function onSubmit(event) {
    event.preventDefault()
    const id = parseVideoId(videoUrl)

    if (!id) {
      showToast('error', t('invalidVideo'))
      return
    }

    setData({
      videoId: id,
      watchUrl: `https://www.youtube.com/watch?v=${id}`,
      shortUrl: `https://youtu.be/${id}`,
      embedUrl: `https://www.youtube.com/embed/${id}`,
      noCookieUrl: `https://www.youtube-nocookie.com/embed/${id}`,
      shortsUrl: `https://www.youtube.com/shorts/${id}`,
    })
  }

  return (
    <Layout toast={toast}>
      <ToolHero badge={t('navLinks')} title={t('toolLinkLabTitle')} desc={t('toolLinkLabDesc')}>
        <form className="hero-launch-form" onSubmit={onSubmit}>
          <input
            type="text"
            required
            placeholder={t('videoUrl')}
            value={videoUrl}
            onChange={(e) => setVideoUrl(e.target.value)}
            aria-label={t('videoUrl')}
          />
          <button className="btn" type="submit">
            <span>{t('generateLinks')}</span>
            <ArrowRightIcon />
          </button>
        </form>
      </ToolHero>

      <section className="tool-workspace" aria-live="polite">
        {!data && <p className="empty">{t('noData')}</p>}

        {data && (
          <div className="converted-wrap">
            <div className="video-preview-strip">
              <img
                src={`https://i.ytimg.com/vi/${data.videoId}/mqdefault.jpg`}
                alt={data.videoId}
                loading="lazy"
              />
              <div>
                <span className="video-id-label">VIDEO ID</span>
                <strong className="video-id-code">{data.videoId}</strong>
              </div>
            </div>

            <div className="link-list">
              <LinkItem label={t('watchUrl')} value={data.watchUrl} onCopy={copyToClipboard} />
              <LinkItem label={t('shortUrl')} value={data.shortUrl} onCopy={copyToClipboard} />
              <LinkItem label={t('embedUrl')} value={data.embedUrl} onCopy={copyToClipboard} />
              <LinkItem
                label={t('privacyEmbedUrl')}
                value={data.noCookieUrl}
                onCopy={copyToClipboard}
              />
              <LinkItem label={t('shortsUrl')} value={data.shortsUrl} onCopy={copyToClipboard} />
            </div>
          </div>
        )}
      </section>
    </Layout>
  )
}
