'use client'
export const dynamic = 'force-dynamic'
import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { useAuth } from '@/hooks/useAuth'
import { AppShell } from '@/components/AppShell'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Badge } from '@/components/ui/badge'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { createClient } from '@/lib/supabase'
import { BUSINESSES, ROLES } from '@/lib/constants'
import { toast } from 'sonner'
import { Loader2, UserCog, Edit2 } from 'lucide-react'
import type { Profile, Role, BusinessId } from '@/lib/types'

export default function UsersPage() {
  const { profile, loading: authLoading } = useAuth()
  const [users, setUsers] = useState<Profile[]>([])
  const [loading, setLoading] = useState(true)
  const [editUser, setEditUser] = useState<Profile | null>(null)
  const [editRole, setEditRole] = useState<Role>('accountant')
  const [editBiz, setEditBiz] = useState<BusinessId | ''>('')
  const [saving, setSaving] = useState(false)
  const router = useRouter()
  const supabase = createClient()

  useEffect(() => {
    if (!authLoading && !profile) router.push('/login')
    if (!authLoading && profile && profile.role !== 'super_admin') router.push('/dashboard')
  }, [authLoading, profile])

  useEffect(() => { if (profile?.role === 'super_admin') fetchUsers() }, [profile])

  const fetchUsers = async () => {
    setLoading(true)
    const { data } = await supabase.from('profiles').select('*').order('full_name')
    setUsers(data ?? [])
    setLoading(false)
  }

  const openEdit = (u: Profile) => {
    setEditUser(u)
    setEditRole(u.role ?? 'accountant')
    setEditBiz(u.assigned_business ?? '')
  }

  const saveRole = async () => {
    if (!editUser) return
    setSaving(true)
    const needsBiz = editRole === 'accountant' || editRole === 'investor'
    const { error } = await supabase.from('profiles').update({
      role: editRole,
      assigned_business: needsBiz ? (editBiz || null) : null,
    }).eq('id', editUser.id)
    if (error) toast.error('Failed to update')
    else { toast.success('Role updated!'); setEditUser(null); fetchUsers() }
    setSaving(false)
  }

  const roleColors: Record<Role, string> = {
    super_admin: 'bg-purple-100 text-purple-800 border-purple-200',
    accountant: 'bg-blue-100 text-blue-800 border-blue-200',
    investor: 'bg-green-100 text-green-800 border-green-200',
    business_partner: 'bg-amber-100 text-amber-800 border-amber-200',
  }

  if (authLoading || !profile) return <div className="min-h-screen flex items-center justify-center"><Loader2 className="h-8 w-8 animate-spin" /></div>

  return (
    <AppShell>
      <div className="p-4 md:p-6 space-y-5 max-w-4xl mx-auto">
        <div>
          <h1 className="text-lg font-bold flex items-center gap-2"><UserCog className="h-5 w-5" /> User Management</h1>
          <p className="text-sm text-muted-foreground">Assign roles and business access to team members</p>
        </div>

        {/* Single dialog — rendered once outside the table */}
        <Dialog open={!!editUser} onOpenChange={open => !open && setEditUser(null)}>
          <DialogContent className="max-w-sm">
            <DialogHeader>
              <DialogTitle>Edit Role — {editUser?.full_name}</DialogTitle>
            </DialogHeader>
            <div className="space-y-4 mt-2">
              <div className="space-y-1.5">
                <Label className="text-xs">Role</Label>
                <Select value={editRole} onValueChange={v => setEditRole(v as Role)}>
                  <SelectTrigger className="h-9 text-sm"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {Object.entries(ROLES).map(([k, v]) => (
                      <SelectItem key={k} value={k}>{v}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              {(editRole === 'accountant' || editRole === 'investor') && (
                <div className="space-y-1.5">
                  <Label className="text-xs">Assigned Business</Label>
                  <Select value={editBiz} onValueChange={v => setEditBiz(v as BusinessId)}>
                    <SelectTrigger className="h-9 text-sm"><SelectValue placeholder="Select business..." /></SelectTrigger>
                    <SelectContent>
                      {BUSINESSES.map(b => (
                        <SelectItem key={b.id} value={b.id}>{b.name}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              )}
              <div className="rounded-md bg-muted p-3 text-xs text-muted-foreground">
                <p className="font-medium text-foreground mb-1">Access preview:</p>
                {editRole === 'super_admin' && 'All businesses + loan tracker + user management'}
                {editRole === 'accountant' && 'Assigned business only — full data entry, no withdrawals'}
                {editRole === 'investor' && 'Assigned business — revenue & profit only (read-only)'}
                {editRole === 'business_partner' && 'All businesses — revenue & profit (read-only)'}
              </div>
              <Button onClick={saveRole} disabled={saving} className="w-full gap-2">
                {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
                Save Changes
              </Button>
            </div>
          </DialogContent>
        </Dialog>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm">All Users ({users.length})</CardTitle>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="flex justify-center py-8"><Loader2 className="h-6 w-6 animate-spin" /></div>
            ) : (
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="text-xs">User</TableHead>
                      <TableHead className="text-xs">Role</TableHead>
                      <TableHead className="text-xs">Business</TableHead>
                      <TableHead className="text-xs">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {users.map(u => {
                      const biz = BUSINESSES.find(b => b.id === u.assigned_business)
                      return (
                        <TableRow key={u.id}>
                          <TableCell>
                            <div className="flex items-center gap-2">
                              <Avatar className="h-7 w-7">
                                <AvatarFallback className="text-xs bg-primary/10 text-primary">
                                  {u.full_name?.charAt(0) ?? '?'}
                                </AvatarFallback>
                              </Avatar>
                              <div>
                                <p className="text-xs font-medium">{u.full_name}</p>
                                <p className="text-xs text-muted-foreground">{u.email}</p>
                              </div>
                            </div>
                          </TableCell>
                          <TableCell>
                            <Badge variant="outline" className={`text-xs ${u.role ? roleColors[u.role] : 'bg-slate-800 text-slate-400 border-slate-600'}`}>
                              {u.role ? ROLES[u.role] : 'Unassigned'}
                            </Badge>
                          </TableCell>
                          <TableCell className="text-xs text-muted-foreground">
                            {biz ? biz.name : '—'}
                          </TableCell>
                          <TableCell>
                            <Button
                              variant="outline"
                              size="sm"
                              className="h-7 gap-1.5 text-xs border-cyan-500/40 text-cyan-400 hover:bg-cyan-500/10 hover:text-cyan-300"
                              onClick={() => openEdit(u)}
                            >
                              <Edit2 className="h-3 w-3" />
                              Edit Role
                            </Button>
                          </TableCell>
                        </TableRow>
                      )
                    })}
                  </TableBody>
                </Table>
              </div>
            )}
            {!loading && users.length === 0 && (
              <div className="text-center py-8 text-sm text-muted-foreground">No users found</div>
            )}
          </CardContent>
        </Card>

        <Card className="bg-muted/50">
          <CardContent className="pt-4 pb-4">
            <p className="text-xs text-muted-foreground">
              <span className="font-medium text-foreground">New users</span> sign up at <code className="bg-background px-1 rounded">/signup</code> and will appear here once registered. Assign their role and business access to grant them entry.
            </p>
          </CardContent>
        </Card>
      </div>
    </AppShell>
  )
}
