import { createRouter } from '@tanstack/react-router'
import { routeTree } from '../routeTree.gen'
import type { QueryClient } from '@tanstack/react-query'

export const router = createRouter({
  routeTree,
  context: {
    queryClient: undefined! as QueryClient, // This will be set in AppProviders
  },
  defaultPreload: 'intent',
  defaultPreloadStaleTime: 0,
})

declare module '@tanstack/react-router' {
  interface Register {
    router: typeof router
  }
}
