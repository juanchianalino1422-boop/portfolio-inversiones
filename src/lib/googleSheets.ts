import type { Position, MonthlyExpense, MonthlyReturn } from '../types'
import { getConfig } from './storage'

async function fetchSheet(range: string): Promise<string[][]> {
  const config = getConfig()
  if (!config.sheetsId || !config.sheetsApiKey) {
    throw new Error('NO_CONFIG')
  }

  const url = `https://sheets.googleapis.com/v4/spreadsheets/${config.sheetsId}/values/${encodeURIComponent(range)}?key=${config.sheetsApiKey}`
  const res = await fetch(url)

  if (!res.ok) {
    const err = await res.json().catch(() => ({}))
    throw new Error(err?.error?.message || `Error ${res.status}`)
  }

  const data = await res.json()
  return data.values || []
}

function parseNumber(val: string | undefined): number {
  if (!val) return 0
  return parseFloat(val.replace(/\./g, '').replace(',', '.')) || 0
}

export async function fetchPositions(): Promise<Position[]> {
  const rows = await fetchSheet('POSICIONES ACTUALES!A2:G50')
  const config = getConfig()

  return rows
    .filter((r) => r[0] && r[0].trim())
    .map((r) => {
      const valueARS = parseNumber(r[3])
      return {
        ticker: r[0]?.trim() || '',
        name: r[0]?.trim() || '',
        quantity: parseNumber(r[1]),
        priceARS: parseNumber(r[2]),
        valueARS,
        valueUSD: parseNumber(r[4]) || valueARS / config.exchangeRate,
        allocation: parseNumber(r[5]),
        sector: r[6]?.trim() || 'Otros',
        type: detectType(r[0]?.trim() || ''),
      }
    })
}

export async function fetchExpenses(): Promise<MonthlyExpense[]> {
  const rows = await fetchSheet('CONTROL DE GASTOS MENSUALES!A2:D50')

  return rows
    .filter((r) => r[0] && r[0].trim())
    .map((r) => ({
      month: r[0]?.trim() || '',
      income: parseNumber(r[1]),
      expenses: parseNumber(r[2]),
      savings: parseNumber(r[3]),
    }))
}

export async function fetchReturns(): Promise<MonthlyReturn[]> {
  const rows = await fetchSheet('RENDIMIENTO MENSUAL!A2:D50')

  return rows
    .filter((r) => r[0] && r[0].trim())
    .map((r) => ({
      date: r[0]?.trim() || '',
      patrimonioARS: parseNumber(r[1]),
      patrimonioUSD: parseNumber(r[2]),
      returnPct: parseNumber(r[3]),
    }))
}

export async function testConnection(): Promise<boolean> {
  try {
    const rows = await fetchSheet('POSICIONES ACTUALES!A1:A2')
    return rows.length > 0
  } catch {
    return false
  }
}

function detectType(ticker: string): Position['type'] {
  if (['COCOUSDPA', 'COCORMA'].includes(ticker)) return 'FCI'
  if (['IRCFO'].includes(ticker)) return 'BONO'
  if (['TXAR', 'CRES', 'MORI', 'PAMP'].includes(ticker)) return 'LOCAL'
  if (['SPY'].includes(ticker)) return 'ETF'
  return 'CEDEAR'
}
