import { useEffect, useState } from 'react'
import { getCookie, setCookie } from '../utils/youtube'

function applyThemeToDom(themeValue) {
  if (themeValue === 'system') {
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches
    document.documentElement.setAttribute('data-theme', prefersDark ? 'dark' : 'light')
  } else {
    document.documentElement.setAttribute('data-theme', themeValue)
  }
}

export function useTheme() {
  const [theme, setTheme] = useState(() => {
    const cookieTheme = getCookie('yttools-theme')
    const localTheme = localStorage.getItem('yttools-theme')
    const saved = cookieTheme || localTheme
    return saved === 'light' || saved === 'dark' || saved === 'system' ? saved : 'system'
  })

  useEffect(() => {
    applyThemeToDom(theme)

    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)')
    function handleChange() {
      if (theme === 'system') {
        applyThemeToDom('system')
      }
    }

    mediaQuery.addEventListener('change', handleChange)
    return () => mediaQuery.removeEventListener('change', handleChange)
  }, [theme])

  function switchTheme() {
    const nextTheme = theme === 'light' ? 'dark' : theme === 'dark' ? 'system' : 'light'
    setTheme(nextTheme)
    localStorage.setItem('yttools-theme', nextTheme)
    setCookie('yttools-theme', nextTheme, 365)
  }

  return [theme, switchTheme]
}
