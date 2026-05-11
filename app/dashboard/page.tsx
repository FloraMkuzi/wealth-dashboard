// app/dashboard/page.tsx
import { prisma } from '@/lib/prisma'
import { formatCurrency, getSpendingStatus, getCurrentMonthRange } from '@/lib/utils'
import { SpendingPieChart } from '@/components/charts/SpendingPieChart'
import { MonthlyBarChart } from '@/components/charts/MonthlyBarChart'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { TrendingUp, TrendingDown, Minus, Wallet, PiggyBank, Home, Sparkles, Rocket } from 'lucide-react'
import { Transaction } from '@/types'
import { formatDate } from '@/lib/utils'
import { CATEGORY_LABELS } from '@/types'

async function getDashboardData() {
  const { start, end } = getCurrentMonthRange()

  const [settings, transactions, allTransactions, assets, liabilities] = await Promise.all([
    prisma.settings.upsert({
      where: { userId: 'default' },
      update: {},
      create: { userId: 'default', monthlyIncome: 100000, essentialsPct: 0.5, enjoymentPct: 0.25, wealthPct: 0.25, currency: 'KES' },
    }),
    prisma.transaction.findMany({ where: { userId: 'default', date: { gte: start, lte: end } }, orderBy: { date: 'desc' } }),
    prisma.transaction.findMany({ where: { userId: 'default' }, orderBy: { date: 'desc' }, take: 100 }),
    prisma.asset.findMany({ where: { userId: 'default' } }),
    prisma.liability.findMany({ where: { userId: 'default' } }),
  ])

  const essentials = transactions.filter((t) => t.category === 'LIFE_ESSENTIALS').reduce((s, t) => s + t.amount, 0)
  const enjoyment = transactions.filter((t) => t.category === 'LIFE_ENJOYMENT').reduce((s, t) => s + t.amount, 0)
  const wealth = transactions.filter((t) => t.category === 'WEALTH_BUILDING').reduce((s, t) => s + t.amount, 0)
  const totalSpending = essentials + enjoyment + wealth
  const moneySaved = settings.monthlyIncome - totalSpending
  const totalAssets = assets.reduce((s, a) => s + a.amount, 0)
  const totalLiabilities = liabilities.reduce((s, l) => s + l.amount, 0)
  const netWorth = totalAssets - totalLiabilities

  return {
    settings,
    essentials,
    enjoyment,
    wealth,
    totalSpending,
    moneySaved,
    netWorth,
    totalAssets,
    totalLiabilities,
    recentTransactions: transactions.slice(0, 5) as any[],
    allTransactions: allTransactions as any[],
    essentialsBudget: settings.monthlyIncome * settings.essentialsPct,
    enjoymentBudget: settings.monthlyIncome * settings.enjoymentPct,
    wealthBudget: settings.monthlyIncome * settings.wealthPct,
  }
}

function BudgetProgress({ label, spent, budget, color, currency }: { label: string; spent: number; budget: number; color: string; currency: string }) {
  const pct = Math.min((spent / budget) * 100, 100)
  const status = getSpendingStatus(spent, budget)

  const variantMap = { success: 'success' as const, warning: 'warning' as const, danger: 'danger' as const }

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between text-sm">
        <span className="text-charcoal-300">{label}</span>
        <div className="flex items-center gap-2">
          <Badge variant={variantMap[status.variant]}>{status.icon} {status.label}</Badge>
        </div>
      </div>
      <div className="flex items-center gap-3">
        <div className="flex-1 h-2 bg-charcoal-700 rounded-full overflow-hidden">
          <div
            className="h-full rounded-full transition-all duration-700"
            style={{ width: `${pct}%`, background: color }}
          />
        </div>
        <div className="text-xs text-charcoal-400 w-28 text-right">
          {formatCurrency(spent, currency)} <span className="text-charcoal-600">/ {formatCurrency(budget, currency)}</span>
        </div>
      </div>
    </div>
  )
}

