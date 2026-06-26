import { Alert, AlertDescription } from '@/components/ui/alert'
import { AlertTriangle, TrendingDown, Target } from 'lucide-react'
import { formatINR } from '@/lib/calculations'
import type { BusinessCardData } from '@/lib/types'

interface SmartAlertsProps {
  businesses: BusinessCardData[]
}

interface AlertItem {
  type: 'warning' | 'error'
  message: string
  icon: React.ReactNode
}

export function SmartAlerts({ businesses }: SmartAlertsProps) {
  const alerts: AlertItem[] = []

  businesses.forEach(b => {
    if (b.net_profit < 0) {
      alerts.push({
        type: 'error',
        message: `${b.name} is running at a net loss of ${formatINR(Math.abs(b.net_profit))}.`,
        icon: <TrendingDown className="h-4 w-4" />,
      })
    }
    if (b.status === 'red') {
      const pct = b.revenue_target > 0 ? ((b.revenue / b.revenue_target) * 100).toFixed(0) : '0'
      alerts.push({
        type: 'warning',
        message: `${b.name} has only achieved ${pct}% of its revenue target.`,
        icon: <Target className="h-4 w-4" />,
      })
    }
  })

  if (alerts.length === 0) return null

  return (
    <div className="space-y-2">
      {alerts.map((a, i) => (
        <Alert key={i} variant={a.type === 'error' ? 'destructive' : 'default'} className="py-2">
          {a.icon}
          <AlertDescription className="ml-2 text-sm">{a.message}</AlertDescription>
        </Alert>
      ))}
    </div>
  )
}
