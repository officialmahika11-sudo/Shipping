'use client'
export const dynamic = 'force-dynamic'
import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { useAuth } from '@/hooks/useAuth'
import { useMonthNav } from '@/hooks/useMonthNav'
import { AppShell } from '@/components/AppShell'
import { MonthNav } from '@/components/dashboard/MonthNav'
import { StatusBadge } from '@/components/dashboard/StatusBadge'
import { FieldRow } from '@/components/business/FieldRow'
import { ChinaPurchasesTable } from '@/components/business/ChinaPurchasesTable'
import { PendingOrdersTable } from '@/components/business/PendingOrdersTable'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { createClient } from '@/lib/supabase'
import { getBusinessStatus, formatINR } from '@/lib/calculations'
import { toast } from 'sonner'
import { Loader2, Save } from 'lucide-react'
import type { WeavetechData, ChinaPurchase, PendingOrder } from '@/lib/types'

const DEFAULT: WeavetechData = {
  opening_stock_value: 0, closing_stock_value: 0, new_stock_purchased: 0, stock_sold_at_cost: 0,
  opening_cash: 0, closing_cash: 0, opening_bank: 0, closing_bank: 0,
  personal_withdrawal: 0, total_revenue: 0, revenue_target: 0,
  expenses_total: 0, expenses_breakdown: '', total_receivables: 0, total_payables: 0,
}

