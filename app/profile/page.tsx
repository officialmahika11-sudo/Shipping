'use client'
export const dynamic = 'force-dynamic'
import { useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { useAuth } from '@/hooks/useAuth'
import { AppShell } from '@/components/AppShell'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import { BUSINESSES, ROLES } from '@/lib/constants'
import { Loader2, UserCircle, Mail, Shield, Building2, LogOut, CalendarDays } from 'lucide-react'

const roleDescriptions: Record<string, string> = {
  super_admin: 'Full access — all businesses, loan tracker, and user management.',
  accountant: 'Assigned business only — full data entry access, no personal withdrawals visible.',
  investor: 'Assigned business — revenue & profit figures only (read-only).',
  business_partner: 'All businesses — revenue & profit overview (read-only).',
}

const roleBadgeColors: Record<string, string> = {
  super_admin: 'bg-purple-500/15 text-purple-300 border-purple-500/30',
  accountant: 'bg-blue-500/15 text-blue-300 border-blue-500/30',
  investor: 'bg-green-500/15 text-green-300 border-green-500/30',
  business_partner: 'bg-amber-500/15 text-amber-300 border-amber-500/30',
}

export default function ProfilePage() {
  const { profile, user, loading, signOut } = useAuth()
  const router = useRouter()

  useEffect(() => {
    if (!loading && !profile) router.push('/login')
  }, [loading, profile])

  if (loading || !profile) return (
    <div className="min-h-screen flex items-center justify-center bg-slate-950">
      <Loader2 className="h-8 w-8 animate-spin text-cyan-500" />
    </div>
  )

  const roleName = profile.role ? (ROLES[profile.role] ?? profile.role) : 'Unassigned'
  const roleDesc = profile.role ? roleDescriptions[profile.role] : 'No role assigned yet. Contact the Super Admin to get access.'
  const assignedBiz = BUSINESSES.find(b => b.id === profile.assigned_business)
  const joinedAt = user?.created_at ? new Date(user.created_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' }) : null

  return (
    <AppShell>
      <div className="p-4 md:p-6 space-y-5 max-w-2xl mx-auto">
        <div>
          <h1 className="text-lg font-bold text-white flex items-center gap-2">
            <UserCircle className="h-5 w-5 text-cyan-400" /> My Profile
          </h1>
          <p className="text-sm text-slate-400">Your account details and access level</p>
        </div>

        {/* Identity card */}
        <Card className="bg-slate-900 border-slate-700">
          <CardContent className="pt-6">
            <div className="flex items-center gap-4">
              <Avatar className="h-16 w-16">
                <AvatarFallback className="text-2xl font-bold bg-gradient-to-br from-cyan-500/30 to-blue-600/30 text-cyan-300 border border-cyan-500/20">
                  {profile.full_name?.charAt(0)?.toUpperCase() ?? 'U'}
                </AvatarFallback>
              </Avatar>
              <div className="flex-1 min-w-0">
                <h2 className="text-xl font-bold text-white">{profile.full_name ?? 'No name set'}</h2>
                <div className="flex items-center gap-1.5 mt-1 text-slate-400 text-sm">
                  <Mail className="h-3.5 w-3.5" />
                  <span>{profile.email ?? user?.email}</span>
                </div>
                {joinedAt && (
                  <div className="flex items-center gap-1.5 mt-1 text-slate-500 text-xs">
                    <CalendarDays className="h-3 w-3" />
                    <span>Joined {joinedAt}</span>
                  </div>
                )}
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Role & access */}
        <Card className="bg-slate-900 border-slate-700">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm text-slate-300 flex items-center gap-2">
              <Shield className="h-4 w-4 text-cyan-400" /> Role & Access
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex items-center gap-3">
              <span className="text-sm text-slate-400 w-24 shrink-0">Current role</span>
              <Badge
                variant="outline"
                className={`text-sm px-3 py-1 font-medium ${profile.role ? roleBadgeColors[profile.role] : 'bg-slate-800 text-slate-400 border-slate-600'}`}
              >
                {roleName}
              </Badge>
            </div>
            <div className="rounded-lg bg-slate-800/60 border border-slate-700 p-3">
              <p className="text-xs text-slate-400 leading-relaxed">{roleDesc}</p>
            </div>
            {assignedBiz && (
              <div className="flex items-center gap-3">
                <span className="text-sm text-slate-400 w-24 shrink-0">Business</span>
                <div className="flex items-center gap-2 text-sm text-white">
                  <Building2 className="h-3.5 w-3.5 text-cyan-400" />
                  {assignedBiz.name}
                </div>
              </div>
            )}
            {!profile.role && (
              <p className="text-xs text-amber-400 bg-amber-500/10 border border-amber-500/20 rounded-lg px-3 py-2">
                Your role has not been assigned yet. Ask the Super Admin to assign your role from the User Management page.
              </p>
            )}
          </CardContent>
        </Card>

        {/* Sign out */}
        <Button
          variant="outline"
          className="w-full border-red-500/30 text-red-400 hover:bg-red-500/10 hover:text-red-300 gap-2"
          onClick={signOut}
        >
          <LogOut className="h-4 w-4" />
          Sign out
        </Button>
      </div>
    </AppShell>
  )
}
