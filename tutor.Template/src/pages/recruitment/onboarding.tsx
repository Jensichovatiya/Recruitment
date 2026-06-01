import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Progress } from '@/components/ui/progress'
import { Checkbox } from '@/components/ui/checkbox'
import { Label } from '@/components/ui/label'
import { CheckCircle2, Clock, AlertCircle } from 'lucide-react'

const newHires = [
  {
    name: 'James Park', position: 'Financial Analyst', department: 'Finance', startDate: '2026-04-01', manager: 'Nina Patel', progress: 75,
    tasks: [
      { label: 'Offer letter signed', done: true }, { label: 'Background check cleared', done: true },
      { label: 'IT equipment ordered', done: true }, { label: 'Email account created', done: true },
      { label: 'Building access card', done: false }, { label: 'Welcome package sent', done: false },
      { label: 'Day 1 orientation scheduled', done: true }, { label: 'Buddy assigned', done: false },
    ],
  },
  {
    name: 'Sarah Chen', position: 'Senior React Developer', department: 'Engineering', startDate: '2026-04-15', manager: 'Sarah Chen', progress: 25,
    tasks: [
      { label: 'Offer letter signed', done: true }, { label: 'Background check cleared', done: true },
      { label: 'IT equipment ordered', done: false }, { label: 'Email account created', done: false },
      { label: 'GitHub/GitLab access', done: false }, { label: 'Dev environment guide', done: false },
      { label: 'Day 1 orientation scheduled', done: false }, { label: 'Buddy assigned', done: false },
    ],
  },
  {
    name: 'Lisa Brown', position: 'Registered Nurse', department: 'Healthcare', startDate: '2026-04-10', manager: 'Dr. Kim', progress: 50,
    tasks: [
      { label: 'Offer letter signed', done: true }, { label: 'License verification', done: true },
      { label: 'Background check cleared', done: true }, { label: 'Uniform ordered', done: true },
      { label: 'Badge & access card', done: false }, { label: 'HIPAA training scheduled', done: false },
      { label: 'Shift schedule set', done: false }, { label: 'Orientation date confirmed', done: false },
    ],
  },
]

export default function OnboardingPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Onboarding</h1>
        <p className="text-muted-foreground">Track onboarding progress for new hires across all departments and clients.</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card><CardContent className="p-4 flex items-center gap-3"><CheckCircle2 className="h-8 w-8 text-green-500" /><div><p className="text-2xl font-bold">1</p><p className="text-xs text-muted-foreground">Fully Onboarded</p></div></CardContent></Card>
        <Card><CardContent className="p-4 flex items-center gap-3"><Clock className="h-8 w-8 text-yellow-500" /><div><p className="text-2xl font-bold">3</p><p className="text-xs text-muted-foreground">In Progress</p></div></CardContent></Card>
        <Card><CardContent className="p-4 flex items-center gap-3"><AlertCircle className="h-8 w-8 text-red-500" /><div><p className="text-2xl font-bold">2</p><p className="text-xs text-muted-foreground">Overdue Tasks</p></div></CardContent></Card>
      </div>

      <div className="space-y-4">
        {newHires.map(hire => (
          <Card key={hire.name}>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <Avatar className="h-10 w-10"><AvatarFallback>{hire.name.split(' ').map(n => n[0]).join('')}</AvatarFallback></Avatar>
                  <div>
                    <CardTitle className="text-base">{hire.name}</CardTitle>
                    <p className="text-sm text-muted-foreground">{hire.position} · {hire.department}</p>
                  </div>
                </div>
                <div className="flex items-center gap-4">
                  <div className="text-right">
                    <p className="text-sm font-medium">Start: {hire.startDate}</p>
                    <p className="text-xs text-muted-foreground">Manager: {hire.manager}</p>
                  </div>
                  <div className="flex items-center gap-2 w-32">
                    <Progress value={hire.progress} className="h-2" />
                    <span className="text-xs font-medium">{hire.progress}%</span>
                  </div>
                  <Badge variant={hire.progress >= 75 ? 'success' : hire.progress >= 50 ? 'warning' : 'default'}>
                    {hire.progress >= 75 ? 'Almost Done' : hire.progress >= 50 ? 'In Progress' : 'Getting Started'}
                  </Badge>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                {hire.tasks.map(task => (
                  <div key={task.label} className="flex items-center gap-2">
                    <Checkbox checked={task.done} />
                    <Label className={`font-normal text-sm ${task.done ? 'line-through text-muted-foreground' : ''}`}>{task.label}</Label>
                  </div>
                ))}
              </div>
              <div className="flex justify-end mt-4">
                <Button variant="outline" size="sm">Manage Checklist</Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  )
}
