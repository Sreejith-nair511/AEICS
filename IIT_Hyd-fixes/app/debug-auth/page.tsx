import { auth, currentUser } from '@clerk/nextjs/server'

export default async function DebugAuthPage() {
  const { userId, sessionClaims } = await auth()
  const user = await currentUser()

  return (
    <div className="min-h-screen bg-slate-950 text-white p-8">
      <h1 className="text-2xl font-bold mb-6">Auth Debug Info</h1>
      
      <div className="space-y-6">
        <div className="bg-slate-900 p-4 rounded">
          <h2 className="text-lg font-semibold mb-2">User ID</h2>
          <pre className="text-sm text-slate-300">{userId || 'Not logged in'}</pre>
        </div>

        <div className="bg-slate-900 p-4 rounded">
          <h2 className="text-lg font-semibold mb-2">Session Claims (publicMetadata)</h2>
          <pre className="text-sm text-slate-300 overflow-auto">
            {JSON.stringify(sessionClaims?.publicMetadata, null, 2)}
          </pre>
        </div>

        <div className="bg-slate-900 p-4 rounded">
          <h2 className="text-lg font-semibold mb-2">Full User Object</h2>
          <pre className="text-sm text-slate-300 overflow-auto max-h-96">
            {JSON.stringify(user, null, 2)}
          </pre>
        </div>

        <div className="bg-slate-900 p-4 rounded">
          <h2 className="text-lg font-semibold mb-2">What Middleware Sees</h2>
          <pre className="text-sm text-slate-300">
            {JSON.stringify({
              role: (sessionClaims?.publicMetadata as any)?.role,
              organizationId: (sessionClaims?.publicMetadata as any)?.organizationId,
              hasRole: !!(sessionClaims?.publicMetadata as any)?.role,
              hasOrgId: !!(sessionClaims?.publicMetadata as any)?.organizationId,
            }, null, 2)}
          </pre>
        </div>
      </div>

      <div className="mt-8">
        <a href="/" className="text-blue-400 hover:text-blue-300">← Back to Home</a>
      </div>
    </div>
  )
}
