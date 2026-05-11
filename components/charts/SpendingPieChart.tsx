// components/charts/SpendingPieChart.tsx
'use client'

import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from 'recharts'
import { formatCurrency } from '@/lib/utils'

interface SpendingPieChartProps {
  essentials: number
  enjoyment: number
  wealth: number
  currency?: string
}

const COLORS = ['#C5A059', '#8B7355', '#4A5568']

const RADIAN = Math.PI / 180
function renderCustomLabel({ cx, cy, midAngle, innerRadius, outerRadius, percent }: any) {
  const radius = innerRadius + (outerRadius - innerRadius) * 0.5
  const x = cx + radius * Math.cos(-midAngle * RADIAN)
  const y = cy + radius * Math.sin(-midAngle * RADIAN)
  if (percent < 0.05) return null
  return (
    <text x={x} y={y} fill="white" textAnchor="middle" dominantBaseline="central" fontSize={12} fontWeight={600}>
      {`${(percent * 100).toFixed(0)}%`}
    </text>
  )
}

export function SpendingPieChart({ essentials, enjoyment, wealth, currency = 'KES' }: SpendingPieChartProps) {
  const total = essentials + enjoyment + wealth
  if (total === 0) {
    return (
      <div className="flex items-center justify-center h-64 text-charcoal-400 text-sm">
        No spending data yet
      </div>
    )
  }

  const data = [
    { name: '🏠 Life Essentials', value: essentials },
    { name: '🍹 Life Enjoyment', value: enjoyment },
    { name: '🚀 Wealth Building', value: wealth },
  ].filter((d) => d.value > 0)

  const CustomTooltip = ({ active, payload }: any) => {
    if (active && payload?.length) {
      const item = payload[0]
      return (
        <div className="bg-charcoal-800 border border-charcoal-700 rounded-xl px-4 py-3 shadow-2xl">
          <div className="text-sm font-medium text-white">{item.name}</div>
          <div className="text-gold-400 font-bold mt-1">{formatCurrency(item.value, currency)}</div>
          <div className="text-xs text-charcoal-400">{((item.value / total) * 100).toFixed(1)}% of spending</div>
        </div>
      )
    }
    return null
  }

  return (
    <ResponsiveContainer width="100%" height={280}>
      <PieChart>
        <Pie
          data={data}
          cx="50%"
          cy="50%"
          labelLine={false}
          label={renderCustomLabel}
          outerRadius={110}
          innerRadius={55}
          paddingAngle={3}
          dataKey="value"
          animationBegin={0}
          animationDuration={800}
        >
          {data.map((_, i) => (
            <Cell key={i} fill={COLORS[i % COLORS.length]} strokeWidth={0} />
          ))}
        </Pie>
        <Tooltip content={<CustomTooltip />} />
        <Legend
          formatter={(value) => <span className="text-xs text-charcoal-300">{value}</span>}
          iconType="circle"
          iconSize={8}
        />
      </PieChart>
    </ResponsiveContainer>
  )
}
