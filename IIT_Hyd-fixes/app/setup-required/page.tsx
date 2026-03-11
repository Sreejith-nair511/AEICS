import { AlertCircle } from 'lucide-react'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { SignOutButton } from '@clerk/nextjs'

export default function SetupRequiredPage() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background p-4">
      <Card className="max-w-md p-8 text-center space-y-6">
        <div className="flex justify-center">
          <AlertCircle className="w-16 h-16 text-yellow-500" />
        </div>
        
        <div className="space-y-2">
          <h1 className="text-2xl font-serif">Account Setup Required</h1>
          <p className="text-sm text-muted-foreground">
            Your account needs to be configured by an administrator before you can access the platform.
          </p>
        </div>

        <div className="bg-secondary/20 p-4 rounded text-left space-y-2">
          <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">
            Missing Configuration:
          </p>
          <ul className="text-sm space-y-1">
            <li>• User role assignment</li>
            <li>• Organization membership</li>
          </ul>
        </div>

        <div className="space-y-3">
          <p className="text-xs text-muted-foreground">
            Please contact your system administrator to complete your account setup.
          </p>
          
          <SignOutButton>
            <Button variant="outline" className="w-full">
              Sign Out
            </Button>
          </SignOutButton>
        </div>

        <div className="pt-4 border-t border-border">
          <p className="text-xs text-muted-foreground">
            Aegis Credit Intelligence • Institutional Platform
          </p>
        </div>
      </Card>
    </div>
  )
}
