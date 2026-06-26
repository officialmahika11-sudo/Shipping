'use client'
export const dynamic = 'force-dynamic'
import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { useAuth } from '@/hooks/useAuth'
import { useMonthNav } from '@/hooks/useMonthNav'
import { AppShell } from '@/components/AppShell'
import { MonthNav } from '@/components/dashboard/MonthNav'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Badge } from '@/components/ui/badge'
import { createClient } from '@/lib/supabase'
import { formatINR } from '@/lib/calculations'
import { KIDZEE_PAYMENT_TYPES } from '@/lib/constants'
import { toast } from 'sonner'
import { Loader2, Save, Plus, Trash2, School } from 'lucide-react'
import type { KidzeePayment } from '@/lib/types'

export default function KidzeePage() {
  const { profile, loading: authLoading } = useAuth()
  const { month, year, label, prev, next, isCurrentMonth } = useMonthNav()
  const [payments, setPayments] = useState<KidzeePayment[]>([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [open, setOpen] = useState(false)
  const [form, setForm] = useState({ amount: 0, type: 'deposit' as KidzeePayment['type'], note: '', date: '' })
  const router = useRouter()
  const supabase = createClient()

  const canEdit = profile?.role === 'super_admin' || (profile?.role === 'accountant' && profile?.assigned_business === 'kidzee')

  useEffect(() => { if (!authLoading && !profile) router.push('/login') }, [authLoading, profile])
  useEffect(() => { if (profile) fetchData() }, [profile, month, year])

  const fetchData = async () => {
    setLoading(true)
    const { data: md } = await supabase.from('monthly_data').select('*').eq('business_id', 'kidzee').eq('month', month).eq('year', year).single()
    setPayments(md?.data?.payments ?? [])
    setLoading(false)
  }

  const addPayment = () => {
    if (!form.amount) return
    setPayments(p => [...p, { ...form, id: crypto.randomUUID() }])
    setForm({ amount: 0, type: 'deposit', note: '', date: '' })
    setOpen(false)
  }

  const save = async () => {
    setSaving(true)
    const { error } = await supabase.from('monthly_data').upsert(
      { business_id: 'kidzee', month, year, data: { payments } },
      { onConflict: 'business_id,month,year' }
    )
    if (error) { toast.error('Failed to save') } else { toast.success('Saved!') }
    setSaving(false)
  }

  const totalInvested = payments.reduce((s, p) => s + p.amount, 0)

  if (authLoading || !profile) return <div className="min-h-screen flex items-center justify-center"><Loader2 className="h-8 w-8 animate-spin" /></div>

  return (
    <AppShell>
      <div className="p-4 md:p-6 space-y-5 max-w-3xl mx-auto">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div>
              <h1 className="text-lg font-bold">Kidzee</h1>
              <p className="text-sm text-muted-foreground">Pre-school Franchise — Investment Tracker</p>
            </div>
            <Badge variant="outline" className="border-amber-500 text-amber-600">Pre-launch</Badge>
          </div>
          <MonthNav label={label} isCurrentMonth={isCurrentMonth} onPrev={prev} onNext={next} />
        </div>

        <div className="rounded-lg bg-amber-50 border border-amber-200 p-4 flex items-start gap-3">
          <School className="h-5 w-5 text-amber-600 mt-0.5 shrink-0" />
          <div>
            <p className="text-sm font-medium text-amber-800">Investment Tracker Only</p>
            <p className="text-xs text-amber-600 mt-0.5">P&L tracking will be enabled once Kidzee launches. For now, only investment payments are tracked.</p>
          </div>
        </div>

        <Card>
          <CardHeader className="pb-2 flex flex-row items-center justify-between">
            <div>
              <CardTitle className="text-sm">Total Invested</CardTitle>
              <p className="text-2xl font-bold text-primary mt-1">{formatINR(totalInvested)}</p>
            </div>
            {canEdit && (
              <Dialog open={open} onOpenChange={setOpen}>
                <Button size="sm" variant="outline" className="gap-1" onClick={() => setOpen(true)}>
                  <Plus className="h-3.5 w-3.5" /> Add Payment
                </Button>
                <DialogContent className="max-w-sm">
                  <DialogHeader><DialogTitle>Add Investment Payment</DialogTitle></DialogHeader>
                  <div className="space-y-3 mt-2">
                    <div className="space-y-1">
                      <Label className="text-xs">Amount (₹)</Label>
                      <Input type="number" value={form.amount || ''} onChange={e => setForm(f => ({ ...f, amount: parseFloat(e.target.value) || 0 }))} className="h-8 text-sm" />
                    </div>
                    <div className="space-y-1">
                      <Label className="text-xs">Type</Label>
                      <Select value={form.type} onValueChange={v => setForm(f => ({ ...f, type: v as KidzeePayment['type'] }))}>
                        <SelectTrigger className="h-8 text-sm"><SelectValue /></SelectTrigger>
                        <SelectContent>
                          {KIDZEE_PAYMENT_TYPES.map(t => <SelectItem key={t.value} value={t.value}>{t.label}</SelectItem>)}
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-1">
                      <Label className="text-xs">Note</Label>
                      <Input value={form.note} onChange={e => setForm(f => ({ ...f, note: e.target.value }))} placeholder="e.g. Franchise deposit payment" className="h-8 text-sm" />
                    </div>
                    <div className="space-y-1">
                      <Label className="text-xs">Date</Label>
                      <Input type="date" value={form.date} onChange={e => setForm(f => ({ ...f, date: e.target.value }))} className="h-8 text-sm" />
                    </div>
                    <Button onClick={addPayment} className="w-full">Add Payment</Button>
                  </div>
                </DialogContent>
              </Dialog>
            )}
          </CardHeader>
        </Card>

        {loading ? <div className="flex justify-center py-8"><Loader2 className="h-6 w-6 animate-spin" /></div> : (
          <Card>
            <CardHeader className="pb-2"><CardTitle className="text-sm">Payment History</CardTitle></CardHeader>
            <CardContent>
              {payments.length > 0 ? (
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead className="text-xs">Date</TableHead>
                        <TableHead className="text-xs">Type</TableHead>
                        <TableHead className="text-xs">Note</TableHead>
                        <TableHead className="text-xs text-right">Amount</TableHead>
                        {canEdit && <TableHead className="w-8" />}
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {payments.map((p, i) => (
                        <TableRow key={p.id}>
                          <TableCell className="text-xs">{p.date}</TableCell>
                          <TableCell className="text-xs capitalize">
                            <Badge variant="outline" className="text-xs py-0">{p.type}</Badge>
                          </TableCell>
                          <TableCell className="text-xs">{p.note}</TableCell>
                          <TableCell className="text-xs text-right font-medium">{formatINR(p.amount)}</TableCell>
                          {canEdit && (
                            <TableCell>
                              <Button variant="ghost" size="icon" className="h-6 w-6" onClick={() => setPayments(ps => ps.filter((_, j) => j !== i))}>
                                <Trash2 className="h-3 w-3 text-destructive" />
                              </Button>
                            </TableCell>
                          )}
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              ) : (
                <div className="text-center py-8 text-sm text-muted-foreground">No payments recorded yet</div>
              )}
            </CardContent>
          </Card>
        )}

        {canEdit && (
          <Button onClick={save} disabled={saving} className="w-full gap-2">
            {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
            Save {label} Data
          </Button>
        )}
      </div>
    </AppShell>
  )
}
