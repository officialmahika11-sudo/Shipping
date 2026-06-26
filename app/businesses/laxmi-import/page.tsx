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
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { createClient } from '@/lib/supabase'
import { getBusinessStatus, formatINR, calcImportMetrics } from '@/lib/calculations'
import { toast } from 'sonner'
import { Loader2, Save } from 'lucide-react'
import type { LaxmiImportData, ChinaPurchase } from '@/lib/types'

const DEFAULT: LaxmiImportData = {
  fixed_sale_value: 0, landed_cost: 0, booked_profit: 0, profit_target: 0,
  expenses: 0, stock_value_in_hand: 0, receivables: 0, payables_to_china: 0, personal_withdrawal: 0,
}

export default function LaxmiImportPage() {
  const { profile, loading: authLoading } = useAuth()
  const { month, year, label, prev, next, isCurrentMonth } = useMonthNav()
  const [data, setData] = useState<LaxmiImportData>(DEFAULT)
  const [purchases, setPurchases] = useState<ChinaPurchase[]>([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const router = useRouter()
  const supabase = createClient()

  const canEdit = profile?.role === 'super_admin' || (profile?.role === 'accountant' && profile?.assigned_business === 'laxmi_import')
  const canSeeWithdrawal = profile?.role === 'super_admin'

  useEffect(() => { if (!authLoading && !profile) router.push('/login') }, [authLoading, profile])
  useEffect(() => { if (profile) fetchData() }, [profile, month, year])

  const fetchData = async () => {
    setLoading(true)
    const [{ data: md }, { data: cp }] = await Promise.all([
      supabase.from('monthly_data').select('*').eq('business_id', 'laxmi_import').eq('month', month).eq('year', year).single(),
      supabase.from('china_purchases').select('*').eq('business_id', 'laxmi_import').eq('month', month).eq('year', year).single(),
    ])
    setData(md?.data ?? DEFAULT)
    setPurchases(cp?.purchases ?? [])
    setLoading(false)
  }

  const set = (k: keyof LaxmiImportData, v: number) => setData(d => ({ ...d, [k]: v }))

  const save = async () => {
    setSaving(true)
    const [r1, r2] = await Promise.all([
      supabase.from('monthly_data').upsert({ business_id: 'laxmi_import', month, year, data }, { onConflict: 'business_id,month,year' }),
      supabase.from('china_purchases').upsert({ business_id: 'laxmi_import', month, year, purchases }, { onConflict: 'business_id,month,year' }),
    ])
    if (r1.error || r2.error) { toast.error('Failed to save') } else { toast.success('Saved!') }
    setSaving(false)
  }

  const { net_profit } = calcImportMetrics(data)
  const status = getBusinessStatus(data.fixed_sale_value, data.profit_target)

  if (authLoading || !profile) return <div className="min-h-screen flex items-center justify-center"><Loader2 className="h-8 w-8 animate-spin" /></div>

  return (
    <AppShell>
      <div className="p-4 md:p-6 space-y-5 max-w-4xl mx-auto">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div>
              <h1 className="text-lg font-bold">Laxmi Import</h1>
              <p className="text-sm text-muted-foreground">Fixed Commission Import Model</p>
            </div>
            <StatusBadge status={status} />
          </div>
          <MonthNav label={label} isCurrentMonth={isCurrentMonth} onPrev={prev} onNext={next} />
        </div>

        {loading ? <div className="flex justify-center py-12"><Loader2 className="h-6 w-6 animate-spin" /></div> : (
          <>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {[
                { label: 'Sale Value', value: formatINR(data.fixed_sale_value) },
                { label: 'Booked Profit', value: formatINR(data.booked_profit) },
                { label: 'Net Profit', value: formatINR(net_profit), profit: net_profit >= 0 },
                { label: 'Receivables', value: formatINR(data.receivables) },
              ].map(s => (
                <Card key={s.label} className="text-center">
                  <CardContent className="pt-4 pb-3">
                    <p className="text-xs text-muted-foreground mb-1">{s.label}</p>
                    <p className={`text-base font-bold ${s.profit === false ? 'text-red-500' : s.profit === true ? 'text-emerald-600' : ''}`}>{s.value}</p>
                  </CardContent>
                </Card>
              ))}
            </div>

            <Tabs defaultValue="financials">
              <TabsList className="grid grid-cols-2 w-full">
                <TabsTrigger value="financials">Financials</TabsTrigger>
                <TabsTrigger value="china">China Purchases</TabsTrigger>
              </TabsList>

              <TabsContent value="financials" className="space-y-4 mt-4">
                <Card>
                  <CardHeader className="pb-2"><CardTitle className="text-sm">Revenue & Profit</CardTitle></CardHeader>
                  <CardContent className="space-y-0">
                    <FieldRow label="Fixed Sale Value" value={data.fixed_sale_value} onChange={v => set('fixed_sale_value', v as number)} readOnly={!canEdit} />
                    <FieldRow label="Landed Cost" value={data.landed_cost} onChange={v => set('landed_cost', v as number)} readOnly={!canEdit} />
                    <FieldRow label="Booked Profit (pre-arrival)" value={data.booked_profit} onChange={v => set('booked_profit', v as number)} readOnly={!canEdit} />
                    <FieldRow label="Profit Target" value={data.profit_target} onChange={v => set('profit_target', v as number)} readOnly={!canEdit} />
                    <FieldRow label="Expenses" value={data.expenses} onChange={v => set('expenses', v as number)} readOnly={!canEdit} />
                    <FieldRow label="Net Profit (Booked − Expenses)" value={net_profit} computed highlight={net_profit >= 0 ? 'positive' : 'negative'} />
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader className="pb-2"><CardTitle className="text-sm">Stock & Balances</CardTitle></CardHeader>
                  <CardContent className="space-y-0">
                    <FieldRow label="Stock Value in Hand" value={data.stock_value_in_hand} onChange={v => set('stock_value_in_hand', v as number)} readOnly={!canEdit} />
                    <FieldRow label="Receivables" value={data.receivables} onChange={v => set('receivables', v as number)} readOnly={!canEdit} />
                    <FieldRow label="Payables to China" value={data.payables_to_china} onChange={v => set('payables_to_china', v as number)} readOnly={!canEdit} />
                    {canSeeWithdrawal && <FieldRow label="Personal Withdrawal" value={data.personal_withdrawal} onChange={v => set('personal_withdrawal', v as number)} readOnly={!canEdit} highlight="negative" />}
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
            </Tabs>
          </>
        )}
      </div>
    </AppShell>
  )
}
