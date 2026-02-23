import { QueryCache, QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { ReactNode, useMemo } from 'react'
import { ClerkProvider } from '@clerk/clerk-react'
import { ThemeProvider } from '@/context/theme-provider'
import { FontProvider } from '@/context/font-provider'
import { DirectionProvider } from '@/context/direction-provider'
import { UserProvider } from '@/admin/lib/user-context.tsx'
import { Toaster } from '@/components/ui/sonner'
import { AxiosError } from 'axios'
import { toast } from 'sonner'
import { handleServerError } from '@/lib/handle-server-error'
import { router } from '@/router'

// Import your Publishable Key
const PUBLISHABLE_KEY = import.meta.env.VITE_CLERK_PUBLISHABLE_KEY

export default function AppProviders({ children }: { children: ReactNode }) {
  const queryClient = useMemo(() => new QueryClient({
    defaultOptions: {
      queries: {
        retry: (failureCount, error) => {
          // eslint-disable-next-line no-console
          if (import.meta.env.DEV) console.log({ failureCount, error })

          if (failureCount >= 0 && import.meta.env.DEV) return false
          if (failureCount > 3 && import.meta.env.PROD) return false

          return !(
            error instanceof AxiosError &&
            [401, 403].includes(error.response?.status ?? 0)
          )
        },
        refetchOnWindowFocus: import.meta.env.PROD,
        staleTime: 10 * 1000, // 10s
      },
      mutations: {
        onError: (error) => {
          handleServerError(error)

          if (error instanceof AxiosError) {
            if (error.response?.status === 304) {
              toast.error('Content not modified!')
            }
          }
        },
      },
    },
    queryCache: new QueryCache({
      onError: (error) => {
        if (error instanceof AxiosError) {
          if (error.response?.status === 401) {
            toast.error('Session expired!')
            router.navigate({ to: '/clerk/sign-in' })
          }
          if (error.response?.status === 500) {
            toast.error('Internal Server Error!')
            // Only navigate to error page in production to avoid disrupting HMR in development
            if (import.meta.env.PROD) {
              router.navigate({ to: '/500' })
            }
          }
          if (error.response?.status === 403) {
            // router.navigate("/forbidden", { replace: true });
          }
        }
      },
    }),
  }), [])

  // Update router context with queryClient
  useMemo(() => {
    router.update({
      context: { queryClient }
    })
  }, [queryClient])

  return (
    <QueryClientProvider client={queryClient}>
      <ClerkProvider
        publishableKey={PUBLISHABLE_KEY || ''}
        afterSignOutUrl='/clerk/sign-in'
        signInUrl='/clerk/sign-in'
        signUpUrl='/clerk/sign-up'
        signInFallbackRedirectUrl='/'
        signUpFallbackRedirectUrl='/'
      >
        <UserProvider>
          <ThemeProvider>
            <FontProvider>
              <DirectionProvider>
                {children}
                <Toaster />
              </DirectionProvider>
            </FontProvider>
          </ThemeProvider>
        </UserProvider>
      </ClerkProvider>
    </QueryClientProvider>
  )
}
