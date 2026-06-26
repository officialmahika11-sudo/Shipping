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
import { Progress } from '@/components/ui/progress'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { createClient } from '@/lib/supabase'
import {
  formatINR, LOAN_PRINCIPAL, LOAN_EMI, LOAN_RATE, LOAN_MONTHLY_TARGET,
  calcLoanBalance, calcLoanClearedPct, isLoanOnPace,
} from '@/lib/calculations'
import { MONTHS } from '@/lib/constants'
import { toast } from 'sonner'
import { Loader2, Save, AlertTriangle, CheckCircle2, TrendingDown } from 'lucide-react'
import type { LoanEntry } from '@/lib/types'

export default function LoanTrackerPage() {
  const { profile, loading: authLoading } = useAuth()
  const { month, year, label, prev, next, isCurrentMonth } = useMonthNav()
  const [current, setCurrent] = useState<Partial<LoanEntry>>({ emi_paid: 0, topup_paid: 0, notes: '' })
  const [allEntries, setAllEntries] = useState<LoanEntry[]>([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const router = useRouter()
  const supabase = createClient()

  useEffect(() => {
    if (!authLoading && !profile) router.push('/login')
    if (!authLoading && profile && profile.role !== 'super_admin') router.push('/dashboard')
  }, [authLoading, profile])

  useEffect(() => { if (profile?.role === 'super_admin') fetchData() }, [profile, month, year])

  const fetchData = async () => {
    setLoading(true)
    const [{ data: monthEntry }, { data: all }] = await Promise.all([
      supabase.from('loan_tracker').select('*').eq('month', month).eq('year', year).single(),
      supabase.from('loan_tracker').select('*').order('year').order('month'),
    ])
    setCurrent(monthEntry ?? { emi_paid: 0, topup_paid: 0, notes: '' })
    setAllEntries(all ?? [])
    setLoading(false)
  }

  const save = async () => {
    setSaving(true)
    const { error } = await supabase.from('loan_tracker').upsert(
      { month, year, emi_paid: current.emi_paid ?? 0, topup_paid: current.topup_paid ?? 0, notes: current.notes ?? '' },
      { onConflict: 'month,year' }
    )
    if (error) { toast.error('Failed to save') } else { toast.success('Saved!'); fetchData() }
    setSaving(false)
  }

  const totalPaidThisMonth = (current.emi_paid ?? 0) + (current.topup_paid ?? 0)
  const clearedPct = calcLoanClearedPct(allEntries)
  const balance = calcLoanBalance(allEntries)
  const onPace = isLoanOnPace(allEntries)

  if (authLoading || !profile) return <div className="min-h-screen flex items-center justify-center"><Loader2 className="h-8 w-8 animate-spin" /></div>

  return (
    <AppShell>
      <div className="p-4 md:p-6 space-y-5 max-w-3xl mx-auto">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h1 className="text-lg font-bold flex items-center gap-2">Loan Tracker</h1>
            <p className="text-sm text-muted-foreground">HDFC Loan Against Property — Laxmi Creation</p>
          </div>
          <MonthNav label={label} isCurrentMonth={isCurrentMonth} onPrev={prev} onNext={next} />
        </div>

        {/* Loan Summary */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {[
            { label: 'Principal', value: formatINR(LOAN_PRINCIPAL) },
            { label: 'EMI', value: `${formatINR(LOAN_EMI)}/mo` },
            { label: 'Rate', value: `${LOAN_RATE}% p.a.` },
            { label: 'Target Close', value: '24 months' },
          ].map(s => (
            <Card key={s.label} className="text-center">
              <CardContent className="pt-4 pb-3">
                <p className="text-xs text-muted-foreground mb-1">{s.label}</p>
                <p className="text-sm font-bold">{s.value}</p>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Progress */}
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm">Loan Progress</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Outstanding Balance</span>
              <span className="font-bold text-red-500">{formatINR(balance)}</span>
            </div>
            <Progress value={clearedPct} className="h-3" />
            <div className="flex justify-between text-xs text-muted-foreground">
              <span>{clearedPct.toFixed(1)}% cleared</span>
              <span>{(100 - clearedPct).toFixed(1)}% remaining</span>
            </div>
            <Alert className={onPace ? 'bg-emerald-50 border-emerald-200' : 'bg-red-50 border-red-200'}>
              {onPace
                ? <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                : <AlertTriangle className="h-4 w-4 text-red-500" />
              }
              <AlertDescription className={`ml-2 text-xs ${onPace ? 'text-emerald-700' : 'text-red-600'}`}>
                {onPace
                  ? `On pace for 24-month closure. Keep paying ${formatINR(LOAN_MONTHLY_TARGET)}/month.`
                  : `Behind pace. Need avg ${formatINR(LOAN_MONTHLY_TARGET)}/month to close in 24 months. Current avg is below target.`
                }
              </AlertDescription>
            </Alert>
          </CardContent>
        </Card>

        {/* This month entry */}
        {loading ? <div className="flex justify-center py-8"><Loader2 className="h-6 w-6 animate-spin" /></div> : (
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm">Entry for {label}</CardTitle>
              <p className="text-xs text-muted-foreground">Target this month: {formatINR(LOAN_MONTHLY_TARGET)}</p>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <Label className="text-xs">EMI Paid (₹)</Label>
                  <Input
                    type="number"
                    value={current.emi_paid ?? 0}
                    onChange={e => setCurrent(c => ({ ...c, emi_paid: parseFloat(e.target.value) || 0 }))}
                    className="h-8 text-sm"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label className="text-xs">Extra Top-up Paid (₹)</Label>
                  <Input
                    type="number"
                    value={current.topup_paid ?? 0}
                    onChange={e => setCurrent(c => ({ ...c, topup_paid: parseFloat(e.target.value) || 0 }))}
                    className="h-8 text-sm"
                  />
                </div>
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs">Notes</Label>
                <Input
                  value={current.notes ?? ''}
                  onChange={e => setCurrent(c => ({ ...c, notes: e.target.value }))}
                  placeholder="Optional notes for this month..."
                  className="h-8 text-sm"
                />
              </div>
              <div className={`flex items-center justify-between rounded-md p-3 ${totalPaidThisMonth >= LOAN_MONTHLY_TARGET ? 'bg-emerald-50 border border-emerald-200' : 'bg-amber-50 border border-amber-200'}`}>
                <div>
                  <p className="text-xs text-muted-foreground">Total Payment This Month</p>
                  <p className={`text-lg font-bold ${totalPaidThisMonth >= LOAN_MONTHLY_TARGET ? 'text-emerald-600' : 'text-amber-600'}`}>
                    {formatINR(totalPaidThisMonth)}
                  </p>
                </div>
                {totalPaidThisMonth < LOAN_MONTHLY_TARGET && (
                  <div className="text-right">
                    <p className="text-xs text-amber-600">Shortfall</p>
                    <p className="text-sm font-semibold text-amber-700">{formatINR(LOAN_MONTHLY_TARGET - totalPaidThisMonth)}</p>
                  </div>
                )}
              </div>
              <Button onClick={save} disabled={saving} className="w-full gap-2">
                {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
                Save {label} Entry
              </Button>
            </CardContent>
          </Card>
        )}

        {/* History */}
        {allEntries.length > 0 && (
          <Card>
            <CardHeader className="pb-2"><CardTitle className="text-sm">Payment History</CardTitle></CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="text-xs">Month</TableHead>
                      <TableHead className="text-xs text-right">EMI</TableHead>
                      <TableHead className="text-xs text-right">Top-up</TableHead>
                      <TableHead className="text-xs text-right">Total</TableHead>
                      <TableHead className="text-xs">Status</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {[...allEntries].reverse().map(e => {
                      const total = e.emi_paid + e.topup_paid
                      return (
                        <TableRow key={`${e.month}-${e.year}`}>
                          <TableCell className="text-xs">{MONTHS[e.month - 1]} {e.year}</TableCell>
                          <TableCell className="text-xs text-right">{formatINR(e.emi_paid)}</TableCell>
                          <TableCell className="text-xs text-right">{formatINR(e.topup_paid)}</TableCell>
                          <TableCell className="text-xs text-right font-medium">{formatINR(total)}</TableCell>
                          <TableCell>
                            {total >= LOAN_MONTHLY_TARGET
                              ? <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" />
                              : <TrendingDown className="h-3.5 w-3.5 text-red-400" />
                            }
                          </TableCell>
                        </TableRow>
                      )
                    })}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </AppShell>
  )
}
