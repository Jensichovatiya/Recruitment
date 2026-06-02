import { useState, useEffect } from 'react'
import { TutorPortalLayout } from '@/components/layout/tutor-portal-layout'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Search, Pin, MessageSquare, CheckCircle } from 'lucide-react'

// Mock Tutor ID for demonstration, normally would come from auth context
const TUTOR_ID = 1

export default function QAManagementPage() {
  const [courses, setCourses] = useState<any[]>([])
  const [selectedCourseId, setSelectedCourseId] = useState<number | null>(null)
  const [questions, setQuestions] = useState<any[]>([])
  const [search, setSearch] = useState('')
  const [replyText, setReplyText] = useState('')
  const [replyingTo, setReplyingTo] = useState<number | null>(null)

  useEffect(() => {
    // Fetch tutor's courses
    fetch(`${import.meta.env.VITE_TUTOR_API_URL}/api/Tutor/GetTutorCourses?tutorId=${TUTOR_ID}`)
      .then(res => res.json())
      .then(data => {
        if (data.success && data.data.length > 0) {
          setCourses(data.data)
          setSelectedCourseId(data.data[0].id)
        }
      })
  }, [])

  useEffect(() => {
    if (selectedCourseId) {
      fetch(`${import.meta.env.VITE_CANDIDATE_API_URL}/api/Question/Course/${selectedCourseId}`)
        .then(res => res.json())
        .then(data => {
          if (data.success) {
            setQuestions(data.data)
          }
        })
    }
  }, [selectedCourseId])

  const handleReply = async (questionId: number) => {
    if (!replyText) return
    const res = await fetch(`${import.meta.env.VITE_CANDIDATE_API_URL}/api/Question/Reply`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        questionId,
        userId: TUTOR_ID,
        userRole: 'Tutor',
        body: replyText
      })
    })
    const data = await res.json()
    if (data.success) {
      setReplyText('')
      setReplyingTo(null)
      // Refresh questions
      const refreshRes = await fetch(`${import.meta.env.VITE_CANDIDATE_API_URL}/api/Question/Course/${selectedCourseId}`)
      const refreshData = await refreshRes.json()
      if (refreshData.success) {
        setQuestions(refreshData.data)
      }
    }
  }

  const filtered = questions.filter(q => q.title.toLowerCase().includes(search.toLowerCase()) || q.body.toLowerCase().includes(search.toLowerCase()))

  return (
    <TutorPortalLayout title="Q&A Management" subtitle="Answer student questions and manage course discussions">
      <div className="flex flex-col md:flex-row gap-6">
        {/* Sidebar for course selection */}
        <div className="w-full md:w-64 space-y-2">
          <h3 className="font-semibold text-sm mb-3">Filter by Course</h3>
          {courses.map(c => (
            <div 
              key={c.id} 
              className={`p-3 text-sm rounded cursor-pointer border ${selectedCourseId === c.id ? 'bg-primary/10 border-primary/30 font-medium text-primary' : 'hover:bg-accent'}`}
              onClick={() => setSelectedCourseId(c.id)}
            >
              {c.title}
            </div>
          ))}
        </div>

        {/* Main content */}
        <div className="flex-1 space-y-4">
          <div className="relative">
            <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input className="pl-8" placeholder="Search questions..." value={search} onChange={e => setSearch(e.target.value)} />
          </div>

          <div className="space-y-4">
            {filtered.length === 0 ? (
              <div className="text-center py-12 border rounded-lg bg-card text-muted-foreground">
                <MessageSquare className="h-12 w-12 mx-auto mb-3 opacity-20" />
                <p>No questions found for this course.</p>
              </div>
            ) : (
              filtered.map(q => (
                <Card key={q.id}>
                  <CardContent className="p-5">
                    <div className="flex justify-between items-start mb-2">
                      <div>
                        <h4 className="font-bold flex items-center gap-2">
                          {q.isPinned && <Pin className="h-4 w-4 text-orange-500" />}
                          {q.title}
                        </h4>
                        <p className="text-xs text-muted-foreground mt-0.5">Asked by {q.candidateName}</p>
                      </div>
                      {q.isResolved && <span className="bg-green-500/10 text-green-600 text-xs px-2 py-1 rounded flex items-center gap-1"><CheckCircle className="h-3 w-3" /> Resolved</span>}
                    </div>
                    <p className="text-sm mt-3">{q.body}</p>

                    {/* Replies */}
                    {q.replies && q.replies.length > 0 && (
                      <div className="mt-4 pl-4 border-l-2 space-y-3">
                        {q.replies.map((r: any) => (
                          <div key={r.id} className="text-sm">
                            <span className="font-semibold text-xs">{r.userName} <span className="text-[10px] text-muted-foreground">({r.userRole})</span></span>
                            <p className="mt-1">{r.body}</p>
                          </div>
                        ))}
                      </div>
                    )}

                    <div className="mt-4">
                      {replyingTo === q.id ? (
                        <div className="space-y-2">
                          <Textarea placeholder="Write your answer..." value={replyText} onChange={e => setReplyText(e.target.value)} />
                          <div className="flex gap-2">
                            <Button size="sm" onClick={() => handleReply(q.id)}>Post Answer</Button>
                            <Button size="sm" variant="ghost" onClick={() => setReplyingTo(null)}>Cancel</Button>
                          </div>
                        </div>
                      ) : (
                        <Button size="sm" variant="outline" onClick={() => { setReplyingTo(q.id); setReplyText(''); }}>Reply</Button>
                      )}
                    </div>
                  </CardContent>
                </Card>
              ))
            )}
          </div>
        </div>
      </div>
    </TutorPortalLayout>
  )
}
