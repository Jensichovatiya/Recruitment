import { useState } from 'react'
import {
  Download, Eye, Palette, FileText, Save, Award, Briefcase,
  GraduationCap, Mail, Phone, MapPin, Globe, Linkedin, Github,
  CheckCircle2, Sparkles,
} from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import { ScrollArea } from '@/components/ui/scroll-area'
import { cn } from '@/lib/utils'
import { toast } from 'sonner'
import { CandidatePortalLayout } from '@/components/layout/candidate-portal-layout'

const TEMPLATES = [
  { id: 'modern', label: 'Modern', desc: 'Clean two-column' },
  { id: 'classic', label: 'Classic', desc: 'Traditional one-column' },
  { id: 'minimal', label: 'Minimal', desc: 'Spacious & elegant' },
] as const

type TemplateId = (typeof TEMPLATES)[number]['id']

const ACCENT_COLORS = ['#3b82f6', '#8b5cf6', '#ec4899', '#f59e0b', '#10b981', '#0f172a']

const RESUME_DATA = {
  name: 'Jane Doe',
  title: 'Frontend Engineer',
  email: 'jane@example.com',
  phone: '+91 98xxxx2210',
  location: 'Bengaluru, India',
  website: 'janedoe.dev',
  linkedin: 'linkedin.com/in/janedoe',
  github: 'github.com/janedoe',
  summary: '3+ years building modern web apps. Passionate about clean UI, design systems, and performance.',
  skills: ['React', 'TypeScript', 'Tailwind CSS', 'Node.js', 'PostgreSQL', 'GraphQL'],
  experience: [
    { role: 'Frontend Engineer', company: 'Netflora Labs', from: 'Jan 2024', to: 'Present', desc: 'Built design system and revamped checkout flow, lifting conversion by 18%.' },
    { role: 'Junior Web Developer', company: 'Bytewise', from: 'Jul 2022', to: 'Dec 2023', desc: 'Maintained internal dashboards in React + Tailwind.' },
  ],
  education: [
    { degree: 'B.Tech, Computer Science', school: 'IIIT Hyderabad', from: '2018', to: '2022', grade: '8.6 CGPA' },
  ],
  certificates: [
    { name: 'React.js — From Zero to Pro', issuer: 'Tracket Learning', date: 'Mar 2026' },
    { name: 'JavaScript Fundamentals', issuer: 'Tracket Learning', date: 'Feb 2026' },
  ],
  projects: [
    { title: 'Open-source UI library', tech: 'React, TypeScript', desc: '40+ accessible components, 1.2k stars.' },
  ],
}

