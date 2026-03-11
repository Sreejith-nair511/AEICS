'use client'

import { useUser, useClerk } from '@clerk/nextjs'
import { useRouter } from 'next/navigation'
import { Bell, LogOut, Settings } from 'lucide-react'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Button } from '@/components/ui/button'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { getRoleLabel } from '@/lib/auth/roles'

export function InstitutionalTopBar() {
  const { user } = useUser()
  const { signOut } = useClerk()
  const router = useRouter()

  const metadata = user?.publicMetadata as any
  const role = metadata?.role
  const organizationName = metadata?.organizationName

  const getInitials = () => {
    if (!user) return 'U'
    const first = user.firstName?.[0] || ''
    const last = user.lastName?.[0] || ''
    return (first + last).toUpperCase() || user.emailAddresses[0]?.emailAddress[0]?.toUpperCase() || 'U'
  }

  const handleSignOut = async () => {
    await signOut()
    router.push('/sign-in')
  }

  return (
    <header className="h-14 bg-slate-900/20 backdrop-blur-sm border-b border-slate-800/50 flex items-center justify-between px-6 relative z-10">
      {/* Left - System status */}
      <div className="flex items-center gap-6">
        <div className="flex items-center gap-2 text-xs">
          <div className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse" />
          <span className="text-slate-400 font-mono">SYSTEM OPERATIONAL</span>
        </div>
        
        {organizationName && (
          <div className="text-xs text-slate-500 font-mono">
            {organizationName}
          </div>
        )}
      </div>

      {/* Right - User controls */}
      <div className="flex items-center gap-3">
        {/* Portfolio health indicator */}
        <div className="hidden lg:flex items-center gap-2 px-3 py-1.5 bg-slate-800/30 border border-slate-800/50 rounded text-xs font-mono">
          <span className="text-slate-500">Portfolio:</span>
          <span className="text-slate-300">A- / 2.3%</span>
        </div>

        {/* Notifications */}
        <Button variant="ghost" size="sm" className="h-8 w-8 p-0 text-slate-400 hover:text-slate-300 relative">
          <Bell className="w-4 h-4" />
          <span className="absolute top-1 right-1 w-1.5 h-1.5 bg-red-500 rounded-full" />
        </Button>

        {/* User menu */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="sm" className="h-8 gap-2 px-2 hover:bg-slate-800/50">
              <Avatar className="w-6 h-6">
                <AvatarImage src={user?.imageUrl} />
                <AvatarFallback className="text-[10px] bg-slate-800 text-slate-300">
                  {getInitials()}
                </AvatarFallback>
              </Avatar>
              <span className="text-xs text-slate-300 hidden md:inline">
                {user?.firstName || 'User'}
              </span>
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-64 bg-slate-900 border-slate-800">
            <DropdownMenuLabel className="font-normal">
              <div className="flex flex-col space-y-2">
                <div className="text-sm text-slate-100 font-medium">
                  {user?.firstName} {user?.lastName}
                </div>
                <div className="text-xs text-slate-500 font-mono">
                  {user?.emailAddresses[0]?.emailAddress}
                </div>
                {role && (
                  <div className="inline-flex items-center gap-2 text-[10px] font-mono">
                    <div className="px-2 py-0.5 bg-slate-800 text-slate-400 rounded">
                      {getRoleLabel(role)}
                    </div>
                  </div>
                )}
              </div>
            </DropdownMenuLabel>
            <DropdownMenuSeparator className="bg-slate-800" />
            <DropdownMenuItem 
              onClick={() => router.push('/settings')}
              className="text-sm text-slate-300 hover:bg-slate-800"
            >
              <Settings className="w-4 h-4 mr-2" />
              Settings
            </DropdownMenuItem>
            <DropdownMenuSeparator className="bg-slate-800" />
            <DropdownMenuItem 
              onClick={handleSignOut}
              className="text-sm text-red-400 hover:bg-slate-800"
            >
              <LogOut className="w-4 h-4 mr-2" />
              Sign Out
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  )
}
