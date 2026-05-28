import type { AppConfig } from '../types'

const CONFIG_KEY = 'portfolio_config'
const WATCHLIST_KEY = 'portfolio_watchlist'

const defaultConfig: AppConfig = {
  sheetsId: '',
  sheetsApiKey: '',
  exchangeRate: 1440,
  darkMode: false,
}

export function getConfig(): AppConfig {
  try {
    const raw = localStorage.getItem(CONFIG_KEY)
    if (!raw) return defaultConfig
    return { ...defaultConfig, ...JSON.parse(raw) }
  } catch {
    return defaultConfig
  }
}

export function saveConfig(config: Partial<AppConfig>): void {
  const current = getConfig()
  localStorage.setItem(CONFIG_KEY, JSON.stringify({ ...current, ...config }))
}

export function getWatchlist(): string[] {
  try {
    const raw = localStorage.getItem(WATCHLIST_KEY)
    return raw ? JSON.parse(raw) : []
  } catch {
    return []
  }
}

export function addToWatchlist(ticker: string): void {
  const list = getWatchlist()
  if (!list.includes(ticker.toUpperCase())) {
    list.push(ticker.toUpperCase())
    localStorage.setItem(WATCHLIST_KEY, JSON.stringify(list))
  }
}

export function removeFromWatchlist(ticker: string): void {
  const list = getWatchlist().filter((t) => t !== ticker.toUpperCase())
  localStorage.setItem(WATCHLIST_KEY, JSON.stringify(list))
}
