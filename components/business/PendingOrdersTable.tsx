'use client'
import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { formatINR } from '@/lib/calculations'
import type { PendingOrder } from '@/lib/types'
import { Plus, Trash2 } from 'lucide-react'

interface Props {
  orders: PendingOrder[]
  onChange: (orders: PendingOrder[]) => void
  readOnly?: boolean
}

const empty = (): PendingOrder => ({
  id: crypto.randomUUID(),
  buyer: '',
  product: '',
  qty: 0,
  value: 0,
  expected_delivery: '',
})

export function PendingOrdersTable({ orders, onChange, readOnly }: Props) {
  const [open, setOpen] = useState(false)
  const [form, setForm] = useState<PendingOrder>(empty())

  const update = (k: keyof PendingOrder, v: string | number) =>
    setForm(f => ({ ...f, [k]: v }))

  const add = () => {
    if (!form.buyer || !form.product) return
    onChange([...orders, form])
    setForm(empty())
    setOpen(false)
  }

  const remove = (id: string) => onChange(orders.filter(o => o.id !== id))

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <h4 className="font-medium text-sm">Pending Orders</h4>
        {!readOnly && (
          <Dialog open={open} onOpenChange={setOpen}>
            <Button size="sm" variant="outline" className="gap-1" onClick={() => setOpen(true)}>
              <Plus className="h-3.5 w-3.5" /> Add Order
            </Button>
            <DialogContent className="max-w-md">
              <DialogHeader>
                <DialogTitle>Add Pending Order</DialogTitle>
              </DialogHeader>
              <div className="grid grid-cols-2 gap-3 mt-2">
                {[
                  { key: 'buyer', label: 'Buyer', type: 'text' },
                  { key: 'product', label: 'Product', type: 'text' },
                  { key: 'qty', label: 'Quantity', type: 'number' },
                  { key: 'value', label: 'Order Value (₹)', type: 'number' },
                  { key: 'expected_delivery', label: 'Expected Delivery', type: 'date' },
                ].map(({ key, label, type }) => (
                  <div key={key} className={`space-y-1 ${key === 'buyer' || key === 'product' ? 'col-span-2' : ''}`}>
                    <Label className="text-xs">{label}</Label>
                    <Input
                      type={type}
                      value={form[key as keyof PendingOrder] as string}
                      onChange={e => update(key as keyof PendingOrder, type === 'number' ? parseFloat(e.target.value) || 0 : e.target.value)}
                      className="h-8 text-sm"
                    />
                  </div>
                ))}
              </div>
              <Button onClick={add} className="w-full mt-2">Add Order</Button>
            </DialogContent>
          </Dialog>
        )}
      </div>
      {orders.length > 0 && (
        <div className="rounded-md border overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="text-xs">Buyer</TableHead>
                <TableHead className="text-xs">Product</TableHead>
                <TableHead className="text-xs">Qty</TableHead>
                <TableHead className="text-xs">Value</TableHead>
                <TableHead className="text-xs">Delivery</TableHead>
                {!readOnly && <TableHead className="w-8" />}
              </TableRow>
            </TableHeader>
            <TableBody>
              {orders.map(o => (
                <TableRow key={o.id}>
                  <TableCell className="text-xs">{o.buyer}</TableCell>
                  <TableCell className="text-xs">{o.product}</TableCell>
                  <TableCell className="text-xs">{o.qty}</TableCell>
                  <TableCell className="text-xs font-medium">{formatINR(o.value)}</TableCell>
                  <TableCell className="text-xs">{o.expected_delivery}</TableCell>
                  {!readOnly && (
                    <TableCell>
                      <Button variant="ghost" size="icon" className="h-6 w-6" onClick={() => remove(o.id)}>
                        <Trash2 className="h-3 w-3 text-destructive" />
                      </Button>
                    </TableCell>
                  )}
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}
      {orders.length === 0 && (
        <div className="text-center py-6 text-sm text-muted-foreground border rounded-md border-dashed">
          No pending orders
        </div>
      )}
    </div>
  )
}
