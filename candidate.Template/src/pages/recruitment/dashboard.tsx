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
import { toast } from 'sonner'

const COLORS = ['#3b82f6', '#22c55e', '#f97316', '#8b5cf6', '#ef4444', '#06b6d4']

const stageColors: Record<string, 'default' | 'secondary' | 'warning' | 'success' | 'destructive'> = {
  screening: 'secondary', 'technical-interview': 'default', 'hr-interview': 'warning', offer: 'success', hired: 'success', rejected: 'destructive',
}

export default function DashboardPage() {
  const [loading, setLoading] = useState(true)
  const [data, setData] = useState<DashboardResponse | null>(null)

  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        const res = await dashboardService.getDashboardData()
        if (res.success) {
          setData(res.data)
        } else {
          toast.error(res.message || 'Failed to fetch dashboard data')
        }
      } catch (error) {
        console.error('Failed to fetch dashboard', error)
        toast.error('Error fetching dashboard data')
      } finally {
        setLoading(false)
      }
    }
    fetchDashboard()
  }, [])

  // Fallbacks if API data is missing
  const openJobs = data?.stats?.openPositions ?? 42
  const totalCandidates = data?.stats?.totalCandidates ?? 890
  const hires = data?.stats?.hires ?? 48
  const interviews = data?.stats?.interviewsScheduled ?? 0

  const hiringTrend = [
    { month: 'Oct', applied: 580, shortlisted: 145, hired: 28 },
    { month: 'Nov', applied: 640, shortlisted: 168, hired: 32 },
    { month: 'Dec', applied: 420, shortlisted: 105, hired: 18 },
    { month: 'Jan', applied: 720, shortlisted: 192, hired: 38 },
    { month: 'Feb', applied: 810, shortlisted: 215, hired: 42 },
    { month: 'Mar', applied: 890, shortlisted: 240, hired: 48 },
  ]

  const byDepartment = data?.charts?.openingsByDepartment?.map(d => ({ name: d.department, value: d.count })) || [
    { name: 'Engineering', value: 35 }, { name: 'Sales', value: 20 }, { name: 'Operations', value: 18 },
    { name: 'Marketing', value: 12 }, { name: 'HR', value: 8 }, { name: 'Finance', value: 7 },
  ]

  const sourceBreakdown = data?.charts?.candidateSources?.map(s => ({ source: s.source, count: s.count })) || [
    { source: 'Job Boards', count: 320 }, { source: 'Referrals', count: 185 },
    { source: 'LinkedIn', count: 165 }, { source: 'Career Page', count: 120 },
    { source: 'Agencies', count: 68 }, { source: 'Walk-in', count: 32 },
  ]

  const recentApplications = data?.tables?.recentApplications?.map((a, i) => ({
    id: i,
    name: a.candidateName,
    role: a.role,
    department: a.department,
    stage: a.stage.toLowerCase().replace(' ', '-'),
    applied: a.appliedTime
  })) || [
    { id: 1, name: 'Sarah Chen', role: 'Senior React Developer', department: 'Engineering', stage: 'technical-interview', applied: '2 hours ago' },
    { id: 2, name: 'Marcus Johnson', role: 'Sales Executive', department: 'Sales', stage: 'screening', applied: '4 hours ago' },
    { id: 3, name: 'Priya Sharma', role: 'DevOps Engineer', department: 'Engineering', stage: 'offer', applied: '1 day ago' },
    { id: 4, name: 'Alex Rodriguez', role: 'Marketing Manager', department: 'Marketing', stage: 'hr-interview', applied: '1 day ago' },
    { id: 5, name: 'Emma Wilson', role: 'Warehouse Supervisor', department: 'Operations', stage: 'screening', applied: '2 days ago' },
    { id: 6, name: 'James Park', role: 'Financial Analyst', department: 'Finance', stage: 'hired', applied: '3 days ago' },
  ]

  const topRecruiters = [
    { name: 'Lisa Adams', role: 'Senior Recruiter', hires: 14, pipeline: 28, fillRate: 92 },
    { name: 'David Kim', role: 'Technical Recruiter', hires: 12, pipeline: 22, fillRate: 88 },
    { name: 'Rachel Brown', role: 'Recruiter', hires: 10, pipeline: 18, fillRate: 85 },
    { name: 'Tom Garcia', role: 'Agency Lead', hires: 8, pipeline: 32, fillRate: 78 },
    { name: 'Nina Patel', role: 'Campus Recruiter', hires: 6, pipeline: 15, fillRate: 82 },
  ]

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Dashboard</h1>
          <p className="text-muted-foreground">Recruitment overview — hiring metrics across all departments and clients.</p>
        </div>
        <Button asChild><Link to="/recruitment/jobs/new"><Plus className="mr-2 h-4 w-4" />Post Job</Link></Button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <StatCard title="Open Positions" value={String(openJobs)} icon={Briefcase} change="" trend="up" description="Active jobs" />
        <StatCard title="Total Candidates" value={String(totalCandidates)} icon={Users} change="" trend="up" description="Applied candidates" />
        <StatCard title="Hires" value={String(hires)} icon={UserCheck} change="" trend="up" description="Successful hires" />
        <StatCard title="Interviews Scheduled" value={String(interviews)} icon={Clock} change="" trend="up" description="Upcoming" />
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
                <Area type="monotone" dataKey="applied" fill="hsl(var(--chart-1))" fillOpacity={0.15} stroke="hsl(var(--chart-1))" strokeWidth={2} name="Applied" />
                <Area type="monotone" dataKey="shortlisted" fill="hsl(var(--chart-2))" fillOpacity={0.15} stroke="hsl(var(--chart-2))" strokeWidth={2} name="Shortlisted" />
                <Area type="monotone" dataKey="hired" fill="hsl(var(--chart-3))" fillOpacity={0.15} stroke="hsl(var(--chart-3))" strokeWidth={2} name="Hired" />
              </AreaChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle>Openings by Department</CardTitle></CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie data={byDepartment} cx="50%" cy="50%" innerRadius={60} outerRadius={100} paddingAngle={5} dataKey="value" label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}>
                  {byDepartment.map((_, i) => <Cell key={`c-${i}`} fill={COLORS[i % COLORS.length]} />)}
                </Pie>
                <Legend /><Tooltip contentStyle={{ background: 'hsl(var(--card))', border: '1px solid hsl(var(--border))', borderRadius: '8px' }} />
              </PieChart>
            </ResponsiveContainer>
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
                  {recentApplications.map(a => (
                    <tr key={a.id} className="border-b last:border-0">
                      <td className="py-3">
                        <div className="flex items-center gap-2">
                          <Avatar className="h-7 w-7"><AvatarFallback className="text-xs">{a.name.split(' ').map(n => n[0]).join('')}</AvatarFallback></Avatar>
                          <span className="font-medium">{a.name}</span>
                        </div>
                      </td>
                      <td className="py-3">{a.role}</td>
                      <td className="py-3 text-muted-foreground">{a.department}</td>
                      <td className="py-3"><Badge variant={stageColors[a.stage] || 'secondary'}>{a.stage.replace('-', ' ')}</Badge></td>
                      <td className="py-3 text-xs text-muted-foreground">{a.applied}</td>
                    </tr>
                  ))}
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
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader><CardTitle>Top Recruiters</CardTitle></CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead><tr className="border-b text-left text-muted-foreground"><th className="pb-2 font-medium">Recruiter</th><th className="pb-2 font-medium">Role</th><th className="pb-2 font-medium">Hires (MTD)</th><th className="pb-2 font-medium">Pipeline</th><th className="pb-2 font-medium">Fill Rate</th></tr></thead>
              <tbody>
                {topRecruiters.map(r => (
                  <tr key={r.name} className="border-b last:border-0">
                    <td className="py-3"><div className="flex items-center gap-2"><Avatar className="h-7 w-7"><AvatarFallback className="text-xs">{r.name.split(' ').map(n => n[0]).join('')}</AvatarFallback></Avatar><span className="font-medium">{r.name}</span></div></td>
                    <td className="py-3 text-muted-foreground">{r.role}</td>
                    <td className="py-3">{r.hires}</td>
                    <td className="py-3">{r.pipeline}</td>
                    <td className="py-3"><div className="flex items-center gap-2"><Progress value={r.fillRate} className="h-1.5 w-16" /><span className="text-xs">{r.fillRate}%</span></div></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
