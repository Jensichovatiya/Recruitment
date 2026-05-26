import { useState } from 'react'
import {
  User, MapPin, Mail, Phone, Globe, Linkedin, Github,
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
import {
  Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle, DialogTrigger,
} from '@/components/ui/dialog'
import { toast } from 'sonner'
import { CandidatePortalLayout } from '@/components/layout/candidate-portal-layout'

interface Experience { id: string; role: string; company: string; from: string; to: string; current?: boolean; desc?: string }
interface Education { id: string; degree: string; school: string; from: string; to: string; grade?: string }
interface Project { id: string; title: string; tech: string; link?: string; desc?: string }

const SAMPLE_EXP: Experience[] = [
  { id: 'e1', role: 'Frontend Engineer', company: 'Netflora Labs', from: 'Jan 2024', to: 'Present', current: true, desc: 'Built design system and revamped checkout flow.' },
  { id: 'e2', role: 'Junior Web Developer', company: 'Bytewise', from: 'Jul 2022', to: 'Dec 2023', desc: 'Maintained internal dashboards in React + Tailwind.' },
]
const SAMPLE_EDU: Education[] = [
  { id: 'd1', degree: 'B.Tech, Computer Science', school: 'IIIT Hyderabad', from: '2018', to: '2022', grade: '8.6 CGPA' },
]
const SAMPLE_PROJ: Project[] = [
  { id: 'p1', title: 'Open-source UI library', tech: 'React, TypeScript', link: 'github.com/jane/uikit', desc: '40+ accessible components, 1.2k stars.' },
]

export default function CandidateProfilePage() {
  const [skills, setSkills] = useState<string[]>(['React', 'TypeScript', 'Tailwind CSS', 'Node.js', 'PostgreSQL'])
  const [skillInput, setSkillInput] = useState('')
  const [languages, setLanguages] = useState<string[]>(['English', 'Hindi'])
  const [experience, setExperience] = useState<Experience[]>(SAMPLE_EXP)
  const [education, setEducation] = useState<Education[]>(SAMPLE_EDU)
  const [projects, setProjects] = useState<Project[]>(SAMPLE_PROJ)

  const addSkill = () => {
    const v = skillInput.trim()
    if (!v || skills.includes(v)) return
    setSkills([...skills, v])
    setSkillInput('')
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
                  <AvatarFallback className="text-2xl bg-primary/10 text-primary">JD</AvatarFallback>
                </Avatar>
                <button className="absolute bottom-0 right-0 h-7 w-7 rounded-full bg-primary text-primary-foreground flex items-center justify-center shadow">
                  <Camera className="h-3.5 w-3.5" />
                </button>
              </div>
              <p className="mt-3 text-sm font-semibold">Jane Doe</p>
              <p className="text-xs text-muted-foreground">Frontend Engineer · 3 yrs</p>
              <div className="mt-3 flex flex-wrap justify-center gap-1.5">
                <Badge variant="outline" className="text-[10px]">Open to work</Badge>
                <Badge variant="outline" className="text-[10px]">Remote</Badge>
              </div>
            </div>
            <Separator className="my-4" />
            <div className="space-y-2 text-xs">
              <div className="flex items-center gap-2 text-muted-foreground"><Mail className="h-3.5 w-3.5" />jane@example.com</div>
              <div className="flex items-center gap-2 text-muted-foreground"><Phone className="h-3.5 w-3.5" />+91 98xxxx2210</div>
              <div className="flex items-center gap-2 text-muted-foreground"><MapPin className="h-3.5 w-3.5" />Bengaluru, India</div>
              <div className="flex items-center gap-2 text-muted-foreground"><Globe className="h-3.5 w-3.5" />janedoe.dev</div>
              <div className="flex items-center gap-2 text-muted-foreground"><Linkedin className="h-3.5 w-3.5" />linkedin.com/in/janedoe</div>
              <div className="flex items-center gap-2 text-muted-foreground"><Github className="h-3.5 w-3.5" />github.com/janedoe</div>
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
                  <Field label="First name" defaultValue="Jane" />
                  <Field label="Last name" defaultValue="Doe" />
                  <Field label="Email" type="email" defaultValue="jane@example.com" />
                  <Field label="Phone" defaultValue="+91 98xxxx2210" />
                  <Field label="Location" defaultValue="Bengaluru, India" />
                  <Field label="Date of birth" type="date" defaultValue="1999-04-12" />
                  <div className="sm:col-span-2">
                    <Label className="text-xs">Headline</Label>
                    <Input defaultValue="Frontend Engineer · React + TypeScript" className="mt-1 h-9 text-xs" />
                  </div>
                  <div className="sm:col-span-2">
                    <Label className="text-xs">About</Label>
                    <Textarea
                      rows={4}
                      className="mt-1 text-xs"
                      defaultValue="3+ years building modern web apps. Passionate about clean UI, design systems, and performance."
                    />
                  </div>
                </CardContent>
              </Card>

              <Card className="mt-4">
                <CardHeader className="pb-2"><CardTitle className="text-sm">Social & web</CardTitle></CardHeader>
                <CardContent className="grid gap-3 sm:grid-cols-2">
                  <Field label="Website" defaultValue="janedoe.dev" />
                  <Field label="LinkedIn" defaultValue="linkedin.com/in/janedoe" />
                  <Field label="GitHub" defaultValue="github.com/janedoe" />
                  <Field label="Portfolio" defaultValue="dribbble.com/janedoe" />
                </CardContent>
              </Card>
            </TabsContent>

            {/* Experience */}
            <TabsContent value="experience" className="mt-4">
              <Card>
                <CardHeader className="pb-2 flex flex-row items-center justify-between">
                  <CardTitle className="text-sm flex items-center gap-2"><Briefcase className="h-4 w-4" />Work experience</CardTitle>
                  <AddExperienceDialog onAdd={(e) => setExperience([...experience, e])} />
                </CardHeader>
                <CardContent className="space-y-3">
                  {experience.map((e) => (
                    <div key={e.id} className="rounded-md border p-3 flex gap-3">
                      <div className="h-9 w-9 rounded-md bg-primary/10 text-primary flex items-center justify-center shrink-0">
                        <Briefcase className="h-4 w-4" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium">{e.role} · <span className="text-muted-foreground font-normal">{e.company}</span></p>
                        <p className="text-[10px] text-muted-foreground">{e.from} – {e.to}</p>
                        {e.desc && <p className="text-xs mt-1 text-muted-foreground">{e.desc}</p>}
                      </div>
                      <div className="flex gap-1">
                        <Button size="icon-sm" variant="ghost"><Pencil className="h-3.5 w-3.5" /></Button>
                        <Button size="icon-sm" variant="ghost" className="text-destructive" onClick={() => setExperience(experience.filter(x => x.id !== e.id))}><Trash2 className="h-3.5 w-3.5" /></Button>
                      </div>
                    </div>
                  ))}
                  {experience.length === 0 && <p className="text-xs text-muted-foreground text-center py-6">No experience yet</p>}
                </CardContent>
              </Card>
            </TabsContent>

            {/* Education */}
            <TabsContent value="education" className="mt-4">
              <Card>
                <CardHeader className="pb-2 flex flex-row items-center justify-between">
                  <CardTitle className="text-sm flex items-center gap-2"><GraduationCap className="h-4 w-4" />Education</CardTitle>
                  <Button size="sm" variant="outline" className="h-7 text-xs" onClick={() => setEducation([...education, { id: `d${Date.now()}`, degree: 'New degree', school: 'School', from: '', to: '' }])}>
                    <Plus className="mr-1 h-3.5 w-3.5" />Add
                  </Button>
                </CardHeader>
                <CardContent className="space-y-3">
                  {education.map((d) => (
                    <div key={d.id} className="rounded-md border p-3 flex gap-3">
                      <div className="h-9 w-9 rounded-md bg-primary/10 text-primary flex items-center justify-center shrink-0">
                        <GraduationCap className="h-4 w-4" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium">{d.degree}</p>
                        <p className="text-xs text-muted-foreground">{d.school}</p>
                        <p className="text-[10px] text-muted-foreground">{d.from} – {d.to}{d.grade ? ` · ${d.grade}` : ''}</p>
                      </div>
                      <Button size="icon-sm" variant="ghost" className="text-destructive" onClick={() => setEducation(education.filter(x => x.id !== d.id))}><Trash2 className="h-3.5 w-3.5" /></Button>
                    </div>
                  ))}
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
                        <button onClick={() => setSkills(skills.filter(x => x !== s))} className="ml-1 hover:text-destructive">×</button>
                      </Badge>
                    ))}
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="pb-2"><CardTitle className="text-sm flex items-center gap-2"><Languages className="h-4 w-4" />Languages</CardTitle></CardHeader>
                <CardContent>
                  <div className="flex flex-wrap gap-1.5">
                    {languages.map((l) => (
                      <Badge key={l} variant="outline" className="text-xs gap-1 pr-1">
                        {l}
                        <button onClick={() => setLanguages(languages.filter(x => x !== l))} className="ml-1 hover:text-destructive">×</button>
                      </Badge>
                    ))}
                    <Button size="sm" variant="outline" className="h-6 text-xs" onClick={() => {
                      const v = prompt('Add language')
                      if (v) setLanguages([...languages, v])
                    }}>
                      <Plus className="mr-1 h-3 w-3" />Add
                    </Button>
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
                  <CardTitle className="text-sm">Projects</CardTitle>
                  <Button size="sm" variant="outline" className="h-7 text-xs" onClick={() => setProjects([...projects, { id: `p${Date.now()}`, title: 'New project', tech: '' }])}>
                    <Plus className="mr-1 h-3.5 w-3.5" />Add
                  </Button>
                </CardHeader>
                <CardContent className="space-y-3">
                  {projects.map((p) => (
                    <div key={p.id} className="rounded-md border p-3">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <p className="text-sm font-medium">{p.title}</p>
                          <p className="text-[10px] text-muted-foreground">{p.tech}</p>
                          {p.link && <p className="text-[10px] text-primary">{p.link}</p>}
                          {p.desc && <p className="text-xs mt-1 text-muted-foreground">{p.desc}</p>}
                        </div>
                        <Button size="icon-sm" variant="ghost" className="text-destructive" onClick={() => setProjects(projects.filter(x => x.id !== p.id))}><Trash2 className="h-3.5 w-3.5" /></Button>
                      </div>
                    </div>
                  ))}
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </CandidatePortalLayout>
  )
}

