import type { Position, MonthlyExpense, MonthlyReturn } from '../types'

export const mockPositions: Position[] = [
  { ticker: 'COCOUSDPA', name: 'Cocos Dólares Plus', quantity: 5982.65, priceARS: 1054.98, valueARS: 9091384, valueUSD: 6312, allocation: 26.3, sector: 'Money Market', type: 'FCI', gain: 2.1 },
  { ticker: 'MELI', name: 'MercadoLibre', quantity: 184, priceARS: 22450, valueARS: 4130800, valueUSD: 2868, allocation: 12.4, sector: 'Tech/E-commerce', type: 'CEDEAR', gain: 5.6 },
  { ticker: 'COCORMA', name: 'Cocos Rendimiento ARS', quantity: 374953.3, priceARS: 10.91, valueARS: 4091179, valueUSD: 2841, allocation: 12.1, sector: 'Money Market', type: 'FCI', gain: 1.8 },
  { ticker: 'META', name: 'Meta Platforms', quantity: 55, priceARS: 38360, valueARS: 2109800, valueUSD: 1465, allocation: 6.7, sector: 'Tech', type: 'CEDEAR', gain: 12.3 },
  { ticker: 'MSFT', name: 'Microsoft', quantity: 102, priceARS: 20410, valueARS: 2081820, valueUSD: 1446, allocation: 6.0, sector: 'Tech', type: 'CEDEAR', gain: 8.9 },
  { ticker: 'GOOGL', name: 'Alphabet', quantity: 202, priceARS: 9875, valueARS: 1994750, valueUSD: 1385, allocation: 5.0, sector: 'Tech', type: 'CEDEAR', gain: -2.1 },
  { ticker: 'NU', name: 'Nu Holdings', quantity: 159, priceARS: 10890, valueARS: 1731510, valueUSD: 1202, allocation: 4.7, sector: 'Fintech', type: 'CEDEAR', gain: 3.4 },
  { ticker: 'SPY', name: 'SPDR S&P 500', quantity: 25, priceARS: 53875, valueARS: 1346875, valueUSD: 935, allocation: 3.8, sector: 'ETF', type: 'ETF', gain: 6.2 },
  { ticker: 'TSLA', name: 'Tesla', quantity: 26, priceARS: 38080, valueARS: 990080, valueUSD: 688, allocation: 3.8, sector: 'Auto/Tech', type: 'CEDEAR', gain: -8.1 },
  { ticker: 'TXAR', name: 'Ternium Argentina', quantity: 1702, priceARS: 673.5, valueARS: 1146297, valueUSD: 796, allocation: 3.6, sector: 'Acero', type: 'LOCAL', gain: -4.2 },
  { ticker: 'IRCFO', name: 'IRSA Bono 8.75%', quantity: 1150, priceARS: 103000, valueARS: 1184500, valueUSD: 823, allocation: 3.4, sector: 'Bonos', type: 'BONO', gain: 0.5 },
  { ticker: 'CRES', name: 'Cresud', quantity: 658, priceARS: 1694, valueARS: 1114652, valueUSD: 774, allocation: 3.3, sector: 'Agro', type: 'LOCAL', gain: 2.8 },
  { ticker: 'V', name: 'Visa', quantity: 48, priceARS: 27520, valueARS: 1320960, valueUSD: 918, allocation: 2.6, sector: 'Payments', type: 'CEDEAR', gain: 7.1 },
  { ticker: 'NKE', name: 'Nike', quantity: 155, priceARS: 5570, valueARS: 863350, valueUSD: 599, allocation: 2.6, sector: 'Consumo', type: 'CEDEAR', gain: -14.3 },
  { ticker: 'MORI', name: 'Morixe', quantity: 12571, priceARS: 28.3, valueARS: 355759, valueUSD: 247, allocation: 1.1, sector: 'Consumo', type: 'LOCAL', gain: -8.9 },
]

export const mockExpenses: MonthlyExpense[] = [
  { month: 'Ene 2026', income: 4800000, expenses: 3200000, savings: 1600000, categories: { 'Supermercado': 1100000, 'Servicios': 480000, 'Transporte': 350000, 'Salud': 280000, 'Ocio': 420000, 'Kioskos': 180000, 'Otros': 390000 } },
  { month: 'Feb 2026', income: 4900000, expenses: 3400000, savings: 1500000, categories: { 'Supermercado': 1200000, 'Servicios': 490000, 'Transporte': 380000, 'Salud': 250000, 'Ocio': 500000, 'Kioskos': 200000, 'Otros': 380000 } },
  { month: 'Mar 2026', income: 5000000, expenses: 3300000, savings: 1700000, categories: { 'Supermercado': 1150000, 'Servicios': 500000, 'Transporte': 360000, 'Salud': 310000, 'Ocio': 380000, 'Kioskos': 220000, 'Otros': 380000 } },
  { month: 'Abr 2026', income: 5100000, expenses: 3500000, savings: 1600000, categories: { 'Supermercado': 1300000, 'Servicios': 510000, 'Transporte': 400000, 'Salud': 260000, 'Ocio': 450000, 'Kioskos': 190000, 'Otros': 390000 } },
]

export const mockReturns: MonthlyReturn[] = [
  { date: 'May 2025', patrimonioARS: 18500000, patrimonioUSD: 15800, returnPct: 4.2 },
  { date: 'Jun 2025', patrimonioARS: 19800000, patrimonioUSD: 16200, returnPct: 2.5 },
  { date: 'Jul 2025', patrimonioARS: 21200000, patrimonioUSD: 17100, returnPct: 5.6 },
  { date: 'Ago 2025', patrimonioARS: 22000000, patrimonioUSD: 17500, returnPct: 2.3 },
  { date: 'Sep 2025', patrimonioARS: 23100000, patrimonioUSD: 18200, returnPct: 4.0 },
  { date: 'Oct 2025', patrimonioARS: 24500000, patrimonioUSD: 19000, returnPct: 4.4 },
  { date: 'Nov 2025', patrimonioARS: 25800000, patrimonioUSD: 19800, returnPct: 4.2 },
  { date: 'Dic 2025', patrimonioARS: 27200000, patrimonioUSD: 20500, returnPct: 3.5 },
  { date: 'Ene 2026', patrimonioARS: 28500000, patrimonioUSD: 21200, returnPct: 3.4 },
  { date: 'Feb 2026', patrimonioARS: 30100000, patrimonioUSD: 22000, returnPct: 3.8 },
  { date: 'Mar 2026', patrimonioARS: 32655000, patrimonioUSD: 22920, returnPct: 4.2 },
  { date: 'Abr 2026', patrimonioARS: 33966000, patrimonioUSD: 23587, returnPct: 2.9 },
]
