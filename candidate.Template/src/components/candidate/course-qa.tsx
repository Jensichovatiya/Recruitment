import { useState, useEffect } from 'react'
import { MessageSquare, Search, Plus, ThumbsUp, CheckCircle, Pin } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'

export function CourseQA({ courseId, lessonId, candidateId }: { courseId: string, lessonId: string | null, candidateId: string }) {
  const [questions, setQuestions] = useState<any[]>([])
  const [asking, setAsking] = useState(false)
  const [title, setTitle] = useState('')
  const [body, setBody] = useState('')
  const [search, setSearch] = useState('')
  const [viewingQuestionId, setViewingQuestionId] = useState<number | null>(null)
  const [replyBody, setReplyBody] = useState('')

  const fetchQuestions = () => {
    fetch(`${import.meta.env.VITE_CANDIDATE_API_URL}/api/Question/Course/${courseId}${lessonId ? `?lessonId=${lessonId}` : ''}`)
      .then(res => res.json())
      .then(data => {
        if (data.success) {
          setQuestions(data.data)
        }
      })
  }

  useEffect(() => {
    if (courseId) {
      fetchQuestions()
    }
  }, [courseId, lessonId])

  const handleAsk = async () => {
    if (!title || !body) return
    const res = await fetch(`${import.meta.env.VITE_CANDIDATE_API_URL}/api/Question`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        courseId: parseInt(courseId),
        lessonId,
        candidateId: parseInt(candidateId),
        title,
        body
      })
    })
    const data = await res.json()
    if (data.success) {
      setAsking(false)
      setTitle('')
      setBody('')
      fetchQuestions()
    }
  }

  const handleReply = async (questionId: number) => {
    if (!replyBody) return
    const res = await fetch(`${import.meta.env.VITE_CANDIDATE_API_URL}/api/Question/Reply`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        questionId,
        userId: parseInt(candidateId),
        userRole: 'Candidate',
        body: replyBody
      })
    })
    const data = await res.json()
    if (data.success) {
      setReplyBody('')
      fetchQuestions()
    }
  }

  const filtered = questions.filter(q => q.title.toLowerCase().includes(search.toLowerCase()) || q.body.toLowerCase().includes(search.toLowerCase()))
  const viewingQuestion = questions.find(q => q.id === viewingQuestionId)

  if (viewingQuestion) {
    return (
      <div className="space-y-4">
        <Button variant="ghost" size="sm" onClick={() => setViewingQuestionId(null)}>← Back to questions</Button>
        <Card>
          <CardContent className="p-5">
            <div className="flex justify-between items-start">
              <div>
                <h3 className="text-lg font-bold">{viewingQuestion.title}</h3>
                <p className="text-xs text-muted-foreground mt-1">Asked by {viewingQuestion.candidateName}</p>
              </div>
              {viewingQuestion.isResolved && <span className="bg-green-500/10 text-green-600 text-[10px] px-2 py-1 rounded">Resolved</span>}
            </div>
            <p className="mt-3 text-sm">{viewingQuestion.body}</p>
          </CardContent>
        </Card>

        <div className="space-y-3">
          <h4 className="text-sm font-semibold">{viewingQuestion.replies?.length || 0} Replies</h4>
          {viewingQuestion.replies?.map((r: any) => (
            <Card key={r.id} className={r.userRole === 'Tutor' ? 'border-primary/50' : ''}>
              <CardContent className="p-4">
                <div className="flex justify-between items-start mb-2">
                  <span className="text-xs font-semibold">{r.userName} <span className="text-[10px] font-normal text-muted-foreground ml-1">({r.userRole})</span></span>
                </div>
                <p className="text-sm">{r.body}</p>
              </CardContent>
            </Card>
          ))}
        </div>

        <div className="space-y-2 mt-4">
          <Textarea placeholder="Add a reply..." value={replyBody} onChange={e => setReplyBody(e.target.value)} />
          <Button size="sm" onClick={() => handleReply(viewingQuestion.id)}>Post Reply</Button>
        </div>
      </div>
    )
  }

  if (asking) {
    return (
      <div className="space-y-4">
        <h3 className="font-semibold">Ask a new question</h3>
        <div className="space-y-3">
          <Input placeholder="Title" value={title} onChange={e => setTitle(e.target.value)} />
          <Textarea placeholder="Describe your question in detail..." className="min-h-32" value={body} onChange={e => setBody(e.target.value)} />
          <div className="flex gap-2">
            <Button size="sm" onClick={handleAsk}>Post Question</Button>
            <Button size="sm" variant="ghost" onClick={() => setAsking(false)}>Cancel</Button>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      <div className="flex gap-2">
        <div className="relative flex-1">
          <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input className="pl-8 h-9 text-xs" placeholder="Search discussions..." value={search} onChange={e => setSearch(e.target.value)} />
        </div>
        <Button size="sm" className="h-9" onClick={() => setAsking(true)}>
          <Plus className="h-4 w-4 mr-1" /> New question
        </Button>
      </div>

      <div className="space-y-3">
        {filtered.length === 0 ? (
          <div className="text-center py-8">
            <MessageSquare className="h-10 w-10 text-muted-foreground/30 mx-auto mb-2" />
            <p className="text-sm text-muted-foreground">No questions found.</p>
          </div>
        ) : (
          filtered.map(q => (
            <Card key={q.id} className="cursor-pointer hover:bg-accent/50 transition-colors" onClick={() => setViewingQuestionId(q.id)}>
              <CardContent className="p-4">
                <div className="flex justify-between items-start mb-1">
                  <h4 className="text-sm font-semibold flex items-center gap-2">
                    {q.isPinned && <Pin className="h-3 w-3 text-orange-500" />}
                    {q.title}
                  </h4>
                  {q.isResolved && <CheckCircle className="h-4 w-4 text-green-500" />}
                </div>
                <p className="text-xs text-muted-foreground line-clamp-1">{q.body}</p>
                <div className="mt-2 flex items-center gap-3 text-[10px] text-muted-foreground">
                  <span>By {q.candidateName}</span>
                  <span>{q.replies?.length || 0} replies</span>
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>
    </div>
  )
}
