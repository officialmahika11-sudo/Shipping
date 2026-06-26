import type { BusinessId } from './types'

export const BUSINESSES: { id: BusinessId; name: string; type: string; color: string }[] = [
  { id: 'weavetech', name: 'Laxmi Weavetech', type: 'China Import & Trading', color: 'blue' },
  { id: 'fashion', name: 'Laxmi Fashion & Enterprise', type: 'Ecommerce', color: 'purple' },
  { id: 'donzel', name: 'Donzel by Dairy Don', type: 'Dessert Cafe', color: 'orange' },
  { id: 'kidzee', name: 'Kidzee', type: 'Pre-school (Investment)', color: 'green' },
  { id: 'laxmi_import', name: 'Laxmi Import', type: 'Fixed Commission Import', color: 'indigo' },
]

export const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December'
]

export const ROLES = {
  super_admin: 'Super Admin',
  accountant: 'Accountant',
  investor: 'Investor',
  business_partner: 'Business Partner',
} as const

export const KIDZEE_PAYMENT_TYPES = [
  { value: 'deposit', label: 'Deposit' },
  { value: 'construction', label: 'Construction' },
  { value: 'equipment', label: 'Equipment' },
  { value: 'other', label: 'Other' },
]
