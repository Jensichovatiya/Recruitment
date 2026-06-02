import { useEffect, useState, useMemo } from 'react'
import { Link, useParams } from 'react-router-dom'
import {
  Clock, ChevronLeft, ChevronRight, CheckCircle2, Award,
  ArrowLeft, AlertCircle, FileText, Sparkles
} from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import { Label } from '@/components/ui/label'
import { Separator } from '@/components/ui/separator'

import { cn } from '@/lib/utils'

const getDynamicCandidateId = (): string => {
  if (typeof window === 'undefined') return '1'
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
  return '1'
}

export default function CourseExamPage() {
  const { id } = useParams()
  const candidateId = getDynamicCandidateId()
  const [course, setCourse] = useState<any>(null)

  const [started, setStarted] = useState(false)
  const [current, setCurrent] = useState(0)
  const [answers, setAnswers] = useState<Record<string, number>>({})
  const [timeLeft, setTimeLeft] = useState(30 * 60)
  const [submitted, setSubmitted] = useState(false)
  const [certId, setCertId] = useState<string | null>(null)
  const [issuing, setIssuing] = useState(false)

  useEffect(() => {
    fetch(`${import.meta.env.VITE_CANDIDATE_API_URL}/api/Course/GetCourseById/${id}`)
      .then(res => res.json())
      .then(resData => {
        if (resData.success) {
          setCourse(resData.data)
        }
      })
      .catch(err => console.error("Error fetching course:", err))
  }, [id])

  useEffect(() => {
    if (!started || submitted) return
    const i = setInterval(() => setTimeLeft(t => Math.max(t - 1, 0)), 1000)
    return () => clearInterval(i)
  }, [started, submitted])

  useEffect(() => {
    if (timeLeft === 0 && started && !submitted) setSubmitted(true)
  }, [timeLeft, started, submitted])

  const examInfo = useMemo(() => {
    if (!course || !course.examData) return null
    try {
      const parsed = JSON.parse(course.examData)
      return {
        ...parsed,
        questions: parsed.finalExamQuestions || parsed.questions || [],
        passMark: parsed.passMark || 70
      }
    } catch(e) { return null }
  }, [course])

  const score = (examInfo && examInfo.questions) ? examInfo.questions.reduce((s: number, q: any) => {
    const correctAns = Array.isArray(q.correctOptions) ? q.correctOptions[0] : q.correct;
    return s + (answers[q.id] === correctAns ? 1 : 0)
  }, 0) : 0
  const percent = (examInfo && examInfo.questions) ? Math.round((score / examInfo.questions.length) * 100) : 0
  const passed = examInfo ? percent >= examInfo.passMark : false

  useEffect(() => {
    if (submitted && passed && !certId && !issuing && course) {
      setIssuing(true)
      const newCertId = `CRT-${course.id.toString().toUpperCase()}-${(Date.now() % 10000).toString().padStart(4, '0')}`
      setCertId(newCertId)
      
      fetch(`${import.meta.env.VITE_TUTOR_API_URL}/api/Certificates/Issue`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          candidateID: parseInt(candidateId) || 1,
          certificateName: course.title,
          issuer: "Tracket",
          tutorName: course.tutor || "",
          category: course.category || "General",
          courseID: course.id,
          score: percent,
          color: course.thumbColor || "#3b82f6",
          certificateNumber: newCertId,
          guid: crypto.randomUUID()
        })
      })
      .then(res => res.json())
      .then(data => {
        if (!data.success) console.error('Failed to issue certificate:', data.message)
        setIssuing(false)
      })
      .catch(err => {
        console.error('Error issuing certificate:', err)
        setIssuing(false)
      })
    }
  }, [submitted, passed, certId, issuing, course, percent, candidateId])

  if (!course) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <p className="text-sm text-muted-foreground">Loading exam...</p>
      </div>
    )
  }

  if (!examInfo || !Array.isArray(examInfo.questions) || examInfo.questions.length === 0) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <p className="text-sm text-muted-foreground">Exam content unavailable or no questions found.</p>
      </div>
    )
  }

  if (!started) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-6">
        <Card className="max-w-lg w-full">
          <CardContent className="p-8">
            <div className="h-14 w-14 rounded-full bg-primary/10 text-primary flex items-center justify-center mx-auto mb-4">
              <Award className="h-7 w-7" />
            </div>
            <h1 className="text-xl font-bold text-center">Final certification exam</h1>
            <p className="text-xs text-muted-foreground text-center mt-1">{course.title}</p>
            <Separator className="my-4" />
            <div className="space-y-2 text-xs">
              <Row label="Questions" value={`${examInfo.questions.length}`} />
              <Row label="Time limit" value="30 minutes" />
              <Row label="Pass mark" value={`${examInfo.passMark}%`} />
              <Row label="Attempts allowed" value="3 (unlimited after waiting 24h)" />
              <Row label="Certificate" value="Verifiable, shareable" />
            </div>
            <div className="bg-amber-500/10 border border-amber-500/30 rounded-md p-3 mt-4 flex items-start gap-2 text-xs">
              <AlertCircle className="h-4 w-4 text-amber-600 dark:text-amber-400 mt-0.5 shrink-0" />
              <p>Once started, the timer cannot be paused. Make sure you have a stable internet connection.</p>
            </div>
            <div className="flex gap-2 mt-5">
              <Button variant="outline" className="flex-1" asChild>
                <Link to={`/candidate/courses/${course.id}/learn`}><ArrowLeft className="h-3.5 w-3.5 mr-1" />Back</Link>
              </Button>
              <Button className="flex-1" onClick={() => setStarted(true)}>Start exam</Button>
            </div>
          </CardContent>
        </Card>
      </div>
    )
  }

  if (submitted) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-6">
        <Card className="max-w-2xl w-full">
          <CardContent className="p-8 text-center">
            {passed ? (
              <>
                <div className="h-20 w-20 rounded-full mx-auto mb-4 bg-green-500/15 text-green-500 flex items-center justify-center">
                  <Award className="h-10 w-10" />
                </div>
                <h1 className="text-2xl font-bold flex items-center justify-center gap-2">
                  <Sparkles className="h-6 w-6 text-amber-500" />Congratulations!<Sparkles className="h-6 w-6 text-amber-500" />
                </h1>
                <p className="text-sm text-muted-foreground mt-1">You passed with <span className="font-semibold text-foreground">{percent}%</span></p>
                <Badge className="mt-3" variant="default">Certificate issued</Badge>
                <div className="bg-primary/5 border border-primary/30 rounded-md p-4 mt-5 text-left text-xs">
                  <div className="flex items-center justify-between mb-2">
                    <p className="font-semibold">Certificate ID</p>
                    <span className="font-mono text-primary">{certId || (issuing ? 'Issuing...' : '')}</span>
                  </div>
                  <p className="text-muted-foreground">Added to your profile and resume automatically. Share the verification link with recruiters.</p>
                </div>
                <div className="flex gap-2 justify-center mt-6">
                  <Button variant="outline" asChild><Link to="/candidate/certificates">All certificates</Link></Button>
                  <Button asChild>
                    <Link to={`/candidate/certificates/${certId}`}><Award className="mr-1.5 h-3.5 w-3.5" />View certificate</Link>
                  </Button>
                </div>
              </>
            ) : (
              <>
                <div className="h-20 w-20 rounded-full mx-auto mb-4 bg-amber-500/15 text-amber-500 flex items-center justify-center">
                  <AlertCircle className="h-10 w-10" />
                </div>
                <h1 className="text-2xl font-bold">Almost there</h1>
                <p className="text-sm text-muted-foreground mt-1">You scored {percent}% — pass mark is {examInfo.passMark}%</p>
                <p className="text-xs text-muted-foreground mt-3">Review the lessons and try again. Your next attempt is available immediately.</p>
                <div className="flex gap-2 justify-center mt-6">
                  <Button variant="outline" asChild><Link to={`/candidate/courses/${course.id}/learn`}>Back to course</Link></Button>
                  <Button onClick={() => { setStarted(true); setSubmitted(false); setAnswers({}); setCurrent(0); setTimeLeft(30*60) }}>Retake exam</Button>
                </div>
              </>
            )}
          </CardContent>
        </Card>
      </div>
    )
  }

  const q = examInfo.questions[current]
  const minutes = Math.floor(timeLeft / 60)
  const seconds = timeLeft % 60

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <header className="h-14 sticky top-0 z-10 bg-background border-b px-6 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <FileText className="h-4 w-4 text-primary" />
          <p className="text-sm font-semibold">Final exam · {course.title}</p>
          <Badge variant="outline" className="text-[10px]">Pass mark {examInfo.passMark}%</Badge>
        </div>
        <div className={cn('flex items-center gap-1.5 text-sm font-mono px-3 py-1.5 rounded-md border',
          timeLeft < 300 ? 'border-destructive text-destructive' : 'border-input')}>
          <Clock className="h-3.5 w-3.5" />
          {String(minutes).padStart(2, '0')}:{String(seconds).padStart(2, '0')}
        </div>
      </header>

      <div className="flex-1 max-w-3xl w-full mx-auto p-6">
        <div className="mb-4 flex items-center justify-between">
          <p className="text-xs text-muted-foreground">Question {current + 1} of {examInfo.questions.length}</p>
        </div>
        <Progress value={((current + 1) / examInfo.questions.length) * 100} className="h-1 mb-6" />
        <Card>
          <CardContent className="p-6">
            <p className="text-base font-medium mb-5">{q.text}</p>
            <RadioGroup value={answers[q.id]?.toString() ?? ''} onValueChange={(v) => setAnswers({ ...answers, [q.id]: Number(v) })}>
              {q.options.map((opt: string, i: number) => (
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
          {current < examInfo.questions.length - 1 ? (
            <Button onClick={() => setCurrent(current + 1)}>Next<ChevronRight className="h-3.5 w-3.5 ml-1" /></Button>
          ) : (
            <Button onClick={() => setSubmitted(true)}><CheckCircle2 className="h-3.5 w-3.5 mr-1" />Submit exam</Button>
          )}
        </div>
      </div>
    </div>
  )
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between border-b py-1.5">
      <span className="text-muted-foreground">{label}</span>
      <span className="font-medium">{value}</span>
    </div>
  )
}

