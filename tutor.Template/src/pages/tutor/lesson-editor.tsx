/**
 * LessonEditor — slide-out sheet for editing any lesson type.
 * Types: video | reading | quiz
 * Exports: LessonEditor, createLesson, lessonSummary, Lesson, LessonType, QuizLesson, QuizQuestion
 */
import { useState, useEffect } from 'react'
import {
  PlayCircle, FileText, ListChecks, Plus, Trash2,
  Upload, Link as LinkIcon, Eye, EyeOff,
} from 'lucide-react'
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetFooter } from '@/components/ui/sheet'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Badge } from '@/components/ui/badge'
import { Switch } from '@/components/ui/switch'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import { Separator } from '@/components/ui/separator'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { RichEditor } from '@/components/ui/rich-editor'
import { cn } from '@/lib/utils'

// ─── Types ────────────────────────────────────────────────────────────────────

export type LessonType = 'video' | 'reading' | 'quiz'

export interface QuizOption {
  id: string
  text: string
  isCorrect: boolean
}

export interface QuizQuestion {
  id: string
  text: string
  type: 'single' | 'multiple'
  options: QuizOption[]
  explanation?: string
}

export interface BaseLesson {
  id: string
  type: LessonType
  title: string
  isPreview?: boolean
}

export interface VideoLesson extends BaseLesson {
  type: 'video'
  source: 'youtube' | 'upload'
  videoUrl: string
  videoFilePath?: string
  duration: string
  resources: Resource[]
}

export interface ReadingLesson extends BaseLesson {
  type: 'reading'
  content: string
  readingMinutes: number
  resources: Resource[]
}

export interface QuizLesson extends BaseLesson {
  type: 'quiz'
  questions: QuizQuestion[]
  passMark: number
  timeLimitSecs?: number
}

export interface Resource {
  id: string
  name: string
  url: string
}

export type Lesson = VideoLesson | ReadingLesson | QuizLesson

// ─── Helpers ─────────────────────────────────────────────────────────────────

export function createLesson(type: LessonType): Lesson {
  const base = { id: `l${Date.now()}`, isPreview: false }
  if (type === 'video') return { ...base, type: 'video', title: '', source: 'upload', videoUrl: '', duration: '0:00', resources: [] }
  if (type === 'reading') return { ...base, type: 'reading', title: '', content: '', readingMinutes: 5, resources: [] }
  return { ...base, type: 'quiz', title: '', questions: [], passMark: 60 }
}

export function lessonSummary(l: Lesson): string {
  if (l.type === 'video') return l.duration || '—'
  if (l.type === 'reading') return `~${(l as ReadingLesson).readingMinutes} min read`
  const q = (l as QuizLesson).questions.length
  return `${q} question${q !== 1 ? 's' : ''}`
}

// ─── LessonEditor Sheet ───────────────────────────────────────────────────────

interface LessonEditorProps {
  open: boolean
  lesson: Lesson | null
  onClose: () => void
  onSave: (lesson: Lesson) => void
}

