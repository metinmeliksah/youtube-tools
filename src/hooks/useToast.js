import { useCallback, useEffect, useState } from 'react'

export function useToast(durationMs = 3200) {
  const [toast, setToast] = useState(null)

  useEffect(() => {
    if (!toast) return
    const timer = setTimeout(() => setToast(null), durationMs)
    return () => clearTimeout(timer)
  }, [toast, durationMs])

  const showToast = useCallback((type, message) => {
    setToast({ type, message })
  }, [])

  return [toast, showToast]
}
