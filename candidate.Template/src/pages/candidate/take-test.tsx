import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import {
  Clock, ChevronLeft, ChevronRight, Flag, CheckCircle2,
  Trophy, ArrowLeft, AlertCircle,
} from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import { Label } from '@/components/ui/label'
import { Separator } from '@/components/ui/separator'
import { CandidatePortalLayout } from '@/components/layout/candidate-portal-layout'
import { cn } from '@/lib/utils'

interface Q { id: string; text: string; options: string[]; correct: number }

const getDynamicCandidateId = (): string => {
  if (typeof window === 'undefined') return ''
  const params = new URLSearchParams(window.location.search)
  const queryId = params.get('candidateId')
  if (queryId) {
    window.localStorage.setItem('candidateId', queryId)
    return queryId
  }
  const savedId = window.localStorage.getItem('candidateId')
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
  return ''
}

export default function TakeTestPage() {
  const candidateId = getDynamicCandidateId()
  const { id } = useParams()
  const [current, setCurrent] = useState(0)
  const [answers, setAnswers] = useState<Record<string, number>>({})
  const [flagged, setFlagged] = useState<Set<string>>(new Set())
  const [timeLeft, setTimeLeft] = useState(30 * 60) // Default 30 min
  const [testDuration, setTestDuration] = useState(30 * 60)
  const [submitted, setSubmitted] = useState(false)
  const [questions, setQuestions] = useState<Q[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (id) {
      fetch(`${import.meta.env.VITE_TUTOR_API_URL}/api/MockTest/GetById/${id}`)
        .then(r => r.json())
        .then(res => {
          if (res.success && res.data) {
            const parsedQuestions = JSON.parse(res.data.questionsData || '[]')
            setQuestions(parsedQuestions)
            if (res.data.durationMinutes) {
              const d = res.data.durationMinutes * 60
              setTimeLeft(d)
              setTestDuration(d)
            }
          }
          setLoading(false)
        })
        .catch(e => {
          console.error(e)
          setLoading(false)
        })
    }
  }, [id])

  useEffect(() => {
    if (submitted) return
    const i = setInterval(() => setTimeLeft(t => Math.max(t - 1, 0)), 1000)
    return () => clearInterval(i)
  }, [submitted])

  useEffect(() => {
    if (timeLeft === 0 && !submitted) setSubmitted(true)
  }, [timeLeft, submitted])

  if (loading) {
    return (
      <CandidatePortalLayout title="Mock Test" subtitle="Loading test questions...">
        <div className="flex items-center justify-center h-64">Loading...</div>
      </CandidatePortalLayout>
    )
  }

  if (questions.length === 0) {
    return (
      <CandidatePortalLayout title="Mock Test" subtitle="No questions found">
        <div className="flex items-center justify-center h-64">No questions found for this test.</div>
      </CandidatePortalLayout>
    )
  }

  const q = questions[current]
  const minutes = Math.floor(timeLeft / 60)
  const seconds = timeLeft % 60
  const answeredCount = Object.keys(answers).length

  const score = questions.reduce((s, q) => s + (answers[q.id] === q.correct ? 1 : 0), 0)
  const percent = Math.round((score / questions.length) * 100)
  const passed = percent >= 60

  const setAnswer = (val: number) => setAnswers(a => ({ ...a, [q.id]: val }))

  const toggleFlag = () => {
    const next = new Set(flagged)
    next.has(q.id) ? next.delete(q.id) : next.add(q.id)
    setFlagged(next)
  }

  const submitTest = () => {
    const score = questions.reduce((s, q) => s + (answers[q.id] === q.correct ? 1 : 0), 0)
    fetch(`${import.meta.env.VITE_MENTORING_API_URL}/api/MockTest/SaveAttempt`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        CandidateID: Number(candidateId || '0'),
        TestID: Number(id),
        Score: score,
        TotalQuestions: questions.length,
        AnswersData: JSON.stringify(answers)
      })
    })
    .then(r => r.json())
    .then(res => {
      if (res.success) {
        setSubmitted(true)
      }
    })
    .catch(e => console.error(e))
  }

  if (submitted) {
    return (
      <CandidatePortalLayout title="Test result" subtitle="Mock test summary">
        <Card className="max-w-2xl mx-auto">
          <CardContent className="p-8 text-center">
            <div className={cn('h-20 w-20 rounded-full mx-auto mb-4 flex items-center justify-center',
              passed ? 'bg-green-500/15 text-green-500' : 'bg-amber-500/15 text-amber-500')}>
              {passed ? <Trophy className="h-10 w-10" /> : <AlertCircle className="h-10 w-10" />}
            </div>
            <p className="text-3xl font-bold">{percent}%</p>
            <p className="text-sm text-muted-foreground mt-1">{score} of {questions.length} correct</p>
            <Badge className="mt-3" variant={passed ? 'default' : 'secondary'}>
              {passed ? 'Passed' : 'Keep practising'}
            </Badge>
            <Separator className="my-6" />
            <div className="grid grid-cols-3 gap-3 text-left">
              <Card className="bg-muted/30">
                <CardContent className="p-3"><p className="text-[10px] text-muted-foreground">Correct</p><p className="text-sm font-bold text-green-500">{score}</p></CardContent>
              </Card>
              <Card className="bg-muted/30">
                <CardContent className="p-3"><p className="text-[10px] text-muted-foreground">Wrong</p><p className="text-sm font-bold text-red-500">{answeredCount - score}</p></CardContent>
              </Card>
              <Card className="bg-muted/30">
                <CardContent className="p-3"><p className="text-[10px] text-muted-foreground">Skipped</p><p className="text-sm font-bold">{questions.length - answeredCount}</p></CardContent>
              </Card>
            </div>
            <div className="flex gap-2 justify-center mt-6">
              <Button variant="outline" asChild><Link to="/candidate/mock-tests">All tests</Link></Button>
              <Button onClick={() => { setAnswers({}); setSubmitted(false); setCurrent(0); setTimeLeft(testDuration) }}>Retake</Button>
            </div>
          </CardContent>
        </Card>
      </CandidatePortalLayout>
    )
  }

  return (
    <div className="min-h-screen bg-background flex flex-col">
      {/* Top bar */}
      <header className="h-14 sticky top-0 z-10 bg-background border-b px-6 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Button variant="ghost" size="sm" asChild>
            <Link to="/candidate/mock-tests"><ArrowLeft className="h-3.5 w-3.5 mr-1" />Exit</Link>
          </Button>
          <Separator orientation="vertical" className="h-6" />
          <p className="text-sm font-semibold">JavaScript Fundamentals</p>
          <Badge variant="outline" className="text-[10px]">Test #{id}</Badge>
        </div>
        <div className={cn(
          'flex items-center gap-1.5 text-sm font-mono px-3 py-1.5 rounded-md border',
          timeLeft < 300 ? 'border-destructive text-destructive' : 'border-input',
        )}>
          <Clock className="h-3.5 w-3.5" />
          {String(minutes).padStart(2, '0')}:{String(seconds).padStart(2, '0')}
        </div>
      </header>

      <div className="flex-1 grid lg:grid-cols-[1fr_280px] gap-6 p-6">
        {/* Question */}
        <div className="max-w-3xl w-full mx-auto">
          <div className="mb-4 flex items-center justify-between">
            <p className="text-xs text-muted-foreground">Question {current + 1} of {questions.length}</p>
            <Button size="sm" variant={flagged.has(q.id) ? 'default' : 'outline'} className="h-7 text-xs" onClick={toggleFlag}>
              <Flag className="h-3 w-3 mr-1" />{flagged.has(q.id) ? 'Flagged' : 'Flag'}
            </Button>
          </div>
          <Progress value={((current + 1) / questions.length) * 100} className="h-1 mb-6" />
          <Card>
            <CardContent className="p-6">
              <p className="text-base font-medium mb-5">{q.text}</p>
              <RadioGroup value={answers[q.id]?.toString() ?? ''} onValueChange={(v) => setAnswer(Number(v))}>
                {q.options.map((opt, i) => (
                  <Label
                    key={i}
                    htmlFor={`opt-${i}`}
                    className={cn(
                      'flex items-center gap-3 p-3 rounded-md border cursor-pointer transition-colors',
                      answers[q.id] === i ? 'border-primary bg-primary/5' : 'hover:bg-accent',
                    )}
                  >
                    <RadioGroupItem id={`opt-${i}`} value={i.toString()} />
                    <span className="text-sm">{opt}</span>
                  </Label>
                ))}
              </RadioGroup>
            </CardContent>
          </Card>

          <div className="flex items-center justify-between mt-6">
            <Button variant="outline" disabled={current === 0} onClick={() => setCurrent(current - 1)}>
              <ChevronLeft className="h-3.5 w-3.5 mr-1" />Previous
            </Button>
            {current < questions.length - 1 ? (
              <Button onClick={() => setCurrent(current + 1)}>Next<ChevronRight className="h-3.5 w-3.5 ml-1" /></Button>
            ) : (
              <Button onClick={submitTest}><CheckCircle2 className="h-3.5 w-3.5 mr-1" />Submit test</Button>
            )}
          </div>
        </div>

        {/* Side panel */}
        <Card className="h-fit hidden lg:block">
          <CardContent className="p-4">
            <p className="text-xs font-semibold mb-3">Question palette</p>
            <div className="grid grid-cols-5 gap-1.5">
              {questions.map((qq, i) => (
                <button
                  key={qq.id}
                  onClick={() => setCurrent(i)}
                  className={cn(
                    'h-8 w-8 rounded text-xs font-medium border',
                    i === current ? 'border-primary bg-primary text-primary-foreground' :
                      flagged.has(qq.id) ? 'border-amber-500/50 bg-amber-500/10 text-amber-700 dark:text-amber-400' :
                      answers[qq.id] !== undefined ? 'border-green-500/40 bg-green-500/10 text-green-700 dark:text-green-400' :
                      'border-input bg-card hover:bg-accent',
                  )}
                >
                  {i + 1}
                </button>
              ))}
            </div>
            <Separator className="my-4" />
            <div className="space-y-1.5 text-[10px]">
              <Legend color="bg-green-500" label={`Answered (${answeredCount})`} />
              <Legend color="bg-amber-500" label={`Flagged (${flagged.size})`} />
              <Legend color="bg-muted" label={`Not visited (${questions.length - answeredCount})`} />
            </div>
            <Button variant="destructive" size="sm" className="w-full mt-4" onClick={submitTest}>
              Submit test
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

function Legend({ color, label }: { color: string; label: string }) {
  return (
    <div className="flex items-center gap-2">
      <span className={cn('h-2.5 w-2.5 rounded-sm', color)} />
      <span className="text-muted-foreground">{label}</span>
    </div>
  )
}

