import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  Download, Eye, Palette, FileText, Save, Award, Briefcase, GraduationCap,
  Mail, Phone, MapPin, Globe, Linkedin, Github, CheckCircle2, Sparkles,
  Plus, Pencil, Trash2, AlertCircle, RefreshCw, ExternalLink, Code,
} from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Progress } from '@/components/ui/progress'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { cn } from '@/lib/utils'
import { toast } from 'sonner'
import { CandidatePortalLayout } from '@/components/layout/candidate-portal-layout'
import {
  useCandidateProfile, setCandidateProfile, getProfileCompleteness,
  upsertExperience, removeExperience,
  upsertEducation, removeEducation,
  upsertProject, removeProject,
  setSkills as setStoreSkills,
  type CandidateProfile, type Experience, type Education, type Project,
} from '@/lib/candidate-profile-store'
import { ExperienceDrawer, EducationDrawer, ProjectDrawer, type DrawerState } from '@/components/candidate/profile-form-drawers'

const TEMPLATES = [
  { id: 'modern', label: 'Modern', desc: 'Clean two-column' },
  { id: 'classic', label: 'Classic', desc: 'Traditional one-column' },
  { id: 'minimal', label: 'Minimal', desc: 'Spacious & elegant' },
] as const
type TemplateId = (typeof TEMPLATES)[number]['id']

const ACCENT_COLORS = ['#3b82f6', '#8b5cf6', '#ec4899', '#f59e0b', '#10b981', '#0f172a']

const RESUME_PREFS_KEY = 'candidate-resume-prefs-v1'

interface ResumePrefs {
  template: TemplateId
  accent: string
  summary: string
  summaryOverride: boolean
  hiddenSections: string[]
}

function loadPrefs(): ResumePrefs {
  if (typeof window === 'undefined') return defaultPrefs()
  try {
    const raw = window.localStorage.getItem(RESUME_PREFS_KEY)
    if (raw) return { ...defaultPrefs(), ...JSON.parse(raw) }
  } catch { /* ignore */ }
  return defaultPrefs()
}
function defaultPrefs(): ResumePrefs {
  return { template: 'modern', accent: ACCENT_COLORS[0], summary: '', summaryOverride: false, hiddenSections: [] }
}

