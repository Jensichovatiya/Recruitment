import { useRef, useState } from 'react'
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription } from '@/components/ui/sheet'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { toast } from 'sonner'
import type { Experience, Education, Project } from '@/lib/candidate-profile-store'

export type DrawerState<T> = { open: boolean; editing: T | null }

export function ExperienceDrawer({ state, onClose, onSave }: {
  state: DrawerState<Experience>
  onClose: () => void
  onSave: (e: Experience) => void
}) {
  const blank: Experience = { id: '', role: '', company: '', from: '', to: '', current: false, desc: '' }
  const [form, setForm] = useState<Experience>(blank)
  const lastKeyRef = useRef<string>('')
  const key = state.open ? (state.editing?.id || 'new') : 'closed'
  if (lastKeyRef.current !== key) {
    lastKeyRef.current = key
    if (state.open) setForm(state.editing || blank)
  }
  if (!state.open) return null

  const u = (p: Partial<Experience>) => setForm(prev => ({ ...prev, ...p }))
  const isEdit = !!state.editing

  const submit = () => {
    if (!form.role.trim()) { toast.error('Role is required'); return }
    if (!form.company.trim()) { toast.error('Company is required'); return }
    if (!form.from.trim()) { toast.error('Start date is required'); return }
    if (!form.current && !form.to.trim()) { toast.error('End date is required (or mark as current)'); return }
    onSave({
      ...form,
      id: form.id || `e${Date.now()}`,
      role: form.role.trim(),
      company: form.company.trim(),
      to: form.current ? '' : form.to.trim(),
    })
    onClose()
  }

  return (
    <Sheet open={state.open} onOpenChange={(o) => !o && onClose()}>
      <SheetContent side="right" className="w-[480px] sm:max-w-[480px] p-0 flex flex-col">
        <SheetHeader className="px-5 py-4 border-b shrink-0">
          <SheetTitle className="text-base">{isEdit ? 'Edit experience' : 'Add experience'}</SheetTitle>
          <SheetDescription className="text-xs">A job, internship, or freelance gig that shows what you've built.</SheetDescription>
        </SheetHeader>
        <div className="flex-1 overflow-y-auto px-5 py-5 space-y-3">
          <div>
            <Label className="text-xs">Role *</Label>
            <Input value={form.role} onChange={(e) => u({ role: e.target.value })} placeholder="e.g. Frontend Engineer" className="mt-1 h-9 text-xs" maxLength={80} />
          </div>
          <div>
            <Label className="text-xs">Company *</Label>
            <Input value={form.company} onChange={(e) => u({ company: e.target.value })} placeholder="e.g. Netflora Labs" className="mt-1 h-9 text-xs" maxLength={80} />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label className="text-xs">From *</Label>
              <Input value={form.from} onChange={(e) => u({ from: e.target.value })} placeholder="Jan 2024" className="mt-1 h-9 text-xs" maxLength={20} />
            </div>
            <div>
              <Label className="text-xs">To {!form.current && '*'}</Label>
              <Input
                value={form.current ? 'Present' : form.to}
                onChange={(e) => u({ to: e.target.value })}
                placeholder="Dec 2025"
                disabled={form.current}
                className="mt-1 h-9 text-xs"
                maxLength={20}
              />
            </div>
          </div>
          <label className="flex items-center gap-2 cursor-pointer text-xs">
            <input
              type="checkbox"
              checked={!!form.current}
              onChange={(e) => u({ current: e.target.checked, to: e.target.checked ? '' : form.to })}
              className="rounded"
            />
            <span>I currently work here</span>
          </label>
          <div>
            <div className="flex items-center justify-between">
              <Label className="text-xs">Description</Label>
              <span className="text-[10px] text-muted-foreground">{(form.desc || '').length}/1000</span>
            </div>
            <Textarea
              rows={6}
              value={form.desc || ''}
              onChange={(e) => u({ desc: e.target.value })}
              placeholder="Key responsibilities, technologies used, impact you had…"
              className="mt-1 text-xs"
              maxLength={1000}
            />
          </div>
        </div>
        <div className="border-t px-5 py-3 flex gap-2 shrink-0">
          <Button variant="outline" size="sm" className="flex-1" onClick={onClose}>Cancel</Button>
          <Button size="sm" className="flex-1" onClick={submit}>{isEdit ? 'Save changes' : 'Add experience'}</Button>
        </div>
      </SheetContent>
    </Sheet>
  )
}

