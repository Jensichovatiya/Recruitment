import { isRouteErrorResponse, useRouteError, Link } from 'react-router-dom'
import { AlertTriangle, Home, RotateCw, Bug, Compass } from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import NotFoundPage from '@/pages/errors/not-found'

export default function RouteErrorPage() {
  const error = useRouteError() as any

  // Use the friendly 404 for missing routes
  if (isRouteErrorResponse(error) && error.status === 404) {
    return <NotFoundPage />
  }

  const status = isRouteErrorResponse(error) ? error.status : 500
  const statusText = isRouteErrorResponse(error) ? error.statusText : 'Something went wrong'
  const message = error?.message || error?.data || 'An unexpected error occurred while loading this page.'
  const stack: string | undefined = error?.stack

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-6">
      <div className="max-w-xl w-full text-center">
        <div className="relative mb-6 inline-block">
          <div className="absolute inset-0 bg-destructive/20 blur-2xl rounded-full" />
          <div className="relative h-20 w-20 mx-auto rounded-2xl bg-destructive text-destructive-foreground flex items-center justify-center">
            <AlertTriangle className="h-10 w-10" />
          </div>
        </div>
        <Badge variant="outline" className="text-[10px] mb-2">Error {status}</Badge>
        <h1 className="text-3xl font-bold">{statusText}</h1>
        <p className="text-sm text-muted-foreground mt-2">{message}</p>

        <div className="flex flex-col sm:flex-row gap-2 justify-center mt-6">
          <Button asChild>
            <Link to="/home"><Home className="mr-1.5 h-3.5 w-3.5" />Go home</Link>
          </Button>
          <Button variant="outline" onClick={() => window.location.reload()}>
            <RotateCw className="mr-1.5 h-3.5 w-3.5" />Try again
          </Button>
        </div>

        {import.meta.env.DEV && stack && (
          <Card className="mt-6 text-left">
            <CardContent className="p-4">
              <p className="text-xs font-semibold flex items-center gap-1.5 mb-2">
                <Bug className="h-3.5 w-3.5 text-amber-500" />Dev-only stack trace
              </p>
              <pre className="text-[10px] font-mono text-muted-foreground overflow-auto max-h-64 bg-muted/40 p-3 rounded">
                {stack}
              </pre>
            </CardContent>
          </Card>
        )}

        <p className="text-[10px] text-muted-foreground mt-6 flex items-center justify-center gap-1">
          <Compass className="h-3 w-3" />Need help? <Link to="/contact" className="text-primary hover:underline">Contact support</Link>
        </p>
      </div>
    </div>
  )
}

