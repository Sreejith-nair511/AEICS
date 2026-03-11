'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { cn } from '@/lib/utils'
import {
  LayoutDashboard,
  Users,
  TrendingUp,
  Zap,
  Briefcase,
  BarChart3,
  FileText,
  Settings,
  Menu,
  X,
  Wallet,
} from 'lucide-react'
import { useState } from 'react'
import { Button } from '@/components/ui/button'

const navigationItems = [
  { label: 'Dashboard', href: '/', icon: LayoutDashboard },
  { label: 'Borrowers', href: '/borrowers', icon: Users },
  { label: 'New Underwriting', href: '/underwriting', icon: Zap },
  { label: 'Risk Analytics', href: '/analytics', icon: TrendingUp },
  { label: 'Stress Testing', href: '/stress-testing', icon: Briefcase },
  { label: 'Portfolio View', href: '/portfolio', icon: BarChart3 },
  { label: 'CAM Reports', href: '/cam-reports', icon: FileText },
  { label: 'Embedded Finance', href: '/embedded-finance', icon: Wallet },
  { label: 'Settings', href: '/settings', icon: Settings },
]

export function AppSidebar() {
  const pathname = usePathname()
  const [isOpen, setIsOpen] = useState(false)

  return (
    <>
      {/* Mobile menu button */}
      <Button
        variant="ghost"
        size="icon"
        className="md:hidden fixed top-4 left-4 z-50"
        onClick={() => setIsOpen(!isOpen)}
      >
        {isOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
      </Button>

      {/* Mobile overlay */}
      {isOpen && (
        <div
          className="md:hidden fixed inset-0 bg-black/50 z-30"
          onClick={() => setIsOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={cn(
          'fixed md:static w-64 h-screen bg-sidebar border-r border-sidebar-border flex flex-col transition-all duration-300 z-40',
          'md:flex',
          isOpen ? 'left-0' : '-left-64'
        )}
      >
        {/* Logo */}
        <div className="px-4 py-3 border-b border-sidebar-border space-y-2">
          <div className="flex items-center gap-2.5">
            <div className="w-7 h-7 rounded-sm bg-sidebar-primary flex items-center justify-center flex-shrink-0">
              <span className="text-sidebar-primary-foreground font-bold text-xs">A</span>
            </div>
            <div className="flex flex-col min-w-0">
              <span className="font-semibold text-sidebar-foreground text-xs">AEGIS</span>
              <span className="text-sidebar-accent-foreground text-xs opacity-60">Credit Intelligence</span>
            </div>
          </div>
        </div>

        {/* Navigation */}
        <nav className="flex-1 px-3 py-3 space-y-0 overflow-y-auto">
          {navigationItems.map((item) => {
            const isActive = pathname === item.href
            const Icon = item.icon
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setIsOpen(false)}
                className={cn(
                  'flex items-center gap-3 px-3 py-2 transition-all duration-150 group relative text-xs font-normal',
                  isActive
                    ? 'text-sidebar-accent-foreground bg-sidebar-accent/10'
                    : 'text-sidebar-foreground hover:text-sidebar-accent-foreground hover:bg-sidebar-accent/5'
                )}
              >
                {isActive && (
                  <div className="absolute left-0 top-0 bottom-0 w-0.5 bg-sidebar-primary" />
                )}
                <Icon className={cn('w-3.5 h-3.5 flex-shrink-0', isActive && 'ml-0.5')} />
                <span className="truncate">{item.label}</span>
              </Link>
            )
          })}
        </nav>

        {/* Footer */}
        <div className="px-4 py-3 border-t border-sidebar-border space-y-1">
          <div className="text-xs text-sidebar-accent-foreground opacity-50">
            Portfolio Status
          </div>
          <div className="text-xs text-sidebar-foreground font-semibold">
            $302.4M Exposure
          </div>
        </div>
      </aside>
    </>
  )
}
