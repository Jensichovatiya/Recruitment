import { RouterProvider } from 'react-router-dom'
import { ThemeProvider } from '@/providers/theme-provider'
import { Toaster } from '@/components/ui/sonner'
import { router } from '@/app/routes'

export default function App() {
  return (
    <ThemeProvider defaultTheme="system" storageKey="recruitment-theme">
      <RouterProvider router={router} />
      <Toaster richColors position="top-right" />
    </ThemeProvider>
  )
}

