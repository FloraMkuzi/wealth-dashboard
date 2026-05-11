// app/transactions/page.tsx
'use client'

import { useState, useEffect, useCallback } from 'react'
import { Plus, Search, Pencil, Trash2, X, Filter } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Label } from '@/components/ui/label'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Skeleton } from '@/components/ui/skeleton'
import { formatCurrency, formatDate } from '@/lib/utils'
import { Transaction, Category, CATEGORY_LABELS } from '@/types'

const CATEGORIES: { value: Category | 'ALL'; label: string }[] = [
  { value: 'ALL', label: 'All Categories' },
  { value: 'LIFE_ESSENTIALS', label: '🏠 Life Essentials' },
  { value: 'LIFE_ENJOYMENT', label: '🍹 Life Enjoyment' },
  { value: 'WEALTH_BUILDING', label: '🚀 Wealth Building' },
]

const categoryBadge: Record<Category, any> = {
  LIFE_ESSENTIALS: 'essentials',
  LIFE_ENJOYMENT: 'enjoyment',
  WEALTH_BUILDING: 'wealth',
}

function TransactionForm({
  initial,
  onSave,
  onClose,
}: {
  initial?: Partial<Transaction>
  onSave: (data: any) => Promise<void>
  onClose: () => void
}) {
  const [form, setForm] = useState({
    date: initial?.date ? new Date(initial.date).toISOString().split('T')[0] : new Date().toISOString().split('T')[0],
    description: initial?.description || '',
    amount: initial?.amount?.toString() || '',
    category: (initial?.category || 'LIFE_ESSENTIALS') as Category,
  })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleSubmit = async () => {
    if (!form.description.trim()) return setError('Description is required')
    if (!form.amount || parseFloat(form.amount) <= 0) return setError('Enter a valid amount')
    setLoading(true)
    setError('')
    try {
      await onSave(form)
      onClose()
    } catch {
      setError('Something went wrong. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="space-y-5">
      <div className="space-y-2">
        <Label>Date</Label>
        <Input type="date" value={form.date} onChange={(e) => setForm((f) => ({ ...f, date: e.target.value }))} />
      </div>
      <div className="space-y-2">
        <Label>Description</Label>
        <Input placeholder="e.g. Grocery shopping" value={form.description} onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))} />
      </div>
      <div className="space-y-2">
        <Label>Amount (KES)</Label>
        <Input type="number" min="1" placeholder="0" value={form.amount} onChange={(e) => setForm((f) => ({ ...f, amount: e.target.value }))} />
      </div>
      <div className="space-y-2">
        <Label>Category</Label>
        <Select value={form.category} onValueChange={(v) => setForm((f) => ({ ...f, category: v as Category }))}>
          <SelectTrigger><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="LIFE_ESSENTIALS">🏠 Life Essentials</SelectItem>
            <SelectItem value="LIFE_ENJOYMENT">🍹 Life Enjoyment</SelectItem>
            <SelectItem value="WEALTH_BUILDING">🚀 Wealth Building</SelectItem>
          </SelectContent>
        </Select>
      </div>
      {error && <p className="text-red-400 text-sm">{error}</p>}
      <div className="flex gap-3 pt-2">
        <Button variant="outline" className="flex-1" onClick={onClose}>Cancel</Button>
        <Button className="flex-1" onClick={handleSubmit} disabled={loading}>
          {loading ? 'Saving…' : initial?.id ? 'Save Changes' : 'Add Transaction'}
        </Button>
      </div>
    </div>
  )
}

