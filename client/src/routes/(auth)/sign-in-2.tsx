import { createFileRoute, Navigate } from '@tanstack/react-router'

export const Route = createFileRoute('/(auth)/sign-in-2')({
  component: () => <Navigate to='/clerk/sign-in' />,
})
