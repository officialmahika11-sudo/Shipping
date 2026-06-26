'use client'
import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { formatINR, calcLandedCost } from '@/lib/calculations'
import type { ChinaPurchase } from '@/lib/types'
import { Plus, Trash2 } from 'lucide-react'

interface Props {
  purchases: ChinaPurchase[]
  onChange: (purchases: ChinaPurchase[]) => void
  readOnly?: boolean
}

const empty = (): ChinaPurchase => ({
  id: crypto.randomUUID(),
  supplier_name: '',
  product: '',
  qty: 0,
  usd_paid: 0,
  usd_inr_rate: 84,
  freight: 0,
  customs: 0,
})

export function ChinaPurchasesTable({ purchases, onChange, readOnly }: Props) {
  const [open, setOpen] = useState(false)
  const [form, setForm] = useState<ChinaPurchase>(empty())

  const update = (k: keyof ChinaPurchase, v: string | number) =>
    setForm(f => ({ ...f, [k]: v }))

  const add = () => {
    if (!form.supplier_name || !form.product) return
    const landed = calcLandedCost(form)
    onChange([...purchases, { ...form, landed_cost: landed }])
    setForm(empty())
    setOpen(false)
  }

  const remove = (id: string) => onChange(purchases.filter(p => p.id !== id))

  const preview = calcLandedCost(form)

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <h4 className="font-medium text-sm">China Purchases</h4>
        {!readOnly && (
          <Dialog open={open} onOpenChange={setOpen}>
            <Button size="sm" variant="outline" className="gap-1" onClick={() => setOpen(true)}>
              <Plus className="h-3.5 w-3.5" /> Add Purchase
            </Button>
            <DialogContent className="max-w-lg">
              <DialogHeader>
                <DialogTitle>Add China Purchase</DialogTitle>
              </DialogHeader>
              <div className="grid grid-cols-2 gap-3 mt-2">
                {[
                  { key: 'supplier_name', label: 'Supplier Name', type: 'text' },
                  { key: 'product', label: 'Product', type: 'text' },
                  { key: 'qty', label: 'Quantity', type: 'number' },
                  { key: 'usd_paid', label: 'USD Paid', type: 'number' },
                  { key: 'usd_inr_rate', label: 'USD/INR Rate', type: 'number' },
                  { key: 'freight', label: 'Freight (₹)', type: 'number' },
                  { key: 'customs', label: 'Customs (₹)', type: 'number' },
                ].map(({ key, label, type }) => (
                  <div key={key} className="space-y-1">
                    <Label className="text-xs">{label}</Label>
                    <Input
                      type={type}
                      value={form[key as keyof ChinaPurchase] as string}
                      onChange={e => update(key as keyof ChinaPurchase, type === 'number' ? parseFloat(e.target.value) || 0 : e.target.value)}
                      className="h-8 text-sm"
                    />
                  </div>
                ))}
                <div className="col-span-2 rounded-md bg-muted p-3">
                  <p className="text-xs text-muted-foreground">Auto-calculated Landed Cost</p>
                  <p className="text-lg font-bold text-primary">{formatINR(preview)}</p>
                  <p className="text-xs text-muted-foreground">
                    = (${form.usd_paid} × {form.usd_inr_rate}) + ₹{form.freight} freight + ₹{form.customs} customs
                  </p>
                </div>
              </div>
              <Button onClick={add} className="w-full mt-2">Add Purchase</Button>
            </DialogContent>
          </Dialog>
        )}
      </div>
      {purchases.length > 0 && (
        <div className="rounded-md border overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="text-xs">Supplier</TableHead>
                <TableHead className="text-xs">Product</TableHead>
                <TableHead className="text-xs">Qty</TableHead>
                <TableHead className="text-xs">USD</TableHead>
                <TableHead className="text-xs">Rate</TableHead>
                <TableHead className="text-xs">Landed Cost</TableHead>
                {!readOnly && <TableHead className="w-8" />}
              </TableRow>
            </TableHeader>
            <TableBody>
              {purchases.map(p => (
                <TableRow key={p.id}>
                  <TableCell className="text-xs">{p.supplier_name}</TableCell>
                  <TableCell className="text-xs">{p.product}</TableCell>
                  <TableCell className="text-xs">{p.qty}</TableCell>
                  <TableCell className="text-xs">${p.usd_paid}</TableCell>
                  <TableCell className="text-xs">{p.usd_inr_rate}</TableCell>
                  <TableCell className="text-xs font-medium">{formatINR(p.landed_cost ?? calcLandedCost(p))}</TableCell>
                  {!readOnly && (
                    <TableCell>
                      <Button variant="ghost" size="icon" className="h-6 w-6" onClick={() => remove(p.id)}>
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
      {purchases.length === 0 && (
        <div className="text-center py-6 text-sm text-muted-foreground border rounded-md border-dashed">
          No purchases added yet
        </div>
      )}
    </div>
  )
}
