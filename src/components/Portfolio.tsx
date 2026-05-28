import { useState, useMemo } from 'react'
import { ArrowUpDown, AlertTriangle, RefreshCw } from 'lucide-react'
import { usePositions } from '../hooks/useGoogleSheets'
import { getConfig } from '../lib/storage'

type SortKey = 'ticker' | 'allocation' | 'valueARS' | 'valueUSD' | 'gain'

function formatARS(n: number) {
  if (n >= 1_000_000) return `$${(n / 1_000_000).toFixed(2)}M`
  if (n >= 1_000) return `$${(n / 1_000).toFixed(0)}K`
  return `$${n.toFixed(0)}`
}

export default function Portfolio() {
  const { data: positions, loading, usingMock, refresh } = usePositions()
  const config = getConfig()
  const [sortKey, setSortKey] = useState<SortKey>('allocation')
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('desc')

  const sorted = useMemo(() => {
    return [...positions].sort((a, b) => {
      const va = a[sortKey] ?? 0
      const vb = b[sortKey] ?? 0
      if (typeof va === 'string' && typeof vb === 'string') {
        return sortDir === 'asc' ? va.localeCompare(vb) : vb.localeCompare(va)
      }
      return sortDir === 'asc' ? (va as number) - (vb as number) : (vb as number) - (va as number)
    })
  }, [positions, sortKey, sortDir])

  function toggleSort(key: SortKey) {
    if (sortKey === key) {
      setSortDir(sortDir === 'asc' ? 'desc' : 'asc')
    } else {
      setSortKey(key)
      setSortDir('desc')
    }
  }

  const totalARS = positions.reduce((s, p) => s + p.valueARS, 0)
  const totalUSD = totalARS / config.exchangeRate

  const typeColors: Record<string, string> = {
    CEDEAR: 'badge-blue',
    FCI: 'badge-green',
    LOCAL: 'badge-yellow',
    BONO: 'bg-purple-50 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400',
    ETF: 'bg-cyan-50 text-cyan-700 dark:bg-cyan-900/30 dark:text-cyan-400',
  }

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-display font-bold tracking-tight">Mi cartera</h1>
          <p className="text-sm text-surface-500 mt-1">
            {positions.length} posiciones • {formatARS(totalARS)} ARS • US${totalUSD.toLocaleString('en-US', { maximumFractionDigits: 0 })}
          </p>
        </div>
        <div className="flex items-center gap-3">
          {usingMock && <span className="badge-yellow text-xs">Datos de ejemplo</span>}
          <button onClick={refresh} disabled={loading} className="btn-secondary text-sm">
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            Actualizar
          </button>
        </div>
      </div>

      <div className="card overflow-x-auto p-0">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-surface-200 dark:border-surface-700 bg-surface-50 dark:bg-surface-800/50">
              {([
                ['ticker', 'Ticker'],
                ['allocation', '% Cartera'],
                ['valueARS', 'Valor ARS'],
                ['valueUSD', 'Valor USD'],
                ['gain', 'Ganancia'],
              ] as [SortKey, string][]).map(([key, label]) => (
                <th key={key} className="text-left py-3 px-4 font-medium text-surface-500 cursor-pointer select-none hover:text-surface-900 dark:hover:text-surface-100 transition-colors" onClick={() => toggleSort(key)}>
                  <span className="inline-flex items-center gap-1">
                    {label}
                    <ArrowUpDown className="w-3 h-3 opacity-40" />
                  </span>
                </th>
              ))}
              <th className="text-left py-3 px-4 font-medium text-surface-500">Tipo</th>
              <th className="text-left py-3 px-4 font-medium text-surface-500">Cantidad</th>
            </tr>
          </thead>
          <tbody>
            {sorted.map((p) => (
              <tr
                key={p.ticker}
                className={`border-b border-surface-100 dark:border-surface-800 hover:bg-surface-50 dark:hover:bg-surface-800/50 transition-colors ${
                  p.allocation > 12 ? 'bg-amber-50/50 dark:bg-amber-950/10' : ''
                }`}
              >
                <td className="py-3 px-4">
                  <div className="flex items-center gap-2">
                    {p.allocation > 15 && <AlertTriangle className="w-3.5 h-3.5 text-amber-500" />}
                    <span className="font-mono font-semibold text-xs">{p.ticker}</span>
                  </div>
                </td>
                <td className="py-3 px-4">
                  <div className="flex items-center gap-2">
                    <div className="w-16 h-1.5 bg-surface-200 dark:bg-surface-700 rounded-full overflow-hidden">
                      <div
                        className={`h-full rounded-full ${p.allocation > 15 ? 'bg-amber-500' : 'bg-brand-500'}`}
                        style={{ width: `${Math.min(p.allocation * 3, 100)}%` }}
                      />
                    </div>
                    <span className="font-mono text-xs">{p.allocation.toFixed(1)}%</span>
                  </div>
                </td>
                <td className="py-3 px-4 font-mono text-xs">{formatARS(p.valueARS)}</td>
                <td className="py-3 px-4 font-mono text-xs">US${(p.valueARS / config.exchangeRate).toLocaleString('en-US', { maximumFractionDigits: 0 })}</td>
                <td className="py-3 px-4">
                  {p.gain !== undefined && (
                    <span className={`font-mono text-xs font-medium ${p.gain >= 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-red-600 dark:text-red-400'}`}>
                      {p.gain >= 0 ? '+' : ''}{p.gain.toFixed(1)}%
                    </span>
                  )}
                </td>
                <td className="py-3 px-4">
                  <span className={`badge text-[10px] ${typeColors[p.type] || 'badge-blue'}`}>{p.type}</span>
                </td>
                <td className="py-3 px-4 font-mono text-xs text-surface-500">{p.quantity.toLocaleString('es-AR')}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
