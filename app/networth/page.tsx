// app/networth/page.tsx
'use client'

import { useState, useEffect } from 'react'
import { Plus, Pencil, Trash2, TrendingUp, TrendingDown, Scale } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Skeleton } from '@/components/ui/skeleton'
import { formatCurrency } from '@/lib/utils'
import { Asset, Liability } from '@/types'

function ItemForm({ initial, onSave, onClose, title }: { initial?: any; onSave: (d: any) => Promise<void>; onClose: () => void; title: string }) {
  const [name, setName] = useState(initial?.name || '')
  const [amount, setAmount] = useState(initial?.amount?.toString() || '')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleSubmit = async () => {
    if (!name.trim()) return setError('Name is required')
    if (!amount || parseFloat(amount) < 0) return setError('Enter a valid amount')
    setLoading(true)
    try { await onSave({ name: name.trim(), amount: parseFloat(amount) }); onClose() }
    catch { setError('Something went wrong') }
    finally { setLoading(false) }
  }

  return (
    <div className="space-y-4">
      <div className="space-y-2"><Label>Name</Label><Input placeholder="e.g. Savings Account" value={name} onChange={e => setName(e.target.value)} /></div>
      <div className="space-y-2"><Label>Amount (KES)</Label><Input type="number" min="0" placeholder="0" value={amount} onChange={e => setAmount(e.target.value)} /></div>
      {error && <p className="text-red-400 text-sm">{error}</p>}
      <div className="flex gap-3 pt-2">
        <Button variant="outline" className="flex-1" onClick={onClose}>Cancel</Button>
        <Button className="flex-1" onClick={handleSubmit} disabled={loading}>{loading ? 'Saving…' : initial?.id ? 'Save Changes' : `Add ${title}`}</Button>
      </div>
    </div>
  )
}

function ItemList({ items, onEdit, onDelete, color, currency }: { items: any[]; onEdit: (i: any) => void; onDelete: (id: string) => void; color: string; currency: string }) {
  if (items.length === 0) return <div className="text-center py-8 text-charcoal-500 text-sm">Nothing added yet</div>
  return (
    <div className="space-y-2">
      {items.map((item) => (
        <div key={item.id} className="flex items-center justify-between p-3 rounded-xl bg-charcoal-900/60 hover:bg-charcoal-900 transition-colors group">
          <div>
            <div className="text-sm font-medium text-white">{item.name}</div>
          </div>
          <div className="flex items-center gap-3">
            <span className={`text-sm font-bold ${color}`}>{formatCurrency(item.amount, currency)}</span>
            <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
              <Button size="icon" variant="ghost" className="h-7 w-7" onClick={() => onEdit(item)}><Pencil className="w-3 h-3" /></Button>
              <Button size="icon" variant="ghost" className="h-7 w-7 hover:text-red-400" onClick={() => onDelete(item.id)}><Trash2 className="w-3 h-3" /></Button>
            </div>
          </div>
        </div>
      ))}
    </div>
  )
}

