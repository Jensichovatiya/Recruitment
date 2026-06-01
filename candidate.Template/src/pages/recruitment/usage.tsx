import { useEffect, useState } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Progress } from '@/components/ui/progress'
import { Spinner } from '@/components/ui/spinner'
import { subscriptionApi } from '@/lib/api-client'

interface LimitRow {
  label: string
  current: number
  max: number
}

export default function UsagePage() {
  const [usage, setUsage] = useState<any>(null)
  const [sub, setSub] = useState<any>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function load() {
      try { const u = await subscriptionApi.getUsage(); setUsage(u || {}) } catch {}
      try { const s = await subscriptionApi.getCurrent(); setSub(s) } catch {}
      setLoading(false)
    }
    load()
  }, [])

  if (loading) return <div className="flex items-center justify-center py-24"><Spinner size="lg" /></div>

  const resourceRows: LimitRow[] = [
    { label: 'Users', current: usage?.UserCount ?? 0, max: sub?.maxUsers ?? 0 },
    { label: 'Jobs', current: usage?.JobCount ?? 0, max: sub?.maxJobs ?? 0 },
    { label: 'Candidates', current: usage?.CandidateCount ?? 0, max: sub?.maxCandidates ?? 0 },
    { label: 'Interviews', current: usage?.InterviewCount ?? 0, max: sub?.maxInterviews ?? 0 },
  ]

  const dailyRows: LimitRow[] = [
    { label: 'Applications today', current: usage?.DailyApplications ?? 0, max: sub?.dailyApplicationLimit ?? 0 },
  ]

  return (
    <div className="space-y-6 p-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Usage</h1>
        <p className="text-muted-foreground">Track your resource counts and daily limits.</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Resources</CardTitle>
          <CardDescription>Count-based resource limits.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {resourceRows.map((r) => (
            <div key={r.label} className="space-y-1">
              <div className="flex justify-between text-sm">
                <span className="font-medium">{r.label}</span>
                <span className="text-muted-foreground">
                  {r.current.toLocaleString()} / {r.max === 0 ? '∞' : r.max.toLocaleString()}
                </span>
              </div>
              {r.max > 0 && <Progress value={Math.min(100, (r.current / r.max) * 100)} />}
            </div>
          ))}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Daily limits</CardTitle>
          <CardDescription>Reset every 24 hours (UTC).</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {dailyRows.map((r) => (
            <div key={r.label} className="space-y-1">
              <div className="flex justify-between text-sm">
                <span className="font-medium">{r.label}</span>
                <span className="text-muted-foreground">
                  {r.current.toLocaleString()} / {r.max === 0 ? '∞' : r.max.toLocaleString()}
                </span>
              </div>
              {r.max > 0 && <Progress value={Math.min(100, (r.current / r.max) * 100)} />}
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  )
}
