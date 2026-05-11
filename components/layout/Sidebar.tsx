// components/layout/Sidebar.tsx
'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { LayoutDashboard, ArrowLeftRight, TrendingUp, Settings } from 'lucide-react'
import { cn } from '@/lib/utils'

const navItems = [
  { href: '/dashboard', label: 'Overview', icon: LayoutDashboard },
  { href: '/transactions', label: 'Money In & Out', icon: ArrowLeftRight },
  { href: '/networth', label: 'Net Worth', icon: TrendingUp },
  { href: '/settings', label: 'Settings', icon: Settings },
]

export function Sidebar() {
  const pathname = usePathname()

  return (
    <aside className="hidden lg:flex flex-col fixed inset-y-0 left-0 w-72 bg-charcoal-950 border-r border-charcoal-800 z-50">
      {/* Logo */}
      <div className="flex items-center gap-3 px-6 py-8 border-b border-charcoal-800">
        <div className="w-9 h-9 rounded-xl bg-gold-gradient flex items-center justify-center shadow-gold">
          <span className="text-charcoal-900 font-bold text-sm">W</span>
        </div>
        <div>
          <div className="font-display text-lg font-semibold leading-tight">The Wealth</div>
          <div className="text-xs text-charcoal-400 tracking-widest uppercase">Dashboard</div>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-4 py-6 space-y-1">
        <div className="text-xs text-charcoal-500 font-medium tracking-widest uppercase px-4 mb-4">Navigation</div>
        {navItems.map(({ href, label, icon: Icon }) => (
          <Link
            key={href}
            href={href}
            className={cn(
              'sidebar-link',
              pathname === href && 'active'
            )}
          >
            <Icon className="w-4 h-4" />
            {label}
          </Link>
        ))}
      </nav>

      {/* Bottom decoration */}
      <div className="px-6 py-6 border-t border-charcoal-800">
        <div className="text-xs text-charcoal-500 text-center">
          <span className="gold-text font-medium">Build. Save. Grow.</span>
        </div>
      </div>
    </aside>
  )
}
