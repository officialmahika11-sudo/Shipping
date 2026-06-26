'use client'
export const dynamic = 'force-dynamic'
import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { useAuth } from '@/hooks/useAuth'
import { useMonthNav } from '@/hooks/useMonthNav'
import { AppShell } from '@/components/AppShell'
import { BusinessCard } from '@/components/dashboard/BusinessCard'
import { MonthNav } from '@/components/dashboard/MonthNav'
import { SmartAlerts } from '@/components/dashboard/SmartAlerts'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { createClient } from '@/lib/supabase'
import { getBusinessStatus, formatINR, calcFashionMetrics, calcDonzelMetrics, calcImportMetrics } from '@/lib/calculations'
import { BUSINESSES } from '@/lib/constants'
import type { BusinessCardData } from '@/lib/types'
import { Loader2, TrendingUp, Building2, CheckCircle2 } from 'lucide-react'

export default function DashboardPage() {
  const { profile, loading: authLoading } = useAuth()
  const { month, year, label, prev, next, isCurrentMonth } = useMonthNav()
  const [cards, setCards] = useState<BusinessCardData[]>([])
  const [loading, setLoading] = useState(true)
  const router = useRouter()
  const supabase = createClient()

  useEffect(() => {
    if (!authLoading && !profile) router.push('/login')
  }, [authLoading, profile])

  useEffect(() => {
    if (!profile) return
    fetchData()
  }, [profile, month, year])

  const fetchData = async () => {
    setLoading(true)
    const { data: rows } = await supabase
      .from('monthly_data')
      .select('*')
      .eq('month', month)
      .eq('year', year)

    const result: BusinessCardData[] = BUSINESSES
      .filter(b => {
        if (profile?.role === 'accountant' || profile?.role === 'investor') {
          return b.id === profile.assigned_business
        }
        return true
      })
      .map(b => {
        const row = rows?.find(r => r.business_id === b.id)
        const d = row?.data ?? {}
        let revenue = 0, net_profit = 0

        if (b.id === 'weavetech') {
          revenue = d.total_revenue ?? 0
          net_profit = revenue - (d.expenses_total ?? 0)
        } else if (b.id === 'fashion') {
          revenue = d.gross_revenue ?? 0
          const m = calcFashionMetrics(d as never)
          net_profit = m.net_profit
        } else if (b.id === 'donzel') {
          revenue = d.monthly_revenue ?? 0
          const m = calcDonzelMetrics(d as never)
          net_profit = m.net_profit
        } else if (b.id === 'kidzee') {
          revenue = 0
          net_profit = 0
        } else if (b.id === 'laxmi_import') {
          revenue = d.fixed_sale_value ?? 0
          const m = calcImportMetrics(d as never)
          net_profit = m.net_profit
        }

        const target = d.revenue_target ?? 0
        return {
          id: b.id,
          name: b.name,
          revenue,
          revenue_target: target,
          net_profit,
          status: getBusinessStatus(revenue, target),
        }
      })

    setCards(result)
    setLoading(false)
  }

  if (authLoading || !profile) return (
    <div className="min-h-screen flex items-center justify-center bg-slate-950">
      <Loader2 className="h-8 w-8 animate-spin text-cyan-500" />
    </div>
  )

  const totalRevenue = cards.reduce((s, c) => s + c.revenue, 0)
  const totalProfit = cards.reduce((s, c) => s + c.net_profit, 0)
  const onTrackCount = cards.filter(c => c.status === 'green').length
  const canSeeAll = profile.role === 'super_admin' || profile.role === 'business_partner'

  return (
    <AppShell>
      <div className="p-4 md:p-6 space-y-6 max-w-6xl mx-auto">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h1 className="text-xl font-bold">Dashboard</h1>
            <p className="text-sm text-muted-foreground">Financial overview — {label}</p>
          </div>
          <MonthNav label={label} isCurrentMonth={isCurrentMonth} onPrev={prev} onNext={next} />
        </div>

        {canSeeAll && (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <Card>
              <CardHeader className="pb-1">
                <CardTitle className="text-xs text-muted-foreground font-medium uppercase tracking-wide flex items-center gap-1.5">
                  <TrendingUp className="h-3.5 w-3.5" /> Total Revenue
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-2xl font-bold">{formatINR(totalRevenue)}</p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="pb-1">
                <CardTitle className="text-xs text-muted-foreground font-medium uppercase tracking-wide flex items-center gap-1.5">
                  <TrendingUp className="h-3.5 w-3.5" /> Net Profit
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className={`text-2xl font-bold ${totalProfit >= 0 ? 'text-emerald-600' : 'text-red-500'}`}>
                  {formatINR(totalProfit)}
                </p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="pb-1">
                <CardTitle className="text-xs text-muted-foreground font-medium uppercase tracking-wide flex items-center gap-1.5">
                  <CheckCircle2 className="h-3.5 w-3.5" /> On Track
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-2xl font-bold">
                  {onTrackCount} <span className="text-base font-normal text-muted-foreground">/ {cards.length}</span>
                </p>
              </CardContent>
            </Card>
          </div>
        )}

        {canSeeAll && cards.length > 0 && <SmartAlerts businesses={cards} />}

        {loading ? (
          <div className="flex justify-center py-12">
            <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
          </div>
        ) : (
          <div>
            <div className="flex items-center gap-2 mb-3">
              <Building2 className="h-4 w-4 text-muted-foreground" />
              <h2 className="text-sm font-medium text-muted-foreground">
                {canSeeAll ? 'All Businesses' : 'Your Business'}
              </h2>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {cards.map(card => (
                <BusinessCard key={card.id} data={card} />
              ))}
            </div>
          </div>
        )}
      </div>
    </AppShell>
  )
}
