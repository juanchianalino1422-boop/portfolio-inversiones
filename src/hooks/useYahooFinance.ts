import { useState, useCallback } from 'react'
import type { StockQuote, ChartDataPoint } from '../types'
import { fetchQuote, fetchQuoteSummary, fetchChart } from '../lib/yahooFinance'

export function useYahooFinance() {
  const [quote, setQuote] = useState<StockQuote | null>(null)
  const [chart, setChart] = useState<ChartDataPoint[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const search = useCallback(async (ticker: string) => {
    setLoading(true)
    setError(null)
    setQuote(null)
    setChart([])

    try {
      const [quoteData, summaryData, chartData] = await Promise.all([
        fetchQuote(ticker),
        fetchQuoteSummary(ticker),
        fetchChart(ticker, '1y', '1d'),
      ])

      if (quoteData || summaryData) {
        const merged: StockQuote = {
          symbol: ticker.toUpperCase(),
          shortName: summaryData?.shortName || quoteData?.shortName || ticker,
          regularMarketPrice: summaryData?.regularMarketPrice || quoteData?.regularMarketPrice || 0,
          regularMarketChange: summaryData?.regularMarketChange || quoteData?.regularMarketChange || 0,
          regularMarketChangePercent: summaryData?.regularMarketChangePercent || quoteData?.regularMarketChangePercent || 0,
          marketCap: summaryData?.marketCap || quoteData?.marketCap || 0,
          trailingPE: summaryData?.trailingPE || quoteData?.trailingPE,
          forwardPE: summaryData?.forwardPE || quoteData?.forwardPE,
          priceToBook: summaryData?.priceToBook || quoteData?.priceToBook,
          returnOnEquity: summaryData?.returnOnEquity,
          dividendYield: summaryData?.dividendYield,
          beta: summaryData?.beta,
          fiftyTwoWeekHigh: summaryData?.fiftyTwoWeekHigh || quoteData?.fiftyTwoWeekHigh || 0,
          fiftyTwoWeekLow: summaryData?.fiftyTwoWeekLow || quoteData?.fiftyTwoWeekLow || 0,
        }
        setQuote(merged)
      } else {
        setError('No se encontraron datos para este ticker.')
      }

      setChart(chartData)
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Error al buscar datos')
    } finally {
      setLoading(false)
    }
  }, [])

  return { quote, chart, loading, error, search }
}
