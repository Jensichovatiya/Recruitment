import { useState, useEffect } from 'react'
import {
  TrendingUp, Users, Eye, Clock, Globe,
  BarChart3, Loader2, AlertCircle
} from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Progress } from '@/components/ui/progress'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { TutorPortalLayout } from '@/components/layout/tutor-portal-layout'

interface AnalyticsData {
  summary: {
    courseViews: number
    enrollments: number
    completionRate: number
    avgWatchTime: number
  }
  countries: { c: string; v: number }[]
  devices: { c: string; v: number }[]
  funnel: { step: string; count: number; pct: number }[]
}

const getDynamicTutorId = (): string => {
  if (typeof window === 'undefined') return '1'
  const params = new URLSearchParams(window.location.search)
  const queryId = params.get('tutorId')
  if (queryId) {
    window.localStorage.setItem('tutorId', queryId)
    return queryId
  }
  const savedId = window.localStorage.getItem('tutorId')
  if (savedId) return savedId

  const authRaw = window.localStorage.getItem('auth')
  if (authRaw) {
    try {
      const parsed = JSON.parse(authRaw)
      if (parsed?.userId) {
        return parsed.userId.toString()
      }
    } catch {}
  }
  return '1'
}

export default function TutorAnalyticsPage() {
  const tutorId = getDynamicTutorId()
  const [data, setData] = useState<AnalyticsData | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch(`${import.meta.env.VITE_TUTOR_API_URL}/api/Analytics/GetAll/${tutorId}`)
      .then(res => res.json())
      .then(resData => {
        if (resData.success && resData.data) {
          setData(resData.data)
        }
        setLoading(false)
      })
      .catch(err => {
        console.error("Error loading analytics:", err)
        setLoading(false)
      })
  }, [tutorId])

  if (loading) {
    return (
      <TutorPortalLayout title="Analytics" subtitle="How your courses are performing across the platform">
        <div className="flex h-[400px] items-center justify-center">
          <div className="flex flex-col items-center gap-2">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
            <p className="text-xs text-muted-foreground">Loading performance data...</p>
          </div>
        </div>
      </TutorPortalLayout>
    )
  }

  const summary = data?.summary || { courseViews: 0, enrollments: 0, completionRate: 0, avgWatchTime: 0 }
  const countries = data?.countries || []
  const devices = data?.devices || []
  const funnel = data?.funnel || []

  const stats = [
    { label: 'Course views', value: summary.courseViews.toLocaleString(), icon: Eye },
    { label: 'Enrollments', value: summary.enrollments.toLocaleString(), icon: Users },
    { label: 'Completion rate', value: `${summary.completionRate}%`, icon: TrendingUp },
    { label: 'Avg watch time', value: `${summary.avgWatchTime} min`, icon: Clock },
  ]

  return (
    <TutorPortalLayout title="Analytics" subtitle="How your courses are performing across the platform">
      {/* Stats Summary Grid */}
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4 mb-6">
        {stats.map((s) => {
          const Icon = s.icon
          return (
            <Card key={s.label}>
              <CardContent className="p-4 flex items-center gap-3">
                <div className="h-9 w-9 rounded-md bg-primary/10 text-primary flex items-center justify-center">
                  <Icon className="h-4 w-4" />
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">{s.label}</p>
                  <p className="text-lg font-bold leading-tight">{s.value}</p>
                </div>
              </CardContent>
            </Card>
          )
        })}
      </div>

      <Tabs defaultValue="performance">
        <TabsList>
          <TabsTrigger value="performance" className="text-xs">Performance</TabsTrigger>
          <TabsTrigger value="audience" className="text-xs">Audience</TabsTrigger>
          <TabsTrigger value="funnel" className="text-xs">Funnel</TabsTrigger>
        </TabsList>

        {/* Performance / Revenue Tab */}
        <TabsContent value="performance" className="mt-4">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm">Revenue trend (last 90 days)</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="h-48 bg-muted/30 rounded-md flex items-end gap-1 p-3">
                {Array.from({ length: 30 }).map((_, i) => {
                  const h = 30 + Math.sin(i / 3) * 25 + Math.random() * 30
                  return <div key={i} className="flex-1 bg-primary rounded-t" style={{ height: `${h}%` }} />
                })}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Audience Tab */}
        <TabsContent value="audience" className="mt-4 grid gap-4 md:grid-cols-2">
          {/* Top Countries */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm flex items-center gap-2">
                <Globe className="h-4 w-4" />Top countries
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {countries.map((c) => (
                <div key={c.c}>
                  <div className="flex justify-between text-xs mb-1">
                    <span>{c.c}</span>
                    <span className="text-muted-foreground">{c.v}%</span>
                  </div>
                  <Progress value={c.v} className="h-1.5" />
                </div>
              ))}
              {countries.length === 0 && (
                <div className="flex items-center gap-2 text-xs text-muted-foreground py-4">
                  <AlertCircle className="h-4 w-4" />
                  No country tracking data recorded yet.
                </div>
              )}
            </CardContent>
          </Card>

          {/* Devices Split */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm flex items-center gap-2">
                <BarChart3 className="h-4 w-4" />Devices
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {devices.map((c) => (
                <div key={c.c}>
                  <div className="flex justify-between text-xs mb-1">
                    <span>{c.c}</span>
                    <span className="text-muted-foreground">{c.v}%</span>
                  </div>
                  <Progress value={c.v} className="h-1.5" />
                </div>
              ))}
              {devices.length === 0 && (
                <div className="flex items-center gap-2 text-xs text-muted-foreground py-4">
                  <AlertCircle className="h-4 w-4" />
                  No device tracking data recorded yet.
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Funnel Tab */}
        <TabsContent value="funnel" className="mt-4">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm">Conversion funnel</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {funnel.map((s) => (
                <div key={s.step}>
                  <div className="flex justify-between text-xs mb-1">
                    <span>{s.step}</span>
                    <span className="text-muted-foreground">{s.count.toLocaleString()} · {s.pct}%</span>
                  </div>
                  <Progress value={s.pct} className="h-2" />
                </div>
              ))}
              {funnel.length === 0 && (
                <div className="flex items-center gap-2 text-xs text-muted-foreground py-4">
                  <AlertCircle className="h-4 w-4" />
                  No funnel tracking events generated yet.
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </TutorPortalLayout>
  )
}