export default function TransactionsPage() {
  const [transactions, setTransactions] = useState<Transaction[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [filterCategory, setFilterCategory] = useState<Category | 'ALL'>('ALL')
  const [editTarget, setEditTarget] = useState<Transaction | null>(null)
  const [addOpen, setAddOpen] = useState(false)
  const [deleteId, setDeleteId] = useState<string | null>(null)
  const [currency, setCurrency] = useState('KES')
  const [toast, setToast] = useState<string | null>(null)

  const showToast = (msg: string) => {
    setToast(msg)
    setTimeout(() => setToast(null), 3000)
  }

  const fetchTransactions = useCallback(async () => {
    setLoading(true)
    const params = new URLSearchParams()
    if (filterCategory !== 'ALL') params.set('category', filterCategory)
    if (search) params.set('search', search)
    const res = await fetch(`/api/transactions?${params}`)
    const data = await res.json()
    setTransactions(Array.isArray(data) ? data : [])
    setLoading(false)
  }, [filterCategory, search])

  useEffect(() => { fetchTransactions() }, [fetchTransactions])
  useEffect(() => {
    fetch('/api/settings').then(r => r.json()).then(s => setCurrency(s.currency || 'KES'))
  }, [])

  const handleAdd = async (form: any) => {
    const res = await fetch('/api/transactions', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(form) })
    if (!res.ok) throw new Error()
    await fetchTransactions()
    showToast('✅ Transaction added')
  }

  const handleEdit = async (form: any) => {
    if (!editTarget) return
    const res = await fetch(`/api/transactions/${editTarget.id}`, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(form) })
    if (!res.ok) throw new Error()
    await fetchTransactions()
    setEditTarget(null)
    showToast('✅ Transaction updated')
  }

  const handleDelete = async (id: string) => {
    await fetch(`/api/transactions/${id}`, { method: 'DELETE' })
    await fetchTransactions()
    setDeleteId(null)
    showToast('🗑️ Transaction deleted')
  }

  const totalSpend = transactions.reduce((s, t) => s + t.amount, 0)
  const byCategory = {
    LIFE_ESSENTIALS: transactions.filter(t => t.category === 'LIFE_ESSENTIALS').reduce((s, t) => s + t.amount, 0),
    LIFE_ENJOYMENT: transactions.filter(t => t.category === 'LIFE_ENJOYMENT').reduce((s, t) => s + t.amount, 0),
    WEALTH_BUILDING: transactions.filter(t => t.category === 'WEALTH_BUILDING').reduce((s, t) => s + t.amount, 0),
  }

  return (
    <div className="space-y-6 pb-24 lg:pb-0">
      {/* Toast */}
      {toast && (
        <div className="fixed bottom-24 lg:bottom-6 right-4 z-50 bg-charcoal-800 border border-charcoal-700 text-white text-sm px-4 py-3 rounded-xl shadow-2xl animate-fade-in">
          {toast}
        </div>
      )}

      {/* Header */}
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="font-display text-4xl font-bold">Money <span className="gold-text">In & Out</span></h1>
          <p className="text-charcoal-400 text-sm mt-1">Track every shilling you spend</p>
        </div>
        <Dialog open={addOpen} onOpenChange={setAddOpen}>
          <DialogTrigger asChild>
            <Button className="shrink-0"><Plus className="w-4 h-4" /> Add</Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader><DialogTitle>New Transaction</DialogTitle></DialogHeader>
            <TransactionForm onSave={handleAdd} onClose={() => setAddOpen(false)} />
          </DialogContent>
        </Dialog>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[
          { label: 'Total', value: totalSpend, color: 'text-white' },
          { label: '🏠 Essentials', value: byCategory.LIFE_ESSENTIALS, color: 'text-gold-400' },
          { label: '🍹 Enjoyment', value: byCategory.LIFE_ENJOYMENT, color: 'text-amber-400' },
          { label: '🚀 Wealth', value: byCategory.WEALTH_BUILDING, color: 'text-slate-400' },
        ].map((s) => (
          <div key={s.label} className="bg-charcoal-800 border border-charcoal-700 rounded-2xl p-4">
            <div className={`text-lg font-bold font-display ${s.color}`}>{formatCurrency(s.value, currency)}</div>
            <div className="text-xs text-charcoal-400 mt-1">{s.label}</div>
          </div>
        ))}
      </div>

      {/* Filters */}
      <Card>
        <CardContent className="pt-5">
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-charcoal-500" />
              <Input
                className="pl-10"
                placeholder="Search transactions…"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
            <Select value={filterCategory} onValueChange={(v) => setFilterCategory(v as any)}>
              <SelectTrigger className="w-full sm:w-52">
                <Filter className="w-4 h-4 mr-2 text-charcoal-400" />
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {CATEGORIES.map((c) => <SelectItem key={c.value} value={c.value}>{c.label}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Transactions Table */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">
            {transactions.length} transaction{transactions.length !== 1 ? 's' : ''}
          </CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          {loading ? (
            <div className="p-6 space-y-4">
              {[...Array(5)].map((_, i) => <Skeleton key={i} className="h-14 w-full" />)}
            </div>
          ) : transactions.length === 0 ? (
            <div className="text-center py-16">
              <div className="text-4xl mb-3">💸</div>
              <div className="text-charcoal-300 font-medium">No transactions found</div>
              <div className="text-charcoal-500 text-sm mt-1">Add your first one above</div>
            </div>
          ) : (
            <div className="divide-y divide-charcoal-700/50">
              {transactions.map((t) => (
                <div key={t.id} className="flex items-center gap-4 px-6 py-4 hover:bg-charcoal-700/20 transition-colors group">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-sm font-medium text-white">{t.description}</span>
                      <Badge variant={categoryBadge[t.category]}>
                        {CATEGORY_LABELS[t.category].split(' ').slice(1).join(' ')}
                      </Badge>
                    </div>
                    <div className="text-xs text-charcoal-500 mt-0.5">{formatDate(t.date)}</div>
                  </div>
                  <div className="text-right">
                    <div className="text-base font-bold text-gold-400">{formatCurrency(t.amount, currency)}</div>
                  </div>
                  <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    <Button size="icon" variant="ghost" className="h-8 w-8" onClick={() => setEditTarget(t)}>
                      <Pencil className="w-3.5 h-3.5" />
                    </Button>
                    <Button size="icon" variant="ghost" className="h-8 w-8 hover:text-red-400" onClick={() => setDeleteId(t.id)}>
                      <Trash2 className="w-3.5 h-3.5" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Edit Dialog */}
      <Dialog open={!!editTarget} onOpenChange={(o) => { if (!o) setEditTarget(null) }}>
        <DialogContent>
          <DialogHeader><DialogTitle>Edit Transaction</DialogTitle></DialogHeader>
          {editTarget && <TransactionForm initial={editTarget} onSave={handleEdit} onClose={() => setEditTarget(null)} />}
        </DialogContent>
      </Dialog>

      {/* Delete Confirm Dialog */}
      <Dialog open={!!deleteId} onOpenChange={(o) => { if (!o) setDeleteId(null) }}>
        <DialogContent>
          <DialogHeader><DialogTitle>Delete Transaction?</DialogTitle></DialogHeader>
          <p className="text-charcoal-400 text-sm mb-6">This action cannot be undone.</p>
          <div className="flex gap-3">
            <Button variant="outline" className="flex-1" onClick={() => setDeleteId(null)}>Cancel</Button>
            <Button variant="destructive" className="flex-1" onClick={() => deleteId && handleDelete(deleteId)}>Delete</Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}