function Field({ label, ...props }: { label: string } & React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <div>
      <Label className="text-xs">{label}</Label>
      <Input {...props} className="mt-1 h-9 text-xs" />
    </div>
  )
}

function AddExperienceDialog({ onAdd }: { onAdd: (e: Experience) => void }) {
  const [open, setOpen] = useState(false)
  const [form, setForm] = useState({ role: '', company: '', from: '', to: '', desc: '' })
  const u = (p: Partial<typeof form>) => setForm({ ...form, ...p })
  const submit = () => {
    if (!form.role || !form.company) return toast.error('Role and company required')
    onAdd({ id: `e${Date.now()}`, ...form })
    setOpen(false)
    setForm({ role: '', company: '', from: '', to: '', desc: '' })
  }
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button size="sm" variant="outline" className="h-7 text-xs"><Plus className="mr-1 h-3.5 w-3.5" />Add</Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader><DialogTitle className="text-base">Add experience</DialogTitle></DialogHeader>
        <div className="grid gap-3">
          <div><Label className="text-xs">Role</Label><Input value={form.role} onChange={(e) => u({ role: e.target.value })} className="mt-1 h-9 text-xs" /></div>
          <div><Label className="text-xs">Company</Label><Input value={form.company} onChange={(e) => u({ company: e.target.value })} className="mt-1 h-9 text-xs" /></div>
          <div className="grid grid-cols-2 gap-3">
            <div><Label className="text-xs">From</Label><Input value={form.from} onChange={(e) => u({ from: e.target.value })} placeholder="Jan 2024" className="mt-1 h-9 text-xs" /></div>
            <div><Label className="text-xs">To</Label><Input value={form.to} onChange={(e) => u({ to: e.target.value })} placeholder="Present" className="mt-1 h-9 text-xs" /></div>
          </div>
          <div><Label className="text-xs">Description</Label><Textarea rows={3} value={form.desc} onChange={(e) => u({ desc: e.target.value })} className="mt-1 text-xs" /></div>
        </div>
        <DialogFooter>
          <Button variant="outline" size="sm" onClick={() => setOpen(false)}>Cancel</Button>
          <Button size="sm" onClick={submit}>Save</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