export function EducationDrawer({ state, onClose, onSave }: {
  state: DrawerState<Education>
  onClose: () => void
  onSave: (d: Education) => void
}) {
  const blank: Education = { id: '', degree: '', school: '', field: '', from: '', to: '', current: false, grade: '', desc: '' }
  const [form, setForm] = useState<Education>(blank)
  const lastKeyRef = useRef<string>('')
  const key = state.open ? (state.editing?.id || 'new') : 'closed'
  if (lastKeyRef.current !== key) {
    lastKeyRef.current = key
    if (state.open) setForm(state.editing || blank)
  }
  if (!state.open) return null

  const u = (p: Partial<Education>) => setForm(prev => ({ ...prev, ...p }))
  const isEdit = !!state.editing

  const submit = () => {
    if (!form.degree.trim()) { toast.error('Degree is required'); return }
    if (!form.school.trim()) { toast.error('School/University is required'); return }
    if (!form.from.trim()) { toast.error('Start year is required'); return }
    if (!form.current && !form.to.trim()) { toast.error('End year is required (or mark as currently studying)'); return }
    if (form.from && !/^\d{4}$/.test(form.from.trim())) { toast.error('Start year must be a 4-digit year'); return }
    if (!form.current && form.to && !/^\d{4}$/.test(form.to.trim())) { toast.error('End year must be a 4-digit year'); return }
    if (!form.current && form.from && form.to && parseInt(form.to) < parseInt(form.from)) {
      toast.error('End year must be after start year'); return
    }
    onSave({
      ...form,
      id: form.id || `d${Date.now()}`,
      degree: form.degree.trim(),
      school: form.school.trim(),
      field: form.field?.trim() || undefined,
      grade: form.grade?.trim() || undefined,
      desc: form.desc?.trim() || undefined,
      to: form.current ? '' : form.to.trim(),
    })
    onClose()
  }

  return (
    <Sheet open={state.open} onOpenChange={(o) => !o && onClose()}>
      <SheetContent side="right" className="w-[480px] sm:max-w-[480px] p-0 flex flex-col">
        <SheetHeader className="px-5 py-4 border-b shrink-0">
          <SheetTitle className="text-base">{isEdit ? 'Edit education' : 'Add education'}</SheetTitle>
          <SheetDescription className="text-xs">School, college, university, or formal training.</SheetDescription>
        </SheetHeader>
        <div className="flex-1 overflow-y-auto px-5 py-5 space-y-3">
          <div>
            <Label className="text-xs">Degree / Qualification *</Label>
            <Input value={form.degree} onChange={(e) => u({ degree: e.target.value })} placeholder="e.g. B.Tech in Computer Science" className="mt-1 h-9 text-xs" maxLength={100} />
          </div>
          <div>
            <Label className="text-xs">School / University *</Label>
            <Input value={form.school} onChange={(e) => u({ school: e.target.value })} placeholder="e.g. IIIT Hyderabad" className="mt-1 h-9 text-xs" maxLength={100} />
          </div>
          <div>
            <Label className="text-xs">Field of study</Label>
            <Input value={form.field || ''} onChange={(e) => u({ field: e.target.value })} placeholder="e.g. Computer Science" className="mt-1 h-9 text-xs" maxLength={80} />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label className="text-xs">Start year *</Label>
              <Input value={form.from} onChange={(e) => u({ from: e.target.value.replace(/\D/g, '') })} placeholder="2022" maxLength={4} inputMode="numeric" className="mt-1 h-9 text-xs" />
            </div>
            <div>
              <Label className="text-xs">End year {!form.current && '*'}</Label>
              <Input
                value={form.current ? 'Present' : form.to}
                onChange={(e) => u({ to: e.target.value.replace(/\D/g, '') })}
                placeholder="2026"
                maxLength={4}
                inputMode="numeric"
                disabled={form.current}
                className="mt-1 h-9 text-xs"
              />
            </div>
          </div>
          <label className="flex items-center gap-2 cursor-pointer text-xs">
            <input
              type="checkbox"
              checked={!!form.current}
              onChange={(e) => u({ current: e.target.checked, to: e.target.checked ? '' : form.to })}
              className="rounded"
            />
            <span>I'm currently studying here</span>
          </label>
          <div>
            <Label className="text-xs">Grade / GPA</Label>
            <Input value={form.grade || ''} onChange={(e) => u({ grade: e.target.value })} placeholder="e.g. 8.6 CGPA or First class" className="mt-1 h-9 text-xs" maxLength={40} />
          </div>
          <div>
            <div className="flex items-center justify-between">
              <Label className="text-xs">Activities & achievements</Label>
              <span className="text-[10px] text-muted-foreground">{(form.desc || '').length}/600</span>
            </div>
            <Textarea
              rows={5}
              value={form.desc || ''}
              onChange={(e) => u({ desc: e.target.value })}
              placeholder="Clubs, awards, dissertation topic, relevant coursework…"
              className="mt-1 text-xs"
              maxLength={600}
            />
          </div>
        </div>
        <div className="border-t px-5 py-3 flex gap-2 shrink-0">
          <Button variant="outline" size="sm" className="flex-1" onClick={onClose}>Cancel</Button>
          <Button size="sm" className="flex-1" onClick={submit}>{isEdit ? 'Save changes' : 'Add education'}</Button>
        </div>
      </SheetContent>
    </Sheet>
  )
}

