import {
  TrendingUp, Users, BookOpen, DollarSign, Eye, Clock, Globe,
  BarChart3,
} from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Progress } from '@/components/ui/progress'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { TutorPortalLayout } from '@/components/layout/tutor-portal-layout'

const STATS = [
  { label: 'Course views', value: '24,180', delta: '+12%', icon: Eye },
  { label: 'Enrollments', value: '648', delta: '+18%', icon: Users },
  { label: 'Completion rate', value: '64%', delta: '+4 pts', icon: TrendingUp },
  { label: 'Avg watch time', value: '42 min', delta: '+6 min', icon: Clock },
]

const COUNTRIES = [
  { c: 'India', v: 62 }, { c: 'USA', v: 14 }, { c: 'UK', v: 8 },
  { c: 'Germany', v: 5 }, { c: 'Other', v: 11 },
]

const DEVICE = [
  { c: 'Desktop', v: 58 }, { c: 'Mobile', v: 38 }, { c: 'Tablet', v: 4 },
]

export default function TutorAnalyticsPage() {
  return (
    <TutorPortalLayout title="Analytics" subtitle="How your courses are performing across the platform">
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4 mb-6">
        {STATS.map((s) => {
          const Icon = s.icon
          return (
            <Card key={s.label}>
              <CardContent className="p-4 flex items-center gap-3">
                <div className="h-9 w-9 rounded-md bg-primary/10 text-primary flex items-center justify-center"><Icon className="h-4 w-4" /></div>
                <div>
                  <p className="text-xs text-muted-foreground">{s.label}</p>
                  <p className="text-lg font-bold leading-tight">{s.value}</p>
                  <p className="text-[10px] text-green-600 dark:text-green-400">{s.delta}</p>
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

        <TabsContent value="performance" className="mt-4">
          <Card>
            <CardHeader className="pb-3"><CardTitle className="text-sm">Revenue trend (last 90 days)</CardTitle></CardHeader>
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

        <TabsContent value="audience" className="mt-4 grid gap-4 md:grid-cols-2">
          <Card>
            <CardHeader className="pb-3"><CardTitle className="text-sm flex items-center gap-2"><Globe className="h-4 w-4" />Top countries</CardTitle></CardHeader>
            <CardContent className="space-y-3">
              {COUNTRIES.map((c) => (
                <div key={c.c}><div className="flex justify-between text-xs mb-1"><span>{c.c}</span><span className="text-muted-foreground">{c.v}%</span></div><Progress value={c.v} className="h-1.5" /></div>
              ))}
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-3"><CardTitle className="text-sm flex items-center gap-2"><BarChart3 className="h-4 w-4" />Devices</CardTitle></CardHeader>
            <CardContent className="space-y-3">
              {DEVICE.map((c) => (
                <div key={c.c}><div className="flex justify-between text-xs mb-1"><span>{c.c}</span><span className="text-muted-foreground">{c.v}%</span></div><Progress value={c.v} className="h-1.5" /></div>
              ))}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="funnel" className="mt-4">
          <Card>
            <CardHeader className="pb-3"><CardTitle className="text-sm">Conversion funnel</CardTitle></CardHeader>
            <CardContent className="space-y-3">
              {[
                { step: 'Landing visits', count: 24180, pct: 100 },
                { step: 'Curriculum views', count: 8243, pct: 34 },
                { step: 'Add to cart', count: 1820, pct: 7.5 },
                { step: 'Checkout started', count: 1126, pct: 4.7 },
                { step: 'Enrollments', count: 648, pct: 2.7 },
              ].map((s) => (
                <div key={s.step}>
                  <div className="flex justify-between text-xs mb-1"><span>{s.step}</span><span className="text-muted-foreground">{s.count.toLocaleString()} · {s.pct}%</span></div>
                  <Progress value={s.pct} className="h-2" />
                </div>
              ))}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </TutorPortalLayout>
  )
}
