import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { GripVertical, Star, Mail, Calendar } from 'lucide-react'

type PipelineCandidate = { name: string; role: string; score: number; source: string; days: number }

const stages: { name: string; color: string; candidates: PipelineCandidate[] }[] = [
  {
    name: 'Applied', color: 'bg-gray-500',
    candidates: [
      { name: 'Tom Garcia', role: 'Data Entry', score: 68, source: 'Agency', days: 1 },
      { name: 'Sofia Martinez', role: 'Sales Exec', score: 72, source: 'Job Board', days: 2 },
      { name: 'Kevin Brown', role: 'React Dev', score: 65, source: 'Career Page', days: 3 },
    ],
  },
  {
    name: 'Screening', color: 'bg-blue-500',
    candidates: [
      { name: 'Marcus Johnson', role: 'Sales Exec', score: 78, source: 'Job Board', days: 4 },
      { name: 'Emma Wilson', role: 'Warehouse Sup', score: 72, source: 'Walk-in', days: 7 },
      { name: 'Lisa Brown', role: 'Reg. Nurse', score: 82, source: 'Agency', days: 8 },
      { name: 'Nina Patel', role: 'Forklift Op', score: 74, source: 'Walk-in', days: 4 },
    ],
  },
  {
    name: 'Interview', color: 'bg-yellow-500',
    candidates: [
      { name: 'Priya Sharma', role: 'DevOps Eng', score: 85, source: 'Referral', days: 5 },
      { name: 'Alex Rodriguez', role: 'Mktg Manager', score: 80, source: 'Career Page', days: 6 },
      { name: 'David Kim', role: 'QA Engineer', score: 86, source: 'LinkedIn', days: 9 },
      { name: 'Chris Anderson', role: 'React Dev', score: 90, source: 'Referral', days: 12 },
    ],
  },
  {
    name: 'Offer', color: 'bg-orange-500',
    candidates: [
      { name: 'Sarah Chen', role: 'React Dev', score: 92, source: 'LinkedIn', days: 2 },
    ],
  },
  {
    name: 'Hired', color: 'bg-green-500',
    candidates: [
      { name: 'James Park', role: 'Fin. Analyst', score: 88, source: 'Job Board', days: 14 },
    ],
  },
]

export default function PipelinePage() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div><h1 className="text-2xl font-bold tracking-tight">Hiring Pipeline</h1><p className="text-muted-foreground">Drag-and-drop candidates through recruitment stages.</p></div>
        <Select defaultValue="all"><SelectTrigger className="w-52"><SelectValue /></SelectTrigger>
          <SelectContent><SelectItem value="all">All Jobs</SelectItem><SelectItem value="job-001">Senior React Developer</SelectItem><SelectItem value="job-002">Sales Executive</SelectItem><SelectItem value="job-003">DevOps Engineer</SelectItem><SelectItem value="job-005">Warehouse Supervisor</SelectItem></SelectContent>
        </Select>
      </div>

      <div className="flex gap-4 overflow-x-auto pb-4">
        {stages.map(stage => (
          <div key={stage.name} className="min-w-[280px] flex-shrink-0">
            <Card>
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className={`h-3 w-3 rounded-full ${stage.color}`} />
                    <CardTitle className="text-sm">{stage.name}</CardTitle>
                  </div>
                  <Badge variant="secondary" className="text-xs">{stage.candidates.length}</Badge>
                </div>
              </CardHeader>
              <CardContent className="space-y-2">
                {stage.candidates.map(c => (
                  <div key={c.name} className="rounded-lg border bg-card p-3 hover:shadow-sm cursor-grab active:cursor-grabbing transition-shadow">
                    <div className="flex items-start gap-2">
                      <GripVertical className="h-4 w-4 text-muted-foreground mt-0.5 shrink-0" />
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <Avatar className="h-6 w-6"><AvatarFallback className="text-[10px]">{c.name.split(' ').map(n => n[0]).join('')}</AvatarFallback></Avatar>
                          <span className="font-medium text-sm truncate">{c.name}</span>
                        </div>
                        <p className="text-xs text-muted-foreground mt-1">{c.role}</p>
                        <div className="flex items-center justify-between mt-2">
                          <div className="flex items-center gap-1">
                            <Star className="h-3 w-3 text-yellow-500" />
                            <span className="text-xs">{c.score}%</span>
                          </div>
                          <Badge variant="outline" className="text-[10px] px-1">{c.source}</Badge>
                        </div>
                        <div className="flex items-center gap-2 mt-2">
                          <span className="text-[10px] text-muted-foreground">{c.days}d in stage</span>
                          <div className="flex-1" />
                          <Button variant="ghost" size="icon" className="h-5 w-5"><Mail className="h-3 w-3" /></Button>
                          <Button variant="ghost" size="icon" className="h-5 w-5"><Calendar className="h-3 w-3" /></Button>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>
          </div>
        ))}
      </div>
    </div>
  )
}
