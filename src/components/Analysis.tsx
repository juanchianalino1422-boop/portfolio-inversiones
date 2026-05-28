import { useState } from 'react'
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'
import { Search, Plus, Star, Loader2, TrendingUp, TrendingDown } from 'lucide-react'
import { useYahooFinance } from '../hooks/useYahooFinance'
import { addToWatchlist, getWatchlist } from '../lib/storage'

function formatMktCap(n: number) {
  if (n >= 1e12) return `$${(n / 1e12).toFixed(2)}T`
  if (n >= 1e9) return `$${(n / 1e9).toFixed(1)}B`
  if (n >= 1e6) return `$${(n / 1e6).toFixed(0)}M`
  return `$${n.toFixed(0)}`
}

export default function Analysis() {
  const { quote, chart, loading, error, search } = useYahooFinance()
  const [input, setInput] = useState('')
  const [watchlist] = useState(getWatchlist())

  function handleSearch(e: React.FormEvent) {
    e.preventDefault()
    if (input.trim()) search(input.trim().toUpperCase())
  }

  function handleAddWatchlist() {
    if (quote) {
      addToWatchlist(quote.symbol)
    }
  }

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-display font-bold tracking-tight">Análisis de empresas</h1>
        <p className="text-sm text-surface-500 mt-1">Busca cualquier ticker para ver fundamentales y gráficos</p>
      </div>

      {/* Search */}
      <form onSubmit={handleSearch} className="flex gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-surface-400" />
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="AAPL, MELI, KO, GLOB..."
            className="input-field pl-10"
          />
        </div>
        <button type="submit" disabled={loading} className="btn-primary">
          {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Buscar'}
        </button>
      </form>

      {/* Quick tickers */}
      <div className="flex flex-wrap gap-2">
        {['MELI', 'META', 'MSFT', 'GOOGL', 'AAPL', 'AMZN', 'NVDA', 'TSLA', 'V', 'NU'].map((t) => (
          <button
            key={t}
            onClick={() => { setInput(t); search(t) }}
            className="px-3 py-1.5 rounded-lg text-xs font-mono font-medium bg-surface-100 dark:bg-surface-800 hover:bg-brand-50 dark:hover:bg-brand-950/30 hover:text-brand-600 dark:hover:text-brand-400 transition-colors"
          >
            {t}
          </button>
        ))}
      </div>

      {error && (
        <div className="card border-red-200 dark:border-red-800 bg-red-50/50 dark:bg-red-950/20">
          <p className="text-sm text-red-700 dark:text-red-400">{error}</p>
        </div>
      )}

      {quote && (
        <div className="space-y-6 animate-slide-up">
          {/* Header */}
          <div className="card flex items-center justify-between flex-wrap gap-4">
            <div>
              <div className="flex items-center gap-3">
                <h2 className="text-xl font-display font-bold">{quote.symbol}</h2>
                <span className="text-sm text-surface-500">{quote.shortName}</span>
              </div>
              <div className="flex items-center gap-3 mt-2">
                <span className="text-2xl font-bold font-mono">${quote.regularMarketPrice.toFixed(2)}</span>
                <span className={`flex items-center gap-1 text-sm font-medium ${quote.regularMarketChange >= 0 ? 'text-emerald-600' : 'text-red-600'}`}>
                  {quote.regularMarketChange >= 0 ? <TrendingUp className="w-4 h-4" /> : <TrendingDown className="w-4 h-4" />}
                  {quote.regularMarketChange >= 0 ? '+' : ''}{quote.regularMarketChange.toFixed(2)} ({quote.regularMarketChangePercent.toFixed(2)}%)
                </span>
              </div>
            </div>
            <button onClick={handleAddWatchlist} className="btn-secondary text-sm">
              {watchlist.includes(quote.symbol) ? <Star className="w-4 h-4 fill-amber-400 text-amber-400" /> : <Plus className="w-4 h-4" />}
              {watchlist.includes(quote.symbol) ? 'Guardado' : 'Seguimiento'}
            </button>
          </div>

          {/* Ratios */}
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
            <RatioCard label="Market Cap" value={formatMktCap(quote.marketCap)} />
            <RatioCard label="P/E TTM" value={quote.trailingPE?.toFixed(1) || 'N/A'} />
            <RatioCard label="P/E Forward" value={quote.forwardPE?.toFixed(1) || 'N/A'} />
            <RatioCard label="P/B" value={quote.priceToBook?.toFixed(2) || 'N/A'} />
            <RatioCard label="ROE" value={quote.returnOnEquity ? `${quote.returnOnEquity.toFixed(1)}%` : 'N/A'} />
            <RatioCard label="Div. Yield" value={quote.dividendYield ? `${quote.dividendYield.toFixed(2)}%` : 'N/A'} />
            <RatioCard label="Beta" value={quote.beta?.toFixed(2) || 'N/A'} />
            <RatioCard label="52w Range" value={`$${quote.fiftyTwoWeekLow.toFixed(0)} - $${quote.fiftyTwoWeekHigh.toFixed(0)}`} />
          </div>

          {/* Chart */}
          {chart.length > 0 && (
            <div className="card">
              <h3 className="text-sm font-semibold mb-4">Precio histórico (1 año)</h3>
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={chart}>
                  <CartesianGrid strokeDasharray="3 3" stroke="currentColor" className="text-surface-200 dark:text-surface-800" />
                  <XAxis dataKey="date" tick={{ fontSize: 10 }} tickFormatter={(v) => v.substring(5)} />
                  <YAxis tick={{ fontSize: 11 }} domain={['auto', 'auto']} tickFormatter={(v) => `$${v}`} />
                  <Tooltip
                    contentStyle={{ borderRadius: '12px', border: '1px solid #e2e8f0', fontSize: '13px' }}
                    formatter={(v: number) => [`$${v.toFixed(2)}`, 'Precio']}
                  />
                  <Line type="monotone" dataKey="close" stroke="#6366f1" strokeWidth={2} dot={false} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>
      )}
    </div>
  )
}

function RatioCard({ label, value }: { label: string; value: string }) {
  return (
    <div className="card-hover p-4">
      <p className="text-xs text-surface-500 mb-1">{label}</p>
      <p className="text-sm font-bold font-mono">{value}</p>
    </div>
  )
}
