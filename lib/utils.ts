// lib/utils.ts
import { type ClassValue, clsx } from 'clsx'
import { twMerge } from 'tailwind-merge'
import { Category } from '@/types'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function formatCurrency(amount: number, currency = 'KES'): string {
  return new Intl.NumberFormat('en-KE', {
    style: 'currency',
    currency,
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount)
}

export function formatDate(date: string | Date): string {
  return new Intl.DateTimeFormat('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }).format(new Date(date))
}

export function getSpendingStatus(spent: number, budget: number): {
  label: string
  icon: string
  color: string
  variant: 'success' | 'warning' | 'danger'
} {
  const ratio = spent / budget
  if (ratio <= 0.7) return { label: 'On Track', icon: '✅', color: '#22c55e', variant: 'success' }
  if (ratio <= 1.0) return { label: 'Slow Down', icon: '⚠️', color: '#f59e0b', variant: 'warning' }
  return { label: 'Over Budget', icon: '🔴', color: '#ef4444', variant: 'danger' }
}

export function categoryToEnum(label: string): Category {
  const map: Record<string, Category> = {
    'Life Essentials': 'LIFE_ESSENTIALS',
    'Life Enjoyment': 'LIFE_ENJOYMENT',
    'Wealth Building': 'WEALTH_BUILDING',
  }
  return map[label] || 'LIFE_ESSENTIALS'
}

export function enumToCategory(cat: Category): string {
  const map: Record<Category, string> = {
    LIFE_ESSENTIALS: 'Life Essentials',
    LIFE_ENJOYMENT: 'Life Enjoyment',
    WEALTH_BUILDING: 'Wealth Building',
  }
  return map[cat]
}

export function getCurrentMonthRange() {
  const now = new Date()
  const start = new Date(now.getFullYear(), now.getMonth(), 1)
  const end = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59)
  return { start, end }
}