export default function NetWorthPage() {
  const [assets, setAssets] = useState<Asset[]>([])
  const [liabilities, setLiabilities] = useState<Liability[]>([])
  const [loading, setLoading] = useState(true)
  const [currency, setCurrency] = useState('KES')
  const [modal, setModal] = useState<{ type: 'asset' | 'liability'; item?: any } | null>(null)
  const [deleteTarget, setDeleteTarget] = useState<{ type: 'asset' | 'liability'; id: string } | null>(null)
  const [toast, setToast] = useState<string | null>(null)

  const showToast = (msg: string) => { setToast(msg); setTimeout(() => setToast(null), 3000) }

  const fetchAll = async () => {
    setLoading(true)
    const [a, l, s] = await Promise.all([fetch('/api/assets').then(r => r.json()), fetch('/api/liabilities').then(r => r.json()), fetch('/api/settings').then(r => r.json())])
    setAssets(Array.isArray(a) ? a : [])
    setLiabilities(Array.isArray(l) ? l : [])
    setCurrency(s.currency || 'KES')
    setLoading(false)
  }

  useEffect(() => { fetchAll() }, [])

  const totalAssets = assets.reduce((s, a) => s + a.amount, 0)
  const totalLiabilities = liabilities.reduce((s, l) => s + l.amount, 0)
  const netWorth = totalAssets - totalLiabilities
  const coverageRatio = totalLiabilities > 0 ? (totalAssets / totalLiabilities) * 100 : 100

  const handleSave = async (data: any) => {
    if (!modal) return
    const { type, item } = modal
    const url = type === 'asset' ? '/api/assets' : '/api/liabilities'
    if (item?.id) {
      await fetch(`${url}/${item.id}`, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) })
      showToast(`✅ ${type === 'asset' ? 'Asset' : 'Liability'} updated`)
    } else {
      await fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) })
      showToast(`✅ ${type === 'asset' ? 'Asset' : 'Liability'} added`)
    }
    await fetchAll()
  }

  const handleDelete = async () => {
    if (!deleteTarget) return
    const url = deleteTarget.type === 'asset' ? '/api/assets' : '/api/liabilities'
    await fetch(`${url}/${deleteTarget.id}`, { method: 'DELETE' })
    showToast('🗑️ Deleted')
    setDeleteTarget(null)
    await fetchAll()
  }

  return (
    <div className="space-y-6 pb-24 lg:pb-0">
      {toast && <div className="fixed bottom-24 lg:bottom-6 right-4 z-50 bg-charcoal-800 border border-charcoal-700 text-white text-sm px-4 py-3 rounded-xl shadow-2xl animate-fade-in">{toast}</div>}

      <div>
        <h1 className="font-display text-4xl font-bold">Net Worth <span className="gold-text">Center</span></h1>
        <p className="text-charcoal-400 text-sm mt-1">Your complete financial picture</p>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="stat-card text-center">
          <TrendingUp className="w-6 h-6 text-gold-400 mx-auto mb-3" />
          <div className="font-display text-2xl font-bold text-gold-400">{formatCurrency(totalAssets, currency)}</div>
          <div className="text-xs text-charcoal-400 uppercase tracking-wide mt-1">Total Assets</div>
        </div>
        <div className={`stat-card text-center border-2 ${netWorth >= 0 ? 'border-gold-500/30' : 'border-red-500/30'}`}>
          <Scale className={`w-6 h-6 mx-auto mb-3 ${netWorth >= 0 ? 'text-gold-400' : 'text-red-400'}`} />
          <div className={`font-display text-2xl font-bold ${netWorth >= 0 ? 'text-gold-400' : 'text-red-400'}`}>{formatCurrency(netWorth, currency)}</div>
          <div className="text-xs text-charcoal-400 uppercase tracking-wide mt-1">Net Worth</div>
          <div className="text-xs mt-1">{netWorth >= 0 ? '✅ Positive wealth' : '⚠️ Review liabilities'}</div>
        </div>
        <div className="stat-card text-center">
          <TrendingDown className="w-6 h-6 text-red-400 mx-auto mb-3" />
          <div className="font-display text-2xl font-bold text-red-400">{formatCurrency(totalLiabilities, currency)}</div>
          <div className="text-xs text-charcoal-400 uppercase tracking-wide mt-1">Total Liabilities</div>
        </div>
      </div>

      {/* Asset coverage bar */}
      <Card>
        <CardContent className="pt-5">
          <div className="flex justify-between text-sm mb-3">
            <span className="text-gold-400">Assets {((totalAssets / (totalAssets + totalLiabilities || 1)) * 100).toFixed(0)}%</span>
            <span className="text-red-400">Liabilities {((totalLiabilities / (totalAssets + totalLiabilities || 1)) * 100).toFixed(0)}%</span>
          </div>
          <div className="h-3 bg-charcoal-700 rounded-full overflow-hidden">
            <div className="h-full bg-gold-gradient rounded-full transition-all duration-700" style={{ width: `${(totalAssets / (totalAssets + totalLiabilities || 1)) * 100}%` }} />
          </div>
          <div className="text-xs text-charcoal-400 text-center mt-2">Asset Coverage: {coverageRatio.toFixed(1)}%</div>
        </CardContent>
      </Card>

      {/* Assets + Liabilities split */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        {/* Assets */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-3">
            <CardTitle className="text-lg text-gold-400">💰 Assets</CardTitle>
            <Button size="sm" onClick={() => setModal({ type: 'asset' })}><Plus className="w-4 h-4" /> Add</Button>
          </CardHeader>
          <CardContent>
            {loading ? <Skeleton className="h-32 w-full" /> : <ItemList items={assets} onEdit={(i) => setModal({ type: 'asset', item: i })} onDelete={(id) => setDeleteTarget({ type: 'asset', id })} color="text-gold-400" currency={currency} />}
            {!loading && assets.length > 0 && (
              <div className="flex justify-between items-center mt-4 pt-4 border-t border-charcoal-700">
                <span className="text-sm text-charcoal-400 font-medium">Total Assets</span>
                <span className="text-gold-400 font-bold">{formatCurrency(totalAssets, currency)}</span>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Liabilities */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-3">
            <CardTitle className="text-lg text-red-400">💳 Liabilities</CardTitle>
            <Button size="sm" variant="destructive" onClick={() => setModal({ type: 'liability' })}><Plus className="w-4 h-4" /> Add</Button>
          </CardHeader>
          <CardContent>
            {loading ? <Skeleton className="h-32 w-full" /> : <ItemList items={liabilities} onEdit={(i) => setModal({ type: 'liability', item: i })} onDelete={(id) => setDeleteTarget({ type: 'liability', id })} color="text-red-400" currency={currency} />}
            {!loading && liabilities.length > 0 && (
              <div className="flex justify-between items-center mt-4 pt-4 border-t border-charcoal-700">
                <span className="text-sm text-charcoal-400 font-medium">Total Liabilities</span>
                <span className="text-red-400 font-bold">{formatCurrency(totalLiabilities, currency)}</span>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Add/Edit Dialog */}
      <Dialog open={!!modal} onOpenChange={(o) => { if (!o) setModal(null) }}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{modal?.item ? `Edit ${modal?.type === 'asset' ? 'Asset' : 'Liability'}` : `Add ${modal?.type === 'asset' ? 'Asset' : 'Liability'}`}</DialogTitle>
          </DialogHeader>
          {modal && <ItemForm initial={modal.item} onSave={handleSave} onClose={() => setModal(null)} title={modal.type === 'asset' ? 'Asset' : 'Liability'} />}
        </DialogContent>
      </Dialog>

      {/* Delete Confirm */}
      <Dialog open={!!deleteTarget} onOpenChange={(o) => { if (!o) setDeleteTarget(null) }}>
        <DialogContent>
          <DialogHeader><DialogTitle>Delete this item?</DialogTitle></DialogHeader>
          <p className="text-charcoal-400 text-sm mb-6">This cannot be undone.</p>
          <div className="flex gap-3">
            <Button variant="outline" className="flex-1" onClick={() => setDeleteTarget(null)}>Cancel</Button>
            <Button variant="destructive" className="flex-1" onClick={handleDelete}>Delete</Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}
