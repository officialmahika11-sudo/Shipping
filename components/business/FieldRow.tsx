import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { cn } from '@/lib/utils'

interface FieldRowProps {
  label: string
  value: number | string
  onChange?: (v: number | string) => void
  type?: 'currency' | 'number' | 'text' | 'textarea'
  readOnly?: boolean
  computed?: boolean
  highlight?: 'positive' | 'negative' | 'neutral'
  className?: string
}

export function FieldRow({ label, value, onChange, type = 'currency', readOnly, computed, highlight, className }: FieldRowProps) {
  const isReadOnly = readOnly || computed
  const displayValue = type === 'currency' && typeof value === 'number'
    ? value.toString()
    : value?.toString() ?? '0'

  return (
    <div className={cn('flex items-center gap-3 py-1.5 border-b last:border-0', className)}>
      <Label className={cn('text-xs text-muted-foreground flex-1 min-w-0', computed && 'italic')}>
        {label}
        {computed && <span className="ml-1 text-xs opacity-60">(auto)</span>}
      </Label>
      <div className="w-36 shrink-0">
        {isReadOnly ? (
          <div className={cn(
            'text-right text-sm font-semibold px-2 py-1 rounded',
            highlight === 'positive' && 'text-emerald-600',
            highlight === 'negative' && 'text-red-500',
            computed && 'bg-muted',
          )}>
            {type === 'currency' ? `₹${parseFloat(displayValue || '0').toLocaleString('en-IN')}` : displayValue}
          </div>
        ) : (
          <div className="relative">
            {type === 'currency' && (
              <span className="absolute left-2 top-1/2 -translate-y-1/2 text-xs text-muted-foreground">₹</span>
            )}
            <Input
              type="number"
              value={displayValue}
              onChange={e => onChange?.(parseFloat(e.target.value) || 0)}
              className={cn('h-8 text-right text-sm', type === 'currency' && 'pl-5')}
            />
          </div>
        )}
      </div>
    </div>
  )
}
