// app/settings/page.tsx
'use client'

import { useState, useEffect } from 'react'
import { Save, RefreshCw } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { formatCurrency } from '@/lib/utils'

const CURRENCIES = ['KES', 'USD', 'GBP', 'EUR', 'UGX', 'TZS', 'ZAR', 'NGN']

export default function SettingsPage() {
  const [income, setIncome] = useState('100000')
  const [essentialsPct, setEssentialsPct] = useState('50')
  const [enjoymentPct, setEnjoymentPct] = useState('25')
  const [wealthPct, setWealthPct] = useState('25')
  const [currency, setCurrency] = useState('KES')
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [toast, setToast] = useState<string | null>(null)

  const showToast = (msg: string) => { setToast(msg); setTimeout(() => setToast(null), 3000) }

  useEffect(() => {
    fetch('/api/settings').then(r => r.json()).then(s => {
      setIncome(s.monthlyIncome?.toString() || '100000')
      setEssentialsPct(((s.essentialsPct || 0.5) * 100).toString())
      setEnjoymentPct(((s.enjoymentPct || 0.25) * 100).toString())
      setWealthPct(((s.wealthPct || 0.25) * 100).toString())
      setCurrency(s.currency || 'KES')
      setLoading(false)
    })
  }, [])

  const total = parseFloat(essentialsPct || '0') + parseFloat(enjoymentPct || '0') + parseFloat(wealthPct || '0')
  const incomeNum = parseFloat(income) || 0
  const essentialsAmt = incomeNum * (parseFloat(essentialsPct) / 100)
  const enjoymentAmt = incomeNum * (parseFloat(enjoymentPct) / 100)
  const wealthAmt = incomeNum * (parseFloat(wealthPct) / 100)

  const handleSave = async () => {
    if (Math.abs(total - 100) > 0.1) return showToast('⚠️ Percentages must add up to 100%')
    if (incomeNum <= 0) return showToast('⚠️ Enter a valid income')
    setSaving(true)
    const res = await fetch('/api/settings', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        monthlyIncome: incomeNum,
        essentialsPct: parseFloat(essentialsPct) / 100,
        enjoymentPct: parseFloat(enjoymentPct) / 100,
        wealthPct: parseFloat(wealthPct) / 100,
        currency,
      }),
    })
    setSaving(false)
    if (res.ok) showToast('✅ Settings saved')
    else showToast('❌ Failed to save')
  }

  const handleReset = () => {
    setEssentialsPct('50')
    setEnjoymentPct('25')
    setWealthPct('25')
    showToast('↩️ Reset to defaults')
  }

  return (
    <div className="space-y-6 pb-24 lg:pb-0 max-w-2xl">
      {toast && <div className="fixed bottom-24 lg:bottom-6 right-4 z-50 bg-charcoal-800 border border-charcoal-700 text-white text-sm px-4 py-3 rounded-xl shadow-2xl animate-fade-in">{toast}</div>}

      <div>
        <h1 className="font-display text-4xl font-bold">Setup <span className="gold-text">Guide</span></h1>
        <p className="text-charcoal-400 text-sm mt-1">Configure your budget allocations</p>
      </div>

      {/* Income */}
      <Card>
        <CardHeader><CardTitle className="text-lg">Monthly Income</CardTitle></CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Net Monthly Income</Label>
              <Input type="number" min="1" value={income} onChange={e => setIncome(e.target.value)} placeholder="100000" />
            </div>
            <div className="space-y-2">
              <Label>Currency</Label>
              <Select value={currency} onValueChange={setCurrency}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>{CURRENCIES.map(c => <SelectItem key={c} value={c}>{c}</SelectItem>)}</SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Allocations */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Budget Allocations</CardTitle>
          <p className="text-xs text-charcoal-400">Must add up to 100%. Recommended: 50/25/25</p>
        </CardHeader>
        <CardContent className="space-y-5">
          {[
            { label: '🏠 Life Essentials', val: essentialsPct, set: setEssentialsPct, amt: essentialsAmt, color: 'text-gold-400' },
            { label: '🍹 Life Enjoyment', val: enjoymentPct, set: setEnjoymentPct, amt: enjoymentAmt, color: 'text-amber-400' },
            { label: '🚀 Wealth Building', val: wealthPct, set: setWealthPct, amt: wealthAmt, color: 'text-slate-400' },
          ].map((row) => (
            <div key={row.label} className="bg-charcoal-900/50 rounded-xl p-4">
              <div className="flex items-center justify-between mb-3">
                <span className="text-sm font-medium text-white">{row.label}</span>
                <span className={`text-sm font-bold ${row.color}`}>{formatCurrency(row.amt, currency)}</span>
              </div>
              <div className="flex items-center gap-3">
                <Input
                  type="number"
                  min="0"
                  max="100"
                  value={row.val}
                  onChange={e => row.set(e.target.value)}
                  className="w-24"
                />
                <span className="text-charcoal-400 text-sm">%</span>
                <div className="flex-1 h-2 bg-charcoal-700 rounded-full overflow-hidden">
                  <div className="h-full bg-gold-gradient rounded-full transition-all duration-300" style={{ width: `${Math.min(parseFloat(row.val) || 0, 100)}%` }} />
                </div>
              </div>
            </div>
          ))}

          <div className={`flex items-center justify-between p-3 rounded-xl border ${Math.abs(total - 100) < 0.1 ? 'border-green-500/30 bg-green-500/5' : 'border-red-500/30 bg-red-500/5'}`}>
            <span className="text-sm text-charcoal-300">Total allocation</span>
            <span className={`font-bold ${Math.abs(total - 100) < 0.1 ? 'text-green-400' : 'text-red-400'}`}>{total.toFixed(0)}%</span>
          </div>
        </CardContent>
      </Card>

      {/* Buttons */}
      <div className="flex gap-3">
        <Button variant="outline" onClick={handleReset}><RefreshCw className="w-4 h-4" /> Reset to Defaults</Button>
        <Button onClick={handleSave} disabled={saving || loading}><Save className="w-4 h-4" />{saving ? 'Saving…' : 'Save Settings'}</Button>
      </div>

      {/* About */}
      <Card>
        <CardHeader><CardTitle className="text-base">About The Wealth Dashboard</CardTitle></CardHeader>
        <CardContent className="text-sm text-charcoal-400 space-y-2">
          <p>Built with Next.js 15 · TypeScript · Tailwind CSS · Prisma · PostgreSQL</p>
          <p className="gold-text font-medium">Build. Save. Grow. 🚀</p>
        </CardContent>
      </Card>
    </div>
  )
}
