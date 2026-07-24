'use client'

import React, { createContext, useContext, useEffect, useState, useCallback } from 'react'
import { t as translate, type Locale } from '@/lib/i18n'

interface SettingsContextData {
  language: Locale
  setLanguage: (lang: Locale) => void
  timezone: string
  setTimezone: (tz: string) => void
  isLoaded: boolean
  t: (key: string) => string
}

const SettingsContext = createContext<SettingsContextData | undefined>(undefined)

export function SettingsProvider({ children }: { children: React.ReactNode }) {
  const [language, setLanguageState] = useState<Locale>('pt-BR')
  const [timezone, setTimezoneState] = useState('America/Sao_Paulo')
  const [isLoaded, setIsLoaded] = useState(false)

  useEffect(() => {
    const storedLang = localStorage.getItem('gdh-language') as Locale | null
    const storedTz = localStorage.getItem('gdh-timezone')
    
    if (storedLang) setLanguageState(storedLang)
    if (storedTz) setTimezoneState(storedTz)
    
    setIsLoaded(true)
  }, [])

  useEffect(() => {
    if (isLoaded) {
      document.documentElement.lang = language
    }
  }, [language, isLoaded])

  const setLanguage = (lang: Locale) => {
    setLanguageState(lang)
    localStorage.setItem('gdh-language', lang)
  }

  const setTimezone = (tz: string) => {
    setTimezoneState(tz)
    localStorage.setItem('gdh-timezone', tz)
  }

  const t = useCallback((key: string) => {
    return translate(key, language)
  }, [language])

  return (
    <SettingsContext.Provider value={{ language, setLanguage, timezone, setTimezone, isLoaded, t }}>
      {children}
    </SettingsContext.Provider>
  )
}

export function useSettings() {
  const context = useContext(SettingsContext)
  if (context === undefined) {
    throw new Error('useSettings must be used within a SettingsProvider')
  }
  return context
}