export default function CandidateResumePage() {
  const [template, setTemplate] = useState<TemplateId>('modern')
  const [accent, setAccent] = useState(ACCENT_COLORS[0])
  const [summary, setSummary] = useState(RESUME_DATA.summary)

  return (
    <CandidatePortalLayout
      title="Resume Builder"
      subtitle="Pick a template, polish content, and export to PDF"
      actions={
        <div className="flex gap-2">
          <Button size="sm" variant="outline" onClick={() => toast.success('Saved')}>
            <Save className="mr-1.5 h-3.5 w-3.5" />Save
          </Button>
          <Button size="sm" onClick={() => toast.success('Exporting PDF…')}>
            <Download className="mr-1.5 h-3.5 w-3.5" />Download PDF
          </Button>
        </div>
      }
    >
      <div className="grid gap-6 lg:grid-cols-[320px_1fr]">
        {/* Left controls */}
        <div className="space-y-4">
          <Card>
            <CardHeader className="pb-2"><CardTitle className="text-sm flex items-center gap-2"><Palette className="h-4 w-4" />Template</CardTitle></CardHeader>
            <CardContent className="space-y-2">
              {TEMPLATES.map((t) => (
                <button
                  key={t.id}
                  onClick={() => setTemplate(t.id)}
                  className={cn(
                    'w-full flex items-center gap-3 p-2.5 rounded-md border transition-colors text-left',
                    template === t.id ? 'border-primary bg-primary/5' : 'hover:bg-accent',
                  )}
                >
                  <div className="h-10 w-8 rounded bg-muted flex items-center justify-center">
                    <FileText className="h-4 w-4 text-muted-foreground" />
                  </div>
                  <div className="flex-1">
                    <p className="text-xs font-medium">{t.label}</p>
                    <p className="text-[10px] text-muted-foreground">{t.desc}</p>
                  </div>
                  {template === t.id && <CheckCircle2 className="h-4 w-4 text-primary" />}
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
                    onClick={() => setAccent(c)}
                    className={cn(
                      'h-7 w-7 rounded-full border-2 transition-transform',
                      accent === c ? 'scale-110 border-foreground' : 'border-transparent',
                    )}
                    style={{ backgroundColor: c }}
                  />
                ))}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2"><CardTitle className="text-sm">Professional summary</CardTitle></CardHeader>
            <CardContent>
              <Textarea rows={5} value={summary} onChange={(e) => setSummary(e.target.value)} className="text-xs" />
              <Button size="sm" variant="outline" className="w-full mt-2 h-8 text-xs">
                <Sparkles className="mr-1.5 h-3.5 w-3.5" />Improve with AI
              </Button>
            </CardContent>
          </Card>

          <Card className="border-primary/30 bg-primary/5">
            <CardContent className="p-4 text-xs space-y-2">
              <p className="font-medium flex items-center gap-1.5"><Award className="h-4 w-4 text-primary" />Auto-included</p>
              <p className="text-muted-foreground">Profile sections, earned certificates, and project list are pulled automatically.</p>
              <p className="text-muted-foreground">Edit them in your <span className="text-primary font-medium">Profile</span> page.</p>
            </CardContent>
          </Card>
        </div>

        {/* Right preview */}
        <div>
          <div className="mb-3 flex items-center justify-between">
            <p className="text-xs text-muted-foreground flex items-center gap-1"><Eye className="h-3.5 w-3.5" />Live preview</p>
            <span className="text-[10px] text-muted-foreground">A4 · 1 page</span>
          </div>
          <div className="bg-card border rounded-lg shadow-sm overflow-hidden">
            <ScrollArea className="h-[820px]">
              <ResumePreview template={template} accent={accent} data={{ ...RESUME_DATA, summary }} />
            </ScrollArea>
          </div>
        </div>
      </div>
    </CandidatePortalLayout>
  )
}

