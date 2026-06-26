'use client'

import { useState } from 'react'

export function useMonthNav() {
  const now = new Date()
  const [month, setMonth] = useState(now.getMonth() + 1)
  const [year, setYear] = useState(now.getFullYear())

  const prev = () => {
    if (month === 1) { setMonth(12); setYear(y => y - 1) }
    else setMonth(m => m - 1)
  }

  const next = () => {
    const today = new Date()
    if (year > today.getFullYear() || (year === today.getFullYear() && month >= today.getMonth() + 1)) return
    if (month === 12) { setMonth(1); setYear(y => y + 1) }
    else setMonth(m => m + 1)
  }

  const label = new Date(year, month - 1).toLocaleString('default', { month: 'long', year: 'numeric' })
  const isCurrentMonth = month === now.getMonth() + 1 && year === now.getFullYear()

  return { month, year, label, prev, next, isCurrentMonth }
}
