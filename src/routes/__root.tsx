import { createRootRoute } from '@tanstack/react-router'
import { RootLayout } from '@/layout/RootLayout'
import { ErrorPage } from '@/pages/ErrorPage'

export const Route = createRootRoute({
  component: RootLayout,
  notFoundComponent: ErrorPage,
})