export function LessonEditor({ open, lesson, onClose, onSave }: LessonEditorProps) {
  const [draft, setDraft] = useState<Lesson | null>(null)

  useEffect(() => {
    if (lesson) setDraft({ ...lesson })
  }, [lesson])

  if (!draft) return null

  const Icon = draft.type === 'video' ? PlayCircle : draft.type === 'reading' ? FileText : ListChecks

  const handleSave = () => {
    if (!draft.title.trim()) return
    onSave(draft)
  }

  const patch = (changes: Partial<Lesson>) =>
    setDraft(prev => prev ? { ...prev, ...changes } as Lesson : prev)

  return (
    <Sheet open={open} onOpenChange={v => { if (!v) onClose() }}>
      <SheetContent side="right" className="w-full sm:max-w-2xl flex flex-col p-0 gap-0">
        <SheetHeader className="px-6 pt-6 pb-4 border-b">
          <div className="flex items-center gap-2">
            <Icon className="h-4 w-4 text-primary" />
            <SheetTitle className="text-base capitalize">{draft.type} lesson</SheetTitle>
            <Badge variant="outline" className="text-[10px] ml-auto capitalize">{draft.type}</Badge>
          </div>
        </SheetHeader>

        <div className="flex-1 overflow-y-auto px-6 py-5 space-y-5">
          {/* Title + Preview toggle */}
          <div className="flex gap-3 items-end">
            <div className="flex-1">
              <Label className="text-xs">Lesson title *</Label>
              <Input
                value={draft.title}
                onChange={e => patch({ title: e.target.value })}
                placeholder={`e.g. ${draft.type === 'video' ? 'Introduction to React Hooks' : draft.type === 'reading' ? 'Key Concepts Overview' : 'Module 1 Quiz'}`}
                className="mt-1 h-9 text-sm"
              />
            </div>
            <div className="flex items-center gap-2 pb-0.5">
              {draft.isPreview ? <Eye className="h-3.5 w-3.5 text-green-600" /> : <EyeOff className="h-3.5 w-3.5 text-muted-foreground" />}
              <Label className="text-xs cursor-pointer">
                <Switch
                  checked={!!draft.isPreview}
                  onCheckedChange={v => patch({ isPreview: v })}
                  className="scale-75"
                />
              </Label>
              <span className="text-xs text-muted-foreground">Free preview</span>
            </div>
          </div>

          {/* ─── VIDEO ─────────────────────────────────────────────────── */}
          {draft.type === 'video' && (
            <VideoLessonForm lesson={draft as VideoLesson} onChange={patch} />
          )}

          {/* ─── READING ───────────────────────────────────────────────── */}
          {draft.type === 'reading' && (
            <ReadingLessonForm lesson={draft as ReadingLesson} onChange={patch} />
          )}

          {/* ─── QUIZ ──────────────────────────────────────────────────── */}
          {draft.type === 'quiz' && (
            <QuizLessonForm lesson={draft as QuizLesson} onChange={patch} />
          )}
        </div>

        <SheetFooter className="px-6 py-4 border-t">
          <Button variant="outline" onClick={onClose}>Cancel</Button>
          <Button onClick={handleSave} disabled={!draft.title.trim()}>Save lesson</Button>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  )
}

// ─── Video form ───────────────────────────────────────────────────────────────

function VideoLessonForm({ lesson, onChange }: { lesson: VideoLesson; onChange: (p: Partial<Lesson>) => void }) {
  return (
    <div className="space-y-4">
      {/* Source tabs */}
      <div>
        <Label className="text-xs mb-2 block">Video source</Label>
        <Tabs value={lesson.source} onValueChange={v => onChange({ source: v as 'youtube' | 'upload' } as any)}>
          <TabsList className="grid grid-cols-2 w-56">
            <TabsTrigger value="upload" className="text-xs"><Upload className="h-3 w-3 mr-1" />Upload file</TabsTrigger>
            <TabsTrigger value="youtube" className="text-xs"><LinkIcon className="h-3 w-3 mr-1" />YouTube URL</TabsTrigger>
          </TabsList>

          <TabsContent value="upload" className="mt-3">
            <div
              className="border-2 border-dashed rounded-lg p-8 text-center cursor-pointer hover:border-primary/50 hover:bg-muted/30 transition-colors"
              onClick={() => document.getElementById('video-file-upload')?.click()}
            >
              <Upload className="h-8 w-8 text-muted-foreground mx-auto mb-2" />
              <p className="text-sm text-muted-foreground">
                {lesson.videoFilePath ? `✅ ${lesson.videoFilePath}` : 'Click to upload video'}
              </p>
              <p className="text-[10px] text-muted-foreground mt-1">MP4, MOV, WebM — max 4 GB</p>
              <input
                id="video-file-upload"
                type="file"
                className="hidden"
                accept="video/*"
                onChange={e => {
                  const f = e.target.files?.[0]
                  if (f) onChange({ videoFilePath: f.name, videoUrl: '' } as any)
                }}
              />
            </div>
          </TabsContent>

          <TabsContent value="youtube" className="mt-3">
            <div>
              <Label className="text-xs">YouTube URL</Label>
              <Input
                value={lesson.videoUrl}
                onChange={e => onChange({ videoUrl: e.target.value } as any)}
                placeholder="https://www.youtube.com/watch?v=..."
                className="mt-1 h-9 text-xs"
              />
              {lesson.videoUrl && (
                <p className="text-[10px] text-green-600 mt-1">✓ URL set</p>
              )}
            </div>
          </TabsContent>
        </Tabs>
      </div>

      <div>
        <Label className="text-xs">Duration</Label>
        <Input
          value={lesson.duration}
          onChange={e => onChange({ duration: e.target.value } as any)}
          placeholder="e.g. 12:30"
          className="mt-1 h-9 text-xs w-32"
        />
      </div>

      <ResourceList
        resources={lesson.resources}
        onChange={r => onChange({ resources: r } as any)}
      />
    </div>
  )
}

