import { createContext, useContext } from 'react'
import { en } from './en'
import { es } from './es'
export const languages = { en, es }
export type Language = keyof typeof languages
export const ids = ['about', 'experience', 'projects', 'skills', 'contact']
export const email = 'gersonrc111@icloud.com'
export const statValues = ['1M+', '100K+', '80+', '2']
export const links = {
  LinkedIn: 'https://www.linkedin.com/in/gxrco/',
  GitHub: 'https://github.com/Gxrco',
}
export const paths: Record<Language, string> = { en: '/', es: '/es/' }
export function initialLanguage(): Language {
  if (/^\/es(\/|$)/.test(location.pathname)) return 'es'
  try {
    const l = localStorage.getItem('gerco.lang')
    if (l === 'es' || l === 'en') return l
  } catch {}
  return navigator.language.startsWith('es') ? 'es' : 'en'
}
export const Content = createContext(en)
export const useContent = () => useContext(Content)