export function ProjectDrawer({ state, onClose, onSave }: {
  state: DrawerState<Project>
  onClose: () => void
  onSave: (p: Project) => void
}) {
  const blank: Project = { id: '', title: '', tech: '', link: '', completedOn: '', desc: '' }
  const [form, setForm] = useState<Project>(blank)
  const lastKeyRef = useRef<string>('')
  const key = state.open ? (state.editing?.id || 'new') : 'closed'
  if (lastKeyRef.current !== key) {
    lastKeyRef.current = key
    if (state.open) setForm(state.editing || blank)
  }
  if (!state.open) return null

  const u = (p: Partial<Project>) => setForm(prev => ({ ...prev, ...p }))
  const isEdit = !!state.editing

  const submit = () => {
    if (!form.title.trim()) { toast.error('Project title is required'); return }
    if (!form.tech.trim()) { toast.error('Tech/tools used is required'); return }
    if (form.link?.trim()) {
      const url = form.link.trim()
      const ok = /^(https?:\/\/)?[\w-]+(\.[\w-]+)+[/#?]?.*$/i.test(url)
      if (!ok) { toast.error('Link must be a valid URL'); return }
    }
    onSave({
      ...form,
      id: form.id || `p${Date.now()}`,
      title: form.title.trim(),
      tech: form.tech.trim(),
      link: form.link?.trim() || undefined,
      completedOn: form.completedOn?.trim() || undefined,
      desc: form.desc?.trim() || undefined,
    })
    onClose()
  }

  return (
    <Sheet open={state.open} onOpenChange={(o) => !o && onClose()}>
      <SheetContent side="right" className="w-[480px] sm:max-w-[480px] p-0 flex flex-col">
        <SheetHeader className="px-5 py-4 border-b shrink-0">
          <SheetTitle className="text-base">{isEdit ? 'Edit project' : 'Add project'}</SheetTitle>
          <SheetDescription className="text-xs">Anything you built — a portfolio piece, a hackathon submission, a side project.</SheetDescription>
        </SheetHeader>
        <div className="flex-1 overflow-y-auto px-5 py-5 space-y-3">
          <div>
            <Label className="text-xs">Project title *</Label>
            <Input value={form.title} onChange={(e) => u({ title: e.target.value })} placeholder="e.g. Open-source UI library" className="mt-1 h-9 text-xs" maxLength={100} />
          </div>
          <div>
            <Label className="text-xs">Tech / tools used *</Label>
            <Input value={form.tech} onChange={(e) => u({ tech: e.target.value })} placeholder="e.g. React, TypeScript, Tailwind" className="mt-1 h-9 text-xs" maxLength={150} />
          </div>
          <div>
            <Label className="text-xs">Link <span className="text-muted-foreground">(GitHub, demo, case study)</span></Label>
            <Input value={form.link || ''} onChange={(e) => u({ link: e.target.value })} placeholder="github.com/you/project" className="mt-1 h-9 text-xs" maxLength={300} />
          </div>
          <div>
            <Label className="text-xs">Completed on</Label>
            <Input value={form.completedOn || ''} onChange={(e) => u({ completedOn: e.target.value })} placeholder="Mar 2026 (optional)" className="mt-1 h-9 text-xs" maxLength={30} />
          </div>
          <div>
            <div className="flex items-center justify-between">
              <Label className="text-xs">Description</Label>
              <span className="text-[10px] text-muted-foreground">{(form.desc || '').length}/800</span>
            </div>
            <Textarea
              rows={6}
              value={form.desc || ''}
              onChange={(e) => u({ desc: e.target.value })}
              placeholder="What problem did it solve? What was your role? Numbers and outcomes are great."
              className="mt-1 text-xs"
              maxLength={800}
            />
          </div>
        </div>
        <div className="border-t px-5 py-3 flex gap-2 shrink-0">
          <Button variant="outline" size="sm" className="flex-1" onClick={onClose}>Cancel</Button>
          <Button size="sm" className="flex-1" onClick={submit}>{isEdit ? 'Save changes' : 'Add project'}</Button>
        </div>
      </SheetContent>
    </Sheet>
  )
}
