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
import { getBusinessStatus, formatINR, calcFashionMetrics } from '@/lib/calculations'
import { toast } from 'sonner'
import { Loader2, Save } from 'lucide-react'
import type { FashionData } from '@/lib/types'

const DEFAULT: FashionData = {
  gross_revenue: 0, revenue_target: 0, platform_fees: 0, returns_value: 0,
  returns_count: 0, orders_shipped: 0, cogs: 0, packaging_shipping_cost: 0,
  stock_units_available: 0, pending_platform_settlement: 0, personal_withdrawal: 0,
}

export default function FashionPage() {
  const { profile, loading: authLoading } = useAuth()
  const { month, year, label, prev, next, isCurrentMonth } = useMonthNav()
  const [data, setData] = useState<FashionData>(DEFAULT)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const router = useRouter()
  const supabase = createClient()

  const canEdit = profile?.role === 'super_admin' || (profile?.role === 'accountant' && profile?.assigned_business === 'fashion')
  const canSeeWithdrawal = profile?.role === 'super_admin'

  useEffect(() => { if (!authLoading && !profile) router.push('/login') }, [authLoading, profile])
  useEffect(() => { if (profile) fetchData() }, [profile, month, year])

  const fetchData = async () => {
    setLoading(true)
    const { data: md } = await supabase.from('monthly_data').select('*').eq('business_id', 'fashion').eq('month', month).eq('year', year).single()
    setData(md?.data ?? DEFAULT)
    setLoading(false)
  }

  const set = (k: keyof FashionData, v: number) => setData(d => ({ ...d, [k]: v }))

  const save = async () => {
    setSaving(true)
    const { error } = await supabase.from('monthly_data').upsert({ business_id: 'fashion', month, year, data }, { onConflict: 'business_id,month,year' })
    if (error) { toast.error('Failed to save') } else { toast.success('Saved!') }
    setSaving(false)
  }

  const { net_revenue, net_profit, return_rate } = calcFashionMetrics(data)
  const status = getBusinessStatus(data.gross_revenue, data.revenue_target)

  if (authLoading || !profile) return <div className="min-h-screen flex items-center justify-center"><Loader2 className="h-8 w-8 animate-spin" /></div>

  return (
    <AppShell>
      <div className="p-4 md:p-6 space-y-5 max-w-3xl mx-auto">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div>
              <h1 className="text-lg font-bold">Laxmi Fashion & Enterprise</h1>
              <p className="text-sm text-muted-foreground">Meesho + Amazon Ecommerce</p>
            </div>
            <StatusBadge status={status} />
          </div>
          <MonthNav label={label} isCurrentMonth={isCurrentMonth} onPrev={prev} onNext={next} />
        </div>

        {loading ? <div className="flex justify-center py-12"><Loader2 className="h-6 w-6 animate-spin" /></div> : (
          <>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {[
                { label: 'Gross Revenue', value: formatINR(data.gross_revenue) },
                { label: 'Net Revenue', value: formatINR(net_revenue) },
                { label: 'Net Profit', value: formatINR(net_profit), highlight: net_profit >= 0 },
                { label: 'Return Rate', value: `${return_rate.toFixed(1)}%` },
              ].map(s => (
                <Card key={s.label} className="text-center">
                  <CardContent className="pt-4 pb-3">
                    <p className="text-xs text-muted-foreground mb-1">{s.label}</p>
                    <p className={`text-base font-bold ${s.highlight === false ? 'text-red-500' : s.highlight === true ? 'text-emerald-600' : ''}`}>{s.value}</p>
                  </CardContent>
                </Card>
              ))}
            </div>

            <Card>
              <CardHeader className="pb-2"><CardTitle className="text-sm">Revenue</CardTitle></CardHeader>
              <CardContent className="space-y-0">
                <FieldRow label="Gross Revenue" value={data.gross_revenue} onChange={v => set('gross_revenue', v as number)} readOnly={!canEdit} />
                <FieldRow label="Revenue Target" value={data.revenue_target} onChange={v => set('revenue_target', v as number)} readOnly={!canEdit} />
                <FieldRow label="Platform Fees" value={data.platform_fees} onChange={v => set('platform_fees', v as number)} readOnly={!canEdit} />
                <FieldRow label="Returns Value" value={data.returns_value} onChange={v => set('returns_value', v as number)} readOnly={!canEdit} />
                <FieldRow label="Net Revenue" value={net_revenue} computed highlight={net_revenue >= 0 ? 'positive' : 'negative'} />
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-2"><CardTitle className="text-sm">Orders & Returns</CardTitle></CardHeader>
              <CardContent className="space-y-0">
                <FieldRow label="Orders Shipped" value={data.orders_shipped} onChange={v => set('orders_shipped', v as number)} readOnly={!canEdit} type="number" />
                <FieldRow label="Returns Count" value={data.returns_count} onChange={v => set('returns_count', v as number)} readOnly={!canEdit} type="number" />
                <FieldRow label="Return Rate %" value={`${return_rate.toFixed(1)}%`} computed />
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-2"><CardTitle className="text-sm">Costs & Profit</CardTitle></CardHeader>
              <CardContent className="space-y-0">
                <FieldRow label="COGS" value={data.cogs} onChange={v => set('cogs', v as number)} readOnly={!canEdit} />
                <FieldRow label="Packaging & Shipping Cost" value={data.packaging_shipping_cost} onChange={v => set('packaging_shipping_cost', v as number)} readOnly={!canEdit} />
                <FieldRow label="Net Profit" value={net_profit} computed highlight={net_profit >= 0 ? 'positive' : 'negative'} />
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-2"><CardTitle className="text-sm">Stock & Settlements</CardTitle></CardHeader>
              <CardContent className="space-y-0">
                <FieldRow label="Stock Units Available" value={data.stock_units_available} onChange={v => set('stock_units_available', v as number)} readOnly={!canEdit} type="number" />
                <FieldRow label="Pending Platform Settlement" value={data.pending_platform_settlement} onChange={v => set('pending_platform_settlement', v as number)} readOnly={!canEdit} />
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
