import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useParams, useSearchParams } from 'react-router-dom'
import { ArrowRightIcon, ExternalLinkIcon } from '../components/Icons'
import { Layout } from '../components/Layout'
import { LoadingBlock, ToolHero } from '../components/UiBlocks'
import { useSEO } from '../hooks/useSEO'
import { useToast } from '../hooks/useToast'
import { fetchApi } from '../lib/api'
import {
  isValidPlaylistId,
  parsePlaylistId,
  secondsToDays,
  secondsToHuman,
  SUPPORTED_LOCALES,
} from '../utils/youtube'

const MAX_PLAYLIST_INPUTS = 5
const SPEEDS = [1, 1.25, 1.5, 1.75, 2, 2.5, 3]

function createDefaultPlaylistSettings() {
  return {
    hoursPerDay: 2,
    completionSpeed: 1,
    customSpeed: '',
    addedSpeeds: [],
    showCustomSpeed: false,
  }
}

export function PlaylistDurationPage() {
  const { locale } = useParams()
  const [searchParams] = useSearchParams()
  const { t } = useTranslation()
  const [toast, showToast] = useToast()
  const [playlistUrls, setPlaylistUrls] = useState('')
  const [results, setResults] = useState([])
  const [playlistSettings, setPlaylistSettings] = useState({})
  const [loading, setLoading] = useState(false)
  const abortRef = useRef(null)
  const initialQueryHandledRef = useRef(false)

  const currentLocale = locale && SUPPORTED_LOCALES.includes(locale) ? locale : 'en'
  useSEO(t('toolDurationTitle'), t('toolDurationDesc'), currentLocale)

  const timeLabels = useMemo(
    () => ({
      d: t('labelDay'),
      h: t('labelHour'),
      m: t('labelMin'),
      s: t('labelSec'),
    }),
    [t]
  )

  const getErrorMessage = useCallback(
    (error) => {
      if (error?.status === 429) return t('apiLimited')
      if (error?.status === 404 || error?.message === 'private_or_missing') {
        return t('privateOrMissing')
      }
      return t('unexpected')
    },
    [t]
  )

  const analyzeLines = useCallback(
    async (lines) => {
      if (!lines.length) {
        showToast('error', t('invalidPlaylist'))
        return
      }

      if (lines.length > MAX_PLAYLIST_INPUTS) {
        showToast('error', t('maxPlaylistsError', { max: MAX_PLAYLIST_INPUTS }))
        return
      }

      if (abortRef.current) {
        abortRef.current.abort()
      }
      const controller = new AbortController()
      abortRef.current = controller

      const parsedInputs = lines.map((url) => ({
        url,
        playlistId: parsePlaylistId(url),
      }))

      setLoading(true)
      setResults([])

      try {
        const fetchedResults = await Promise.all(
          parsedInputs.map(async (entry, index) => {
            const resultKey = `${entry.playlistId || entry.url}-${index}`

            if (!entry.playlistId) {
              return {
                resultKey,
                url: entry.url,
                status: 'error',
                errorMessage: t('invalidPlaylist'),
              }
            }

            try {
              const data = await fetchApi(
                'playlist-duration',
                { playlistId: entry.playlistId },
                { signal: controller.signal }
              )
              return {
                resultKey,
                url: entry.url,
                status: 'success',
                data,
              }
            } catch (error) {
              if (error?.name === 'AbortError') throw error
              return {
                resultKey,
                url: entry.url,
                status: 'error',
                errorMessage: getErrorMessage(error),
              }
            }
          })
        )

        setResults(fetchedResults)
        setPlaylistSettings((prev) => {
          const next = {}
          fetchedResults.forEach((item) => {
            if (item.status !== 'success') return
            next[item.resultKey] = prev[item.resultKey] || createDefaultPlaylistSettings()
          })
          return next
        })

        if (!fetchedResults.some((item) => item.status === 'success')) {
          showToast('error', t('allPlaylistsFailed'))
        }
      } catch (error) {
        if (error?.name !== 'AbortError') {
          showToast('error', t('unexpected'))
        }
      } finally {
        setLoading(false)
      }
    },
    [getErrorMessage, showToast, t]
  )

  useEffect(() => {
    return () => {
      if (abortRef.current) abortRef.current.abort()
    }
  }, [])

  useEffect(() => {
    if (initialQueryHandledRef.current) return
    const listParam = searchParams.get('list')?.trim()
    if (listParam && isValidPlaylistId(listParam)) {
      initialQueryHandledRef.current = true
      const fullUrl = `https://www.youtube.com/playlist?list=${listParam}`
      setPlaylistUrls(fullUrl)
      analyzeLines([fullUrl])
    }
  }, [analyzeLines, searchParams])

  function updatePlaylistSettings(resultKey, updates) {
    setPlaylistSettings((prev) => ({
      ...prev,
      [resultKey]: {
        ...(prev[resultKey] || createDefaultPlaylistSettings()),
        ...updates,
      },
    }))
  }

  function getPlaylistSettings(resultKey) {
    return playlistSettings[resultKey] || createDefaultPlaylistSettings()
  }

  function getPlaybackEstimates(totalSeconds, settings) {
    if (!totalSeconds) return []
    const speeds = [...SPEEDS, ...settings.addedSpeeds]
    const customNum = Number(settings.customSpeed)
    if (settings.customSpeed && customNum >= 0.25 && customNum <= 16) {
      speeds.push(customNum)
    }
    const uniqueSpeeds = [...new Set(speeds)]
    uniqueSpeeds.sort((a, b) => a - b)
    return uniqueSpeeds.map((speed) => ({ speed, seconds: totalSeconds / speed }))
  }

  function getCompletionEstimate(totalSeconds, settings) {
    if (!totalSeconds || settings.hoursPerDay <= 0) return null
    const effectiveSeconds = totalSeconds / settings.completionSpeed
    const days = secondsToDays(effectiveSeconds, settings.hoursPerDay)
    return {
      days: Math.ceil(days),
      hoursPerDay: settings.hoursPerDay,
      effectiveSeconds,
    }
  }

  function onSubmit(event) {
    event.preventDefault()
    const lines = playlistUrls
      .split('\n')
      .map((line) => line.trim())
      .filter(Boolean)
    analyzeLines(lines)
  }

  const combinedStats = useMemo(() => {
    const successes = results.filter((r) => r.status === 'success')
    if (successes.length < 2) return null
    return {
      count: successes.length,
      totalVideos: successes.reduce((sum, item) => sum + (item.data.totalVideos || 0), 0),
      totalSeconds: successes.reduce((sum, item) => sum + (item.data.totalSeconds || 0), 0),
    }
  }, [results])

  return (
    <Layout toast={toast}>
      <ToolHero badge={t('navDuration')} title={t('toolDurationTitle')} desc={t('toolDurationDesc')}>
        <form className="hero-stacked-form" onSubmit={onSubmit}>
          <textarea
            required
            rows={3}
            placeholder={t('playlistMultiPlaceholder', { max: MAX_PLAYLIST_INPUTS })}
            value={playlistUrls}
            onChange={(e) => setPlaylistUrls(e.target.value)}
            aria-label={t('playlistUrl')}
          />
          <div className="form-actions-row">
            <span className="multi-input-hint">
              {t('playlistMultiHint', { max: MAX_PLAYLIST_INPUTS })}
            </span>
            <div className="form-buttons">
              {playlistUrls && (
                <button
                  type="button"
                  className="btn ghost pill-btn"
                  onClick={() => {
                    setPlaylistUrls('')
                    setResults([])
                  }}
                >
                  {t('clear')}
                </button>
              )}
              <button className="btn pill-btn" type="submit" disabled={loading}>
                <span>{t('analyze')}</span>
                <ArrowRightIcon />
              </button>
            </div>
          </div>
        </form>
      </ToolHero>

      <section className="tool-workspace" aria-live="polite">
        {loading && <LoadingBlock text={t('loading')} />}

        {!loading && combinedStats && (
          <div className="combined-summary">
            <div className="combined-head">
              <span className="combined-badge">
                {t('combinedTotal')} ({combinedStats.count})
              </span>
            </div>
            <div className="results-grid compact">
              <article className="stat-card">
                <h3>{t('totalVideos')}</h3>
                <strong>{combinedStats.totalVideos}</strong>
              </article>
              <article className="stat-card">
                <h3>{t('totalDuration')}</h3>
                <strong>{secondsToHuman(combinedStats.totalSeconds, timeLabels)}</strong>
              </article>
            </div>
          </div>
        )}

        {!loading && results.length > 0 && (
          <div className="batch-results">
            {results.map((item, index) => (
              <article
                key={item.resultKey}
                className={`batch-result-card ${item.status === 'success' ? 'is-success' : 'is-error'}`}
              >
                {item.status === 'success' ? (
                  <div className="playlist-result-content">
                    <div className="playlist-result-header">
                      <div>
                        <span className="batch-index-pill">#{index + 1}</span>
                        <h2 className="playlist-title">
                          {item.data.playlistTitle || `${t('tableTitle')} #${index + 1}`}
                        </h2>
                        <p className="batch-url">{item.url}</p>
                      </div>
                      {isValidPlaylistId(item.data.playlistId) && (
                        <a
                          href={`https://www.youtube.com/playlist?list=${item.data.playlistId}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="btn ghost small"
                        >
                          <ExternalLinkIcon />
                          <span>{t('open')}</span>
                        </a>
                      )}
                    </div>

                    <div className="results-grid compact">
                      <article className="stat-card">
                        <h3>{t('totalVideos')}</h3>
                        <strong>{item.data.totalVideos}</strong>
                      </article>
                      <article className="stat-card">
                        <h3>{t('totalDuration')}</h3>
                        <strong>{secondsToHuman(item.data.totalSeconds, timeLabels)}</strong>
                      </article>
                    </div>

                    {(() => {
                      const settings = getPlaylistSettings(item.resultKey)
                      const playbackEstimates = getPlaybackEstimates(item.data.totalSeconds, settings)
                      const completionEstimate = getCompletionEstimate(item.data.totalSeconds, settings)
                      const sliderKey = String(item.resultKey).replace(/[^a-zA-Z0-9_-]/g, '-')

                      return (
                        <>
                          {playbackEstimates.length > 0 && (
                            <div className="speed-list">
                              <div className="speed-header">
                                <h3>{t('speedEstimate')}</h3>
                                <button
                                  type="button"
                                  className="btn ghost small"
                                  onClick={() =>
                                    updatePlaylistSettings(item.resultKey, {
                                      showCustomSpeed: !settings.showCustomSpeed,
                                    })
                                  }
                                >
                                  {settings.showCustomSpeed
                                    ? t('hideCustomSpeed')
                                    : t('addCustomSpeed')}
                                </button>
                              </div>

                              {settings.showCustomSpeed && (
                                <div className="custom-speed-input">
                                  <input
                                    type="number"
                                    step="0.25"
                                    min="0.25"
                                    max="16"
                                    placeholder={t('customSpeedPlaceholder')}
                                    value={settings.customSpeed}
                                    onChange={(e) =>
                                      updatePlaylistSettings(item.resultKey, {
                                        customSpeed: e.target.value,
                                      })
                                    }
                                  />
                                  <button
                                    type="button"
                                    className="btn small"
                                    onClick={() => {
                                      const num = Number(settings.customSpeed)
                                      if (
                                        Number.isFinite(num) &&
                                        num >= 0.25 &&
                                        num <= 16 &&
                                        !settings.addedSpeeds.includes(num) &&
                                        !SPEEDS.includes(num)
                                      ) {
                                        updatePlaylistSettings(item.resultKey, {
                                          addedSpeeds: [...settings.addedSpeeds, num],
                                          customSpeed: '',
                                        })
                                      }
                                    }}
                                  >
                                    {t('addSpeedBtn')}
                                  </button>
                                </div>
                              )}

                              <ul className="speed-grid">
                                {playbackEstimates.map((speedItem) => (
                                  <li
                                    key={speedItem.speed}
                                    className={speedItem.speed === 1 ? 'is-base' : undefined}
                                  >
                                    <span>
                                      {speedItem.speed}
                                      {t('speedLabel')}
                                    </span>
                                    <strong>{secondsToHuman(speedItem.seconds, timeLabels)}</strong>
                                  </li>
                                ))}
                              </ul>
                            </div>
                          )}

                          <div className="completion-calc">
                            <h3>{t('completionTitle')}</h3>
                            <p>{t('completionDesc')}</p>

                            <div className="sliders-row">
                              <div className="slider-container">
                                <label htmlFor={`hours-slider-${sliderKey}`}>
                                  <span>{t('hoursPerDay')}</span>
                                  <strong>
                                    {settings.hoursPerDay} {t('labelHour')}
                                  </strong>
                                </label>
                                <input
                                  id={`hours-slider-${sliderKey}`}
                                  type="range"
                                  min="0.5"
                                  max="24"
                                  step="0.5"
                                  value={settings.hoursPerDay}
                                  onChange={(e) =>
                                    updatePlaylistSettings(item.resultKey, {
                                      hoursPerDay: Number(e.target.value),
                                    })
                                  }
                                />
                                <div className="slider-marks">
                                  <span>0.5{t('labelHour')}</span>
                                  <span>24{t('labelHour')}</span>
                                </div>
                              </div>

                              <div className="slider-container">
                                <label htmlFor={`speed-slider-${sliderKey}`}>
                                  <span>{t('playbackSpeed')}</span>
                                  <strong>{settings.completionSpeed}x</strong>
                                </label>
                                <input
                                  id={`speed-slider-${sliderKey}`}
                                  type="range"
                                  min="0.25"
                                  max="4"
                                  step="0.25"
                                  value={settings.completionSpeed}
                                  onChange={(e) =>
                                    updatePlaylistSettings(item.resultKey, {
                                      completionSpeed: Number(e.target.value),
                                    })
                                  }
                                />
                                <div className="slider-marks">
                                  <span>0.25x</span>
                                  <span>4x</span>
                                </div>
                              </div>
                            </div>

                            {completionEstimate && (
                              <div className="completion-result">
                                <p>
                                  {t('completionResult', {
                                    days: completionEstimate.days,
                                    hours: completionEstimate.hoursPerDay,
                                  })}
                                </p>
                                <span className="completion-sub">
                                  {t('effectiveDuration')}:{' '}
                                  {secondsToHuman(completionEstimate.effectiveSeconds, timeLabels)}
                                </span>
                              </div>
                            )}
                          </div>
                        </>
                      )
                    })()}
                  </div>
                ) : (
                  <div className="batch-error-row">
                    <p className="batch-url">
                      {index + 1}. {item.url}
                    </p>
                    <p className="batch-error-text">{item.errorMessage}</p>
                  </div>
                )}
              </article>
            ))}
          </div>
        )}

        <div className="note-box">
          <h3>{t('notesTitle')}</h3>
          <ul>
            <li>{t('note1')}</li>
            <li>{t('note2')}</li>
            <li>{t('note3')}</li>
          </ul>
        </div>
      </section>
    </Layout>
  )
}
