import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Briefcase, ArrowRight, Building2, Loader2, Check } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle,
} from '@/components/ui/card'
import { authApi } from '@/lib/api-client'

const PRODUCT_NAME = (typeof __PRODUCT_NAME__ !== 'undefined' ? __PRODUCT_NAME__ : 'recruit').toLowerCase()

export default function FindWorkspacePage() {
  const [companyName, setCompanyName] = useState('')
  const [checking, setChecking] = useState(false)
  const [error, setError] = useState('')
  const [found, setFound] = useState(false)

  const cleanName = companyName.trim().toLowerCase().replace(/\s+/g, '')
  const port = window.location.port ? `:${window.location.port}` : ''
  const workspaceUrl = `${cleanName}.${PRODUCT_NAME}.localhost${port}`

  const handleCheck = async () => {
    if (!cleanName) { setError('Please enter your workspace name'); return }
    setChecking(true)
    setError('')
    setFound(false)

    try {
      await authApi.checkCompany(cleanName)
      setFound(true)
      // In template mode any workspace is accepted; redirect so UX matches real flow.
      setTimeout(() => { window.location.href = `http://${workspaceUrl}/auth/sign-in` }, 1200)
    } catch {
      setError('Unable to verify workspace. Please try again.')
    } finally {
      setChecking(false)
    }
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && cleanName) handleCheck()
  }

  return (
    <div className="min-h-screen flex bg-background">
      <div className="hidden lg:flex lg:w-[45%] bg-gradient-to-br from-primary via-primary to-blue-700 relative overflow-hidden flex-col justify-between p-10">
        <div className="absolute -top-32 -right-32 h-96 w-96 rounded-full bg-white/5" />
        <div className="absolute top-1/4 -right-20 h-64 w-64 rounded-full bg-white/5" />
        <div className="absolute -bottom-32 -left-20 h-80 w-80 rounded-full bg-white/5" />

        <div className="relative flex items-center gap-2.5">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/15 backdrop-blur-sm">
            <Briefcase className="h-5 w-5 text-white" />
          </div>
          <span className="font-bold text-white text-xl tracking-tight">Tracket Recruitment <span className="opacity-60 text-xs">· Template</span></span>
        </div>

        <div className="relative space-y-6 -mt-10">
          <div className="space-y-3">
            <h2 className="text-white text-3xl font-bold leading-tight">Find your workspace</h2>
            <p className="text-white/60 text-sm leading-relaxed max-w-sm">
              Template mode — any workspace name is accepted for preview.
            </p>
          </div>
        </div>

        <div className="relative">
          <p className="text-white/30 text-[10px]">Your workspace URL: company.{PRODUCT_NAME}.localhost</p>
        </div>
      </div>

      <div className="flex-1 flex items-center justify-center p-4 sm:p-8 lg:p-12">
        <div className="w-full max-w-md space-y-6">
          <div className="flex items-center gap-2 lg:hidden">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary">
              <Briefcase className="h-4 w-4 text-primary-foreground" />
            </div>
            <span className="font-bold text-foreground text-lg">Tracket Template</span>
          </div>

          <Card>
            <CardHeader className="space-y-1 pb-4">
              <CardTitle className="text-2xl font-bold">Find your workspace</CardTitle>
              <CardDescription>Enter any company or workspace name (template mode)</CardDescription>
            </CardHeader>

            <CardContent className="space-y-5">
              <div className="space-y-2">
                <Label htmlFor="workspace">Workspace name</Label>
                <div className="relative">
                  <Building2 className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input
                    id="workspace"
                    value={companyName}
                    onChange={e => { setCompanyName(e.target.value); setError(''); setFound(false) }}
                    onKeyDown={handleKeyDown}
                    placeholder="e.g. acme"
                    className="pl-10 h-11"
                    autoFocus
                  />
                </div>
                {cleanName && (
                  <p className="text-xs text-muted-foreground">
                    Your workspace URL: <span className="font-mono font-medium text-foreground">{workspaceUrl}</span>
                  </p>
                )}
              </div>

              {error && (
                <div className="rounded-lg border border-destructive/30 bg-destructive/5 p-3 text-xs text-destructive">{error}</div>
              )}

              {found && (
                <div className="flex items-start gap-2 rounded-lg border border-green-300 bg-green-50 dark:bg-green-950/20 p-3">
                  <Check className="h-4 w-4 text-green-600 shrink-0 mt-0.5" />
                  <div>
                    <p className="text-xs text-green-700 dark:text-green-400 font-medium">Workspace accepted</p>
                    <p className="text-[10px] text-green-600/80 dark:text-green-400/60 mt-0.5">Redirecting to {workspaceUrl}...</p>
                  </div>
                </div>
              )}

              <Button className="w-full h-11 gap-2" onClick={handleCheck} disabled={!cleanName || checking || found}>
                {checking ? (<><Loader2 className="h-4 w-4 animate-spin" />Checking...</>)
                  : found ? (<><Check className="h-4 w-4" />Redirecting...</>)
                  : (<>Continue<ArrowRight className="h-4 w-4" /></>)}
              </Button>
            </CardContent>

            <CardFooter className="flex flex-col gap-3 pt-0">
              <p className="text-sm text-muted-foreground text-center">
                Don't have a workspace?{' '}
                <Link to="/auth/sign-up" className="text-primary hover:underline underline-offset-4 font-medium">Create one for free</Link>
              </p>
            </CardFooter>
          </Card>
        </div>
      </div>
    </div>
  )
}

