import { useEffect, useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { StatCard } from '@/components/ui/stat-card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Progress } from '@/components/ui/progress'
import { Briefcase, Users, UserCheck, Clock, Plus, ArrowRight, Loader2 } from 'lucide-react'
import { AreaChart, Area, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend } from 'recharts'
import { Link } from 'react-router-dom'
import dashboardService from '@/Recruitment.API/master/dashboardService'
import { DashboardResponse } from '@/Recruitment.API/master/dashboardTypes'

const COLORS = ['#3b82f6', '#22c55e', '#f97316', '#8b5cf6', '#ef4444', '#06b6d4']

const stageColors: Record<string, 'default' | 'secondary' | 'warning' | 'success' | 'destructive'> = {
  screening: 'secondary', 'technical-interview': 'default', 'hr-interview': 'warning', offer: 'success', hired: 'success', rejected: 'destructive',
}

export default function DashboardPage() {
  const [data, setData] = useState<DashboardResponse | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchDashboardData()
  }, [])

  const fetchDashboardData = async () => {
    console.log('[Dashboard] fetchDashboardData called');
    setLoading(true)
    try {
      console.log('[Dashboard] Calling dashboardService.getDashboardData');
      const res = await dashboardService.getDashboardData()
      console.log('[Dashboard] Response received:', res);
      if (res.success && res.data) {
        setData(res.data)
      }
    } catch (error) {
      console.error('Failed to fetch dashboard data', error)
    } finally {
      setLoading(false)
    }
  }

  const stats = data?.stats
  const charts = data?.charts
  const tables = data?.tables

  const openJobs = stats?.openPositions ?? 0
  const totalCandidates = stats?.totalCandidates ?? 0
  const hires = stats?.hires ?? 0
  const interviews = stats?.interviewsScheduled ?? 0

  const hiringTrend = charts?.hiringTrend || []
  const byDepartment = charts?.openingsByDepartment || []
  const sourceBreakdown = charts?.candidateSources || []
  const recentApplications = tables?.recentApplications || []
  const topRecruiters = tables?.topRecruiters || []

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div>
            <h1 className="text-2xl font-bold tracking-tight">Dashboard</h1>
            <p className="text-muted-foreground">Recruitment overview — hiring metrics across all departments and clients.</p>
          </div>
          {loading && <Loader2 className="h-5 w-5 animate-spin text-primary" />}
        </div>
        <Button asChild><Link to="/recruitment/jobs/new"><Plus className="mr-2 h-4 w-4" />Post Job</Link></Button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <StatCard title="Open Positions" value={String(openJobs)} icon={Briefcase} change="" trend="up" description="Active job openings" />
        <StatCard title="Total Candidates" value={String(totalCandidates)} icon={Users} change="" trend="up" description="Candidates in database" />
        <StatCard title="Hires" value={String(hires)} icon={UserCheck} change="" trend="up" description="Successful hires" />
        <StatCard title="Interviews Scheduled" value={String(interviews)} icon={Clock} change="" trend="up" description="Upcoming events" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <Card>
          <CardHeader><CardTitle>Hiring Pipeline Trend</CardTitle></CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <AreaChart data={hiringTrend}>
                <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
                <XAxis dataKey="month" className="text-xs" tick={{ fill: 'hsl(var(--muted-foreground))' }} />
                <YAxis className="text-xs" tick={{ fill: 'hsl(var(--muted-foreground))' }} />
                <Tooltip contentStyle={{ background: 'hsl(var(--card))', border: '1px solid hsl(var(--border))', borderRadius: '8px' }} />
                <Area type="monotone" dataKey="count" fill="hsl(var(--chart-1))" fillOpacity={0.15} stroke="hsl(var(--chart-1))" strokeWidth={2} name="Applied" />
              </AreaChart>
            </ResponsiveContainer>
            {hiringTrend.length === 0 && !loading && <div className="text-center text-xs text-muted-foreground mt-2">No trend data available.</div>}
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle>Openings by Department</CardTitle></CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie data={byDepartment} cx="50%" cy="50%" innerRadius={60} outerRadius={100} paddingAngle={5} dataKey="count" nameKey="department" label={({ department, percent }) => `${department || ''} ${(percent * 100).toFixed(0)}%`}>
                  {byDepartment.map((_, i) => <Cell key={`c-${i}`} fill={COLORS[i % COLORS.length]} />)}
                </Pie>
                <Legend />
                <Tooltip contentStyle={{ background: 'hsl(var(--card))', border: '1px solid hsl(var(--border))', borderRadius: '8px' }} />
              </PieChart>
            </ResponsiveContainer>
            {byDepartment.length === 0 && !loading && <div className="text-center text-xs text-muted-foreground mt-2">No department data available.</div>}
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <Card className="lg:col-span-2">
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>Recent Applications</CardTitle>
            <Button variant="ghost" size="sm" asChild><Link to="/recruitment/candidates">View all <ArrowRight className="ml-1 h-4 w-4" /></Link></Button>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead><tr className="border-b text-left text-muted-foreground"><th className="pb-2 font-medium">Candidate</th><th className="pb-2 font-medium">Role</th><th className="pb-2 font-medium">Department</th><th className="pb-2 font-medium">Stage</th><th className="pb-2 font-medium">Applied</th></tr></thead>
                <tbody>
                  {recentApplications.map((a, i) => (
                    <tr key={i} className="border-b last:border-0">
                      <td className="py-3">
                        <div className="flex items-center gap-2">
                          <Avatar className="h-7 w-7"><AvatarFallback className="text-xs">{(a.candidateName || 'U').split(' ').map(n => n[0]).join('')}</AvatarFallback></Avatar>
                          <span className="font-medium">{a.candidateName || 'Unknown'}</span>
                        </div>
                      </td>
                      <td className="py-3">{a.role || '-'}</td>
                      <td className="py-3 text-muted-foreground">{a.department || '-'}</td>
                      <td className="py-3">
                        <Badge variant={stageColors[(a.stage || '').toLowerCase()] || 'default'}>
                          {(a.stage || 'Unknown').replace('-', ' ')}
                        </Badge>
                      </td>
                      <td className="py-3 text-xs text-muted-foreground">{a.appliedTime || '-'}</td>
                    </tr>
                  ))}
                  {recentApplications.length === 0 && !loading && (
                    <tr><td colSpan={5} className="py-6 text-center text-xs text-muted-foreground italic">No recent applications found.</td></tr>
                  )}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle>Candidate Sources</CardTitle></CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={sourceBreakdown} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
                <XAxis type="number" className="text-xs" tick={{ fill: 'hsl(var(--muted-foreground))' }} />
                <YAxis type="category" dataKey="source" className="text-xs" tick={{ fill: 'hsl(var(--muted-foreground))' }} width={80} />
                <Tooltip contentStyle={{ background: 'hsl(var(--card))', border: '1px solid hsl(var(--border))', borderRadius: '8px' }} />
                <Bar dataKey="count" fill="hsl(var(--chart-1))" radius={[0, 4, 4, 0]} name="Candidates" />
              </BarChart>
            </ResponsiveContainer>
            {sourceBreakdown.length === 0 && !loading && <div className="text-center text-xs text-muted-foreground mt-2">No source data available.</div>}
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader><CardTitle>Top Recruiters</CardTitle></CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead><tr className="border-b text-left text-muted-foreground"><th className="pb-2 font-medium">Recruiter</th><th className="pb-2 font-medium">Hires (MTD)</th><th className="pb-2 font-medium">Pipeline</th><th className="pb-2 font-medium">Fill Rate</th></tr></thead>
              <tbody>
                {topRecruiters.map((r, i) => (
                  <tr key={i} className="border-b last:border-0">
                    <td className="py-3"><div className="flex items-center gap-2"><Avatar className="h-7 w-7"><AvatarFallback className="text-xs">{(r.recruiterName || 'U').split(' ').map(n => n[0]).join('')}</AvatarFallback></Avatar><span className="font-medium">{r.recruiterName || 'Unknown'}</span></div></td>
                    <td className="py-3">{r.hiresMtd || 0}</td>
                    <td className="py-3">{r.pipelineCount || 0}</td>
                    <td className="py-3"><div className="flex items-center gap-2"><Progress value={r.fillRate || 0} className="h-1.5 w-16" /><span className="text-xs">{r.fillRate || 0}%</span></div></td>
                  </tr>
                ))}
                {topRecruiters.length === 0 && !loading && (
                  <tr><td colSpan={5} className="py-6 text-center text-xs text-muted-foreground italic">No top recruiters found.</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
