import { useState } from 'react'
import { Save, CheckCircle2, XCircle, Loader2, HelpCircle } from 'lucide-react'
import { getConfig, saveConfig } from '../lib/storage'
import { testConnection } from '../lib/googleSheets'

export default function Settings() {
  const config = getConfig()
  const [sheetsId, setSheetsId] = useState(config.sheetsId)
  const [apiKey, setApiKey] = useState(config.sheetsApiKey)
  const [exchangeRate, setExchangeRate] = useState(config.exchangeRate.toString())
  const [testing, setTesting] = useState(false)
  const [testResult, setTestResult] = useState<boolean | null>(null)
  const [saved, setSaved] = useState(false)

  async function handleTest() {
    saveConfig({ sheetsId, sheetsApiKey: apiKey, exchangeRate: parseFloat(exchangeRate) || 1440 })
    setTesting(true)
    setTestResult(null)
    const ok = await testConnection()
    setTestResult(ok)
    setTesting(false)
  }

  function handleSave() {
    saveConfig({
      sheetsId,
      sheetsApiKey: apiKey,
      exchangeRate: parseFloat(exchangeRate) || 1440,
    })
    setSaved(true)
    setTimeout(() => setSaved(false), 3000)
  }

  return (
    <div className="space-y-8 max-w-2xl animate-fade-in">
      <div>
        <h1 className="text-2xl font-display font-bold tracking-tight">Configuración</h1>
        <p className="text-sm text-surface-500 mt-1">Conecta tu Google Sheets para ver datos reales</p>
      </div>

      {/* Google Sheets */}
      <div className="card space-y-5">
        <h2 className="font-semibold flex items-center gap-2">
          <span className="w-7 h-7 rounded-lg bg-emerald-100 dark:bg-emerald-900/30 flex items-center justify-center text-emerald-600 text-xs font-bold">G</span>
          Google Sheets
        </h2>

        <div className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-surface-500 mb-1.5">Sheet ID</label>
            <input
              type="text"
              value={sheetsId}
              onChange={(e) => setSheetsId(e.target.value)}
              placeholder="1g3olpjVNVrhMb8m3rU2ztOoU19VM9M3I"
              className="input-field font-mono text-xs"
            />
            <p className="text-[11px] text-surface-400 mt-1">Se obtiene de la URL de tu planilla: docs.google.com/spreadsheets/d/<strong>ESTE-ID</strong>/edit</p>
          </div>

          <div>
            <label className="block text-xs font-medium text-surface-500 mb-1.5">API Key</label>
            <input
              type="password"
              value={apiKey}
              onChange={(e) => setApiKey(e.target.value)}
              placeholder="AIzaSy..."
              className="input-field font-mono text-xs"
            />
          </div>

          <div className="flex gap-3">
            <button onClick={handleTest} disabled={testing || !sheetsId || !apiKey} className="btn-secondary text-sm">
              {testing ? <Loader2 className="w-4 h-4 animate-spin" /> : <HelpCircle className="w-4 h-4" />}
              Probar conexión
            </button>

            {testResult === true && (
              <span className="badge-green flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5" /> Conexión exitosa
              </span>
            )}
            {testResult === false && (
              <span className="badge-red flex items-center gap-1.5">
                <XCircle className="w-3.5 h-3.5" /> Error de conexión
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Exchange rate */}
      <div className="card space-y-4">
        <h2 className="font-semibold">Tipo de cambio</h2>
        <div>
          <label className="block text-xs font-medium text-surface-500 mb-1.5">USD/ARS (Dólar MEP)</label>
          <input
            type="number"
            value={exchangeRate}
            onChange={(e) => setExchangeRate(e.target.value)}
            placeholder="1440"
            className="input-field max-w-[200px] font-mono"
          />
        </div>
      </div>

      {/* Save */}
      <button onClick={handleSave} className="btn-primary">
        {saved ? <CheckCircle2 className="w-4 h-4" /> : <Save className="w-4 h-4" />}
        {saved ? 'Guardado' : 'Guardar configuración'}
      </button>

      {/* Instructions */}
      <div className="card bg-surface-50 dark:bg-surface-800/50 space-y-4">
        <h2 className="font-semibold flex items-center gap-2">
          <HelpCircle className="w-4 h-4 text-brand-500" />
          Instrucciones para conectar Google Sheets
        </h2>

        <div className="space-y-4 text-sm text-surface-600 dark:text-surface-400 leading-relaxed">
          <div>
            <h3 className="font-medium text-surface-900 dark:text-surface-100 mb-1">1. Obtener API Key de Google</h3>
            <p>Ir a <a href="https://console.cloud.google.com" target="_blank" rel="noreferrer" className="text-brand-600 underline">Google Cloud Console</a> y crear un proyecto nuevo. Activar la "Google Sheets API" en la sección de APIs. En Credenciales, crear una "API Key" y copiarla.</p>
          </div>

          <div>
            <h3 className="font-medium text-surface-900 dark:text-surface-100 mb-1">2. Compartir la planilla</h3>
            <p>Abrir tu planilla en Google Sheets, click en "Compartir" y ponerla como "Cualquier persona con el enlace puede ver". Esto permite que la API lea los datos.</p>
          </div>

          <div>
            <h3 className="font-medium text-surface-900 dark:text-surface-100 mb-1">3. Obtener el Sheet ID</h3>
            <p>En la URL de tu planilla, copiar el ID largo entre <code className="bg-surface-200 dark:bg-surface-700 px-1.5 py-0.5 rounded text-xs">/d/</code> y <code className="bg-surface-200 dark:bg-surface-700 px-1.5 py-0.5 rounded text-xs">/edit</code>.</p>
          </div>

          <div>
            <h3 className="font-medium text-surface-900 dark:text-surface-100 mb-1">4. Estructura requerida de la planilla</h3>
            <p>Tu planilla debe tener estas hojas con estas columnas:</p>
            <ul className="mt-2 space-y-1 ml-4 list-disc">
              <li><strong>POSICIONES ACTUALES:</strong> Activo, Cantidad, Precio ARS, Valor ARS, Valor USD, % Cartera, Sector</li>
              <li><strong>CONTROL DE GASTOS MENSUALES:</strong> Mes, Ingresos, Gastos, Ahorro</li>
              <li><strong>RENDIMIENTO MENSUAL:</strong> Fecha, Patrimonio ARS, Patrimonio USD, Rendimiento %</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  )
}
