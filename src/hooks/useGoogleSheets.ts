import { useState, useEffect, useCallback } from 'react'
import type { Position, MonthlyExpense, MonthlyReturn } from '../types'
import { fetchPositions, fetchExpenses, fetchReturns } from '../lib/googleSheets'
import { mockPositions, mockExpenses, mockReturns } from '../lib/mockData'
import { getConfig } from '../lib/storage'

interface UseDataResult<T> {
  data: T[]
  loading: boolean
  error: string | null
  usingMock: boolean
  refresh: () => void
}

function useSheetData<T>(
  fetcher: () => Promise<T[]>,
  mock: T[]
): UseDataResult<T> {
  const [data, setData] = useState<T[]>(mock)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [usingMock, setUsingMock] = useState(true)

  const load = useCallback(async () => {
    const config = getConfig()
    if (!config.sheetsId || !config.sheetsApiKey) {
      setData(mock)
      setUsingMock(true)
      return
    }

    setLoading(true)
    setError(null)
    try {
      const result = await fetcher()
      if (result.length > 0) {
        setData(result)
        setUsingMock(false)
      } else {
        setData(mock)
        setUsingMock(true)
      }
    } catch (e) {
      console.warn('Sheet fetch error:', e)
      setData(mock)
      setUsingMock(true)
      setError(e instanceof Error ? e.message : 'Error desconocido')
    } finally {
      setLoading(false)
    }
  }, [fetcher, mock])

  useEffect(() => {
    load()
  }, [load])

  return { data, loading, error, usingMock, refresh: load }
}

export function usePositions() {
  return useSheetData(fetchPositions, mockPositions)
}

export function useExpenses() {
  return useSheetData(fetchExpenses, mockExpenses)
}

export function useReturns() {
  return useSheetData(fetchReturns, mockReturns)
}