export default function WeavetechPage() {
  const { profile, loading: authLoading } = useAuth()
  const { month, year, label, prev, next, isCurrentMonth } = useMonthNav()
  const [data, setData] = useState<WeavetechData>(DEFAULT)
  const [purchases, setPurchases] = useState<ChinaPurchase[]>([])
  const [orders, setOrders] = useState<PendingOrder[]>([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const router = useRouter()
  const supabase = createClient()

  const canEdit = profile?.role === 'super_admin' || (profile?.role === 'accountant' && profile?.assigned_business === 'weavetech')
  const canSeeWithdrawal = profile?.role === 'super_admin'

  useEffect(() => { if (!authLoading && !profile) router.push('/login') }, [authLoading, profile])
  useEffect(() => { if (profile) fetchData() }, [profile, month, year])

  const fetchData = async () => {
    setLoading(true)
    const [{ data: md }, { data: cp }, { data: po }] = await Promise.all([
      supabase.from('monthly_data').select('*').eq('business_id', 'weavetech').eq('month', month).eq('year', year).single(),
      supabase.from('china_purchases').select('*').eq('business_id', 'weavetech').eq('month', month).eq('year', year).single(),
      supabase.from('pending_orders').select('*').eq('business_id', 'weavetech').eq('month', month).eq('year', year).single(),
    ])
    setData(md?.data ?? DEFAULT)
    setPurchases(cp?.purchases ?? [])
    setOrders(po?.orders ?? [])
    setLoading(false)
  }

  const set = (k: keyof WeavetechData, v: number | string) => setData(d => ({ ...d, [k]: v }))

  const save = async () => {
    setSaving(true)
    const [r1, r2, r3] = await Promise.all([
      supabase.from('monthly_data').upsert({ business_id: 'weavetech', month, year, data }, { onConflict: 'business_id,month,year' }),
      supabase.from('china_purchases').upsert({ business_id: 'weavetech', month, year, purchases }, { onConflict: 'business_id,month,year' }),
      supabase.from('pending_orders').upsert({ business_id: 'weavetech', month, year, orders }, { onConflict: 'business_id,month,year' }),
    ])
    if (r1.error || r2.error || r3.error) toast.error('Failed to save')
    else toast.success('Data saved!')
    setSaving(false)
  }

  const net_profit = data.total_revenue - data.expenses_total
  const status = getBusinessStatus(data.total_revenue, data.revenue_target)

  if (authLoading || !profile) return <div className="min-h-screen flex items-center justify-center"><Loader2 className="h-8 w-8 animate-spin" /></div>

  return (
    <AppShell>
      <div className="p-4 md:p-6 space-y-5 max-w-4xl mx-auto">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            
            <div>
              <h1 className="text-lg font-bold">Laxmi Weavetech</h1>
              <p className="text-sm text-muted-foreground">China Import & Trading</p>
            </div>
            <StatusBadge status={status} />
          </div>
          <MonthNav label={label} isCurrentMonth={isCurrentMonth} onPrev={prev} onNext={next} />
        </div>

        {loading ? <div className="flex justify-center py-12"><Loader2 className="h-6 w-6 animate-spin" /></div> : (
          <>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {[
                { label: 'Revenue', value: data.total_revenue, color: 'blue' },
                { label: 'Target', value: data.revenue_target, color: 'slate' },
                { label: 'Net Profit', value: net_profit, color: net_profit >= 0 ? 'green' : 'red' },
                { label: 'Receivables', value: data.total_receivables, color: 'orange' },
              ].map(s => (
                <Card key={s.label} className="text-center">
                  <CardContent className="pt-4 pb-3">
                    <p className="text-xs text-muted-foreground mb-1">{s.label}</p>
                    <p className={`text-base font-bold ${s.color === 'green' ? 'text-emerald-600' : s.color === 'red' ? 'text-red-500' : ''}`}>
                      {formatINR(s.value)}
                    </p>
                  </CardContent>
                </Card>
              ))}
            </div>

            <Tabs defaultValue="financials">
              <TabsList className="grid grid-cols-3 w-full">
                <TabsTrigger value="financials">Financials</TabsTrigger>
                <TabsTrigger value="china">China Purchases</TabsTrigger>
                <TabsTrigger value="orders">Pending Orders</TabsTrigger>
              </TabsList>

              <TabsContent value="financials" className="space-y-4 mt-4">
                <Card>
                  <CardHeader className="pb-2"><CardTitle className="text-sm">Stock</CardTitle></CardHeader>
                  <CardContent className="space-y-0">
                    <FieldRow label="Opening Stock Value" value={data.opening_stock_value} onChange={v => set('opening_stock_value', v as number)} readOnly={!canEdit} />
                    <FieldRow label="New Stock Purchased (Landed Cost)" value={data.new_stock_purchased} onChange={v => set('new_stock_purchased', v as number)} readOnly={!canEdit} />
                    <FieldRow label="Stock Sold at Cost" value={data.stock_sold_at_cost} onChange={v => set('stock_sold_at_cost', v as number)} readOnly={!canEdit} />
                    <FieldRow label="Closing Stock Value" value={data.closing_stock_value} onChange={v => set('closing_stock_value', v as number)} readOnly={!canEdit} />
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader className="pb-2"><CardTitle className="text-sm">Revenue & Target</CardTitle></CardHeader>
                  <CardContent className="space-y-0">
                    <FieldRow label="Total Revenue" value={data.total_revenue} onChange={v => set('total_revenue', v as number)} readOnly={!canEdit} />
                    <FieldRow label="Revenue Target" value={data.revenue_target} onChange={v => set('revenue_target', v as number)} readOnly={!canEdit} />
                    <FieldRow label="Net Profit" value={net_profit} computed highlight={net_profit >= 0 ? 'positive' : 'negative'} />
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader className="pb-2"><CardTitle className="text-sm">Cash & Bank</CardTitle></CardHeader>
                  <CardContent className="space-y-0">
                    <FieldRow label="Opening Cash" value={data.opening_cash} onChange={v => set('opening_cash', v as number)} readOnly={!canEdit} />
                    <FieldRow label="Closing Cash" value={data.closing_cash} onChange={v => set('closing_cash', v as number)} readOnly={!canEdit} />
                    <FieldRow label="Opening Bank" value={data.opening_bank} onChange={v => set('opening_bank', v as number)} readOnly={!canEdit} />
                    <FieldRow label="Closing Bank" value={data.closing_bank} onChange={v => set('closing_bank', v as number)} readOnly={!canEdit} />
                    {canSeeWithdrawal && <FieldRow label="Personal Withdrawal" value={data.personal_withdrawal} onChange={v => set('personal_withdrawal', v as number)} readOnly={!canEdit} highlight="negative" />}
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader className="pb-2"><CardTitle className="text-sm">Receivables & Payables</CardTitle></CardHeader>
                  <CardContent className="space-y-0">
                    <FieldRow label="Total Receivables" value={data.total_receivables} onChange={v => set('total_receivables', v as number)} readOnly={!canEdit} />
                    <FieldRow label="Total Payables" value={data.total_payables} onChange={v => set('total_payables', v as number)} readOnly={!canEdit} />
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader className="pb-2"><CardTitle className="text-sm">Expenses</CardTitle></CardHeader>
                  <CardContent className="space-y-3">
                    <FieldRow label="Total Expenses" value={data.expenses_total} onChange={v => set('expenses_total', v as number)} readOnly={!canEdit} />
                    {canEdit && (
                      <div className="space-y-1.5">
                        <Label className="text-xs text-muted-foreground">Expense Breakdown (optional notes)</Label>
                        <Textarea
                          value={data.expenses_breakdown}
                          onChange={e => set('expenses_breakdown', e.target.value)}
                          placeholder="e.g. Salaries 20000, Transport 5000..."
                          className="text-sm min-h-[60px]"
                        />
                      </div>
                    )}
                    {!canEdit && data.expenses_breakdown && (
                      <div className="text-sm text-muted-foreground bg-muted rounded-md px-3 py-2 whitespace-pre-wrap">{data.expenses_breakdown}</div>
                    )}
                  </CardContent>
                </Card>

                {canEdit && (
                  <Button onClick={save} disabled={saving} className="w-full gap-2">
                    {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
                    Save {label} Data
                  </Button>
                )}
              </TabsContent>

              <TabsContent value="china" className="mt-4">
                <Card>
                  <CardContent className="pt-4">
                    <ChinaPurchasesTable purchases={purchases} onChange={setPurchases} readOnly={!canEdit} />
                    {canEdit && (
                      <Button onClick={save} disabled={saving} className="w-full gap-2 mt-4">
                        {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
                        Save Purchases
                      </Button>
                    )}
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="orders" className="mt-4">
                <Card>
                  <CardContent className="pt-4">
                    <PendingOrdersTable orders={orders} onChange={setOrders} readOnly={!canEdit} />
                    {canEdit && (
                      <Button onClick={save} disabled={saving} className="w-full gap-2 mt-4">
                        {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
                        Save Orders
                      </Button>
                    )}
                  </CardContent>
                </Card>
              </TabsContent>
            </Tabs>
          </>
        )}
      </div>
    </AppShell>
  )
}
