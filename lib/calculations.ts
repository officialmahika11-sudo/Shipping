import type { ChinaPurchase, FashionData, DonzelData, LaxmiImportData } from './types'

export function calcLandedCost(p: ChinaPurchase): number {
  return p.usd_paid * p.usd_inr_rate + p.freight + p.customs
}

export function calcFashionMetrics(d: FashionData) {
  const net_revenue = (d.gross_revenue ?? 0) - (d.platform_fees ?? 0) - (d.returns_value ?? 0)
  const net_profit = net_revenue - (d.cogs ?? 0) - (d.packaging_shipping_cost ?? 0)
  const return_rate = (d.orders_shipped ?? 0) > 0 ? ((d.returns_count ?? 0) / d.orders_shipped) * 100 : 0
  return { net_revenue, net_profit, return_rate }
}

export function calcDonzelMetrics(d: DonzelData) {
  const total_expenses = (d.raw_material_cost ?? 0) + (d.staff_salary ?? 0) + (d.rent ?? 0) + (d.wastage ?? 0) + (d.other_expenses ?? 0)
  const net_profit = (d.monthly_revenue ?? 0) - total_expenses
  const profit_margin = (d.monthly_revenue ?? 0) > 0 ? (net_profit / d.monthly_revenue) * 100 : 0
  return { total_expenses, net_profit, profit_margin }
}

export function calcImportMetrics(d: LaxmiImportData) {
  const net_profit = (d.booked_profit ?? 0) - (d.expenses ?? 0)
  return { net_profit }
}

export function getBusinessStatus(revenue: number, target: number): 'green' | 'amber' | 'red' {
  if (target === 0) return 'green'
  const pct = (revenue / target) * 100
  if (pct >= 100) return 'green'
  if (pct >= 70) return 'amber'
  return 'red'
}

export function formatINR(amount: number): string {
  if (!amount || isNaN(amount)) return '₹0'
  if (Math.abs(amount) >= 100000) {
    return `₹${(amount / 100000).toFixed(2)}L`
  }
  return `₹${amount.toLocaleString('en-IN')}`
}

export function formatPct(value: number): string {
  return `${value.toFixed(1)}%`
}

// HDFC Loan constants
export const LOAN_PRINCIPAL = 4100000
export const LOAN_EMI = 38000
export const LOAN_RATE = 8.66
export const LOAN_TARGET_MONTHS = 24
export const LOAN_START_MONTH = 4
export const LOAN_START_YEAR = 2026
export const LOAN_MONTHLY_TARGET = 170000

export function calcLoanBalance(entries: { emi_paid: number; topup_paid: number }[]): number {
  const totalPaid = entries.reduce((sum, e) => sum + e.emi_paid + e.topup_paid, 0)
  // Simple approximation: subtract principal portion (ignoring interest for display)
  return Math.max(0, LOAN_PRINCIPAL - totalPaid)
}

export function calcLoanClearedPct(entries: { emi_paid: number; topup_paid: number }[]): number {
  const totalPaid = entries.reduce((sum, e) => sum + e.emi_paid + e.topup_paid, 0)
  return Math.min(100, (totalPaid / LOAN_PRINCIPAL) * 100)
}

export function isLoanOnPace(entries: { emi_paid: number; topup_paid: number }[]): boolean {
  const avgPayment = entries.length > 0
    ? entries.reduce((s, e) => s + e.emi_paid + e.topup_paid, 0) / entries.length
    : 0
  return avgPayment >= LOAN_MONTHLY_TARGET
}
