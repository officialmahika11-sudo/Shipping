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
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { createClient } from '@/lib/supabase'
import { getBusinessStatus, formatINR, calcDonzelMetrics } from '@/lib/calculations'
import { toast } from 'sonner'
import { Loader2, Save } from 'lucide-react'
import type { DonzelData } from '@/lib/types'

const DEFAULT: DonzelData = {
  monthly_revenue: 0, revenue_target: 0, raw_material_cost: 0, staff_salary: 0,
  rent: 0, wastage: 0, other_expenses: 0, cash_balance: 0, bank_balance: 0, personal_withdrawal: 0,
}

export default function DonzelPage() {
  const { profile, loading: authLoading } = useAuth()
  const { month, year, label, prev, next, isCurrentMonth } = useMonthNav()
  const [data, setData] = useState<DonzelData>(DEFAULT)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const router = useRouter()
  const supabase = createClient()

  const canEdit = profile?.role === 'super_admin' || (profile?.role === 'accountant' && profile?.assigned_business === 'donzel')
  const canSeeWithdrawal = profile?.role === 'super_admin'

  useEffect(() => { if (!authLoading && !profile) router.push('/login') }, [authLoading, profile])
  useEffect(() => { if (profile) fetchData() }, [profile, month, year])

  const fetchData = async () => {
    setLoading(true)
    const { data: md } = await supabase.from('monthly_data').select('*').eq('business_id', 'donzel').eq('month', month).eq('year', year).single()
    setData(md?.data ?? DEFAULT)
    setLoading(false)
  }

  const set = (k: keyof DonzelData, v: number) => setData(d => ({ ...d, [k]: v }))

  const save = async () => {
    setSaving(true)
    const { error } = await supabase.from('monthly_data').upsert({ business_id: 'donzel', month, year, data }, { onConflict: 'business_id,month,year' })
    if (error) { toast.error('Failed to save') } else { toast.success('Saved!') }
    setSaving(false)
  }

  const { total_expenses, net_profit, profit_margin } = calcDonzelMetrics(data)
  const status = getBusinessStatus(data.monthly_revenue, data.revenue_target)

  if (authLoading || !profile) return <div className="min-h-screen flex items-center justify-center"><Loader2 className="h-8 w-8 animate-spin" /></div>

  return (
    <AppShell>
      <div className="p-4 md:p-6 space-y-5 max-w-3xl mx-auto">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div>
              <h1 className="text-lg font-bold">Donzel by Dairy Don</h1>
              <p className="text-sm text-muted-foreground">Dessert Cafe — Katargam, Surat</p>
            </div>
            <StatusBadge status={status} />
          </div>
          <MonthNav label={label} isCurrentMonth={isCurrentMonth} onPrev={prev} onNext={next} />
        </div>

        {loading ? <div className="flex justify-center py-12"><Loader2 className="h-6 w-6 animate-spin" /></div> : (
          <>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {[
                { label: 'Revenue', value: formatINR(data.monthly_revenue) },
                { label: 'Total Expenses', value: formatINR(total_expenses) },
                { label: 'Net Profit', value: formatINR(net_profit), profit: net_profit >= 0 },
                { label: 'Profit Margin', value: `${profit_margin.toFixed(1)}%` },
              ].map(s => (
                <Card key={s.label} className="text-center">
                  <CardContent className="pt-4 pb-3">
                    <p className="text-xs text-muted-foreground mb-1">{s.label}</p>
                    <p className={`text-base font-bold ${s.profit === false ? 'text-red-500' : s.profit === true ? 'text-emerald-600' : ''}`}>{s.value}</p>
                  </CardContent>
                </Card>
              ))}
            </div>

            <Card>
              <CardHeader className="pb-2"><CardTitle className="text-sm">Revenue</CardTitle></CardHeader>
              <CardContent className="space-y-0">
                <FieldRow label="Monthly Revenue" value={data.monthly_revenue} onChange={v => set('monthly_revenue', v as number)} readOnly={!canEdit} />
                <FieldRow label="Revenue Target" value={data.revenue_target} onChange={v => set('revenue_target', v as number)} readOnly={!canEdit} />
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-2"><CardTitle className="text-sm">Expenses</CardTitle></CardHeader>
              <CardContent className="space-y-0">
                <FieldRow label="Raw Material Cost" value={data.raw_material_cost} onChange={v => set('raw_material_cost', v as number)} readOnly={!canEdit} />
                <FieldRow label="Staff Salary" value={data.staff_salary} onChange={v => set('staff_salary', v as number)} readOnly={!canEdit} />
                <FieldRow label="Rent" value={data.rent} onChange={v => set('rent', v as number)} readOnly={!canEdit} />
                <FieldRow label="Wastage" value={data.wastage} onChange={v => set('wastage', v as number)} readOnly={!canEdit} />
                <FieldRow label="Other Expenses" value={data.other_expenses} onChange={v => set('other_expenses', v as number)} readOnly={!canEdit} />
                <FieldRow label="Total Expenses" value={total_expenses} computed />
                <FieldRow label="Net Profit" value={net_profit} computed highlight={net_profit >= 0 ? 'positive' : 'negative'} />
                <FieldRow label="Profit Margin %" value={`${profit_margin.toFixed(1)}%`} computed type="text" />
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-2"><CardTitle className="text-sm">Cash & Bank</CardTitle></CardHeader>
              <CardContent className="space-y-0">
                <FieldRow label="Cash Balance" value={data.cash_balance} onChange={v => set('cash_balance', v as number)} readOnly={!canEdit} />
                <FieldRow label="Bank Balance" value={data.bank_balance} onChange={v => set('bank_balance', v as number)} readOnly={!canEdit} />
                {canSeeWithdrawal && <FieldRow label="Personal Withdrawal" value={data.personal_withdrawal} onChange={v => set('personal_withdrawal', v as number)} readOnly={!canEdit} highlight="negative" />}
              </CardContent>
            </Card>

            {canEdit && (
              <Button onClick={save} disabled={saving} className="w-full gap-2">
                {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
                Save {label} Data
              </Button>
            )}
          </>
        )}
      </div>
    </AppShell>
  )
}
