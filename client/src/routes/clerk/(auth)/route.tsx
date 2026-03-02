import { createFileRoute, Link, Outlet } from '@tanstack/react-router'
import { ClerkFullLogo } from '@/assets/clerk-full-logo'
import { Logo } from '@/assets/logo'

export const Route = createFileRoute('/clerk/(auth)')({
  component: ClerkAuthLayout,
})

function ClerkAuthLayout() {
  return (
    <div className='relative container grid h-svh flex-col items-center justify-center lg:max-w-none lg:grid-cols-2 lg:px-0'>
      <div className='relative hidden h-full flex-col bg-sidebar p-10 text-sidebar-foreground lg:flex dark:border-e'>
        <div className='absolute inset-0 bg-secondary/80' />
        <Link
          to='/'
          className='relative z-20 flex items-center text-lg font-medium'
        >
          <Logo className='me-2 fill-accent' />
          <span className='text-accent'>Shadcn Admin</span>
        </Link>

        <ClerkFullLogo className='relative m-auto size-96 text-accent' />

        <div className='relative z-20 mt-auto'>
          <blockquote className='space-y-2 border-l-2 border-accent pl-4'>
            <p className='text-lg italic'>
              &ldquo; Empowering your institution with modern management tools. &rdquo;
            </p>
            <footer className='text-sm font-semibold'>Admin Team</footer>
          </blockquote>
        </div>
      </div>
      <div className='lg:p-8 bg-background'>
        <div className='relative mx-auto flex w-full flex-col items-center justify-center gap-4'>
          <Outlet />
        </div>
      </div>
    </div>
  )
}
