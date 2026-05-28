import { useMemo } from 'react'
import { PieChart, Pie, Cell, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'
import { TrendingUp, TrendingDown, DollarSign, PiggyBank, BarChart3, AlertTriangle } from 'lucide-react'
import { usePositions, useReturns, useExpenses } from '../hooks/useGoogleSheets'
import { getConfig } from '../lib/storage'

const COLORS = ['#6366f1', '#06b6d4', '#f59e0b', '#10b981', '#ef4444', '#8b5cf6', '#ec4899', '#14b8a6', '#f97316', '#64748b', '#84cc16', '#e11d48', '#0ea5e9', '#a855f7', '#eab308']

function formatARS(n: number) {
  if (n >= 1_000_000) return `$${(n / 1_000_000).toFixed(1)}M`
  if (n >= 1_000) return `$${(n / 1_000).toFixed(0)}K`
  return `$${n.toFixed(0)}`
}

function formatUSD(n: number) {
  return `US$${n.toLocaleString('en-US', { maximumFractionDigits: 0 })}`
}

export default function Dashboard() {
  const { data: positions, usingMock } = usePositions()
  const { data: returns } = useReturns()
  const { data: expenses } = useExpenses()
  const config = getConfig()

  const stats = useMemo(() => {
    const totalARS = positions.reduce((s, p) => s + p.valueARS, 0)
    const totalUSD = totalARS / config.exchangeRate
    const lastExpense = expenses[expenses.length - 1]
    const lastReturn = returns[returns.length - 1]
    const prevReturn = returns[returns.length - 2]
    const ytdReturn = returns.length > 0
      ? ((lastReturn?.patrimonioUSD - returns[0]?.patrimonioUSD) / returns[0]?.patrimonioUSD * 100)
      : 0

    return {
      totalARS,
      totalUSD,
      savings: lastExpense?.savings || 0,
      monthlyReturn: lastReturn?.returnPct || 0,
      ytdReturn: Math.round(ytdReturn * 10) / 10,
    }
  }, [positions, returns, expenses, config.exchangeRate])

  const alerts = useMemo(() => {
    const list: string[] = []
    positions.forEach((p) => {
      if (p.allocation > 15) list.push(`⚠️ ${p.ticker} concentración alta: ${p.allocation.toFixed(1)}%`)
    })
    if (stats.monthlyReturn < 0) list.push(`📉 Rendimiento mensual negativo: ${stats.monthlyReturn.toFixed(1)}%`)
    return list
  }, [positions, stats])

  const chartData = returns.map((r) => ({
    name: r.date.length > 6 ? r.date.substring(0, 7) : r.date,
    usd: r.patrimonioUSD,
  }))

  const pieData = positions.filter((p) => p.allocation >= 1).map((p) => ({
    name: p.ticker,
    value: Math.round(p.allocation * 10) / 10,
  }))

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-display font-bold tracking-tight">Dashboard</h1>
          <p className="text-sm text-surface-500 mt-1">Resumen general de tu portafolio</p>
        </div>
        {usingMock && (
          <span className="badge-yellow text-xs">Datos de ejemplo — Configura Google Sheets</span>
        )}
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <KpiCard
          icon={DollarSign}
          label="Cartera Total"
          value={formatARS(stats.totalARS)}
          sub={formatUSD(stats.totalUSD)}
          color="brand"
        />
        <KpiCard
          icon={PiggyBank}
          label="Ahorro del mes"
          value={formatARS(stats.savings)}
          sub="Ingresos - Gastos"
          color="emerald"
        />
        <KpiCard
          icon={stats.monthlyReturn >= 0 ? TrendingUp : TrendingDown}
          label="Rendimiento mensual"
          value={`${stats.monthlyReturn >= 0 ? '+' : ''}${stats.monthlyReturn.toFixed(1)}%`}
          sub="vs mes anterior"
          color={stats.monthlyReturn >= 0 ? 'emerald' : 'red'}
        />
        <KpiCard
          icon={BarChart3}
          label="Rendimiento YTD"
          value={`${stats.ytdReturn >= 0 ? '+' : ''}${stats.ytdReturn.toFixed(1)}%`}
          sub="Acumulado USD"
          color={stats.ytdReturn >= 0 ? 'emerald' : 'red'}
        />
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
        {/* Line chart */}
        <div className="card lg:col-span-3">
          <h3 className="text-sm font-semibold mb-4">Evolución patrimonial (USD)</h3>
          <ResponsiveContainer width="100%" height={280}>
            <LineChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="currentColor" className="text-surface-200 dark:text-surface-800" />
              <XAxis dataKey="name" tick={{ fontSize: 11 }} />
              <YAxis tick={{ fontSize: 11 }} tickFormatter={(v) => `$${(v/1000).toFixed(0)}K`} />
              <Tooltip
                contentStyle={{ borderRadius: '12px', border: '1px solid #e2e8f0', fontSize: '13px' }}
                formatter={(value: number) => [formatUSD(value), 'Patrimonio']}
              />
              <Line type="monotone" dataKey="usd" stroke="#6366f1" strokeWidth={2.5} dot={false} />
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* Pie chart */}
        <div className="card lg:col-span-2">
          <h3 className="text-sm font-semibold mb-4">Distribución por activo</h3>
          <ResponsiveContainer width="100%" height={200}>
            <PieChart>
              <Pie data={pieData} cx="50%" cy="50%" innerRadius={50} outerRadius={80} dataKey="value" label={({ name, value }) => `${name} ${value}%`} labelLine={false}>
                {pieData.map((_, i) => (
                  <Cell key={i} fill={COLORS[i % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip formatter={(value: number) => [`${value}%`, 'Asignación']} />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Alerts */}
      {alerts.length > 0 && (
        <div className="card border-amber-200 dark:border-amber-800 bg-amber-50/50 dark:bg-amber-950/20">
          <div className="flex items-center gap-2 mb-3">
            <AlertTriangle className="w-4 h-4 text-amber-600" />
            <h3 className="text-sm font-semibold text-amber-800 dark:text-amber-300">Alertas</h3>
          </div>
          <div className="space-y-1.5">
            {alerts.map((a, i) => (
              <p key={i} className="text-sm text-amber-700 dark:text-amber-400">{a}</p>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

function KpiCard({ icon: Icon, label, value, sub, color }: {
  icon: React.ElementType
  label: string
  value: string
  sub: string
  color: string
}) {
  const colorMap: Record<string, string> = {
    brand: 'bg-brand-50 text-brand-600 dark:bg-brand-950/40 dark:text-brand-400',
    emerald: 'bg-emerald-50 text-emerald-600 dark:bg-emerald-950/40 dark:text-emerald-400',
    red: 'bg-red-50 text-red-600 dark:bg-red-950/40 dark:text-red-400',
  }

  return (
    <div className="card-hover animate-slide-up">
      <div className="flex items-center gap-3 mb-3">
        <div className={`w-9 h-9 rounded-xl flex items-center justify-center ${colorMap[color] || colorMap.brand}`}>
          <Icon className="w-[18px] h-[18px]" />
        </div>
        <span className="text-xs font-medium text-surface-500 uppercase tracking-wide">{label}</span>
      </div>
      <p className="text-xl font-bold font-display tracking-tight">{value}</p>
      <p className="text-xs text-surface-400 mt-1">{sub}</p>
    </div>
  )
}
