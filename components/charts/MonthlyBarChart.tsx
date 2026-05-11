// components/charts/MonthlyBarChart.tsx
'use client'

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts'
import { formatCurrency } from '@/lib/utils'
import { Transaction } from '@/types'
import { format, parseISO, startOfMonth } from 'date-fns'

interface MonthlyBarChartProps {
  transactions: Transaction[]
  currency?: string
}

export function MonthlyBarChart({ transactions, currency = 'KES' }: MonthlyBarChartProps) {
  // Group by month
  const byMonth: Record<string, { essentials: number; enjoyment: number; wealth: number }> = {}

  transactions.forEach((t) => {
    const monthKey = format(startOfMonth(new Date(t.date)), 'MMM yy')
    if (!byMonth[monthKey]) byMonth[monthKey] = { essentials: 0, enjoyment: 0, wealth: 0 }
    if (t.category === 'LIFE_ESSENTIALS') byMonth[monthKey].essentials += t.amount
    if (t.category === 'LIFE_ENJOYMENT') byMonth[monthKey].enjoyment += t.amount
    if (t.category === 'WEALTH_BUILDING') byMonth[monthKey].wealth += t.amount
  })

  const data = Object.entries(byMonth)
    .slice(-6)
    .map(([month, vals]) => ({ month, ...vals }))

  if (data.length === 0) {
    return (
      <div className="flex items-center justify-center h-64 text-charcoal-400 text-sm">
        No data to display
      </div>
    )
  }

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload?.length) {
      const total = payload.reduce((s: number, p: any) => s + p.value, 0)
      return (
        <div className="bg-charcoal-800 border border-charcoal-700 rounded-xl px-4 py-3 shadow-2xl">
          <div className="text-sm font-semibold text-white mb-2">{label}</div>
          {payload.map((p: any) => (
            <div key={p.name} className="flex justify-between gap-6 text-xs mb-1">
              <span style={{ color: p.fill }}>{p.name}</span>
              <span className="text-white">{formatCurrency(p.value, currency)}</span>
            </div>
          ))}
          <div className="border-t border-charcoal-600 mt-2 pt-2 text-xs flex justify-between">
            <span className="text-charcoal-400">Total</span>
            <span className="text-gold-400 font-bold">{formatCurrency(total, currency)}</span>
          </div>
        </div>
      )
    }
    return null
  }

  return (
    <ResponsiveContainer width="100%" height={280}>
      <BarChart data={data} barGap={2} barCategoryGap="30%">
        <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" vertical={false} />
        <XAxis dataKey="month" tick={{ fill: '#6B7280', fontSize: 12 }} axisLine={false} tickLine={false} />
        <YAxis tick={{ fill: '#6B7280', fontSize: 11 }} axisLine={false} tickLine={false} tickFormatter={(v) => `${(v / 1000).toFixed(0)}k`} />
        <Tooltip content={<CustomTooltip />} cursor={{ fill: 'rgba(197,160,89,0.05)' }} />
        <Bar dataKey="essentials" name="🏠 Essentials" fill="#C5A059" radius={[4, 4, 0, 0]} />
        <Bar dataKey="enjoyment" name="🍹 Enjoyment" fill="#8B7355" radius={[4, 4, 0, 0]} />
        <Bar dataKey="wealth" name="🚀 Wealth" fill="#4A5568" radius={[4, 4, 0, 0]} />
      </BarChart>
    </ResponsiveContainer>
  )
}