export default function CandidateResumePage() {
  const profile = useCandidateProfile()
  const [prefs, setPrefs] = useState<ResumePrefs>(loadPrefs)

  useEffect(() => {
    try { window.localStorage.setItem(RESUME_PREFS_KEY, JSON.stringify(prefs)) } catch { /* ignore */ }
  }, [prefs])

  const effectiveSummary = prefs.summaryOverride ? prefs.summary : profile.about
  const { score, checklist } = getProfileCompleteness(profile)

  const [expDrawer, setExpDrawer] = useState<DrawerState<Experience>>({ open: false, editing: null })
  const [eduDrawer, setEduDrawer] = useState<DrawerState<Education>>({ open: false, editing: null })
  const [projDrawer, setProjDrawer] = useState<DrawerState<Project>>({ open: false, editing: null })

  const handleSaveExperience = (e: Experience) => { upsertExperience(e); toast.success(expDrawer.editing ? 'Experience updated' : 'Experience added — synced to your profile') }
  const handleSaveEducation = (d: Education) => { upsertEducation(d); toast.success(eduDrawer.editing ? 'Education updated' : 'Education added — synced to your profile') }
  const handleSaveProject = (p: Project) => { upsertProject(p); toast.success(projDrawer.editing ? 'Project updated' : 'Project added — synced to your profile') }

  const toggleSectionHidden = (key: string) => {
    setPrefs(p => ({ ...p, hiddenSections: p.hiddenSections.includes(key) ? p.hiddenSections.filter(x => x !== key) : [...p.hiddenSections, key] }))
  }
  const isHidden = (key: string) => prefs.hiddenSections.includes(key)

  const handleDownload = () => {
    const html = renderResumeHtml(profile, { ...prefs, summary: effectiveSummary })
    const blob = new Blob([html], { type: 'text/html' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `${profile.firstName}-${profile.lastName}-resume.html`.toLowerCase().replace(/\s+/g, '-')
    a.click()
    URL.revokeObjectURL(url)
    toast.success('Resume downloaded')
  }

  const handlePrint = () => {
    const html = renderResumeHtml(profile, { ...prefs, summary: effectiveSummary })
    const w = window.open('', '_blank', 'width=820,height=1000')
    if (!w) { toast.error('Pop-up blocked — allow pop-ups to print'); return }
    w.document.write(html); w.document.close()
    w.onload = () => { w.focus(); w.print() }
  }

  return (
    <CandidatePortalLayout
      title="Resume Builder"
      subtitle="We pull everything from your profile — fill in any gaps right here"
      actions={
        <div className="flex gap-2">
          <Button size="sm" variant="outline" onClick={handlePrint}>
            <Eye className="mr-1.5 h-3.5 w-3.5" />Print preview
          </Button>
          <Button size="sm" onClick={handleDownload}>
            <Download className="mr-1.5 h-3.5 w-3.5" />Download
          </Button>
        </div>
      }
    >
      {score < 60 && (
        <Card className="mb-4 border-amber-500/40 bg-amber-500/5">
          <CardContent className="p-4 flex items-start gap-3">
            <AlertCircle className="h-5 w-5 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
            <div className="flex-1">
              <p className="text-sm font-medium">Your profile is {score}% complete</p>
              <p className="text-xs text-muted-foreground mt-0.5">
                Fill in the missing pieces below and they'll auto-fill your resume. {checklist.filter(c => !c.done).slice(0, 3).map(c => c.label).join(', ')}…
              </p>
              <Progress value={score} className="h-1.5 mt-2" />
            </div>
          </CardContent>
        </Card>
      )}

      <div className="grid gap-6 lg:grid-cols-[360px_1fr]">
        {/* Left rail */}
        <div className="space-y-4">
          <Tabs defaultValue="content">
            <TabsList className="grid grid-cols-2 w-full">
              <TabsTrigger value="content" className="text-xs">Content</TabsTrigger>
              <TabsTrigger value="style" className="text-xs">Style</TabsTrigger>
            </TabsList>

            <TabsContent value="content" className="space-y-4 mt-4">
              {/* Summary */}
              <Card>
                <CardHeader className="pb-2 flex flex-row items-center justify-between">
                  <CardTitle className="text-sm">Professional summary</CardTitle>
                  {prefs.summaryOverride && (
                    <Button size="sm" variant="ghost" className="h-7 text-[10px]" onClick={() => setPrefs(p => ({ ...p, summaryOverride: false, summary: '' }))}>
                      <RefreshCw className="h-3 w-3 mr-1" />Reset to profile
                    </Button>
                  )}
                </CardHeader>
                <CardContent>
                  {!prefs.summaryOverride ? (
                    <>
                      {profile.about ? (
                        <>
                          <div className="rounded-md border bg-muted/30 p-3 text-xs leading-relaxed mb-2">{profile.about}</div>
                          <p className="text-[10px] text-muted-foreground mb-2">
                            <span className="text-primary font-medium">Pulled from profile.</span> Want to tailor it for this resume?
                          </p>
                          <Button size="sm" variant="outline" className="w-full h-8 text-xs" onClick={() => setPrefs(p => ({ ...p, summaryOverride: true, summary: profile.about }))}>
                            <Pencil className="h-3 w-3 mr-1" />Tailor for this resume
                          </Button>
                        </>
                      ) : (
                        <>
                          <p className="text-xs text-muted-foreground mb-2">You haven't written a summary yet. Add one to make your resume stand out.</p>
                          <Textarea
                            rows={4}
                            placeholder="3+ years building modern web apps. Passionate about clean UI…"
                            value=""
                            onChange={(e) => setCandidateProfile({ about: e.target.value })}
                            className="text-xs"
                            maxLength={600}
                          />
                          <p className="text-[10px] text-muted-foreground mt-1">Saves to your profile automatically.</p>
                        </>
                      )}
                    </>
                  ) : (
                    <>
                      <Textarea
                        rows={5}
                        value={prefs.summary}
                        onChange={(e) => setPrefs(p => ({ ...p, summary: e.target.value }))}
                        className="text-xs"
                        maxLength={600}
                        placeholder="Tailor your summary for this resume…"
                      />
                      <div className="flex items-center justify-between mt-1">
                        <span className="text-[10px] text-muted-foreground">{prefs.summary.length}/600</span>
                        <Button size="sm" variant="ghost" className="h-7 text-[10px]" onClick={() => toast('AI improve placeholder — coming with the LLM integration')}>
                          <Sparkles className="h-3 w-3 mr-1" />Improve with AI
                        </Button>
                      </div>
                    </>
                  )}
                </CardContent>
              </Card>

              {/* Section status — Experience */}
              <SectionCard
                icon={Briefcase}
                title="Experience"
                count={profile.experience.length}
                hidden={isHidden('experience')}
                onToggleHidden={() => toggleSectionHidden('experience')}
                onAdd={() => setExpDrawer({ open: true, editing: null })}
                emptyMessage="Add your first role to fill this section."
              >
                {profile.experience.map(e => (
                  <ItemRow
                    key={e.id}
                    title={`${e.role} · ${e.company}`}
                    subtitle={`${e.from} – ${e.current ? 'Present' : e.to}`}
                    onEdit={() => setExpDrawer({ open: true, editing: e })}
                    onRemove={() => { removeExperience(e.id); toast.success('Experience removed') }}
                  />
                ))}
              </SectionCard>

              {/* Section status — Education */}
              <SectionCard
                icon={GraduationCap}
                title="Education"
                count={profile.education.length}
                hidden={isHidden('education')}
                onToggleHidden={() => toggleSectionHidden('education')}
                onAdd={() => setEduDrawer({ open: true, editing: null })}
                emptyMessage="Add your school or college to fill this section."
              >
                {profile.education.map(d => (
                  <ItemRow
                    key={d.id}
                    title={d.degree}
                    subtitle={`${d.school} · ${d.from}${d.to || d.current ? '–' + (d.current ? 'Present' : d.to) : ''}`}
                    onEdit={() => setEduDrawer({ open: true, editing: d })}
                    onRemove={() => { removeEducation(d.id); toast.success('Education removed') }}
                  />
                ))}
              </SectionCard>

              {/* Section status — Projects */}
              <SectionCard
                icon={Code}
                title="Projects"
                count={profile.projects.length}
                hidden={isHidden('projects')}
                onToggleHidden={() => toggleSectionHidden('projects')}
                onAdd={() => setProjDrawer({ open: true, editing: null })}
                emptyMessage="Showcase what you've built — a side project, hackathon, or portfolio piece."
              >
                {profile.projects.map(p => (
                  <ItemRow
                    key={p.id}
                    title={p.title}
                    subtitle={p.tech}
                    onEdit={() => setProjDrawer({ open: true, editing: p })}
                    onRemove={() => { removeProject(p.id); toast.success('Project removed') }}
                  />
                ))}
              </SectionCard>

              {/* Skills */}
              <Card>
                <CardHeader className="pb-2 flex flex-row items-center justify-between">
                  <CardTitle className="text-sm flex items-center gap-2">
                    <Sparkles className="h-4 w-4" />Skills
                    <Badge variant="outline" className="text-[9px] py-0 h-4 ml-1">{profile.skills.length}</Badge>
                  </CardTitle>
                  <Button size="sm" variant="ghost" className="h-7 text-[10px]" onClick={() => toggleSectionHidden('skills')}>
                    {isHidden('skills') ? 'Show in resume' : 'Hide from resume'}
                  </Button>
                </CardHeader>
                <CardContent>
                  <SkillsEditor skills={profile.skills} onChange={setStoreSkills} />
                  {profile.skills.length > 0 && (
                    <p className="text-[10px] text-muted-foreground mt-2">
                      <span className="text-primary font-medium">Synced with your profile.</span> Changes appear in both places.
                    </p>
                  )}
                </CardContent>
              </Card>

              {/* Certificates (read-only — from learning system) */}
              <Card>
                <CardHeader className="pb-2 flex flex-row items-center justify-between">
                  <CardTitle className="text-sm flex items-center gap-2">
                    <Award className="h-4 w-4" />Certificates
                    <Badge variant="outline" className="text-[9px] py-0 h-4 ml-1">{profile.certificates.length}</Badge>
                  </CardTitle>
                  <Button size="sm" variant="ghost" className="h-7 text-[10px]" onClick={() => toggleSectionHidden('certificates')}>
                    {isHidden('certificates') ? 'Show' : 'Hide'}
                  </Button>
                </CardHeader>
                <CardContent>
                  {profile.certificates.length === 0 ? (
                    <p className="text-xs text-muted-foreground">
                      Complete a course exam to earn a verified certificate.
                      <Link to="/candidate/courses" className="text-primary ml-1 hover:underline">Browse courses</Link>
                    </p>
                  ) : (
                    <>
                      <ul className="space-y-1.5">
                        {profile.certificates.map(c => (
                          <li key={c.id} className="flex items-start gap-2 text-xs">
                            <Award className="h-3.5 w-3.5 text-amber-500 mt-0.5 shrink-0" />
                            <div>
                              <p className="font-medium">{c.name}</p>
                              <p className="text-[10px] text-muted-foreground">{c.issuer} · {c.date}</p>
                            </div>
                          </li>
                        ))}
                      </ul>
                      <p className="text-[10px] text-muted-foreground mt-2">
                        <span className="text-primary font-medium">Auto-included.</span> Earned in <Link to="/candidate/courses" className="text-primary hover:underline">Courses</Link>.
                      </p>
                    </>
                  )}
                </CardContent>
              </Card>

              {/* Contact info — derived from profile */}
              <Card>
                <CardHeader className="pb-2 flex flex-row items-center justify-between">
                  <CardTitle className="text-sm">Contact info</CardTitle>
                  <Button size="sm" variant="ghost" className="h-7 text-[10px]" asChild>
                    <Link to="/candidate/profile">
                      <ExternalLink className="h-3 w-3 mr-1" />Edit in profile
                    </Link>
                  </Button>
                </CardHeader>
                <CardContent className="space-y-1 text-[11px]">
                  <ContactRow icon={<Mail className="h-3 w-3" />} value={profile.email} placeholder="Add email in profile" />
                  <ContactRow icon={<Phone className="h-3 w-3" />} value={profile.phone} placeholder="Add phone in profile" />
                  <ContactRow icon={<MapPin className="h-3 w-3" />} value={profile.location} placeholder="Add location in profile" />
                  <ContactRow icon={<Globe className="h-3 w-3" />} value={profile.website} placeholder="Add website in profile" />
                  <ContactRow icon={<Linkedin className="h-3 w-3" />} value={profile.linkedin} placeholder="Add LinkedIn in profile" />
                  <ContactRow icon={<Github className="h-3 w-3" />} value={profile.github} placeholder="Add GitHub in profile" />
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="style" className="space-y-4 mt-4">
              <Card>
                <CardHeader className="pb-2"><CardTitle className="text-sm flex items-center gap-2"><Palette className="h-4 w-4" />Template</CardTitle></CardHeader>
                <CardContent className="space-y-2">
                  {TEMPLATES.map((t) => (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => setPrefs(p => ({ ...p, template: t.id }))}
                      className={cn('w-full flex items-center gap-3 p-2.5 rounded-md border transition-colors text-left',
                        prefs.template === t.id ? 'border-primary bg-primary/5' : 'hover:bg-accent')}
                    >
                      <div className="h-10 w-8 rounded bg-muted flex items-center justify-center">
                        <FileText className="h-4 w-4 text-muted-foreground" />
                      </div>
                      <div className="flex-1">
                        <p className="text-xs font-medium">{t.label}</p>
                        <p className="text-[10px] text-muted-foreground">{t.desc}</p>
                      </div>
                      {prefs.template === t.id && <CheckCircle2 className="h-4 w-4 text-primary" />}
                    </button>
                  ))}
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="pb-2"><CardTitle className="text-sm">Accent color</CardTitle></CardHeader>
                <CardContent>
                  <div className="flex flex-wrap gap-2">
                    {ACCENT_COLORS.map((c) => (
                      <button
                        key={c}
                        type="button"
                        onClick={() => setPrefs(p => ({ ...p, accent: c }))}
                        className={cn('h-8 w-8 rounded-full border-2 transition-transform',
                          prefs.accent === c ? 'scale-110 border-foreground' : 'border-transparent')}
                        style={{ backgroundColor: c }}
                        aria-label={`Accent color ${c}`}
                      />
                    ))}
                  </div>
                </CardContent>
              </Card>

              <Card className="border-primary/30 bg-primary/5">
                <CardContent className="p-4 flex items-start gap-3">
                  <Sparkles className="h-5 w-5 text-primary shrink-0 mt-0.5" />
                  <div className="text-xs">
                    <p className="font-medium">Everything stays in sync</p>
                    <p className="text-muted-foreground mt-0.5">Add experience, education, or a project here and it shows up in your profile too. Edit your basic info in <Link to="/candidate/profile" className="text-primary font-medium hover:underline">Profile</Link>.</p>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>

        {/* Right preview */}
        <div>
          <div className="mb-3 flex items-center justify-between">
            <p className="text-xs text-muted-foreground flex items-center gap-1"><Eye className="h-3.5 w-3.5" />Live preview</p>
            <span className="text-[10px] text-muted-foreground">A4 · {profile.experience.length + profile.education.length + profile.projects.length} entries</span>
          </div>
          <div className="bg-card border rounded-lg shadow-sm overflow-hidden">
            <ScrollArea className="h-[820px]">
              <ResumePreview
                template={prefs.template}
                accent={prefs.accent}
                profile={profile}
                summary={effectiveSummary}
                hidden={prefs.hiddenSections}
              />
            </ScrollArea>
          </div>
        </div>
      </div>

      <ExperienceDrawer state={expDrawer} onClose={() => setExpDrawer({ open: false, editing: null })} onSave={handleSaveExperience} />
      <EducationDrawer state={eduDrawer} onClose={() => setEduDrawer({ open: false, editing: null })} onSave={handleSaveEducation} />
      <ProjectDrawer state={projDrawer} onClose={() => setProjDrawer({ open: false, editing: null })} onSave={handleSaveProject} />
    </CandidatePortalLayout>
  )
}

function SectionCard({ icon: Icon, title, count, hidden, onAdd, onToggleHidden, emptyMessage, children }: {
  icon: React.ComponentType<{ className?: string }>
  title: string
  count: number
  hidden: boolean
  onAdd: () => void
  onToggleHidden: () => void
  emptyMessage: string
  children?: React.ReactNode
}) {
  return (
    <Card className={cn(hidden && 'opacity-60')}>
      <CardHeader className="pb-2 flex flex-row items-center justify-between">
        <CardTitle className="text-sm flex items-center gap-2">
          <Icon className="h-4 w-4" />{title}
          {count > 0 && <Badge variant="outline" className="text-[9px] py-0 h-4">{count}</Badge>}
          {count > 0 && !hidden && <Badge variant="outline" className="text-[9px] py-0 h-4 bg-green-500/15 text-green-700 dark:text-green-400 border-green-500/30">From profile</Badge>}
          {hidden && <Badge variant="outline" className="text-[9px] py-0 h-4">Hidden</Badge>}
        </CardTitle>
        <div className="flex items-center gap-1">
          {count > 0 && (
            <Button size="sm" variant="ghost" className="h-7 text-[10px]" onClick={onToggleHidden}>
              {hidden ? 'Show' : 'Hide'}
            </Button>
          )}
          <Button size="sm" variant="outline" className="h-7 text-[10px]" onClick={onAdd}>
            <Plus className="h-3 w-3 mr-1" />Add
          </Button>
        </div>
      </CardHeader>
      <CardContent className="space-y-1">
        {count === 0 ? (
          <div className="text-center py-3">
            <p className="text-xs text-muted-foreground mb-2">{emptyMessage}</p>
            <Button size="sm" variant="outline" onClick={onAdd}>
              <Plus className="h-3 w-3 mr-1" />Add {title.toLowerCase()}
            </Button>
          </div>
        ) : children}
      </CardContent>
    </Card>
  )
}

function ItemRow({ title, subtitle, onEdit, onRemove }: { title: string; subtitle: string; onEdit: () => void; onRemove: () => void }) {
  return (
    <div className="flex items-center gap-2 p-2 rounded-md border bg-muted/30 hover:bg-muted/50 transition-colors">
      <div className="flex-1 min-w-0">
        <p className="text-xs font-medium truncate">{title}</p>
        <p className="text-[10px] text-muted-foreground truncate">{subtitle}</p>
      </div>
      <Button size="icon-sm" variant="ghost" className="h-6 w-6" onClick={onEdit} aria-label="Edit"><Pencil className="h-3 w-3" /></Button>
      <Button size="icon-sm" variant="ghost" className="h-6 w-6 text-destructive" onClick={onRemove} aria-label="Remove"><Trash2 className="h-3 w-3" /></Button>
    </div>
  )
}

function ContactRow({ icon, value, placeholder }: { icon: React.ReactNode; value: string; placeholder: string }) {
  return (
    <div className={cn('flex items-center gap-2', value ? 'text-foreground' : 'text-muted-foreground italic')}>
      <span className="text-muted-foreground">{icon}</span>
      <span className="truncate">{value || placeholder}</span>
    </div>
  )
}

function SkillsEditor({ skills, onChange }: { skills: string[]; onChange: (next: string[]) => void }) {
  const [input, setInput] = useState('')
  const add = () => {
    const v = input.trim()
    if (!v) return
    if (skills.includes(v)) { toast.error('Skill already added'); return }
    if (skills.length >= 20) { toast.error('Max 20 skills'); return }
    onChange([...skills, v])
    setInput('')
  }
  return (
    <>
      <div className="flex gap-2 mb-3">
        <Input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); add() } }}
          placeholder="Add a skill"
          className="h-9 text-xs"
        />
        <Button size="sm" onClick={add} disabled={!input.trim()}>Add</Button>
      </div>
      {skills.length === 0 ? (
        <p className="text-xs text-muted-foreground italic">No skills yet — add at least 3 to make your resume stronger.</p>
      ) : (
        <div className="flex flex-wrap gap-1.5">
          {skills.map(s => (
            <Badge key={s} variant="secondary" className="text-xs gap-1 pr-1">
              {s}
              <button onClick={() => onChange(skills.filter(x => x !== s))} className="ml-1 hover:text-destructive" aria-label={`Remove ${s}`}>×</button>
            </Badge>
          ))}
        </div>
      )}
    </>
  )
}

