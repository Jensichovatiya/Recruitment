import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { Award, ArrowLeft, AlertCircle, FileText, Loader2 } from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Separator } from '@/components/ui/separator'
import { TakeTestComponent } from '@/pages/candidate/take-test'

export default function CourseExamPage() {
  const { id } = useParams()
  
  const [course, setCourse] = useState<any>(null)
  const [finalExamId, setFinalExamId] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)
  const [started, setStarted] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    const fetchCourse = async () => {
      try {
        const res = await fetch(`${import.meta.env.VITE_API_BASE_URL}/api/Course/GetById/${id}`)
        const data = await res.json()
        if (data.success && data.data) {
          setCourse(data.data)
          if (data.data.examData) {
            try {
              const examObj = JSON.parse(data.data.examData)
              if (examObj.finalExamId) {
                setFinalExamId(examObj.finalExamId.toString())
              } else {
                setError('No final exam configured for this course.')
              }
            } catch (e) {
              setError('Failed to parse course exam data.')
            }
          } else {
            setError('No final exam data available.')
          }
        } else {
          setError('Course not found.')
        }
      } catch (e) {
        setError('Error fetching course details.')
      } finally {
        setLoading(false)
      }
    }
    if (id) fetchCourse()
  }, [id])

  if (loading) {
    return <div className="min-h-screen flex items-center justify-center"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>
  }

  if (error || !finalExamId) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-6">
        <Card className="max-w-lg w-full">
          <CardContent className="p-8 text-center">
            <AlertCircle className="h-12 w-12 text-destructive mx-auto mb-4" />
            <h1 className="text-xl font-bold mb-2">Unavailable</h1>
            <p className="text-muted-foreground text-sm mb-6">{error || 'Final exam is not available.'}</p>
            <Button asChild>
              <Link to={`/candidate/courses/${id}/learn`}>Back to course</Link>
            </Button>
          </CardContent>
        </Card>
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
            <p className="text-xs text-muted-foreground text-center mt-1">{course?.courseTitle}</p>
            <Separator className="my-4" />
            
            <div className="bg-amber-500/10 border border-amber-500/30 rounded-md p-3 mt-4 flex items-start gap-2 text-xs">
              <AlertCircle className="h-4 w-4 text-amber-600 dark:text-amber-400 mt-0.5 shrink-0" />
              <p>Once started, the timer cannot be paused. Make sure you have a stable internet connection.</p>
            </div>
            <div className="flex gap-2 mt-5">
              <Button variant="outline" className="flex-1" asChild>
                <Link to={`/candidate/courses/${course?.courseID}/learn`}><ArrowLeft className="h-3.5 w-3.5 mr-1" />Back</Link>
              </Button>
              <Button className="flex-1" onClick={() => setStarted(true)}>Start exam</Button>
            </div>
          </CardContent>
        </Card>
      </div>
    )
  }

  return <TakeTestComponent testId={finalExamId} returnUrl={`/candidate/courses/${id}/learn`} />
}