function ResumePreview({ template, accent, data }: { template: TemplateId; accent: string; data: typeof RESUME_DATA }) {
  if (template === 'modern') {
    return (
      <div className="grid grid-cols-[35%_1fr] min-h-[820px] text-foreground">
        {/* Sidebar */}
        <div className="p-6 text-white" style={{ backgroundColor: accent }}>
          <p className="text-lg font-bold">{data.name}</p>
          <p className="text-xs opacity-90">{data.title}</p>
          <Separator className="my-4 bg-white/30" />
          <SectionHeading dark>Contact</SectionHeading>
          <div className="space-y-1.5 text-[10px] opacity-95">
            <p className="flex items-center gap-1.5"><Mail className="h-3 w-3" />{data.email}</p>
            <p className="flex items-center gap-1.5"><Phone className="h-3 w-3" />{data.phone}</p>
            <p className="flex items-center gap-1.5"><MapPin className="h-3 w-3" />{data.location}</p>
            <p className="flex items-center gap-1.5"><Globe className="h-3 w-3" />{data.website}</p>
            <p className="flex items-center gap-1.5"><Linkedin className="h-3 w-3" />{data.linkedin}</p>
            <p className="flex items-center gap-1.5"><Github className="h-3 w-3" />{data.github}</p>
          </div>
          <SectionHeading dark className="mt-4">Skills</SectionHeading>
          <div className="flex flex-wrap gap-1">
            {data.skills.map((s) => (
              <span key={s} className="text-[9px] bg-white/20 px-1.5 py-0.5 rounded">{s}</span>
            ))}
          </div>
          <SectionHeading dark className="mt-4">Education</SectionHeading>
          {data.education.map((d, i) => (
            <div key={i} className="text-[10px] mb-2 opacity-95">
              <p className="font-semibold">{d.degree}</p>
              <p>{d.school}</p>
              <p className="opacity-80">{d.from}–{d.to} · {d.grade}</p>
            </div>
          ))}
        </div>
        {/* Main */}
        <div className="p-6 space-y-4 bg-white text-zinc-900">
          <div>
            <SectionHeading color={accent}>Summary</SectionHeading>
            <p className="text-[11px] leading-relaxed">{data.summary}</p>
          </div>
          <div>
            <SectionHeading color={accent}>Experience</SectionHeading>
            <div className="space-y-2.5">
              {data.experience.map((e, i) => (
                <div key={i}>
                  <p className="text-[11px] font-semibold">{e.role} <span className="font-normal opacity-70">· {e.company}</span></p>
                  <p className="text-[9px] opacity-70">{e.from} – {e.to}</p>
                  <p className="text-[10px] mt-0.5 leading-relaxed">{e.desc}</p>
                </div>
              ))}
            </div>
          </div>
          <div>
            <SectionHeading color={accent}>Projects</SectionHeading>
            <div className="space-y-2">
              {data.projects.map((p, i) => (
                <div key={i}>
                  <p className="text-[11px] font-semibold">{p.title} <span className="font-normal opacity-70">· {p.tech}</span></p>
                  <p className="text-[10px] leading-relaxed">{p.desc}</p>
                </div>
              ))}
            </div>
          </div>
          <div>
            <SectionHeading color={accent}>Certificates</SectionHeading>
            <div className="space-y-1.5">
              {data.certificates.map((c, i) => (
                <div key={i} className="text-[10px] flex items-start gap-2">
                  <Award className="h-3 w-3 mt-0.5 shrink-0" style={{ color: accent }} />
                  <div>
                    <p className="font-medium">{c.name}</p>
                    <p className="opacity-70">{c.issuer} · {c.date}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    )
  }

  // Classic / Minimal share a single-column treatment
  return (
    <div className={cn('p-8 bg-white text-zinc-900 min-h-[820px]', template === 'minimal' && 'p-12')}>
      <div className={cn('text-center', template === 'classic' && 'text-left')}>
        <h2 className="text-2xl font-bold" style={{ color: accent }}>{data.name}</h2>
        <p className="text-xs opacity-80">{data.title}</p>
        <p className="text-[10px] opacity-70 mt-1">
          {data.email} · {data.phone} · {data.location} · {data.website}
        </p>
      </div>
      <Separator className="my-4" />
      <Section title="Summary" accent={accent}><p className="text-[11px] leading-relaxed">{data.summary}</p></Section>
      <Section title="Experience" accent={accent}>
        {data.experience.map((e, i) => (
          <div key={i} className="mb-2">
            <div className="flex items-baseline justify-between">
              <p className="text-[11px] font-semibold">{e.role} · {e.company}</p>
              <p className="text-[9px] opacity-70">{e.from} – {e.to}</p>
            </div>
            <p className="text-[10px]">{e.desc}</p>
          </div>
        ))}
      </Section>
      <Section title="Education" accent={accent}>
        {data.education.map((d, i) => (
          <div key={i} className="text-[10px]">
            <p className="font-semibold">{d.degree} · {d.school}</p>
            <p className="opacity-70">{d.from} – {d.to} · {d.grade}</p>
          </div>
        ))}
      </Section>
      <Section title="Skills" accent={accent}>
        <p className="text-[10px]">{data.skills.join(' · ')}</p>
      </Section>
      <Section title="Certificates" accent={accent}>
        {data.certificates.map((c, i) => (
          <p key={i} className="text-[10px]">
            <span className="font-medium">{c.name}</span> — {c.issuer}, {c.date}
          </p>
        ))}
      </Section>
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