function ResumePreview({ template, accent, profile, summary, hidden }: {
  template: TemplateId; accent: string; profile: CandidateProfile; summary: string; hidden: string[]
}) {
  const fullName = `${profile.firstName} ${profile.lastName}`.trim() || 'Your name'
  const show = (k: string) => !hidden.includes(k)

  if (template === 'modern') {
    return (
      <div className="grid grid-cols-[35%_1fr] min-h-[820px] text-foreground">
        <div className="p-6 text-white" style={{ backgroundColor: accent }}>
          <p className="text-lg font-bold">{fullName}</p>
          <p className="text-xs opacity-90">{profile.headline || 'Your headline'}</p>
          <Separator className="my-4 bg-white/30" />
          <SectionHeading dark>Contact</SectionHeading>
          <div className="space-y-1.5 text-[10px] opacity-95">
            {profile.email && <p className="flex items-center gap-1.5"><Mail className="h-3 w-3" />{profile.email}</p>}
            {profile.phone && <p className="flex items-center gap-1.5"><Phone className="h-3 w-3" />{profile.phone}</p>}
            {profile.location && <p className="flex items-center gap-1.5"><MapPin className="h-3 w-3" />{profile.location}</p>}
            {profile.website && <p className="flex items-center gap-1.5"><Globe className="h-3 w-3" />{profile.website}</p>}
            {profile.linkedin && <p className="flex items-center gap-1.5"><Linkedin className="h-3 w-3" />{profile.linkedin}</p>}
            {profile.github && <p className="flex items-center gap-1.5"><Github className="h-3 w-3" />{profile.github}</p>}
          </div>
          {show('skills') && profile.skills.length > 0 && (
            <>
              <SectionHeading dark className="mt-4">Skills</SectionHeading>
              <div className="flex flex-wrap gap-1">
                {profile.skills.map((s) => (
                  <span key={s} className="text-[9px] bg-white/20 px-1.5 py-0.5 rounded">{s}</span>
                ))}
              </div>
            </>
          )}
          {show('education') && profile.education.length > 0 && (
            <>
              <SectionHeading dark className="mt-4">Education</SectionHeading>
              {profile.education.map((d) => (
                <div key={d.id} className="text-[10px] mb-2 opacity-95">
                  <p className="font-semibold">{d.degree}</p>
                  <p>{d.school}</p>
                  <p className="opacity-80">{d.from}–{d.current ? 'Present' : d.to}{d.grade ? ` · ${d.grade}` : ''}</p>
                </div>
              ))}
            </>
          )}
        </div>
        <div className="p-6 space-y-4 bg-white text-zinc-900">
          {summary && (
            <div>
              <SectionHeading color={accent}>Summary</SectionHeading>
              <p className="text-[11px] leading-relaxed">{summary}</p>
            </div>
          )}
          {show('experience') && profile.experience.length > 0 && (
            <div>
              <SectionHeading color={accent}>Experience</SectionHeading>
              <div className="space-y-2.5">
                {profile.experience.map((e) => (
                  <div key={e.id}>
                    <p className="text-[11px] font-semibold">{e.role} <span className="font-normal opacity-70">· {e.company}</span></p>
                    <p className="text-[9px] opacity-70">{e.from} – {e.current ? 'Present' : e.to}</p>
                    {e.desc && <p className="text-[10px] mt-0.5 leading-relaxed">{e.desc}</p>}
                  </div>
                ))}
              </div>
            </div>
          )}
          {show('projects') && profile.projects.length > 0 && (
            <div>
              <SectionHeading color={accent}>Projects</SectionHeading>
              <div className="space-y-2">
                {profile.projects.map((p) => (
                  <div key={p.id}>
                    <p className="text-[11px] font-semibold">{p.title} <span className="font-normal opacity-70">· {p.tech}</span></p>
                    {p.desc && <p className="text-[10px] leading-relaxed">{p.desc}</p>}
                  </div>
                ))}
              </div>
            </div>
          )}
          {show('certificates') && profile.certificates.length > 0 && (
            <div>
              <SectionHeading color={accent}>Certificates</SectionHeading>
              <div className="space-y-1.5">
                {profile.certificates.map((c) => (
                  <div key={c.id} className="text-[10px] flex items-start gap-2">
                    <Award className="h-3 w-3 mt-0.5 shrink-0" style={{ color: accent }} />
                    <div>
                      <p className="font-medium">{c.name}</p>
                      <p className="opacity-70">{c.issuer} · {c.date}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
          {!summary && profile.experience.length === 0 && profile.projects.length === 0 && (
            <div className="text-center py-12 text-zinc-400 text-xs">
              Start filling sections on the left — they'll appear here.
            </div>
          )}
        </div>
      </div>
    )
  }

  // Classic / Minimal
  return (
    <div className={cn('p-8 bg-white text-zinc-900 min-h-[820px]', template === 'minimal' && 'p-12')}>
      <div className={cn('text-center', template === 'classic' && 'text-left')}>
        <h2 className="text-2xl font-bold" style={{ color: accent }}>{fullName}</h2>
        <p className="text-xs opacity-80">{profile.headline || 'Your headline'}</p>
        <p className="text-[10px] opacity-70 mt-1">
          {[profile.email, profile.phone, profile.location, profile.website].filter(Boolean).join(' · ')}
        </p>
      </div>
      <Separator className="my-4" />
      {summary && <Section title="Summary" accent={accent}><p className="text-[11px] leading-relaxed">{summary}</p></Section>}
      {show('experience') && profile.experience.length > 0 && (
        <Section title="Experience" accent={accent}>
          {profile.experience.map((e) => (
            <div key={e.id} className="mb-2">
              <div className="flex items-baseline justify-between">
                <p className="text-[11px] font-semibold">{e.role} · {e.company}</p>
                <p className="text-[9px] opacity-70">{e.from} – {e.current ? 'Present' : e.to}</p>
              </div>
              {e.desc && <p className="text-[10px]">{e.desc}</p>}
            </div>
          ))}
        </Section>
      )}
      {show('education') && profile.education.length > 0 && (
        <Section title="Education" accent={accent}>
          {profile.education.map((d) => (
            <div key={d.id} className="text-[10px] mb-1">
              <p className="font-semibold">{d.degree} · {d.school}</p>
              <p className="opacity-70">{d.from} – {d.current ? 'Present' : d.to}{d.grade ? ` · ${d.grade}` : ''}</p>
            </div>
          ))}
        </Section>
      )}
      {show('projects') && profile.projects.length > 0 && (
        <Section title="Projects" accent={accent}>
          {profile.projects.map((p) => (
            <div key={p.id} className="mb-1.5">
              <p className="text-[11px] font-semibold">{p.title} <span className="font-normal opacity-70">· {p.tech}</span></p>
              {p.desc && <p className="text-[10px]">{p.desc}</p>}
            </div>
          ))}
        </Section>
      )}
      {show('skills') && profile.skills.length > 0 && (
        <Section title="Skills" accent={accent}>
          <p className="text-[10px]">{profile.skills.join(' · ')}</p>
        </Section>
      )}
      {show('certificates') && profile.certificates.length > 0 && (
        <Section title="Certificates" accent={accent}>
          {profile.certificates.map((c) => (
            <p key={c.id} className="text-[10px]"><span className="font-medium">{c.name}</span> — {c.issuer}, {c.date}</p>
          ))}
        </Section>
      )}
    </div>
  )
}

function SectionHeading({ children, color, dark, className }: { children: React.ReactNode; color?: string; dark?: boolean; className?: string }) {
  return (
    <p
      className={cn('text-[10px] font-bold uppercase tracking-wider mb-1.5', className)}
      style={{ color: dark ? 'rgba(255,255,255,0.95)' : color }}
    >
      {children}
    </p>
  )
}

function Section({ title, accent, children }: { title: string; accent: string; children: React.ReactNode }) {
  return (
    <div className="mt-3">
      <p className="text-[11px] font-bold uppercase tracking-wider pb-1 border-b mb-2" style={{ color: accent, borderColor: `${accent}40` }}>{title}</p>
      {children}
    </div>
  )
}

function renderResumeHtml(profile: CandidateProfile, prefs: ResumePrefs & { summary: string }): string {
  const fullName = `${profile.firstName} ${profile.lastName}`.trim()
  const contact = [profile.email, profile.phone, profile.location, profile.website, profile.linkedin, profile.github].filter(Boolean).join(' · ')
  const show = (k: string) => !prefs.hiddenSections.includes(k)
  const esc = (s: string) => s.replace(/[<>&]/g, (c) => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;' }[c]!))

  const sections: string[] = []
  if (prefs.summary) sections.push(`<section><h3>Summary</h3><p>${esc(prefs.summary)}</p></section>`)
  if (show('experience') && profile.experience.length) {
    sections.push(`<section><h3>Experience</h3>${profile.experience.map(e =>
      `<div class="item"><div class="row"><strong>${esc(e.role)}</strong> · ${esc(e.company)}<span class="when">${esc(e.from)} – ${e.current ? 'Present' : esc(e.to)}</span></div>${e.desc ? `<p>${esc(e.desc)}</p>` : ''}</div>`
    ).join('')}</section>`)
  }
  if (show('education') && profile.education.length) {
    sections.push(`<section><h3>Education</h3>${profile.education.map(d =>
      `<div class="item"><strong>${esc(d.degree)}</strong> · ${esc(d.school)}<div class="when">${esc(d.from)} – ${d.current ? 'Present' : esc(d.to)}${d.grade ? ' · ' + esc(d.grade) : ''}</div></div>`
    ).join('')}</section>`)
  }
  if (show('projects') && profile.projects.length) {
    sections.push(`<section><h3>Projects</h3>${profile.projects.map(p =>
      `<div class="item"><strong>${esc(p.title)}</strong> · ${esc(p.tech)}${p.desc ? `<p>${esc(p.desc)}</p>` : ''}</div>`
    ).join('')}</section>`)
  }
  if (show('skills') && profile.skills.length) {
    sections.push(`<section><h3>Skills</h3><p>${profile.skills.map(esc).join(' · ')}</p></section>`)
  }
  if (show('certificates') && profile.certificates.length) {
    sections.push(`<section><h3>Certificates</h3>${profile.certificates.map(c =>
      `<div class="item"><strong>${esc(c.name)}</strong> — ${esc(c.issuer)}, ${esc(c.date)}</div>`
    ).join('')}</section>`)
  }

  return `<!DOCTYPE html>
<html><head><meta charset="utf-8"><title>${esc(fullName)} — Resume</title>
<style>
  body{font-family:system-ui,-apple-system,sans-serif;max-width:780px;margin:32px auto;padding:24px;color:#1f2937;line-height:1.5}
  h1{font-size:24px;margin:0 0 4px;color:${prefs.accent}}
  h3{font-size:13px;text-transform:uppercase;letter-spacing:.06em;color:${prefs.accent};border-bottom:1px solid ${prefs.accent}40;padding-bottom:4px;margin:18px 0 8px}
  .head{text-align:center;margin-bottom:8px}
  .subtitle{font-size:12px;color:#4b5563}
  .contact{font-size:11px;color:#6b7280;margin-top:4px}
  .item{margin-bottom:8px;font-size:12px}
  .row{display:flex;justify-content:space-between;gap:12px}
  .when{font-size:11px;color:#6b7280;font-weight:normal}
  p{margin:4px 0;font-size:12px}
  @media print{body{margin:0;padding:12px}}
</style></head><body>
<div class="head">
  <h1>${esc(fullName)}</h1>
  <div class="subtitle">${esc(profile.headline)}</div>
  <div class="contact">${esc(contact)}</div>
</div>
${sections.join('')}
</body></html>`
}
