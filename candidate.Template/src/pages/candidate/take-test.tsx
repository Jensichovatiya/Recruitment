import { useEffect, useState, useCallback, useRef } from 'react'
import { Link, useParams } from 'react-router-dom'
import {
  Clock, ChevronLeft, ChevronRight, Flag, CheckCircle2,
  Trophy, ArrowLeft, AlertCircle, RefreshCw
} from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Separator } from '@/components/ui/separator'
import { CandidatePortalLayout } from '@/components/layout/candidate-portal-layout'
import { toast } from 'sonner'
import { cn } from '@/lib/utils'
import { useDynamicCandidateId } from '@/hooks/use-dynamic-candidate'

interface QOption { id: string; text: string }

interface Q {
  guid: string
  questionText: string
  questionType: 'MultipleChoice' | 'TrueFalse' | 'ShortAnswer' | 'Rating'
  options?: QOption[]
  points: number
  orderNo: number
}

export default function TakeTestPage() {
  const candidateId = useDynamicCandidateId()
  const { id } = useParams() // This is the Assessment Guid
  
  const [current, setCurrent] = useState(0)
  const [answers, setAnswers] = useState<Record<string, string>>({})
  const [flagged, setFlagged] = useState<Set<string>>(new Set())
  const [timeLeft, setTimeLeft] = useState(30 * 60)
  const [testDuration, setTestDuration] = useState(30 * 60)
  const [submitted, setSubmitted] = useState(false)
  const [questions, setQuestions] = useState<Q[]>([])
  const [loading, setLoading] = useState(true)
  const [attemptGuid, setAttemptGuid] = useState<string | null>(null)
  
  // Results
  const [score, setScore] = useState(0)
  const [maxScore, setMaxScore] = useState(0)
  const [passingScore, setPassingScore] = useState(0)

  // Debounce syncing logic
  const syncTimeoutRef = useRef<NodeJS.Timeout | null>(null)
  const [isSyncing, setIsSyncing] = useState(false)

  const loadAssessment = async () => {
    if (!id || !candidateId) return

    try {
      // 1. Get assessment details
      const asRes = await fetch(`${import.meta.env.VITE_RECRUITMENT_API_URL}/api/Assessment/${id}`)
      const asData = await asRes.json()
      
      if (!asData.success) {
        toast.error('Failed to load assessment')
        setLoading(false)
        return
      }

      setQuestions(asData.data.questions || [])
      setPassingScore(asData.data.passingScore)
      const maxPts = (asData.data.questions || []).reduce((acc: number, q: Q) => acc + q.points, 0)
      setMaxScore(maxPts)

      const durationSecs = asData.data.durationMinutes * 60
      setTimeLeft(durationSecs)
      setTestDuration(durationSecs)

      // 2. Start or resume attempt
      const attemptRes = await fetch(`${import.meta.env.VITE_RECRUITMENT_API_URL}/api/Assessment/${id}/attempt?candidateId=${candidateId}`, { method: 'POST' })
      const attemptData = await attemptRes.json()

      if (attemptData.success) {
        setAttemptGuid(attemptData.data.guid)
        
        // Restore previous answers if any
        if (attemptData.data.answers && attemptData.data.answers.length > 0) {
          const restoredAnswers: Record<string, string> = {}
          attemptData.data.answers.forEach((ans: any) => {
            restoredAnswers[ans.questionId] = ans.answerValue
          })
          setAnswers(restoredAnswers)
        }
        
        if (attemptData.data.status === 'Completed') {
          setSubmitted(true)
          setScore(attemptData.data.score || 0)
        }
      } else {
        toast.error('Failed to start attempt')
      }

    } catch (err) {
      console.error(err)
      toast.error('Network error loading test')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadAssessment()
  }, [id, candidateId])

  useEffect(() => {
    if (submitted || loading || !attemptGuid) return
    const i = setInterval(() => setTimeLeft(t => Math.max(t - 1, 0)), 1000)
    return () => clearInterval(i)
  }, [submitted, loading, attemptGuid])

  useEffect(() => {
    if (timeLeft === 0 && !submitted && attemptGuid) {
      submitTest()
    }
  }, [timeLeft, submitted, attemptGuid])

  // Save via Debounced API + LocalStorage Fallback
  const saveAnswers = useCallback((newAnswers: Record<string, string>) => {
    if (!attemptGuid) return

    // Fallback: Save to LocalStorage immediately
    window.localStorage.setItem(`assessment_attempt_${attemptGuid}`, JSON.stringify(newAnswers))

    // Debounced API Sync (2 seconds)
    if (syncTimeoutRef.current) clearTimeout(syncTimeoutRef.current)
    
    setIsSyncing(true)
    syncTimeoutRef.current = setTimeout(async () => {
      try {
        const payload = {
          answers: Object.entries(newAnswers).map(([qId, val]) => ({
            questionId: qId,
            answerValue: val
          }))
        }
        
        await fetch(`${import.meta.env.VITE_RECRUITMENT_API_URL}/api/Assessment/attempt/${attemptGuid}/answers`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        })
      } catch (err) {
        console.error('Failed to sync answers, will retry on next save', err)
      } finally {
        setIsSyncing(false)
      }
    }, 2000)

  }, [attemptGuid])

  const setAnswer = (questionGuid: string, val: string) => {
    const newAnswers = { ...answers, [questionGuid]: val }
    setAnswers(newAnswers)
    saveAnswers(newAnswers)
  }

  const toggleFlag = (questionGuid: string) => {
    const next = new Set(flagged)
    next.has(questionGuid) ? next.delete(questionGuid) : next.add(questionGuid)
    setFlagged(next)
  }

  const submitTest = async () => {
    if (!attemptGuid) return

    // Clear any pending syncs and sync immediately
    if (syncTimeoutRef.current) clearTimeout(syncTimeoutRef.current)
    
    try {
      // First ensure final answers are saved
      const payload = {
        answers: Object.entries(answers).map(([qId, val]) => ({
          questionId: qId,
          answerValue: val
        }))
      }
      await fetch(`${import.meta.env.VITE_RECRUITMENT_API_URL}/api/Assessment/attempt/${attemptGuid}/answers`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      })

      // Then submit the attempt to grade it
      const res = await fetch(`${import.meta.env.VITE_RECRUITMENT_API_URL}/api/Assessment/attempt/${attemptGuid}/submit`, { method: 'POST' })
      const data = await res.json()

      if (data.success) {
        setSubmitted(true)
        setScore(data.data.score || 0)
        window.localStorage.removeItem(`assessment_attempt_${attemptGuid}`)
      } else {
        toast.error('Failed to submit test')
      }
    } catch (err) {
      toast.error('Network error during submission')
    }
  }

  if (loading) {
    return (
      <CandidatePortalLayout title="Mock Test" subtitle="Loading test questions...">
        <div className="flex items-center justify-center h-64">
          <RefreshCw className="h-6 w-6 animate-spin text-muted-foreground" />
        </div>
      </CandidatePortalLayout>
    )
  }

  if (questions.length === 0) {
    return (
      <CandidatePortalLayout title="Mock Test" subtitle="No questions found">
        <div className="flex items-center justify-center h-64 text-muted-foreground">No questions found for this test.</div>
      </CandidatePortalLayout>
    )
  }

  const q = questions[current]
  const minutes = Math.floor(timeLeft / 60)
  const seconds = timeLeft % 60
  const answeredCount = Object.keys(answers).filter(k => answers[k] !== '').length

  const percent = maxScore > 0 ? Math.round((score / maxScore) * 100) : 0
  const passed = percent >= passingScore

  if (submitted) {
    return (
      <CandidatePortalLayout title="Test result" subtitle="Assessment summary">
        <Card className="max-w-2xl mx-auto">
          <CardContent className="p-8 text-center">
            <div className={cn('h-20 w-20 rounded-full mx-auto mb-4 flex items-center justify-center',
              passed ? 'bg-green-500/15 text-green-500' : 'bg-amber-500/15 text-amber-500')}>
              {passed ? <Trophy className="h-10 w-10" /> : <AlertCircle className="h-10 w-10" />}
            </div>
            <p className="text-3xl font-bold">{percent}%</p>
            <p className="text-sm text-muted-foreground mt-1">Score: {score} out of {maxScore}</p>
            <Badge className="mt-3" variant={passed ? 'default' : 'secondary'}>
              {passed ? 'Passed' : 'Review Required'}
            </Badge>
            <Separator className="my-6" />
            <p className="text-sm text-muted-foreground">Your responses have been recorded and will be evaluated by the recruitment team.</p>
            <div className="flex gap-2 justify-center mt-6">
              <Button variant="outline" asChild><Link to="/candidate/mock-tests">Return to Tests</Link></Button>
            </div>
          </CardContent>
        </Card>
      </CandidatePortalLayout>
    )
  }

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <header className="h-14 sticky top-0 z-10 bg-background border-b px-6 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Button variant="ghost" size="sm" asChild>
            <Link to="/candidate/mock-tests"><ArrowLeft className="h-3.5 w-3.5 mr-1" />Exit</Link>
          </Button>
          <Separator orientation="vertical" className="h-6" />
          <p className="text-sm font-semibold">Assessment</p>
          <Badge variant="outline" className="text-[10px]">Active</Badge>
          {isSyncing && <span className="text-[10px] text-muted-foreground flex items-center"><RefreshCw className="h-3 w-3 mr-1 animate-spin" /> Saving...</span>}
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
        <div className="max-w-3xl w-full mx-auto">
          <div className="mb-4 flex items-center justify-between">
            <p className="text-xs text-muted-foreground">Question {current + 1} of {questions.length} ({q.points} pts)</p>
            <Button size="sm" variant={flagged.has(q.guid) ? 'default' : 'outline'} className="h-7 text-xs" onClick={() => toggleFlag(q.guid)}>
              <Flag className="h-3 w-3 mr-1" />{flagged.has(q.guid) ? 'Flagged' : 'Flag'}
            </Button>
          </div>
          <Progress value={((current + 1) / questions.length) * 100} className="h-1 mb-6" />
          
          {/* Dynamic Question Renderer */}
          <Card>
            <CardContent className="p-6">
              <p className="text-base font-medium mb-5">{q.questionText}</p>
              
              {q.questionType === 'MultipleChoice' && q.options && (
                <RadioGroup value={answers[q.guid] ?? ''} onValueChange={(v) => setAnswer(q.guid, v)}>
                  {q.options.map((opt) => (
                    <Label
                      key={opt.id}
                      htmlFor={`opt-${opt.id}`}
                      className={cn(
                        'flex items-center gap-3 p-3 rounded-md border cursor-pointer transition-colors',
                        answers[q.guid] === opt.text ? 'border-primary bg-primary/5' : 'hover:bg-accent',
                      )}
                    >
                      <RadioGroupItem id={`opt-${opt.id}`} value={opt.text} />
                      <span className="text-sm">{opt.text}</span>
                    </Label>
                  ))}
                </RadioGroup>
              )}

              {q.questionType === 'TrueFalse' && (
                <RadioGroup value={answers[q.guid] ?? ''} onValueChange={(v) => setAnswer(q.guid, v)}>
                  {['True', 'False'].map((opt) => (
                    <Label
                      key={opt}
                      htmlFor={`opt-${opt}`}
                      className={cn(
                        'flex items-center gap-3 p-3 rounded-md border cursor-pointer transition-colors',
                        answers[q.guid] === opt ? 'border-primary bg-primary/5' : 'hover:bg-accent',
                      )}
                    >
                      <RadioGroupItem id={`opt-${opt}`} value={opt} />
                      <span className="text-sm">{opt}</span>
                    </Label>
                  ))}
                </RadioGroup>
              )}

              {q.questionType === 'ShortAnswer' && (
                <Textarea 
                  placeholder="Type your answer here..." 
                  value={answers[q.guid] ?? ''}
                  onChange={(e) => setAnswer(q.guid, e.target.value)}
                  className="min-h-[150px]"
                />
              )}

              {q.questionType === 'Rating' && (
                <div className="flex gap-2 justify-center">
                  {[1, 2, 3, 4, 5].map((rating) => (
                    <Button 
                      key={rating}
                      variant={answers[q.guid] === rating.toString() ? 'default' : 'outline'}
                      className="h-12 w-12 text-lg"
                      onClick={() => setAnswer(q.guid, rating.toString())}
                    >
                      {rating}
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
              <Button onClick={submitTest}><CheckCircle2 className="h-3.5 w-3.5 mr-1" />Submit test</Button>
            )}
          </div>
        </div>

        {/* Side panel */}
        <Card className="h-fit hidden lg:block">
          <CardContent className="p-4">
            <p className="text-xs font-semibold mb-3">Question palette</p>
            <div className="grid grid-cols-5 gap-1.5">
              {questions.map((qq, i) => {
                const isAnswered = answers[qq.guid] !== undefined && answers[qq.guid] !== ''
                return (
                  <button
                    key={qq.guid}
                    onClick={() => setCurrent(i)}
                    className={cn(
                      'h-8 w-8 rounded text-xs font-medium border',
                      i === current ? 'border-primary bg-primary text-primary-foreground' :
                        flagged.has(qq.guid) ? 'border-amber-500/50 bg-amber-500/10 text-amber-700 dark:text-amber-400' :
                        isAnswered ? 'border-green-500/40 bg-green-500/10 text-green-700 dark:text-green-400' :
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
