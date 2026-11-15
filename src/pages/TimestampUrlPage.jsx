import { useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useParams } from 'react-router-dom'
import { ArrowRightIcon } from '../components/Icons'
import { Layout } from '../components/Layout'
import { LinkItem, ToolHero } from '../components/UiBlocks'
import { useSEO } from '../hooks/useSEO'
import { useToast } from '../hooks/useToast'
import { parseVideoId, secondsToHuman, SUPPORTED_LOCALES } from '../utils/youtube'

export function TimestampUrlPage() {
  const { locale } = useParams()
  const { t } = useTranslation()
  const [toast, showToast] = useToast()
  const [videoUrl, setVideoUrl] = useState('')
  const [seconds, setSeconds] = useState('')
  const [data, setData] = useState(null)

  const currentLocale = locale && SUPPORTED_LOCALES.includes(locale) ? locale : 'en'
  useSEO(t('toolClipTitle'), t('toolClipDesc'), currentLocale)

  const timeLabels = useMemo(
    () => ({
      d: t('labelDay'),
      h: t('labelHour'),
      m: t('labelMin'),
      s: t('labelSec'),
    }),
    [t]
  )

  function copyToClipboard(text) {
    navigator.clipboard
      .writeText(text)
      .then(() => showToast('ok', t('copied')))
      .catch(() => showToast('error', t('unexpected')))
  }

  function addPresetSeconds(delta) {
    const current = Number.parseInt(seconds || '0', 10)
    const next = Math.max(0, (Number.isFinite(current) ? current : 0) + delta)
    setSeconds(String(next))
  }

  function onSubmit(event) {
    event.preventDefault()
    const id = parseVideoId(videoUrl)
    const sec = Number.parseInt(seconds, 10)

    if (!id) {
      showToast('error', t('invalidVideo'))
      return
    }

    if (!Number.isFinite(sec) || sec < 0) {
      showToast('error', t('invalidStartTime'))
      return
    }

    setData({
      videoId: id,
      seconds: sec,
      watchUrl: `https://www.youtube.com/watch?v=${id}&t=${sec}s`,
      shortUrl: `https://youtu.be/${id}?t=${sec}`,
      embedUrl: `https://www.youtube.com/embed/${id}?start=${sec}`,
    })
  }

  return (
    <Layout toast={toast}>
      <ToolHero badge={t('navTimestamp')} title={t('toolClipTitle')} desc={t('toolClipDesc')}>
        <form className="hero-launch-form is-timestamp" onSubmit={onSubmit}>
          <input
            type="text"
            required
            placeholder={t('videoUrl')}
            value={videoUrl}
            onChange={(e) => setVideoUrl(e.target.value)}
            aria-label={t('videoUrl')}
          />
          <span className="hero-form-divider" aria-hidden="true" />
          <input
            type="text"
            inputMode="numeric"
            pattern="[0-9]*"
            required
            className="hero-seconds-input"
            placeholder={t('startSeconds')}
            value={seconds}
            onChange={(e) => {
              const value = e.target.value
              if (value === '' || /^\d+$/.test(value)) {
                setSeconds(value)
              }
            }}
            aria-label={t('startSeconds')}
          />
          <button className="btn" type="submit">
            <span>{t('createTimestampUrl')}</span>
            <ArrowRightIcon />
          </button>
        </form>

        <div className="quick-chips">
          {[30, 60, 300, 600].map((preset) => (
            <button
              key={preset}
              type="button"
              className="chip-btn"
              onClick={() => addPresetSeconds(preset)}
            >
              +{preset >= 60 ? `${preset / 60}${t('labelMin')}` : `${preset}${t('labelSec')}`}
            </button>
          ))}
        </div>
      </ToolHero>

      <section className="tool-workspace" aria-live="polite">
        {!data && <p className="empty">{t('noData')}</p>}

        {data && (
          <div className="converted-wrap">
            <div className="results-grid compact">
              <article className="stat-card">
                <h3>{t('startAt')}</h3>
                <strong>{secondsToHuman(data.seconds, timeLabels)}</strong>
              </article>
            </div>
            <div className="link-list">
              <LinkItem label={t('watchUrl')} value={data.watchUrl} onCopy={copyToClipboard} />
              <LinkItem label={t('shortUrl')} value={data.shortUrl} onCopy={copyToClipboard} />
              <LinkItem label={t('embedUrl')} value={data.embedUrl} onCopy={copyToClipboard} />
            </div>
          </div>
        )}
      </section>
    </Layout>
  )
}
