import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import {
  Clock, ChevronLeft, ChevronRight, Flag, CheckCircle2,
  Trophy, ArrowLeft, AlertCircle, Loader2
} from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import { Checkbox } from '@/components/ui/checkbox'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Separator } from '@/components/ui/separator'
import { CandidatePortalLayout } from '@/components/layout/candidate-portal-layout'
import { cn } from '@/lib/utils'

interface Question {
  id: string;
  text: string;
  type: 'SingleChoice' | 'MultipleChoice' | 'TrueFalse' | 'ShortAnswer' | 'Rating';
  options: string[];
  correctOptions: number[];
  correctAnswerText?: string;
  ratingScale?: number;
}

interface TestDetails {
  testID: number;
  title: string;
  durationMinutes: number | null;
  passMark: number | null;
  pointsPerQuestion: number | null;
  questionsData: string;
}

export function TakeTestComponent({ testId, returnUrl }: { testId: string | undefined, returnUrl: string }) {
  const navigate = useNavigate()
  
  const [loading, setLoading] = useState(true)
  const [test, setTest] = useState<TestDetails | null>(null)
  const [questions, setQuestions] = useState<Question[]>([])
  
  const [current, setCurrent] = useState(0)
  const [answers, setAnswers] = useState<Record<string, any>>({})
  const [flagged, setFlagged] = useState<Set<string>>(new Set())
  const [timeLeft, setTimeLeft] = useState<number | null>(null)
  const [submitted, setSubmitted] = useState(false)
  const [submitResult, setSubmitResult] = useState<{ score: number, passed: boolean } | null>(null)

  useEffect(() => {
    const fetchTest = async () => {
      if (!testId) return
      try {
        const res = await fetch(`${import.meta.env.VITE_API_BASE_URL}/api/MockTest/GetById/${testId}`)
        const data = await res.json()
        if (data.success && data.data) {
          setTest(data.data)
          let parsedQuestions: Question[] = []
          if (data.data.questionsData) {
            try { parsedQuestions = JSON.parse(data.data.questionsData) } catch (e) {}
          }
          setQuestions(parsedQuestions)
          if (data.data.durationMinutes) {
            setTimeLeft(data.data.durationMinutes * 60)
          }
        }
      } catch (e) {
        console.error("Failed to fetch test", e)
      } finally {
        setLoading(false)
      }
    }
    fetchTest()
  }, [testId])

  useEffect(() => {
    if (submitted || timeLeft === null || timeLeft <= 0) return
    const i = setInterval(() => setTimeLeft(t => t !== null ? Math.max(t - 1, 0) : null), 1000)
    return () => clearInterval(i)
  }, [submitted, timeLeft])

  useEffect(() => {
    if (timeLeft === 0 && !submitted) handleSubmit()
  }, [timeLeft, submitted])

  const setAnswer = (questionId: string, val: any) => setAnswers(a => ({ ...a, [questionId]: val }))

  const toggleFlag = (questionId: string) => {
    const next = new Set(flagged)
    next.has(questionId) ? next.delete(questionId) : next.add(questionId)
    setFlagged(next)
  }

  const handleSubmit = async () => {
    setSubmitted(true)
    
    // Evaluate score
    let totalScore = 0
    let maxScore = 0
    const defaultPoints = test?.pointsPerQuestion || 1
    
    questions.forEach(q => {
      const qPoints = q.points !== undefined ? q.points : defaultPoints
      maxScore += qPoints

      const ans = answers[q.id]
      if (ans === undefined || ans === null) return

      let isCorrect = false
      if (q.type === 'SingleChoice' || q.type === 'TrueFalse') {
        isCorrect = (ans === q.correctOptions?.[0])
      } else if (q.type === 'MultipleChoice') {
        const arr = Array.isArray(ans) ? ans : []
        const correct = q.correctOptions || []
        isCorrect = arr.length === correct.length && arr.every(v => correct.includes(v))
      } else if (q.type === 'ShortAnswer') {
        isCorrect = String(ans).trim().toLowerCase() === String(q.correctAnswerText || '').trim().toLowerCase()
      } else if (q.type === 'Rating') {
        // Assume rating questions give points just for answering, or compare to a correct rating if we added one
        isCorrect = true 
      }

      if (isCorrect) totalScore += qPoints
    })

    const percent = maxScore > 0 ? (totalScore / maxScore) * 100 : 0
    const passed = percent >= (test?.passMark || 60)
    
    setSubmitResult({ score: totalScore, passed, maxScore })

    try {
      await fetch(`${import.meta.env.VITE_API_BASE_URL}/api/MockTest/SaveAttempt`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          candidateID: 1, // Hardcoded for now
          testID: test?.testID,
          score: totalScore,
          totalQuestions: questions.length,
          answersData: JSON.stringify(answers)
        })
      })
    } catch (e) {
      console.error("Failed to save attempt", e)
    }
  }

  if (loading) {
    return <div className="min-h-screen flex items-center justify-center"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>
  }

  if (!test || questions.length === 0) {
    return <div className="min-h-screen flex items-center justify-center text-muted-foreground">Test not found or has no questions.</div>
  }

  if (submitted && submitResult) {
    const points = test.pointsPerQuestion || 1
    const maxScore = questions.length * points
    const percent = Math.round((submitResult.score / maxScore) * 100)
    
    return (
      <CandidatePortalLayout title="Test result" subtitle="Mock test summary">
        <Card className="max-w-2xl mx-auto">
          <CardContent className="p-8 text-center">
            <div className={cn('h-20 w-20 rounded-full mx-auto mb-4 flex items-center justify-center',
              submitResult.passed ? 'bg-green-500/15 text-green-500' : 'bg-amber-500/15 text-amber-500')}>
              {submitResult.passed ? <Trophy className="h-10 w-10" /> : <AlertCircle className="h-10 w-10" />}
            </div>
            <p className="text-3xl font-bold">{percent}%</p>
            <p className="text-sm text-muted-foreground mt-1">{submitResult.score} of {maxScore} points</p>
            <Badge className="mt-3" variant={submitResult.passed ? 'default' : 'secondary'}>
              {submitResult.passed ? 'Passed' : 'Keep practising'}
            </Badge>
            <Separator className="my-6" />
            <div className="flex gap-2 justify-center mt-6">
              <Button variant="outline" asChild><Link to={returnUrl}>Go back</Link></Button>
              <Button onClick={() => { setAnswers({}); setSubmitted(false); setSubmitResult(null); setCurrent(0); setTimeLeft(test.durationMinutes ? test.durationMinutes * 60 : null) }}>Retake</Button>
            </div>
          </CardContent>
        </Card>
      </CandidatePortalLayout>
    )
  }

  const q = questions[current]
  const answeredCount = Object.keys(answers).filter(k => {
    const v = answers[k];
    if (Array.isArray(v)) return v.length > 0;
    return v !== undefined && v !== '';
  }).length

  return (
    <div className="min-h-screen bg-background flex flex-col">
      {/* Top bar */}
      <header className="h-14 sticky top-0 z-10 bg-background border-b px-6 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Button variant="ghost" size="sm" asChild>
            <Link to={returnUrl}><ArrowLeft className="h-3.5 w-3.5 mr-1" />Exit</Link>
          </Button>
          <Separator orientation="vertical" className="h-6" />
          <p className="text-sm font-semibold">{test.title}</p>
        </div>
        {timeLeft !== null && (
          <div className={cn(
            'flex items-center gap-1.5 text-sm font-mono px-3 py-1.5 rounded-md border',
            timeLeft < 300 ? 'border-destructive text-destructive' : 'border-input',
          )}>
            <Clock className="h-3.5 w-3.5" />
            {String(Math.floor(timeLeft / 60)).padStart(2, '0')}:{String(timeLeft % 60).padStart(2, '0')}
          </div>
        )}
      </header>

      <div className="flex-1 grid lg:grid-cols-[1fr_280px] gap-6 p-6 max-w-7xl mx-auto w-full">
        {/* Question */}
        <div className="w-full">
          <div className="mb-4 flex items-center justify-between">
            <p className="text-xs text-muted-foreground">Question {current + 1} of {questions.length}</p>
            <Button size="sm" variant={flagged.has(q.id) ? 'default' : 'outline'} className="h-7 text-xs" onClick={() => toggleFlag(q.id)}>
              <Flag className="h-3 w-3 mr-1" />{flagged.has(q.id) ? 'Flagged' : 'Flag'}
            </Button>
          </div>
          <Progress value={((current + 1) / questions.length) * 100} className="h-1 mb-6" />
          <Card>
            <CardContent className="p-6">
              <p className="text-base font-medium mb-5">{q.text}</p>
              
              {(q.type === 'SingleChoice' || q.type === 'TrueFalse') && (
                <RadioGroup value={answers[q.id]?.toString() ?? ''} onValueChange={(v) => setAnswer(q.id, Number(v))}>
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
              )}

              {q.type === 'MultipleChoice' && (
                <div className="space-y-3">
                  {q.options.map((opt, i) => {
                    const checked = (answers[q.id] || []).includes(i);
                    return (
                      <Label
                        key={i}
                        htmlFor={`opt-${i}`}
                        className={cn(
                          'flex items-center gap-3 p-3 rounded-md border cursor-pointer transition-colors',
                          checked ? 'border-primary bg-primary/5' : 'hover:bg-accent',
                        )}
                      >
                        <Checkbox 
                          id={`opt-${i}`} 
                          checked={checked}
                          onCheckedChange={(c) => {
                            const arr = [...(answers[q.id] || [])];
                            if (c) arr.push(i);
                            else {
                              const idx = arr.indexOf(i);
                              if (idx > -1) arr.splice(idx, 1);
                            }
                            setAnswer(q.id, arr);
                          }} 
                        />
                        <span className="text-sm">{opt}</span>
                      </Label>
                    )
                  })}
                </div>
              )}

              {q.type === 'ShortAnswer' && (
                <Input 
                  placeholder="Type your answer here..." 
                  value={answers[q.id] || ''} 
                  onChange={(e) => setAnswer(q.id, e.target.value)} 
                />
              )}

              {q.type === 'Rating' && (
                <div className="flex gap-4">
                  {Array.from({ length: q.ratingScale || 5 }).map((_, i) => (
                    <Button 
                      key={i} 
                      variant={answers[q.id] === i + 1 ? 'default' : 'outline'}
                      onClick={() => setAnswer(q.id, i + 1)}
                    >
                      {i + 1}
                    </Button>
                  ))}
                </div>
              )}

            </CardContent>
          </Card>

          <div className="flex items-center justify-between mt-6">
            <Button variant="outline" disabled={current === 0} onClick={() => setCurrent(current - 1)}>
              <ChevronLeft className="h-3.5 w-3.5 mr-1" />Previous
            </Button>
            {current < questions.length - 1 ? (
              <Button onClick={() => setCurrent(current + 1)}>Next<ChevronRight className="h-3.5 w-3.5 ml-1" /></Button>
            ) : (
              <Button onClick={handleSubmit}><CheckCircle2 className="h-3.5 w-3.5 mr-1" />Submit test</Button>
            )}
          </div>
        </div>

        {/* Side panel */}
        <Card className="h-fit hidden lg:block">
          <CardContent className="p-4">
            <p className="text-xs font-semibold mb-3">Question palette</p>
            <div className="grid grid-cols-5 gap-1.5">
              {questions.map((qq, i) => {
                const isAns = answers[qq.id] !== undefined && (Array.isArray(answers[qq.id]) ? answers[qq.id].length > 0 : answers[qq.id] !== '');
                return (
                  <button
                    key={qq.id}
                    onClick={() => setCurrent(i)}
                    className={cn(
                      'h-8 w-8 rounded text-xs font-medium border',
                      i === current ? 'border-primary bg-primary text-primary-foreground' :
                        flagged.has(qq.id) ? 'border-amber-500/50 bg-amber-500/10 text-amber-700 dark:text-amber-400' :
                        isAns ? 'border-green-500/40 bg-green-500/10 text-green-700 dark:text-green-400' :
                        'border-input bg-card hover:bg-accent',
                    )}
                  >
                    {i + 1}
                  </button>
                )
              })}
            </div>
            <Separator className="my-4" />
            <div className="space-y-1.5 text-[10px]">
              <Legend color="bg-green-500" label={`Answered (${answeredCount})`} />
              <Legend color="bg-amber-500" label={`Flagged (${flagged.size})`} />
              <Legend color="bg-muted" label={`Not visited (${questions.length - answeredCount})`} />
            </div>
            <Button variant="destructive" size="sm" className="w-full mt-4" onClick={handleSubmit}>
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

export default function TakeTestPage() {
  const { id } = useParams()
  return <TakeTestComponent testId={id} returnUrl="/candidate/mock-tests" />
}
