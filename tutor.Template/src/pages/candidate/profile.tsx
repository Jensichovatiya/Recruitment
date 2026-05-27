import { useState } from 'react'
import {
  MapPin, Mail, Phone, Globe, Linkedin, Github,
  Plus, Pencil, Trash2, Briefcase, GraduationCap, Code,
  Award, Languages, Camera, Save,
} from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Badge } from '@/components/ui/badge'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Separator } from '@/components/ui/separator'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { toast } from 'sonner'
import { CandidatePortalLayout } from '@/components/layout/candidate-portal-layout'
import { DatePicker } from '@/components/ui/date-picker'
import {
  useCandidateProfile, setCandidateProfile,
  upsertExperience, removeExperience,
  upsertEducation, removeEducation,
  upsertProject, removeProject,
  setSkills as setStoreSkills, setLanguages as setStoreLanguages,
  type Experience, type Education, type Project,
} from '@/lib/candidate-profile-store'
import { ExperienceDrawer, EducationDrawer, ProjectDrawer } from '@/components/candidate/profile-form-drawers'

export default function CandidateProfilePage() {
  const profile = useCandidateProfile()
  const { experience, education, projects, skills, languages } = profile
  const [skillInput, setSkillInput] = useState('')
  const [languageInput, setLanguageInput] = useState('')

  const [expDialog, setExpDialog] = useState<{ open: boolean; editing: Experience | null }>({ open: false, editing: null })
  const [eduDialog, setEduDialog] = useState<{ open: boolean; editing: Education | null }>({ open: false, editing: null })
  const [projDialog, setProjDialog] = useState<{ open: boolean; editing: Project | null }>({ open: false, editing: null })

  const handleSaveExperience = (e: Experience) => {
    upsertExperience(e)
    toast.success(expDialog.editing ? 'Experience updated' : 'Experience added')
  }
  const handleSaveEducation = (d: Education) => {
    upsertEducation(d)
    toast.success(eduDialog.editing ? 'Education updated' : 'Education added')
  }
  const handleSaveProject = (p: Project) => {
    upsertProject(p)
    toast.success(projDialog.editing ? 'Project updated' : 'Project added')
  }

  const addSkill = () => {
    const v = skillInput.trim()
    if (!v || skills.includes(v)) return
    setStoreSkills([...skills, v])
    setSkillInput('')
  }

  const addLanguage = () => {
    const v = languageInput.trim()
    if (!v) return
    if (languages.some(l => l.toLowerCase() === v.toLowerCase())) {
      toast.error('Language already added'); return
    }
    setStoreLanguages([...languages, v])
    setLanguageInput('')
  }

  return (
    <CandidatePortalLayout
      title="My Profile"
      subtitle="Build a complete profile that recruiters can find"
      actions={
        <Button size="sm" onClick={() => toast.success('Profile saved')}>
          <Save className="mr-1.5 h-3.5 w-3.5" />Save changes
        </Button>
      }
    >
      <div className="grid gap-6 lg:grid-cols-3">
        {/* Left: avatar + summary */}
        <Card className="lg:col-span-1 h-fit">
          <CardContent className="p-5">
            <div className="flex flex-col items-center text-center">
              <div className="relative">
                <Avatar className="h-24 w-24">
                  <AvatarImage src="" />
                  <AvatarFallback className="text-2xl bg-primary/10 text-primary">
                    {profile.firstName ? `${profile.firstName[0]}${profile.lastName ? profile.lastName[0] : ''}` : 'C'}
                  </AvatarFallback>
                </Avatar>
                <button className="absolute bottom-0 right-0 h-7 w-7 rounded-full bg-primary text-primary-foreground flex items-center justify-center shadow">
                  <Camera className="h-3.5 w-3.5" />
                </button>
              </div>
              <p className="mt-3 text-sm font-semibold">{profile.firstName} {profile.lastName}</p>
              <p className="text-xs text-muted-foreground">{profile.headline || 'Add a headline'}</p>
              <div className="mt-3 flex flex-wrap justify-center gap-1.5">
                <Badge variant="outline" className="text-[10px]">Open to work</Badge>
                <Badge variant="outline" className="text-[10px]">Remote</Badge>
              </div>
            </div>
            <Separator className="my-4" />
            <div className="space-y-2 text-xs">
              {profile.email && <div className="flex items-center gap-2 text-muted-foreground"><Mail className="h-3.5 w-3.5 shrink-0" /><span className="truncate">{profile.email}</span></div>}
              {profile.phone && <div className="flex items-center gap-2 text-muted-foreground"><Phone className="h-3.5 w-3.5 shrink-0" /><span className="truncate">{profile.phone}</span></div>}
              {profile.location && <div className="flex items-center gap-2 text-muted-foreground"><MapPin className="h-3.5 w-3.5 shrink-0" /><span className="truncate">{profile.location}</span></div>}
              {profile.website && <div className="flex items-center gap-2 text-muted-foreground"><Globe className="h-3.5 w-3.5 shrink-0" /><span className="truncate">{profile.website}</span></div>}
              {profile.linkedin && <div className="flex items-center gap-2 text-muted-foreground"><Linkedin className="h-3.5 w-3.5 shrink-0" /><span className="truncate">{profile.linkedin}</span></div>}
              {profile.github && <div className="flex items-center gap-2 text-muted-foreground"><Github className="h-3.5 w-3.5 shrink-0" /><span className="truncate">{profile.github}</span></div>}
            </div>
          </CardContent>
        </Card>

        {/* Right: tabs */}
        <div className="lg:col-span-2 space-y-6">
          <Tabs defaultValue="basic">
            <TabsList className="grid grid-cols-5 w-full">
              <TabsTrigger value="basic" className="text-xs">Basic</TabsTrigger>
              <TabsTrigger value="experience" className="text-xs">Experience</TabsTrigger>
              <TabsTrigger value="education" className="text-xs">Education</TabsTrigger>
              <TabsTrigger value="skills" className="text-xs">Skills</TabsTrigger>
              <TabsTrigger value="projects" className="text-xs">Projects</TabsTrigger>
            </TabsList>

            {/* Basic */}
            <TabsContent value="basic" className="mt-4">
              <Card>
                <CardHeader className="pb-2"><CardTitle className="text-sm">Basic information</CardTitle></CardHeader>
                <CardContent className="grid gap-3 sm:grid-cols-2">
                  <Field label="First name" value={profile.firstName} onChange={(e) => setCandidateProfile({ firstName: e.target.value })} />
                  <Field label="Last name" value={profile.lastName} onChange={(e) => setCandidateProfile({ lastName: e.target.value })} />
                  <Field label="Email" type="email" value={profile.email} onChange={(e) => setCandidateProfile({ email: e.target.value })} />
                  <Field label="Phone" value={profile.phone} onChange={(e) => setCandidateProfile({ phone: e.target.value })} />
                  <Field label="Location" value={profile.location} onChange={(e) => setCandidateProfile({ location: e.target.value })} />
                  <div>
                    <Label className="text-xs">Date of birth</Label>
                    <DatePicker
                      value={profile.dob ? new Date(profile.dob) : undefined}
                      onValueChange={(d) => setCandidateProfile({ dob: d ? d.toISOString().slice(0, 10) : '' })}
                      placeholder="Select your DOB"
                      maxDate={new Date()}
                      className="mt-1 h-9 text-xs"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <Label className="text-xs">Headline</Label>
                    <Input value={profile.headline} onChange={(e) => setCandidateProfile({ headline: e.target.value })} className="mt-1 h-9 text-xs" maxLength={120} />
                  </div>
                  <div className="sm:col-span-2">
                    <div className="flex items-center justify-between">
                      <Label className="text-xs">About</Label>
                      <span className="text-[10px] text-muted-foreground">{profile.about.length}/600</span>
                    </div>
                    <Textarea
                      rows={4}
                      className="mt-1 text-xs"
                      value={profile.about}
                      onChange={(e) => setCandidateProfile({ about: e.target.value })}
                      maxLength={600}
                    />
                  </div>
                </CardContent>
              </Card>

              <Card className="mt-4">
                <CardHeader className="pb-2"><CardTitle className="text-sm">Social & web</CardTitle></CardHeader>
                <CardContent className="grid gap-3 sm:grid-cols-2">
                  <Field label="Website" value={profile.website} onChange={(e) => setCandidateProfile({ website: e.target.value })} />
                  <Field label="LinkedIn" value={profile.linkedin} onChange={(e) => setCandidateProfile({ linkedin: e.target.value })} />
                  <Field label="GitHub" value={profile.github} onChange={(e) => setCandidateProfile({ github: e.target.value })} />
                  <Field label="Portfolio" value={profile.portfolio} onChange={(e) => setCandidateProfile({ portfolio: e.target.value })} />
                </CardContent>
              </Card>
            </TabsContent>

            {/* Experience */}
            <TabsContent value="experience" className="mt-4">
              <Card>
                <CardHeader className="pb-2 flex flex-row items-center justify-between">
                  <CardTitle className="text-sm flex items-center gap-2"><Briefcase className="h-4 w-4" />Work experience</CardTitle>
                  <Button size="sm" variant="outline" className="h-7 text-xs" onClick={() => setExpDialog({ open: true, editing: null })}>
                    <Plus className="mr-1 h-3.5 w-3.5" />Add experience
                  </Button>
                </CardHeader>
                <CardContent className="space-y-3">
                  {experience.map((e) => (
                    <div key={e.id} className="rounded-md border p-3 flex gap-3">
                      <div className="h-9 w-9 rounded-md bg-primary/10 text-primary flex items-center justify-center shrink-0">
                        <Briefcase className="h-4 w-4" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium">{e.role} · <span className="text-muted-foreground font-normal">{e.company}</span></p>
                        <p className="text-[10px] text-muted-foreground">{e.from} – {e.current ? 'Present' : e.to}</p>
                        {e.desc && <p className="text-xs mt-1 text-muted-foreground whitespace-pre-line">{e.desc}</p>}
                      </div>
                      <div className="flex gap-1 shrink-0">
                        <Button size="icon-sm" variant="ghost" onClick={() => setExpDialog({ open: true, editing: e })} aria-label="Edit"><Pencil className="h-3.5 w-3.5" /></Button>
                        <Button size="icon-sm" variant="ghost" className="text-destructive" onClick={() => { removeExperience(e.id); toast.success('Experience removed') }} aria-label="Remove"><Trash2 className="h-3.5 w-3.5" /></Button>
                      </div>
                    </div>
                  ))}
                  {experience.length === 0 && (
                    <div className="text-center py-8">
                      <Briefcase className="h-8 w-8 text-muted-foreground/30 mx-auto mb-2" />
                      <p className="text-xs text-muted-foreground mb-3">No experience yet</p>
                      <Button size="sm" variant="outline" onClick={() => setExpDialog({ open: true, editing: null })}>
                        <Plus className="mr-1 h-3.5 w-3.5" />Add your first role
                      </Button>
                    </div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>

            {/* Education */}
            <TabsContent value="education" className="mt-4">
              <Card>
                <CardHeader className="pb-2 flex flex-row items-center justify-between">
                  <CardTitle className="text-sm flex items-center gap-2"><GraduationCap className="h-4 w-4" />Education</CardTitle>
                  <Button size="sm" variant="outline" className="h-7 text-xs" onClick={() => setEduDialog({ open: true, editing: null })}>
                    <Plus className="mr-1 h-3.5 w-3.5" />Add education
                  </Button>
                </CardHeader>
                <CardContent className="space-y-3">
                  {education.map((d) => (
                    <div key={d.id} className="rounded-md border p-3 flex gap-3">
                      <div className="h-9 w-9 rounded-md bg-primary/10 text-primary flex items-center justify-center shrink-0">
                        <GraduationCap className="h-4 w-4" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium">{d.degree}{d.field ? ` · ${d.field}` : ''}</p>
                        <p className="text-xs text-muted-foreground">{d.school}</p>
                        <p className="text-[10px] text-muted-foreground">
                          {d.from} – {d.current ? 'Present' : d.to}{d.grade ? ` · ${d.grade}` : ''}
                        </p>
                        {d.desc && <p className="text-xs mt-1 text-muted-foreground whitespace-pre-line">{d.desc}</p>}
                      </div>
                      <div className="flex gap-1 shrink-0">
                        <Button size="icon-sm" variant="ghost" onClick={() => setEduDialog({ open: true, editing: d })} aria-label="Edit"><Pencil className="h-3.5 w-3.5" /></Button>
                        <Button size="icon-sm" variant="ghost" className="text-destructive" onClick={() => { removeEducation(d.id); toast.success('Education removed') }} aria-label="Remove"><Trash2 className="h-3.5 w-3.5" /></Button>
                      </div>
                    </div>
                  ))}
                  {education.length === 0 && (
                    <div className="text-center py-8">
                      <GraduationCap className="h-8 w-8 text-muted-foreground/30 mx-auto mb-2" />
                      <p className="text-xs text-muted-foreground mb-3">No education added yet</p>
                      <Button size="sm" variant="outline" onClick={() => setEduDialog({ open: true, editing: null })}>
                        <Plus className="mr-1 h-3.5 w-3.5" />Add your school
                      </Button>
                    </div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>

            {/* Skills */}
            <TabsContent value="skills" className="mt-4 space-y-4">
              <Card>
                <CardHeader className="pb-2"><CardTitle className="text-sm flex items-center gap-2"><Code className="h-4 w-4" />Skills</CardTitle></CardHeader>
                <CardContent>
                  <div className="flex gap-2 mb-3">
                    <Input
                      value={skillInput}
                      onChange={(e) => setSkillInput(e.target.value)}
                      placeholder="Add a skill (e.g. Python)"
                      className="h-9 text-xs"
                      onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), addSkill())}
                    />
                    <Button size="sm" onClick={addSkill}>Add</Button>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {skills.map((s) => (
                      <Badge key={s} variant="secondary" className="text-xs gap-1 pr-1">
                        {s}
                        <button onClick={() => setStoreSkills(skills.filter(x => x !== s))} className="ml-1 hover:text-destructive">×</button>
                      </Badge>
                    ))}
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="pb-2"><CardTitle className="text-sm flex items-center gap-2"><Languages className="h-4 w-4" />Languages</CardTitle></CardHeader>
                <CardContent>
                  <div className="flex gap-2 mb-3">
                    <Input
                      value={languageInput}
                      onChange={(e) => setLanguageInput(e.target.value)}
                      placeholder="Add a language (e.g. Spanish)"
                      className="h-9 text-xs"
                      onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), addLanguage())}
                    />
                    <Button size="sm" onClick={addLanguage}>Add</Button>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {languages.map((l) => (
                      <Badge key={l} variant="secondary" className="text-xs gap-1 pr-1">
                        {l}
                        <button onClick={() => setStoreLanguages(languages.filter(x => x !== l))} className="ml-1 hover:text-destructive">×</button>
                      </Badge>
                    ))}
                  </div>
                </CardContent>
              </Card>

              <Card className="border-primary/30 bg-primary/5">
                <CardContent className="p-4 flex items-start gap-3">
                  <Award className="h-5 w-5 text-primary shrink-0 mt-0.5" />
                  <div className="text-xs">
                    <p className="font-medium">Earned certificates appear here automatically</p>
                    <p className="text-muted-foreground mt-0.5">Complete a course exam to add a verified certificate to your profile.</p>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            {/* Projects */}
            <TabsContent value="projects" className="mt-4">
              <Card>
                <CardHeader className="pb-2 flex flex-row items-center justify-between">
                  <CardTitle className="text-sm flex items-center gap-2"><Code className="h-4 w-4" />Projects</CardTitle>
                  <Button size="sm" variant="outline" className="h-7 text-xs" onClick={() => setProjDialog({ open: true, editing: null })}>
                    <Plus className="mr-1 h-3.5 w-3.5" />Add project
                  </Button>
                </CardHeader>
                <CardContent className="space-y-3">
                  {projects.map((p) => (
                    <div key={p.id} className="rounded-md border p-3 flex gap-3">
                      <div className="h-9 w-9 rounded-md bg-primary/10 text-primary flex items-center justify-center shrink-0">
                        <Code className="h-4 w-4" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium">{p.title}</p>
                        {p.tech && <p className="text-[10px] text-muted-foreground">{p.tech}</p>}
                        {p.link && (
                          <a href={p.link.startsWith('http') ? p.link : `https://${p.link}`} target="_blank" rel="noopener noreferrer" className="text-[10px] text-primary hover:underline break-all">
                            {p.link}
                          </a>
                        )}
                        {p.completedOn && <p className="text-[10px] text-muted-foreground">Completed {p.completedOn}</p>}
                        {p.desc && <p className="text-xs mt-1 text-muted-foreground whitespace-pre-line">{p.desc}</p>}
                      </div>
                      <div className="flex gap-1 shrink-0">
                        <Button size="icon-sm" variant="ghost" onClick={() => setProjDialog({ open: true, editing: p })} aria-label="Edit"><Pencil className="h-3.5 w-3.5" /></Button>
                        <Button size="icon-sm" variant="ghost" className="text-destructive" onClick={() => { removeProject(p.id); toast.success('Project removed') }} aria-label="Remove"><Trash2 className="h-3.5 w-3.5" /></Button>
                      </div>
                    </div>
                  ))}
                  {projects.length === 0 && (
                    <div className="text-center py-8">
                      <Code className="h-8 w-8 text-muted-foreground/30 mx-auto mb-2" />
                      <p className="text-xs text-muted-foreground mb-3">No projects added yet</p>
                      <Button size="sm" variant="outline" onClick={() => setProjDialog({ open: true, editing: null })}>
                        <Plus className="mr-1 h-3.5 w-3.5" />Add your first project
                      </Button>
                    </div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>
      </div>

      <ExperienceDrawer
        state={expDialog}
        onClose={() => setExpDialog({ open: false, editing: null })}
        onSave={handleSaveExperience}
      />
      <EducationDrawer
        state={eduDialog}
        onClose={() => setEduDialog({ open: false, editing: null })}
        onSave={handleSaveEducation}
      />
      <ProjectDrawer
        state={projDialog}
        onClose={() => setProjDialog({ open: false, editing: null })}
        onSave={handleSaveProject}
      />
    </CandidatePortalLayout>
  )
}

function Field({ label, ...props }: { label: string } & Omit<React.InputHTMLAttributes<HTMLInputElement>, 'size'>) {
  return (
    <div>
      <Label className="text-xs">{label}</Label>
      <Input {...props} className="mt-1 h-9 text-xs" />
    </div>
  )
}