function StatCard({ title, value, sub, icon: Icon, trend, accent }: any) {
  return (
    <div className="stat-card animate-fade-in">
      <div className="flex items-start justify-between mb-4">
        <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${accent || 'bg-gold-500/10'}`}>
          <Icon className={`w-5 h-5 ${accent ? 'text-charcoal-900' : 'text-gold-400'}`} />
        </div>
        {trend && (
          <div className={`flex items-center gap-1 text-xs font-medium ${trend > 0 ? 'text-green-400' : trend < 0 ? 'text-red-400' : 'text-charcoal-400'}`}>
            {trend > 0 ? <TrendingUp className="w-3.5 h-3.5" /> : trend < 0 ? <TrendingDown className="w-3.5 h-3.5" /> : <Minus className="w-3.5 h-3.5" />}
          </div>
        )}
      </div>
      <div className="font-display text-2xl font-bold mb-1 leading-tight">{value}</div>
      <div className="text-xs text-charcoal-400 font-medium uppercase tracking-wide">{title}</div>
      {sub && <div className="text-xs text-charcoal-500 mt-1">{sub}</div>}
    </div>
  )
}

export default async function DashboardPage() {
  const data = await getDashboardData()
  const { settings } = data
  const currency = settings.currency

  return (
    <div className="space-y-8 pb-20 lg:pb-0">
      {/* Header */}
      <div className="animate-fade-in">
        <h1 className="font-display text-4xl font-bold mb-1">
          Good <span className="gold-text">morning</span> 👋
        </h1>
        <p className="text-charcoal-400 text-sm">Here's your financial overview for this month</p>
      </div>

      {/* Hero Net Worth + Saved */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <StatCard
          title="Monthly Income"
          value={formatCurrency(settings.monthlyIncome, currency)}
          icon={Wallet}
          accent="bg-gold-gradient"
        />
        <StatCard
          title="Money Saved"
          value={formatCurrency(Math.abs(data.moneySaved), currency)}
          sub={data.moneySaved < 0 ? '⚠️ Overspending' : '✅ Great progress'}
          icon={PiggyBank}
          trend={data.moneySaved >= 0 ? 1 : -1}
        />
        <StatCard
          title="Total Spending"
          value={formatCurrency(data.totalSpending, currency)}
          sub={`${((data.totalSpending / settings.monthlyIncome) * 100).toFixed(0)}% of income`}
          icon={TrendingDown}
        />
        <StatCard
          title="Net Worth"
          value={formatCurrency(data.netWorth, currency)}
          sub={data.netWorth >= 0 ? '✅ Positive wealth' : '⚠️ Review liabilities'}
          icon={TrendingUp}
          trend={data.netWorth >= 0 ? 1 : -1}
        />
      </div>

      {/* Budget Allocations + Pie Chart */}
      <div className="grid grid-cols-1 xl:grid-cols-5 gap-6">
        {/* Budget Cards */}
        <Card className="xl:col-span-3">
          <CardHeader>
            <CardTitle className="text-lg">Budget Allocations</CardTitle>
            <p className="text-xs text-charcoal-400">This month's spending vs. targets</p>
          </CardHeader>
          <CardContent className="space-y-6">
            <BudgetProgress label="🏠 Life Essentials" spent={data.essentials} budget={data.essentialsBudget} color="#C5A059" currency={currency} />
            <BudgetProgress label="🍹 Life Enjoyment" spent={data.enjoyment} budget={data.enjoymentBudget} color="#8B7355" currency={currency} />
            <BudgetProgress label="🚀 Wealth Building" spent={data.wealth} budget={data.wealthBudget} color="#4A5568" currency={currency} />

            <div className="pt-2 border-t border-charcoal-700">
              <div className="grid grid-cols-3 gap-3 text-center">
                {[
                  { label: 'Essentials', val: data.essentials, budget: data.essentialsBudget, color: 'text-gold-400' },
                  { label: 'Enjoyment', val: data.enjoyment, budget: data.enjoymentBudget, color: 'text-amber-400' },
                  { label: 'Wealth', val: data.wealth, budget: data.wealthBudget, color: 'text-slate-400' },
                ].map((item) => (
                  <div key={item.label} className="bg-charcoal-900/50 rounded-xl p-3">
                    <div className={`text-sm font-bold ${item.color}`}>{formatCurrency(item.val, currency)}</div>
                    <div className="text-xs text-charcoal-500 mt-0.5">{item.label}</div>
                    <div className="text-xs text-charcoal-600">of {formatCurrency(item.budget, currency)}</div>
                  </div>
                ))}
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Pie Chart */}
        <Card className="xl:col-span-2">
          <CardHeader>
            <CardTitle className="text-lg">Spending Breakdown</CardTitle>
            <p className="text-xs text-charcoal-400">Distribution this month</p>
          </CardHeader>
          <CardContent>
            <SpendingPieChart
              essentials={data.essentials}
              enjoyment={data.enjoyment}
              wealth={data.wealth}
              currency={currency}
            />
          </CardContent>
        </Card>
      </div>

      {/* Monthly Trend + Recent Transactions */}
      <div className="grid grid-cols-1 xl:grid-cols-5 gap-6">
        {/* Bar Chart */}
        <Card className="xl:col-span-3">
          <CardHeader>
            <CardTitle className="text-lg">Monthly Trends</CardTitle>
            <p className="text-xs text-charcoal-400">Spending history by category</p>
          </CardHeader>
          <CardContent>
            <MonthlyBarChart transactions={data.allTransactions} currency={currency} />
          </CardContent>
        </Card>

        {/* Recent Transactions */}
        <Card className="xl:col-span-2">
          <CardHeader className="flex flex-row items-center justify-between pb-3">
            <CardTitle className="text-lg">Recent Activity</CardTitle>
            <a href="/transactions" className="text-xs text-gold-400 hover:text-gold-300 transition-colors">View all →</a>
          </CardHeader>
          <CardContent>
            {data.recentTransactions.length === 0 ? (
              <div className="text-center py-8 text-charcoal-500 text-sm">No transactions this month</div>
            ) : (
              <div className="space-y-3">
                {data.recentTransactions.map((t: any) => {
                  const catColors: Record<string, string> = {
                    LIFE_ESSENTIALS: 'text-gold-400',
                    LIFE_ENJOYMENT: 'text-amber-400',
                    WEALTH_BUILDING: 'text-slate-400',
                  }
                  return (
                    <div key={t.id} className="flex items-center justify-between py-2 border-b border-charcoal-700/50 last:border-0">
                      <div className="min-w-0 flex-1">
                        <div className="text-sm font-medium text-white truncate">{t.description}</div>
                        <div className="text-xs text-charcoal-500 mt-0.5">{formatDate(t.date)}</div>
                      </div>
                      <div className="text-right ml-4">
                        <div className={`text-sm font-bold ${catColors[t.category]}`}>
                          {formatCurrency(t.amount, currency)}
                        </div>
                        <div className="text-xs text-charcoal-500 truncate max-w-24">
                          {CATEGORY_LABELS[t.category as keyof typeof CATEGORY_LABELS]?.split(' ').slice(1).join(' ')}
                        </div>
                      </div>
                    </div>
                  )
                })}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
