'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { 
  LayoutDashboard, 
  Building2, 
  FileText, 
  TrendingUp,
  Activity,
  Settings,
  BarChart3,
  Shield,
  BrainCircuit,
  Wallet
} from 'lucide-react'
import { cn } from '@/lib/utils'

const navigation = [
  {
    section: 'ANALYTICS',
    items: [
      { name: 'Dashboard',    href: '/',          icon: LayoutDashboard },
      { name: 'Portfolio',    href: '/portfolio', icon: BarChart3       },
      { name: 'Risk Matrix',  href: '/analytics', icon: Activity        },
    ]
  },
  {
    section: 'UNDERWRITING',
    items: [
      { name: 'Borrowers',       href: '/borrowers',     icon: Building2 },
      { name: 'New Assessment',  href: '/underwriting',  icon: Shield    },
      { name: 'CAM Reports',     href: '/cam-reports',   icon: FileText  },
      { name: 'Stress Testing',  href: '/stress-testing',icon: TrendingUp},
    ]
  },
  {
    section: 'ML MODELS',
    items: [
      { name: 'Live ML Models', href: '/ml-models', icon: BrainCircuit },
    ]
  },
  {
    section: 'MARKETS',
    items: [
      { name: 'Embedded Finance', href: '/embedded-finance', icon: Wallet },
    ]
  },
  {
    section: 'SYSTEM',
    items: [
      { name: 'Settings', href: '/settings', icon: Settings },
    ]
  }
]

export function InstitutionalSidebar() {
  const pathname = usePathname()

  return (
    <aside className="w-56 bg-slate-900/30 backdrop-blur-sm border-r border-slate-800/50 flex flex-col relative z-10">
      {/* Logo */}
      <div className="h-14 flex items-center px-5 border-b border-slate-800/50">
        <div className="flex items-center gap-2">
          <div className="w-6 h-6 bg-gradient-to-br from-slate-400 to-slate-600 rounded" />
          <span className="text-sm font-serif text-slate-100 tracking-tight">Aegis</span>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto py-6 px-3 space-y-8">
        {navigation.map((group) => (
          <div key={group.section}>
            <div className="px-3 mb-3">
              <div className="text-[10px] font-mono text-slate-600 tracking-widest">
                {group.section}
              </div>
            </div>
            <div className="space-y-0.5">
              {group.items.map((item) => {
                const isActive = pathname === item.href || pathname?.startsWith(item.href + '/')
                const Icon = item.icon
                
                return (
                  <Link
                    key={item.name}
                    href={item.href}
                    className={cn(
                      'flex items-center gap-3 px-3 py-2 text-sm transition-colors relative group',
                      isActive
                        ? 'text-slate-100'
                        : 'text-slate-500 hover:text-slate-300'
                    )}
                  >
                    {isActive && (
                      <div className="absolute left-0 top-1/2 -translate-y-1/2 w-0.5 h-4 bg-slate-100 rounded-r" />
                    )}
                    <Icon className="w-4 h-4 flex-shrink-0" />
                    <span className="font-medium">{item.name}</span>
                  </Link>
                )
              })}
            </div>
          </div>
        ))}
      </nav>

      {/* Footer */}
      <div className="p-4 border-t border-slate-800/50">
        <div className="text-[10px] font-mono text-slate-600 space-y-1">
          <div>Model v2.1.0</div>
          <div>RBI Compliant</div>
        </div>
      </div>
    </aside>
  )
}
