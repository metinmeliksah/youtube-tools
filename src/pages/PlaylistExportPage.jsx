import { useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useParams } from 'react-router-dom'
import { ArrowRightIcon, CopyIcon, ExternalLinkIcon } from '../components/Icons'
import { Layout } from '../components/Layout'
import { LoadingBlock, ToolHero } from '../components/UiBlocks'
import { useSEO } from '../hooks/useSEO'
import { useToast } from '../hooks/useToast'
import { fetchApi } from '../lib/api'
import {
  downloadText,
  isSafeExternalUrl,
  parsePlaylistId,
  secondsToHuman,
  SUPPORTED_LOCALES,
  toCsv,
} from '../utils/youtube'

export function PlaylistExportPage() {
  const { locale } = useParams()
  const { t } = useTranslation()
  const [toast, showToast] = useToast()
  const [playlistUrl, setPlaylistUrl] = useState('')
  const [filterText, setFilterText] = useState('')
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(false)

  const currentLocale = locale && SUPPORTED_LOCALES.includes(locale) ? locale : 'en'
  useSEO(t('toolExportTitle'), t('toolExportDesc'), currentLocale)

  const timeLabels = useMemo(
    () => ({
      d: t('labelDay'),
      h: t('labelHour'),
      m: t('labelMin'),
      s: t('labelSec'),
    }),
    [t]
  )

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
    const playlistId = parsePlaylistId(playlistUrl)
    if (!playlistId) {
      showToast('error', t('invalidPlaylist'))
      return
    }

    setLoading(true)
    setData(null)
    setFilterText('')

    try {
      const result = await fetchApi('playlist-export', { playlistId })
      setData(result)
    } catch (error) {
      showError(error)
    } finally {
      setLoading(false)
    }
  }

  const filteredItems = useMemo(() => {
    if (!data?.items?.length) return []
    const q = filterText.trim().toLowerCase()
    if (!q) return data.items
    return data.items.filter(
      (item) =>
        item.title?.toLowerCase().includes(q) || item.channelTitle?.toLowerCase().includes(q)
    )
  }, [data, filterText])

  const totalDurationSeconds = useMemo(() => {
    if (!data?.items?.length) return 0
    return data.items.reduce((sum, item) => sum + (item.durationSeconds || 0), 0)
  }, [data])

  function exportLinksOnly() {
    if (!filteredItems.length) return
    const content = filteredItems.map((item) => item.url).join('\n')
    downloadText('playlist-links.txt', content)
  }

  function exportTitleAndLinks() {
    if (!filteredItems.length) return
    const content = filteredItems.map((item) => `${item.title} | ${item.url}`).join('\n')
    downloadText('playlist-title-links.txt', content)
  }

  function exportCsvFile() {
    if (!filteredItems.length) return
    const rows = [
      [t('tableTitle'), t('tableChannel'), t('tableDuration'), t('tableUrl')],
      ...filteredItems.map((item) => [
        item.title,
        item.channelTitle,
        item.durationLabel,
        item.url,
      ]),
    ]
    downloadText('playlist.csv', toCsv(rows), 'text/csv')
  }

  function exportJsonFile() {
    if (!filteredItems.length) return
    downloadText('playlist.json', JSON.stringify(filteredItems, null, 2), 'application/json')
  }

  function copyAllLinks() {
    if (!filteredItems.length) return
    const content = filteredItems.map((item) => item.url).join('\n')
    navigator.clipboard
      .writeText(content)
      .then(() => showToast('ok', t('copied')))
      .catch(() => showToast('error', t('unexpected')))
  }

  return (
    <Layout toast={toast}>
      <ToolHero badge={t('navExport')} title={t('toolExportTitle')} desc={t('toolExportDesc')}>
        <form className="hero-launch-form" onSubmit={onSubmit}>
          <input
            type="text"
            required
            placeholder={t('playlistUrl')}
            value={playlistUrl}
            onChange={(e) => setPlaylistUrl(e.target.value)}
            aria-label={t('playlistUrl')}
          />
          <button className="btn" type="submit" disabled={loading}>
            <span>{t('extract')}</span>
            <ArrowRightIcon />
          </button>
        </form>
      </ToolHero>

      <section className="tool-workspace" aria-live="polite">
        {loading && <LoadingBlock text={t('loading')} />}

        {!loading && data?.items?.length > 0 && (
          <>
            <div className="export-summary-bar">
              <div>
                {data.playlistTitle && <h2 className="playlist-title">{data.playlistTitle}</h2>}
                <p className="export-meta">
                  <strong>{data.totalVideos}</strong> {t('videosLabel')} ·{' '}
                  <strong>{secondsToHuman(totalDurationSeconds, timeLabels)}</strong>
                </p>
              </div>

              <div className="export-filter">
                <input
                  type="search"
                  placeholder={t('filterResults')}
                  value={filterText}
                  onChange={(e) => setFilterText(e.target.value)}
                  aria-label={t('filterResults')}
                />
              </div>
            </div>

            <div className="export-actions">
              <button className="btn small" type="button" onClick={copyAllLinks}>
                <CopyIcon />
                <span>{t('copyAllLinks')}</span>
              </button>
              <button className="btn ghost small" type="button" onClick={exportLinksOnly}>
                {t('exportTxtLinks')}
              </button>
              <button className="btn ghost small" type="button" onClick={exportTitleAndLinks}>
                {t('exportTxtTitleLinks')}
              </button>
              <button className="btn ghost small" type="button" onClick={exportCsvFile}>
                {t('exportCsv')}
              </button>
              <button className="btn ghost small" type="button" onClick={exportJsonFile}>
                {t('exportJson')}
              </button>
            </div>

            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>#</th>
                    <th>{t('tableTitle')}</th>
                    <th>{t('tableChannel')}</th>
                    <th>{t('tableDuration')}</th>
                    <th>{t('tableUrl')}</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredItems.map((item, idx) => (
                    <tr key={`${item.videoId}-${idx}`}>
                      <td className="mono-cell">{idx + 1}</td>
                      <td>{item.title}</td>
                      <td>{item.channelTitle}</td>
                      <td className="mono-cell">{item.durationLabel}</td>
                      <td>
                        {isSafeExternalUrl(item.url) ? (
                          <a
                            href={item.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="table-open-link"
                          >
                            <span>{t('open')}</span>
                            <ExternalLinkIcon />
                          </a>
                        ) : (
                          <span>-</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}

        {!loading && !data && <p className="empty">{t('noData')}</p>}
      </section>
    </Layout>
  )
}