// ─── Reading form ─────────────────────────────────────────────────────────────

function ReadingLessonForm({ lesson, onChange }: { lesson: ReadingLesson; onChange: (p: Partial<Lesson>) => void }) {
  return (
    <div className="space-y-4">
      <div>
        <div className="flex items-center justify-between mb-1.5">
          <Label className="text-xs">Content</Label>
          <span className="text-[10px] text-muted-foreground">Rich text supported</span>
        </div>
        <RichEditor
          variant="rich"
          value={lesson.content}
          onChange={v => onChange({ content: v } as any)}
          placeholder="Write your lesson content here…"
        />
      </div>
      <div>
        <Label className="text-xs">Estimated reading time (minutes)</Label>
        <Input
          type="number"
          min={1}
          value={lesson.readingMinutes}
          onChange={e => onChange({ readingMinutes: Math.max(1, Number(e.target.value)) } as any)}
          className="mt-1 h-9 text-xs w-24"
        />
      </div>
      <ResourceList
        resources={lesson.resources}
        onChange={r => onChange({ resources: r } as any)}
      />
    </div>
  )
}

// ─── Quiz form ────────────────────────────────────────────────────────────────

function QuizLessonForm({ lesson, onChange }: { lesson: QuizLesson; onChange: (p: Partial<Lesson>) => void }) {
  const addQuestion = () => {
    const q: QuizQuestion = {
      id: `q${Date.now()}`,
      text: '',
      type: 'single',
      options: [
        { id: `o${Date.now()}a`, text: '', isCorrect: false },
        { id: `o${Date.now()}b`, text: '', isCorrect: false },
        { id: `o${Date.now()}c`, text: '', isCorrect: false },
        { id: `o${Date.now()}d`, text: '', isCorrect: false },
      ],
    }
    onChange({ questions: [...lesson.questions, q] } as any)
  }

  const updateQuestion = (qid: string, patch: Partial<QuizQuestion>) =>
    onChange({ questions: lesson.questions.map(q => q.id === qid ? { ...q, ...patch } : q) } as any)

  const removeQuestion = (qid: string) =>
    onChange({ questions: lesson.questions.filter(q => q.id !== qid) } as any)

  const updateOption = (qid: string, oid: string, text: string) =>
    updateQuestion(qid, {
      options: lesson.questions.find(q => q.id === qid)!.options.map(o => o.id === oid ? { ...o, text } : o)
    })

  const setCorrect = (qid: string, oid: string, type: 'single' | 'multiple') => {
    const q = lesson.questions.find(x => x.id === qid)!
    if (type === 'single') {
      updateQuestion(qid, { options: q.options.map(o => ({ ...o, isCorrect: o.id === oid })) })
    } else {
      updateQuestion(qid, { options: q.options.map(o => o.id === oid ? { ...o, isCorrect: !o.isCorrect } : o) })
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-4">
        <div>
          <Label className="text-xs">Pass mark (%)</Label>
          <Input
            type="number" min={0} max={100}
            value={lesson.passMark}
            onChange={e => onChange({ passMark: Math.min(100, Math.max(0, Number(e.target.value))) } as any)}
            className="mt-1 h-9 text-xs w-24"
          />
        </div>
        <div>
          <Label className="text-xs">Time limit (seconds, 0 = no limit)</Label>
          <Input
            type="number" min={0}
            value={lesson.timeLimitSecs ?? 0}
            onChange={e => onChange({ timeLimitSecs: Number(e.target.value) || undefined } as any)}
            className="mt-1 h-9 text-xs w-32"
          />
        </div>
      </div>

      <Separator />

      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <p className="text-xs font-medium">Questions ({lesson.questions.length})</p>
          <Button size="sm" onClick={addQuestion}><Plus className="h-3 w-3 mr-1" />Add question</Button>
        </div>

        {lesson.questions.length === 0 && (
          <div className="rounded-md border border-dashed p-8 text-center">
            <ListChecks className="h-7 w-7 text-muted-foreground/30 mx-auto mb-2" />
            <p className="text-xs text-muted-foreground">No questions yet — click "Add question"</p>
          </div>
        )}

        {lesson.questions.map((q, qi) => (
          <div key={q.id} className="rounded-lg border p-4 bg-muted/20 space-y-3">
            <div className="flex items-start gap-2">
              <Badge variant="outline" className="text-[10px] mt-1.5 shrink-0">Q{qi + 1}</Badge>
              <div className="flex-1 space-y-2">
                <Input
                  value={q.text}
                  onChange={e => updateQuestion(q.id, { text: e.target.value })}
                  placeholder="Enter question text"
                  className="h-9 text-xs"
                />
                <div className="flex items-center gap-3">
                  <Label className="text-[10px] text-muted-foreground">Type:</Label>
                  <RadioGroup
                    value={q.type}
                    onValueChange={v => updateQuestion(q.id, { type: v as 'single' | 'multiple' })}
                    className="flex gap-4"
                  >
                    <div className="flex items-center gap-1">
                      <RadioGroupItem value="single" id={`${q.id}-single`} />
                      <Label htmlFor={`${q.id}-single`} className="text-[10px] cursor-pointer">Single answer</Label>
                    </div>
                    <div className="flex items-center gap-1">
                      <RadioGroupItem value="multiple" id={`${q.id}-multiple`} />
                      <Label htmlFor={`${q.id}-multiple`} className="text-[10px] cursor-pointer">Multiple answers</Label>
                    </div>
                  </RadioGroup>
                </div>
              </div>
              <Button size="icon-sm" variant="ghost" className="text-destructive mt-1" onClick={() => removeQuestion(q.id)}>
                <Trash2 className="h-3.5 w-3.5" />
              </Button>
            </div>

            <div className="space-y-1.5 pl-8">
              {q.options.map((opt, oi) => (
                <div key={opt.id} className="flex items-center gap-2">
                  {q.type === 'single' ? (
                    <input
                      type="radio"
                      name={`correct-${q.id}`}
                      checked={opt.isCorrect}
                      onChange={() => setCorrect(q.id, opt.id, 'single')}
                      className="accent-primary"
                    />
                  ) : (
                    <input
                      type="checkbox"
                      checked={opt.isCorrect}
                      onChange={() => setCorrect(q.id, opt.id, 'multiple')}
                      className="accent-primary"
                    />
                  )}
                  <Input
                    value={opt.text}
                    onChange={e => updateOption(q.id, opt.id, e.target.value)}
                    placeholder={`Option ${String.fromCharCode(65 + oi)}`}
                    className={cn('h-8 text-xs flex-1', opt.isCorrect && 'border-green-500/50 bg-green-500/5')}
                  />
                  {opt.isCorrect && <Badge className="text-[9px] bg-green-500/15 text-green-700 dark:text-green-400 hover:bg-green-500/15">✓</Badge>}
                </div>
              ))}
            </div>

            <div className="pl-8">
              <Label className="text-[10px] text-muted-foreground">Explanation (optional)</Label>
              <Textarea
                value={q.explanation ?? ''}
                onChange={e => updateQuestion(q.id, { explanation: e.target.value })}
                placeholder="Explain why this answer is correct..."
                rows={2}
                className="mt-1 text-xs"
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

// ─── Resource list ────────────────────────────────────────────────────────────

function ResourceList({ resources, onChange }: { resources: Resource[]; onChange: (r: Resource[]) => void }) {
  const add = () => onChange([...resources, { id: `r${Date.now()}`, name: '', url: '' }])
  const update = (id: string, patch: Partial<Resource>) =>
    onChange(resources.map(r => r.id === id ? { ...r, ...patch } : r))
  const remove = (id: string) => onChange(resources.filter(r => r.id !== id))

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <Label className="text-xs">Downloadable resources ({resources.length})</Label>
        <Button size="sm" variant="ghost" className="h-7 text-[10px]" onClick={add}>
          <Plus className="h-3 w-3 mr-1" />Add resource
        </Button>
      </div>
      {resources.map(r => (
        <div key={r.id} className="flex gap-2">
          <Input
            value={r.name}
            onChange={e => update(r.id, { name: e.target.value })}
            placeholder="Resource name"
            className="h-8 text-xs flex-1"
          />
          <Input
            value={r.url}
            onChange={e => update(r.id, { url: e.target.value })}
            placeholder="URL or file path"
            className="h-8 text-xs flex-1"
          />
          <Button size="icon-sm" variant="ghost" className="text-destructive" onClick={() => remove(r.id)}>
            <Trash2 className="h-3 w-3" />
          </Button>
        </div>
      ))}
    </div>
  )
}
