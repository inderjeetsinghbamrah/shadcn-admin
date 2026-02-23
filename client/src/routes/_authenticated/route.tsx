import { createFileRoute, useNavigate } from '@tanstack/react-router'
import { useAuth } from '@clerk/clerk-react'
import { useEffect } from 'react'
import { AuthenticatedLayout } from '@/components/layout/authenticated-layout'
import { useUserContext } from '@/admin/lib/user-context'
import { ACCESS } from '@/admin/lib/access-policy'
import { ShieldAlert, Loader2 } from 'lucide-react'

export const Route = createFileRoute('/_authenticated')({
  component: AuthGuard,
})

function AuthGuard() {
  const { isLoaded: isClerkLoaded, isSignedIn } = useAuth()
  const { role, loading: isUserLoading, forcePassword, forceProfile } = useUserContext()
  const navigate = useNavigate()

  useEffect(() => {
    if (isClerkLoaded && !isSignedIn) {
      navigate({ to: '/clerk/sign-in', replace: true })
      return
    }

    if (!isUserLoading && isSignedIn) {
      if (forcePassword) {
        // navigate({ to: '/admin/change-password', replace: true })
        return
      }
      if (forceProfile) {
        // navigate({ to: '/complete-profile', replace: true })
        return
      }

      // If they are an INSTITUTE_ADMIN and on the root of authenticated, ensure they stay/go to dashboard
      // Note: The dashboard is at /_authenticated/ so this might be redundant if they are already here.
      // But we check the access policy.
      const hasAccess = role && (ACCESS.ADMIN_AREA.includes(role) || ACCESS.INSTITUTE_PORTAL.includes(role))
      
      if (!hasAccess && role !== null) {
        // If they have a role but it's not allowed in ADMIN_AREA or INSTITUTE_PORTAL
        // we might want to redirect them elsewhere or show unauthorized.
      }
    }
  }, [isClerkLoaded, isSignedIn, isUserLoading, role, forcePassword, forceProfile, navigate])

  if (!isClerkLoaded || isUserLoading) {
    return (
      <div className='flex h-svh items-center justify-center'>
        <div className='flex flex-col items-center gap-2'>
          <Loader2 className='size-8 animate-spin text-primary' />
          <span className='text-sm text-muted-foreground'>Loading user profile...</span>
        </div>
      </div>
    )
  }

  if (!isSignedIn) return null

  const isAllowed = role && (ACCESS.ADMIN_AREA.includes(role) || ACCESS.INSTITUTE_PORTAL.includes(role))

  if (!isAllowed) {
    return (
      <AuthenticatedLayout>
        <div className='flex h-full flex-col items-center justify-center gap-4 p-8 text-center'>
          <div className='rounded-full bg-destructive/10 p-4'>
            <ShieldAlert className='size-12 text-destructive' />
          </div>
          <div className='max-w-md space-y-2'>
            <h1 className='text-3xl font-bold tracking-tight'>Access Denied</h1>
            <p className='text-muted-foreground'>
              You are signed in as a <strong>{role || 'user without a role'}</strong>. 
              Unfortunately, your account doesn't have the necessary permissions to access the admin dashboard.
            </p>
          </div>
          <div className='flex gap-4'>
            <button
              onClick={() => window.history.back()}
              className='rounded-md border border-input bg-background px-4 py-2 text-sm font-medium ring-offset-background transition-colors hover:bg-accent hover:text-accent-foreground'
            >
              Go Back
            </button>
            <button
              onClick={() => window.location.href = '/clerk/sign-in'}
              className='rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90'
            >
              Switch Account
            </button>
          </div>
        </div>
      </AuthenticatedLayout>
    )
  }

  return <AuthenticatedLayout />
}
