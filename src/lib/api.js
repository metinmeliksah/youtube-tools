export async function fetchApi(action, params, { signal } = {}) {
  const qs = new URLSearchParams({ action, ...params })
  const response = await fetch(`/api/youtube?${qs.toString()}`, { signal })

  if (!response.ok) {
    const errorBody = await response.json().catch(() => ({}))
    const message = errorBody?.error || 'unexpected'
    const error = new Error(message)
    error.status = response.status
    throw error
  }

  return response.json()
}
