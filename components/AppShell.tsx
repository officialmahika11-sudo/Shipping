'use client'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useState } from 'react'
import { useAuth } from '@/hooks/useAuth'
import { BUSINESSES, ROLES } from '@/lib/constants'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Separator } from '@/components/ui/separator'
import { Sheet, SheetContent } from '@/components/ui/sheet'
import {
  LayoutDashboard, Building2, Users,
  LogOut, Menu, ChevronRight, Landmark, UserCircle,
} from 'lucide-react'

interface NavItem {
  href: string
  label: string
  icon: React.ReactNode
  roles: string[] | 'all'
}

const navItems: NavItem[] = [
  { href: '/dashboard', label: 'Dashboard', icon: <LayoutDashboard className="h-4 w-4" />, roles: ['super_admin', 'accountant', 'investor', 'business_partner'] },
  { href: '/businesses/weavetech', label: 'Laxmi Weavetech', icon: <Building2 className="h-4 w-4" />, roles: ['super_admin', 'accountant', 'business_partner'] },
  { href: '/businesses/fashion', label: 'Fashion & Enterprise', icon: <Building2 className="h-4 w-4" />, roles: ['super_admin', 'accountant', 'business_partner'] },
  { href: '/businesses/donzel', label: 'Donzel Cafe', icon: <Building2 className="h-4 w-4" />, roles: ['super_admin', 'accountant', 'business_partner'] },
  { href: '/businesses/kidzee', label: 'Kidzee', icon: <Building2 className="h-4 w-4" />, roles: ['super_admin', 'accountant', 'business_partner'] },
  { href: '/businesses/laxmi-import', label: 'Laxmi Import', icon: <Building2 className="h-4 w-4" />, roles: ['super_admin', 'accountant', 'business_partner'] },
  { href: '/loan-tracker', label: 'Loan Tracker', icon: <Landmark className="h-4 w-4" />, roles: ['super_admin'] },
  { href: '/users', label: 'User Management', icon: <Users className="h-4 w-4" />, roles: ['super_admin'] },
  { href: '/profile', label: 'My Profile', icon: <UserCircle className="h-4 w-4" />, roles: 'all' },
]

function NavContent({ onClose }: { onClose?: () => void }) {
  const pathname = usePathname()
  const { profile, signOut } = useAuth()

  if (!profile) return null

  const visible = navItems.filter(item => {
    if (item.roles === 'all') return true
    if (!item.roles.includes(profile.role)) return false
    if (['accountant', 'investor'].includes(profile.role) && profile.assigned_business) {
      const bid = profile.assigned_business.replace('_', '-')
      if (item.href.startsWith('/businesses/') && !item.href.endsWith(bid)) return false
    }
    return true
  })

  const roleName = profile.role ? (ROLES[profile.role] ?? profile.role) : 'Unassigned'

  return (
    <div className="flex flex-col h-full bg-slate-950">
      {/* Logo */}
      <div className="p-4 flex items-center gap-3">
        <div className="h-8 w-8 rounded-full bg-gradient-to-br from-cyan-400 to-blue-600 flex items-center justify-center shrink-0">
          <span className="text-white font-bold text-sm">L</span>
        </div>
        <div>
          <p className="font-semibold text-sm text-white">Laxmi Group</p>
          <p className="text-xs text-slate-500">Business Suite</p>
        </div>
      </div>
      <Separator className="bg-slate-800" />

      {/* Nav links */}
      <nav className="flex-1 p-3 space-y-0.5 overflow-y-auto">
        {visible.map(item => {
          const active = pathname === item.href || pathname.startsWith(item.href + '/')
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={onClose}
              className={cn(
                'flex items-center gap-3 rounded-lg px-3 py-2 text-sm transition-all',
                active
                  ? 'bg-cyan-500/15 text-cyan-400 border border-cyan-500/25'
                  : 'text-slate-400 hover:text-white hover:bg-slate-800/70 border border-transparent'
              )}
            >
              <span className={cn(active ? 'text-cyan-400' : 'text-slate-500')}>{item.icon}</span>
              <span className="flex-1 font-medium">{item.label}</span>
              {active && <ChevronRight className="h-3 w-3 text-cyan-500/60" />}
            </Link>
          )
        })}
      </nav>

      <Separator className="bg-slate-800" />

      {/* User section */}
      <div className="p-3 space-y-1">
        <Link
          href="/profile"
          onClick={onClose}
          className="flex items-center gap-3 px-3 py-2 rounded-lg bg-slate-800/60 hover:bg-slate-800 transition-colors border border-slate-700/50 w-full"
        >
          <Avatar className="h-7 w-7 shrink-0">
            <AvatarFallback className="text-xs bg-cyan-500/20 text-cyan-400 font-bold">
              {profile.full_name?.charAt(0)?.toUpperCase() ?? 'U'}
            </AvatarFallback>
          </Avatar>
          <div className="flex-1 min-w-0">
            <p className="text-xs font-medium text-white truncate">{profile.full_name}</p>
            <p className="text-xs text-cyan-500 truncate">{roleName}</p>
          </div>
          <UserCircle className="h-3.5 w-3.5 text-slate-500 shrink-0" />
        </Link>
        <Button
          variant="ghost"
          size="sm"
          className="w-full justify-start text-red-400 hover:text-red-300 hover:bg-red-500/10 gap-2"
          onClick={signOut}
        >
          <LogOut className="h-4 w-4" />
          Sign out
        </Button>
      </div>
    </div>
  )
}

export function AppShell({ children }: { children: React.ReactNode }) {
  const [open, setOpen] = useState(false)

  return (
    <div className="flex min-h-screen bg-slate-950">
      {/* Desktop sidebar */}
      <aside className="hidden md:flex w-60 flex-col border-r border-slate-800 bg-slate-950">
        <NavContent />
      </aside>

      {/* Mobile */}
      <div className="flex flex-1 flex-col">
        <header className="md:hidden flex items-center gap-3 border-b border-slate-800 px-4 h-14 bg-slate-950">
          <Button variant="ghost" size="icon" className="text-slate-400 hover:text-white" onClick={() => setOpen(true)}>
            <Menu className="h-5 w-5" />
          </Button>
          <Sheet open={open} onOpenChange={setOpen}>
            <SheetContent side="left" className="p-0 w-60 bg-slate-950 border-slate-800">
              <NavContent onClose={() => setOpen(false)} />
            </SheetContent>
          </Sheet>
          <div className="flex items-center gap-2">
            <div className="h-6 w-6 rounded bg-gradient-to-br from-cyan-400 to-blue-600 flex items-center justify-center">
              <span className="text-white font-bold text-xs">L</span>
            </div>
            <span className="font-semibold text-sm text-white">Laxmi Group</span>
          </div>
        </header>
        <main className="flex-1 overflow-y-auto relative bg-slate-950">
          {/* Lamp glow */}
          <div className="pointer-events-none absolute inset-x-0 top-0 h-48 overflow-hidden z-0">
            <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-cyan-500/50 to-transparent" />
            <div className="absolute left-1/2 -translate-x-1/2 -top-8 h-40 w-[32rem] bg-cyan-500/[0.07] blur-3xl rounded-full" />
          </div>
          <div className="relative z-10">
            {children}
          </div>
        </main>
      </div>
    </div>
  )
}
