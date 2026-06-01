import { useState, useMemo, useEffect } from 'react'
import { Link } from 'react-router-dom'
import {
  BookOpen, Search, Clock, BarChart3, Trophy, Play,
  CheckCircle2, Filter, TrendingUp,
} from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { CandidatePortalLayout } from '@/components/layout/candidate-portal-layout'
import { cn } from '@/lib/utils'

interface Test {
  id: string; title: string; category: string; difficulty: 'Easy'|'Medium'|'Hard';
  questions: number; duration: number; attempts: number; bestScore?: number;
}

const DIFF_COLOR = {
  Easy: 'bg-green-500/15 text-green-700 dark:text-green-400 border-green-500/30',
  Medium: 'bg-amber-500/15 text-amber-700 dark:text-amber-400 border-amber-500/30',
  Hard: 'bg-red-500/15 text-red-700 dark:text-red-400 border-red-500/30',
}

import { useDynamicCandidateId } from '@/hooks/use-dynamic-candidate'

export default function MockTestsListPage() {
  const candidateId = useDynamicCandidateId()
  const [search, setSearch] = useState('')
  const [cat, setCat] = useState('all')
  const [diff, setDiff] = useState('all')
  const [tab, setTab] = useState('all')
  const [tests, setTests] = useState<Test[]>([])

  useEffect(() => {
    if (!candidateId) return

    Promise.all([
      fetch(`${import.meta.env.VITE_RECRUITMENT_API_URL}/api/Assessment?status=active`).then(r => r.json()),
      fetch(`${import.meta.env.VITE_RECRUITMENT_API_URL}/api/Assessment/candidate/${candidateId}/attempts`).then(r => r.json())
    ])
    .then(([assessmentsRes, attemptsRes]) => {
      if (assessmentsRes.success && assessmentsRes.data) {
        const attemptsData = (attemptsRes.success && attemptsRes.data) ? attemptsRes.data : []
        
        const mapped = assessmentsRes.data.map((t: any) => {
          const testAttempts = attemptsData.filter((a: any) => a.assessmentId === t.assessmentId)
          
          let bestScore = 0
          if (testAttempts.length > 0 && t.maxScore > 0) {
            const highestRawScore = Math.max(...testAttempts.map((a: any) => a.score || 0))
            bestScore = Math.round((highestRawScore / t.maxScore) * 100)
          }

          return {
            id: t.guid,
            title: t.title,
            category: t.sourceModule || 'General',
            difficulty: 'Medium',
            questions: t.questionsCount || 0,
            duration: t.durationMinutes || 0,
            attempts: testAttempts.length,
            bestScore: testAttempts.length > 0 ? bestScore : undefined,
          }
        })
        setTests(mapped)
      }
    })
    .catch(e => {
      console.error(e)
    })
  }, [candidateId])

  const categories = useMemo(() => ['all', ...new Set(tests.map(t => t.category))], [tests])

  const filtered = useMemo(() => tests.filter(t => {
    if (search && !t.title.toLowerCase().includes(search.toLowerCase())) return false
    if (cat !== 'all' && t.category !== cat) return false
    if (diff !== 'all' && t.difficulty !== diff) return false
    if (tab === 'attempted' && t.attempts === 0) return false
    if (tab === 'unattempted' && t.attempts > 0) return false
    return true
  }), [tests, search, cat, diff, tab])

  const attemptedTests = tests.filter(t => t.attempts > 0)
  const stats = {
    attempted: attemptedTests.length,
    avg: attemptedTests.length > 0 ? Math.round(attemptedTests.reduce((s, t) => s + (t.bestScore || 0), 0) / attemptedTests.length) : 0,
    total: tests.reduce((s, t) => s + t.attempts, 0),
  }

  return (
    <CandidatePortalLayout title="Mock Tests" subtitle="Practice with timed tests, track scores, prepare for interviews">
      {/* Stats */}
      <div className="grid gap-3 sm:grid-cols-3 mb-6">
        <Card>
          <CardContent className="p-4 flex items-center gap-3">
            <div className="h-9 w-9 rounded-md bg-primary/10 text-primary flex items-center justify-center"><CheckCircle2 className="h-4 w-4" /></div>
            <div><p className="text-xs text-muted-foreground">Tests attempted</p><p className="text-lg font-bold">{stats.attempted}/{tests.length}</p></div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 flex items-center gap-3">
            <div className="h-9 w-9 rounded-md bg-green-500/10 text-green-500 flex items-center justify-center"><TrendingUp className="h-4 w-4" /></div>
            <div><p className="text-xs text-muted-foreground">Average score</p><p className="text-lg font-bold">{stats.avg}%</p></div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 flex items-center gap-3">
            <div className="h-9 w-9 rounded-md bg-amber-500/10 text-amber-500 flex items-center justify-center"><Trophy className="h-4 w-4" /></div>
            <div><p className="text-xs text-muted-foreground">Total attempts</p><p className="text-lg font-bold">{stats.total}</p></div>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <Card className="mb-4">
        <CardContent className="p-4 flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="h-3.5 w-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 text-muted-foreground" />
            <Input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search tests…" className="h-9 pl-8 text-xs" />
          </div>
          <Select value={cat} onValueChange={setCat}>
            <SelectTrigger className="w-[160px] h-9 text-xs"><SelectValue /></SelectTrigger>
            <SelectContent>
              {categories.map(c => <SelectItem key={c} value={c}>{c === 'all' ? 'All categories' : c}</SelectItem>)}
            </SelectContent>
          </Select>
          <Select value={diff} onValueChange={setDiff}>
            <SelectTrigger className="w-[140px] h-9 text-xs"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All difficulty</SelectItem>
              <SelectItem value="Easy">Easy</SelectItem>
              <SelectItem value="Medium">Medium</SelectItem>
              <SelectItem value="Hard">Hard</SelectItem>
            </SelectContent>
          </Select>
        </CardContent>
      </Card>

      <Tabs value={tab} onValueChange={setTab} className="mb-4">
        <TabsList>
          <TabsTrigger value="all" className="text-xs">All</TabsTrigger>
          <TabsTrigger value="attempted" className="text-xs">Attempted</TabsTrigger>
          <TabsTrigger value="unattempted" className="text-xs">Unattempted</TabsTrigger>
        </TabsList>
      </Tabs>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {filtered.map((t) => (
          <Card key={t.id} className="hover:border-primary/40 transition-colors">
            <CardContent className="p-4 space-y-3">
              <div className="flex items-start justify-between gap-2">
                <div className="h-9 w-9 rounded-md bg-primary/10 text-primary flex items-center justify-center"><BookOpen className="h-4 w-4" /></div>
                <Badge variant="outline" className={cn('text-[10px]', DIFF_COLOR[t.difficulty])}>{t.difficulty}</Badge>
              </div>
              <div>
                <p className="text-sm font-semibold leading-tight">{t.title}</p>
                <p className="text-[10px] text-muted-foreground mt-0.5">{t.category}</p>
              </div>
              <div className="flex items-center gap-3 text-[10px] text-muted-foreground">
                <span className="flex items-center gap-1"><BookOpen className="h-3 w-3" />{t.questions} Q</span>
                <span className="flex items-center gap-1"><Clock className="h-3 w-3" />{t.duration} min</span>
                {t.attempts > 0 && <span className="flex items-center gap-1"><BarChart3 className="h-3 w-3" />{t.attempts} attempt{t.attempts > 1 ? 's' : ''}</span>}
              </div>
              {t.bestScore !== undefined && (
                <div>
                  <div className="flex items-center justify-between text-[10px] mb-1">
                    <span className="text-muted-foreground">Best score</span>
                    <span className="font-semibold">{t.bestScore}%</span>
                  </div>
                  <Progress value={t.bestScore} className="h-1" />
                </div>
              )}
              <Button asChild size="sm" className="w-full">
                <Link to={`/candidate/mock-tests/${t.id}`}>
                  <Play className="mr-1.5 h-3.5 w-3.5" />{t.attempts > 0 ? 'Retake' : 'Start test'}
                </Link>
              </Button>
            </CardContent>
          </Card>
        ))}
      </div>

      {filtered.length === 0 && (
        <div className="text-center py-12">
          <Filter className="h-12 w-12 text-muted-foreground/30 mx-auto mb-3" />
          <p className="text-sm text-muted-foreground">No tests match your filters</p>
        </div>
      )}
    </CandidatePortalLayout>
  )
}

