'use client'
import Link from 'next/link'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Progress } from '@/components/ui/progress'
import { StatusBadge } from './StatusBadge'
import { formatINR } from '@/lib/calculations'
import { BUSINESSES } from '@/lib/constants'
import type { BusinessCardData } from '@/lib/types'
import { TrendingUp, TrendingDown } from 'lucide-react'

interface BusinessCardProps {
  data: BusinessCardData
  showLink?: boolean
}

export function BusinessCard({ data, showLink = true }: BusinessCardProps) {
  const biz = BUSINESSES.find(b => b.id === data.id)
  const targetPct = data.revenue_target > 0 ? Math.min(100, (data.revenue / data.revenue_target) * 100) : 0

  const card = (
    <Card className={`border-l-4 hover:shadow-md transition-shadow ${
      data.status === 'green' ? 'border-l-emerald-500' :
      data.status === 'amber' ? 'border-l-amber-500' : 'border-l-red-500'
    }`}>
      <CardHeader className="pb-2">
        <div className="flex items-start justify-between gap-2">
          <div className="flex items-center gap-2">
            <div>
              <CardTitle className="text-sm font-semibold leading-tight">{data.name}</CardTitle>
              <p className="text-xs text-muted-foreground">{biz?.type}</p>
            </div>
          </div>
          <StatusBadge status={data.status} />
        </div>
      </CardHeader>
      <CardContent className="space-y-3">
        <div className="grid grid-cols-2 gap-3">
          <div>
            <p className="text-xs text-muted-foreground">Revenue</p>
            <p className="font-semibold text-sm">{formatINR(data.revenue)}</p>
          </div>
          <div>
            <p className="text-xs text-muted-foreground">Target</p>
            <p className="font-semibold text-sm">{formatINR(data.revenue_target)}</p>
          </div>
        </div>
        <div>
          <div className="flex justify-between text-xs mb-1">
            <span className="text-muted-foreground">Progress</span>
            <span className="font-medium">{targetPct.toFixed(0)}%</span>
          </div>
          <Progress value={targetPct} className="h-2" />
        </div>
        <div className="flex items-center gap-1.5 pt-1">
          {data.net_profit >= 0
            ? <TrendingUp className="h-3.5 w-3.5 text-emerald-600" />
            : <TrendingDown className="h-3.5 w-3.5 text-red-500" />
          }
          <span className={`text-sm font-semibold ${data.net_profit >= 0 ? 'text-emerald-600' : 'text-red-500'}`}>
            {formatINR(data.net_profit)}
          </span>
          <span className="text-xs text-muted-foreground">net profit</span>
        </div>
      </CardContent>
    </Card>
  )

  if (showLink) {
    return <Link href={`/businesses/${data.id.replace('_', '-')}`}>{card}</Link>
  }
  return card
}
