'use client'
import { ChevronLeft, ChevronRight, CalendarDays } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'

interface MonthNavProps {
  label: string
  isCurrentMonth: boolean
  onPrev: () => void
  onNext: () => void
}

export function MonthNav({ label, isCurrentMonth, onPrev, onNext }: MonthNavProps) {
  return (
    <div className="flex items-center gap-3">
      <Button variant="outline" size="icon" onClick={onPrev} className="h-8 w-8">
        <ChevronLeft className="h-4 w-4" />
      </Button>
      <div className="flex items-center gap-2">
        <CalendarDays className="h-4 w-4 text-muted-foreground" />
        <span className="font-semibold text-sm min-w-[140px] text-center">{label}</span>
        {isCurrentMonth && <Badge variant="secondary" className="text-xs">Current</Badge>}
      </div>
      <Button variant="outline" size="icon" onClick={onNext} disabled={isCurrentMonth} className="h-8 w-8">
        <ChevronRight className="h-4 w-4" />
      </Button>
    </div>
  )
}
