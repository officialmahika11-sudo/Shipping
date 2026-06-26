import { Badge } from '@/components/ui/badge'
import type { BusinessStatus } from '@/lib/types'

const config: Record<BusinessStatus, { label: string; className: string }> = {
  green: { label: 'On Track', className: 'bg-emerald-100 text-emerald-800 border-emerald-200' },
  amber: { label: 'At Risk', className: 'bg-amber-100 text-amber-800 border-amber-200' },
  red: { label: 'Off Track', className: 'bg-red-100 text-red-800 border-red-200' },
}

export function StatusBadge({ status }: { status: BusinessStatus }) {
  const { label, className } = config[status]
  return (
    <Badge variant="outline" className={className}>
      <span className={`mr-1 inline-block h-2 w-2 rounded-full ${
        status === 'green' ? 'bg-emerald-500' : status === 'amber' ? 'bg-amber-500' : 'bg-red-500'
      }`} />
      {label}
    </Badge>
  )
}
