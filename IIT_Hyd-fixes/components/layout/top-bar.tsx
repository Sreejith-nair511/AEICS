'use client'

import { Search, Bell, LogOut, Settings, Moon, Sun, Wallet } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Badge } from '@/components/ui/badge'
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar'
import { useTheme } from '@/hooks/use-theme'
import { LanguageSwitcher } from './language-switcher'
import { useUser, useClerk } from '@clerk/nextjs'
import { useRouter } from 'next/navigation'
import { getRoleLabel } from '@/lib/auth/roles'

export function TopBar() {
  const { theme, toggleTheme, mounted } = useTheme()
  const { user, isLoaded } = useUser()
  const { signOut } = useClerk()
  const router = useRouter()

  // Get user metadata
  const metadata = user?.publicMetadata as any
  const role = metadata?.role
  const organizationName = metadata?.organizationName

  // Generate initials for avatar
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

  const handleSettings = () => {
    router.push('/settings')
  }

  return (
    <header className="bg-card border-b border-border px-4 md:px-6 py-2 flex items-center justify-between gap-2 md:gap-4">
      {/* Left: Search */}
      <div className="flex-1 min-w-0 max-w-xs">
        <div className="relative hidden sm:block">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-3 h-3 text-muted-foreground" />
          <Input
            placeholder="Search..."
            className="pl-9 h-8 bg-secondary border-secondary text-xs rounded-sm"
          />
        </div>
        <Button variant="ghost" size="sm" className="sm:hidden">
          <Search className="w-4 h-4" />
        </Button>
      </div>

      {/* Right: Notifications and Menu */}
      <div className="flex items-center gap-1 md:gap-2">
        {/* Embedded Finance Quick Access */}
        <Button 
          variant="outline" 
          size="sm" 
          className="hidden lg:flex items-center gap-2 h-8 text-xs"
          onClick={() => router.push('/embedded-finance')}
        >
          <Wallet className="w-3.5 h-3.5" />
          <span>Markets</span>
        </Button>

        {/* Portfolio Health Badge */}
        <div className="hidden lg:flex items-center gap-2 px-3 py-1.5 bg-secondary rounded-sm border border-border text-xs">
          <span className="text-muted-foreground">Portfolio:</span>
          <span className="font-semibold text-foreground">A- / 2.3%</span>
        </div>

        {/* Language Switcher */}
        <LanguageSwitcher />

        {/* Theme Toggle */}
        {mounted && (
          <Button
            variant="ghost"
            size="sm"
            onClick={toggleTheme}
            className="h-8 w-8 p-0"
            aria-label="Toggle theme"
          >
            {theme === 'light' ? (
              <Moon className="w-3.5 h-3.5" />
            ) : (
              <Sun className="w-3.5 h-3.5" />
            )}
          </Button>
        )}

        {/* Notification Bell */}
        <Button variant="ghost" size="sm" className="relative h-8 w-8 p-0">
          <Bell className="w-3.5 h-3.5" />
          <span className="absolute top-0.5 right-0.5 w-1.5 h-1.5 bg-destructive rounded-full" />
        </Button>

        {/* User Menu */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="sm" className="rounded-sm h-8 w-8 p-0">
              <Avatar className="w-6 h-6">
                <AvatarImage src={user?.imageUrl} />
                <AvatarFallback className="text-[10px]">{getInitials()}</AvatarFallback>
              </Avatar>
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-56">
            {isLoaded && user ? (
              <>
                <DropdownMenuLabel className="font-normal">
                  <div className="flex flex-col space-y-1">
                    <p className="text-xs font-medium text-foreground">
                      {user.firstName} {user.lastName}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {user.emailAddresses[0]?.emailAddress}
                    </p>
                    {role && (
                      <Badge variant="outline" className="w-fit text-[10px] mt-1">
                        {getRoleLabel(role)}
                      </Badge>
                    )}
                    {organizationName && (
                      <p className="text-[10px] text-muted-foreground mt-1">
                        {organizationName}
                      </p>
                    )}
                  </div>
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem className="text-xs" onClick={handleSettings}>
                  <Settings className="w-3 h-3 mr-2" />
                  Settings
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem className="text-xs text-destructive" onClick={handleSignOut}>
                  <LogOut className="w-3 h-3 mr-2" />
                  Sign Out
                </DropdownMenuItem>
              </>
            ) : (
              <div className="px-2 py-1.5">
                <p className="text-xs text-muted-foreground">Loading...</p>
              </div>
            )}
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  )
}
