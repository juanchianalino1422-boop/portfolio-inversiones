import { useMemo } from 'react'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts'
import { RefreshCw } from 'lucide-react'
import { useExpenses } from '../hooks/useGoogleSheets'

const CAT_COLORS = ['#6366f1', '#06b6d4', '#f59e0b', '#10b981', '#ef4444', '#8b5cf6', '#ec4899']

function formatARS(n: number) {
  if (n >= 1_000_000) return `$${(n / 1_000_000).toFixed(1)}M`
  if (n >= 1_000) return `$${(n / 1_000).toFixed(0)}K`
  return `$${n.toFixed(0)}`
}

export default function Expenses() {
  const { data: expenses, loading, usingMock, refresh } = useExpenses()

  const barData = expenses.map((e) => ({
    name: e.month,
    gastos: e.expenses,
    ingresos: e.income,
    ahorro: e.savings,
  }))

  const categoryData = useMemo(() => {
    const totals: Record<string, number> = {}
    expenses.forEach((e) => {
      if (e.categories) {
        Object.entries(e.categories).forEach(([k, v]) => {
          totals[k] = (totals[k] || 0) + v
        })
      }
    })
    return Object.entries(totals).map(([name, value]) => ({ name, value }))
  }, [expenses])

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-display font-bold tracking-tight">Control de gastos</h1>
          <p className="text-sm text-surface-500 mt-1">Seguimiento mensual de ingresos, gastos y ahorro</p>
        </div>
        <div className="flex items-center gap-3">
          {usingMock && <span className="badge-yellow text-xs">Datos de ejemplo</span>}
          <button onClick={refresh} disabled={loading} className="btn-secondary text-sm">
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            Sincronizar
          </button>
        </div>
      </div>

      {/* Bar chart */}
      <div className="card">
        <h3 className="text-sm font-semibold mb-4">Gastos e ingresos por mes</h3>
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={barData} barGap={4}>
            <CartesianGrid strokeDasharray="3 3" stroke="currentColor" className="text-surface-200 dark:text-surface-800" />
            <XAxis dataKey="name" tick={{ fontSize: 11 }} />
            <YAxis tick={{ fontSize: 11 }} tickFormatter={(v) => formatARS(v)} />
            <Tooltip
              contentStyle={{ borderRadius: '12px', border: '1px solid #e2e8f0', fontSize: '13px' }}
              formatter={(v: number) => [formatARS(v)]}
            />
            <Bar dataKey="ingresos" fill="#10b981" radius={[6, 6, 0, 0]} name="Ingresos" />
            <Bar dataKey="gastos" fill="#ef4444" radius={[6, 6, 0, 0]} name="Gastos" />
          </BarChart>
        </ResponsiveContainer>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Category pie */}
        {categoryData.length > 0 && (
          <div className="card">
            <h3 className="text-sm font-semibold mb-4">Gastos por categoría (acumulado)</h3>
            <ResponsiveContainer width="100%" height={260}>
              <PieChart>
                <Pie data={categoryData} cx="50%" cy="50%" innerRadius={50} outerRadius={90} dataKey="value" label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`} labelLine={false}>
                  {categoryData.map((_, i) => (
                    <Cell key={i} fill={CAT_COLORS[i % CAT_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip formatter={(v: number) => [formatARS(v)]} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        )}

        {/* Table */}
        <div className="card overflow-x-auto">
          <h3 className="text-sm font-semibold mb-4">Detalle mensual</h3>
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-surface-200 dark:border-surface-700">
                <th className="text-left py-2 font-medium text-surface-500">Mes</th>
                <th className="text-right py-2 font-medium text-surface-500">Ingresos</th>
                <th className="text-right py-2 font-medium text-surface-500">Gastos</th>
                <th className="text-right py-2 font-medium text-surface-500">Ahorro</th>
              </tr>
            </thead>
            <tbody>
              {expenses.map((e, i) => (
                <tr key={i} className="border-b border-surface-100 dark:border-surface-800 hover:bg-surface-50 dark:hover:bg-surface-800/50 transition-colors">
                  <td className="py-3 font-medium">{e.month}</td>
                  <td className="py-3 text-right text-emerald-600 dark:text-emerald-400 font-mono text-xs">{formatARS(e.income)}</td>
                  <td className="py-3 text-right text-red-600 dark:text-red-400 font-mono text-xs">{formatARS(e.expenses)}</td>
                  <td className="py-3 text-right font-mono text-xs">
                    <span className={e.savings >= 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-red-600 dark:text-red-400'}>
                      {formatARS(e.savings)}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
