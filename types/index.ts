// types/index.ts
export type Category = 'LIFE_ESSENTIALS' | 'LIFE_ENJOYMENT' | 'WEALTH_BUILDING'

export interface Transaction {
  id: string
  date: string
  description: string
  amount: number
  category: Category
  userId: string
  createdAt: string
  updatedAt: string
}

export interface Asset {
  id: string
  name: string
  amount: number
  userId: string
  createdAt: string
  updatedAt: string
}

export interface Liability {
  id: string
  name: string
  amount: number
  userId: string
  createdAt: string
  updatedAt: string
}

export interface Settings {
  id: string
  monthlyIncome: number
  essentialsPct: number
  enjoymentPct: number
  wealthPct: number
  currency: string
  userId: string
}

export interface DashboardData {
  settings: Settings
  transactions: Transaction[]
  totalSpending: number
  essentialsSpending: number
  enjoymentSpending: number
  wealthSpending: number
  moneySaved: number
  essentialsBudget: number
  enjoymentBudget: number
  wealthBudget: number
}

export interface NetWorthData {
  assets: Asset[]
  liabilities: Liability[]
  totalAssets: number
  totalLiabilities: number
  netWorth: number
}

export const CATEGORY_LABELS: Record<Category, string> = {
  LIFE_ESSENTIALS: '🏠 Life Essentials',
  LIFE_ENJOYMENT: '🍹 Life Enjoyment',
  WEALTH_BUILDING: '🚀 Wealth Building',
}

export const CATEGORY_COLORS: Record<Category, string> = {
  LIFE_ESSENTIALS: '#C5A059',
  LIFE_ENJOYMENT: '#8B7355',
  WEALTH_BUILDING: '#4A5568',
}

export const CATEGORY_SHORT: Record<Category, string> = {
  LIFE_ESSENTIALS: 'Life Essentials',
  LIFE_ENJOYMENT: 'Life Enjoyment',
  WEALTH_BUILDING: 'Wealth Building',
}
