export interface Position {
  ticker: string
  name: string
  quantity: number
  priceARS: number
  valueARS: number
  valueUSD: number
  allocation: number
  sector: string
  type: 'CEDEAR' | 'FCI' | 'LOCAL' | 'BONO' | 'ETF'
  gain?: number
}

export interface MonthlyExpense {
  month: string
  income: number
  expenses: number
  savings: number
  categories?: Record<string, number>
}

export interface MonthlyReturn {
  date: string
  patrimonioARS: number
  patrimonioUSD: number
  returnPct: number
}

export interface AppConfig {
  sheetsId: string
  sheetsApiKey: string
  exchangeRate: number
  darkMode: boolean
}

export interface StockQuote {
  symbol: string
  shortName: string
  regularMarketPrice: number
  regularMarketChange: number
  regularMarketChangePercent: number
  marketCap: number
  trailingPE?: number
  forwardPE?: number
  priceToBook?: number
  returnOnEquity?: number
  dividendYield?: number
  beta?: number
  fiftyTwoWeekHigh: number
  fiftyTwoWeekLow: number
}

export interface ChartDataPoint {
  date: string
  close: number
}
