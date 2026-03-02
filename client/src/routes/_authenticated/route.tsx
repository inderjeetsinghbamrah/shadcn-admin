import { createFileRoute, useNavigate } from '@tanstack/react-router'
import { useAuth } from '@clerk/clerk-react'
import { useEffect } from 'react'
import { AuthenticatedLayout } from '@/components/layout/authenticated-layout'
import { useUserContext } from '@/context/user-context.tsx'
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
      if (forcePassword) return
      if (forceProfile) return
    }
  }, [isClerkLoaded, isSignedIn, isUserLoading, forcePassword, forceProfile, navigate])

  if (!isClerkLoaded || isUserLoading) {
    return (
      <div className='flex h-svh items-center justify-center'>
        <div className='flex flex-col items-center gap-2'>
          <Loader2 className='size-8 animate-spin text-primary' />
          <span className='text-sm text-muted-foreground'>
            Loading user profile...
          </span>
        </div>
      </div>
    )
  }

  if (!isSignedIn) return null

  if (!role) {
    return (
      <AuthenticatedLayout>
        <div className='flex h-full flex-col items-center justify-center gap-4 p-8 text-center'>
          <ShieldAlert className='size-12 text-destructive' />
          <h1 className='text-2xl font-bold'>No Role Assigned</h1>
          <p className='text-muted-foreground'>
            Your account does not have an assigned role.
          </p>
        </div>
      </AuthenticatedLayout>
    )
  }

  return <AuthenticatedLayout />
}