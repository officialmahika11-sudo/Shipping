export type Role = 'super_admin' | 'accountant' | 'investor' | 'business_partner'

export type BusinessId = 'weavetech' | 'fashion' | 'donzel' | 'kidzee' | 'laxmi_import'

export interface Profile {
  id: string
  full_name: string
  email: string
  role: Role
  assigned_business: BusinessId | null
}

export interface Business {
  id: BusinessId
  name: string
  type: string
  active: boolean
}

export interface MonthlyData {
  id?: string
  business_id: BusinessId
  month: number
  year: number
  data: Record<string, unknown>
  updated_at?: string
}

export interface ChinaPurchase {
  id: string
  supplier_name: string
  product: string
  qty: number
  usd_paid: number
  usd_inr_rate: number
  freight: number
  customs: number
  landed_cost?: number
}

export interface PendingOrder {
  id: string
  buyer: string
  product: string
  qty: number
  value: number
  expected_delivery: string
}

export interface LoanEntry {
  id?: string
  month: number
  year: number
  emi_paid: number
  topup_paid: number
  notes: string
}

// Business-specific data shapes
export interface WeavetechData {
  opening_stock_value: number
  closing_stock_value: number
  new_stock_purchased: number
  stock_sold_at_cost: number
  opening_cash: number
  closing_cash: number
  opening_bank: number
  closing_bank: number
  personal_withdrawal: number
  total_revenue: number
  revenue_target: number
  expenses_total: number
  expenses_breakdown: string
  total_receivables: number
  total_payables: number
}

export interface FashionData {
  gross_revenue: number
  revenue_target: number
  platform_fees: number
  returns_value: number
  returns_count: number
  orders_shipped: number
  cogs: number
  packaging_shipping_cost: number
  stock_units_available: number
  pending_platform_settlement: number
  personal_withdrawal: number
  // auto-calculated:
  net_revenue?: number
  net_profit?: number
  return_rate?: number
}

export interface DonzelData {
  monthly_revenue: number
  revenue_target: number
  raw_material_cost: number
  staff_salary: number
  rent: number
  wastage: number
  other_expenses: number
  cash_balance: number
  bank_balance: number
  personal_withdrawal: number
  // auto-calculated:
  total_expenses?: number
  net_profit?: number
  profit_margin?: number
}

export interface KidzeePayment {
  id: string
  amount: number
  type: 'deposit' | 'construction' | 'equipment' | 'other'
  note: string
  date: string
}

export interface KidzeeData {
  payments: KidzeePayment[]
  total_invested?: number
}

export interface LaxmiImportData {
  fixed_sale_value: number
  landed_cost: number
  booked_profit: number
  profit_target: number
  expenses: number
  stock_value_in_hand: number
  receivables: number
  payables_to_china: number
  personal_withdrawal: number
  // auto-calculated:
  net_profit?: number
}

export type BusinessStatus = 'green' | 'amber' | 'red'

export interface BusinessCardData {
  id: BusinessId
  name: string
  revenue: number
  revenue_target: number
  net_profit: number
  status: BusinessStatus
}
