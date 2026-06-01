import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { StatCard } from '@/components/ui/stat-card'
import { Progress } from '@/components/ui/progress'
import { Briefcase, Clock, UserCheck, TrendingUp } from 'lucide-react'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend, AreaChart, Area } from 'recharts'

const hiringFunnel = [
  { stage: 'Applied', count: 890 }, { stage: 'Screened', count: 240 },
  { stage: 'Interviewed', count: 120 }, { stage: 'Offered', count: 55 },
  { stage: 'Hired', count: 48 },
]

const timeToHire = [
  { month: 'Oct', days: 28 }, { month: 'Nov', days: 26 }, { month: 'Dec', days: 30 },
  { month: 'Jan', days: 25 }, { month: 'Feb', days: 24 }, { month: 'Mar', days: 23 },
]

const bySource = [
  { name: 'Job Boards', value: 36 }, { name: 'Referrals', value: 21 },
  { name: 'LinkedIn', value: 18 }, { name: 'Career Page', value: 13 },
  { name: 'Agencies', value: 8 }, { name: 'Other', value: 4 },
]
const COLORS = ['#3b82f6', '#22c55e', '#0ea5e9', '#f97316', '#8b5cf6', '#6b7280']

const costPerHire = [
  { month: 'Oct', cost: 4200 }, { month: 'Nov', cost: 3800 }, { month: 'Dec', cost: 4500 },
  { month: 'Jan', cost: 3500 }, { month: 'Feb', cost: 3200 }, { month: 'Mar', cost: 3000 },
]

const departmentMetrics = [
  { dept: 'Engineering', openings: 12, filled: 8, avgDays: 28, pipeline: 145 },
  { dept: 'Sales', openings: 8, filled: 6, avgDays: 18, pipeline: 42 },
  { dept: 'Operations', openings: 6, filled: 4, avgDays: 15, pipeline: 46 },
  { dept: 'Healthcare', openings: 5, filled: 3, avgDays: 22, pipeline: 38 },
  { dept: 'Marketing', openings: 4, filled: 3, avgDays: 20, pipeline: 35 },
  { dept: 'Finance', openings: 3, filled: 2, avgDays: 25, pipeline: 48 },
]

export default function ReportsPage() {
  return (
    <div className="space-y-6">
      <div><h1 className="text-2xl font-bold tracking-tight">Reports</h1><p className="text-muted-foreground">Recruitment analytics — hiring performance, source effectiveness, and pipeline health.</p></div>

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <StatCard title="Open Positions" value="42" icon={Briefcase} change="+6" trend="up" description="Across 8 departments" />
        <StatCard title="Avg. Time to Hire" value="23 days" icon={Clock} change="-12%" trend="down" description="Down from 26 days" />
        <StatCard title="Offer Accept Rate" value="87.3%" icon={UserCheck} change="+5%" trend="up" description="48/55 offers accepted" />
        <StatCard title="Cost per Hire" value="$3,000" icon={TrendingUp} change="-14%" trend="down" description="Down from $3,500" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <Card>
          <CardHeader><CardTitle>Hiring Funnel</CardTitle></CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={hiringFunnel}>
                <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
                <XAxis dataKey="stage" className="text-xs" tick={{ fill: 'hsl(var(--muted-foreground))' }} />
                <YAxis className="text-xs" tick={{ fill: 'hsl(var(--muted-foreground))' }} />
                <Tooltip contentStyle={{ background: 'hsl(var(--card))', border: '1px solid hsl(var(--border))', borderRadius: '8px' }} />
                <Bar dataKey="count" fill="hsl(var(--chart-1))" radius={[4, 4, 0, 0]} name="Candidates" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle>Hires by Source</CardTitle></CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie data={bySource} cx="50%" cy="50%" innerRadius={60} outerRadius={100} paddingAngle={5} dataKey="value" label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}>
                  {bySource.map((_, i) => <Cell key={`c-${i}`} fill={COLORS[i]} />)}
                </Pie>
                <Legend /><Tooltip contentStyle={{ background: 'hsl(var(--card))', border: '1px solid hsl(var(--border))', borderRadius: '8px' }} />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <Card>
          <CardHeader><CardTitle>Time to Hire Trend</CardTitle></CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <AreaChart data={timeToHire}>
                <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
                <XAxis dataKey="month" className="text-xs" tick={{ fill: 'hsl(var(--muted-foreground))' }} />
                <YAxis className="text-xs" tick={{ fill: 'hsl(var(--muted-foreground))' }} unit=" d" />
                <Tooltip contentStyle={{ background: 'hsl(var(--card))', border: '1px solid hsl(var(--border))', borderRadius: '8px' }} />
                <Area type="monotone" dataKey="days" fill="hsl(var(--chart-3))" fillOpacity={0.2} stroke="hsl(var(--chart-3))" strokeWidth={2} name="Avg. Days" />
              </AreaChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle>Cost per Hire Trend</CardTitle></CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <AreaChart data={costPerHire}>
                <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
                <XAxis dataKey="month" className="text-xs" tick={{ fill: 'hsl(var(--muted-foreground))' }} />
                <YAxis className="text-xs" tick={{ fill: 'hsl(var(--muted-foreground))' }} />
                <Tooltip contentStyle={{ background: 'hsl(var(--card))', border: '1px solid hsl(var(--border))', borderRadius: '8px' }} formatter={(v: number) => [`$${v.toLocaleString()}`, 'Cost']} />
                <Area type="monotone" dataKey="cost" fill="hsl(var(--chart-4))" fillOpacity={0.2} stroke="hsl(var(--chart-4))" strokeWidth={2} name="Cost" />
              </AreaChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader><CardTitle>Department Metrics</CardTitle></CardHeader>
        <CardContent>
          <table className="w-full text-sm">
            <thead><tr className="border-b text-left text-muted-foreground"><th className="pb-2 font-medium">Department</th><th className="pb-2 font-medium">Openings</th><th className="pb-2 font-medium">Filled</th><th className="pb-2 font-medium">Avg. Days to Fill</th><th className="pb-2 font-medium">Pipeline Size</th><th className="pb-2 font-medium">Fill Rate</th></tr></thead>
            <tbody>
              {departmentMetrics.map(d => (
                <tr key={d.dept} className="border-b last:border-0">
                  <td className="py-3 font-medium">{d.dept}</td>
                  <td className="py-3">{d.openings}</td>
                  <td className="py-3">{d.filled}</td>
                  <td className="py-3">{d.avgDays} days</td>
                  <td className="py-3">{d.pipeline}</td>
                  <td className="py-3"><div className="flex items-center gap-2"><Progress value={(d.filled / d.openings) * 100} className="h-1.5 w-16" /><span className="text-xs">{Math.round((d.filled / d.openings) * 100)}%</span></div></td>
                </tr>
              ))}
            </tbody>
          </table>
        </CardContent>
      </Card>
    </div>
  )
}
