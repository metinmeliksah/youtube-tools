import i18n from 'i18next'
import { initReactI18next } from 'react-i18next'
import ar from './locales/ar.json'
import bn from './locales/bn.json'
import en from './locales/en.json'
import es from './locales/es.json'
import fr from './locales/fr.json'
import hi from './locales/hi.json'
import pt from './locales/pt.json'
import ru from './locales/ru.json'
import tr from './locales/tr.json'
import zh from './locales/zh.json'

const resources = {
  ar: { translation: ar },
  bn: { translation: bn },
  en: { translation: en },
  es: { translation: es },
  fr: { translation: fr },
  hi: { translation: hi },
  pt: { translation: pt },
  ru: { translation: ru },
  tr: { translation: tr },
  zh: { translation: zh },
}

function getCookie(name) {
  const value = `; ${document.cookie}`
  const parts = value.split(`; ${name}=`)
  if (parts.length === 2) return parts.pop().split(';').shift()
  return null
}

function getInitialLanguage() {
  const SUPPORTED_LOCALES = ['en', 'tr', 'ru', 'pt', 'es', 'zh', 'hi', 'ar', 'bn', 'fr']
  
  const pathParts = window.location.pathname.split('/').filter(Boolean)
  const urlLocale = pathParts[0] && SUPPORTED_LOCALES.includes(pathParts[0]) ? pathParts[0] : null
  
  const savedLanguage = getCookie('yttools-language')
  
  const detectedLocale = urlLocale || savedLanguage || 'en'
  
  if (SUPPORTED_LOCALES.includes(detectedLocale)) {
    document.documentElement.lang = detectedLocale
    document.documentElement.setAttribute('dir', detectedLocale === 'ar' ? 'rtl' : 'ltr')
    return detectedLocale
  }
  
  return 'en'
}

i18n.use(initReactI18next).init({
  resources,
  lng: getInitialLanguage(),
  fallbackLng: 'en',
  interpolation: { escapeValue: false },
})

export default i18n
