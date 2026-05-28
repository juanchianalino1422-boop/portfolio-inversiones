import type { StockQuote, ChartDataPoint } from '../types'

const CORS_PROXY = 'https://corsproxy.io/?'

export async function fetchQuote(ticker: string): Promise<StockQuote | null> {
  try {
    const url = `${CORS_PROXY}${encodeURIComponent(
      `https://query1.finance.yahoo.com/v7/finance/quote?symbols=${ticker}`
    )}`
    const res = await fetch(url)
    if (!res.ok) throw new Error(`HTTP ${res.status}`)
    const data = await res.json()
    const q = data?.quoteResponse?.result?.[0]
    if (!q) return null

    return {
      symbol: q.symbol,
      shortName: q.shortName || q.longName || ticker,
      regularMarketPrice: q.regularMarketPrice || 0,
      regularMarketChange: q.regularMarketChange || 0,
      regularMarketChangePercent: q.regularMarketChangePercent || 0,
      marketCap: q.marketCap || 0,
      trailingPE: q.trailingPE,
      forwardPE: q.forwardPE,
      priceToBook: q.priceToBook,
      returnOnEquity: undefined,
      dividendYield: q.trailingAnnualDividendYield,
      beta: undefined,
      fiftyTwoWeekHigh: q.fiftyTwoWeekHigh || 0,
      fiftyTwoWeekLow: q.fiftyTwoWeekLow || 0,
    }
  } catch (e) {
    console.warn('fetchQuote failed for', ticker, e)
    return null
  }
}

export async function fetchQuoteSummary(
  ticker: string
): Promise<Partial<StockQuote> | null> {
  try {
    const modules = 'price,summaryDetail,defaultKeyStatistics,financialData'
    const url = `${CORS_PROXY}${encodeURIComponent(
      `https://query1.finance.yahoo.com/v10/finance/quoteSummary/${ticker}?modules=${modules}`
    )}`
    const res = await fetch(url)
    if (!res.ok) throw new Error(`HTTP ${res.status}`)
    const data = await res.json()
    const result = data?.quoteSummary?.result?.[0]
    if (!result) return null

    const price = result.price || {}
    const summary = result.summaryDetail || {}
    const keyStats = result.defaultKeyStatistics || {}
    const financial = result.financialData || {}

    return {
      symbol: price.symbol || ticker,
      shortName: price.shortName || price.longName || ticker,
      regularMarketPrice: price.regularMarketPrice?.raw || 0,
      regularMarketChange: price.regularMarketChange?.raw || 0,
      regularMarketChangePercent:
        price.regularMarketChangePercent?.raw
          ? price.regularMarketChangePercent.raw * 100
          : 0,
      marketCap: price.marketCap?.raw || 0,
      trailingPE: summary.trailingPE?.raw,
      forwardPE: keyStats.forwardPE?.raw || summary.forwardPE?.raw,
      priceToBook: keyStats.priceToBook?.raw,
      returnOnEquity: financial.returnOnEquity?.raw
        ? financial.returnOnEquity.raw * 100
        : undefined,
      dividendYield: summary.dividendYield?.raw
        ? summary.dividendYield.raw * 100
        : undefined,
      beta: keyStats.beta?.raw,
      fiftyTwoWeekHigh: summary.fiftyTwoWeekHigh?.raw || 0,
      fiftyTwoWeekLow: summary.fiftyTwoWeekLow?.raw || 0,
    }
  } catch (e) {
    console.warn('fetchQuoteSummary failed for', ticker, e)
    return null
  }
}

export async function fetchChart(
  ticker: string,
  range = '1y',
  interval = '1d'
): Promise<ChartDataPoint[]> {
  try {
    const url = `${CORS_PROXY}${encodeURIComponent(
      `https://query1.finance.yahoo.com/v8/finance/chart/${ticker}?range=${range}&interval=${interval}`
    )}`
    const res = await fetch(url)
    if (!res.ok) throw new Error(`HTTP ${res.status}`)
    const data = await res.json()
    const result = data?.chart?.result?.[0]
    if (!result) return []

    const timestamps: number[] = result.timestamp || []
    const closes: number[] =
      result.indicators?.quote?.[0]?.close || []

    return timestamps.map((ts, i) => ({
      date: new Date(ts * 1000).toISOString().split('T')[0],
      close: Math.round((closes[i] || 0) * 100) / 100,
    })).filter((d) => d.close > 0)
  } catch (e) {
    console.warn('fetchChart failed for', ticker, e)
    return []
  }
}
