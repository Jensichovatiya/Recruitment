import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  Download, Eye, Palette, FileText, Award, Briefcase, GraduationCap,
  Mail, Phone, MapPin, Globe, Linkedin, Github, CheckCircle2, Sparkles,
  Plus, Pencil, Trash2, AlertCircle, RefreshCw, ExternalLink, Code,
} from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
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
  type CandidateProfile, type Experience, type Education, type Project, type Certificate,
} from '@/lib/candidate-profile-store'
import { ExperienceDrawer, EducationDrawer, ProjectDrawer, type DrawerState } from '@/components/candidate/profile-form-drawers'

const TEMPLATES = [
  { id: 'executive-blue', label: 'Executive Blue', desc: 'Sidebar with name & contact' },
  { id: 'modern-sidebar', label: 'Modern Sidebar', desc: 'Color sidebar with photo' },
  { id: 'classic-typographic', label: 'Classic Typographic', desc: 'Serif, traditional' },
  { id: 'minimalist-mono', label: 'Minimalist Mono', desc: 'Light, airy & elegant' },
  { id: 'minimalist-dark', label: 'Minimalist Dark', desc: 'Dark theme, monochrome' },
  { id: 'bold-graphic', label: 'Bold Graphic', desc: 'Color bar, striking header' },
  { id: 'bold-red', label: 'Bold Graphic Red', desc: 'Red color bar variant' },
  { id: 'chronological', label: 'Chronological', desc: 'Timeline with year markers' },
  { id: 'corporate-navy', label: 'Corporate Navy', desc: 'Conservative, business-ready' },
  { id: 'photo-sidebar', label: 'Photo Sidebar', desc: 'Avatar + sidebar' },
  { id: 'banner-modern', label: 'Banner Modern', desc: 'Full-width color banner' },
  { id: 'tech-banner', label: 'Tech Banner', desc: 'Dark banner, developer feel' },
  { id: 'harvard-classic', label: 'Harvard Classic', desc: 'Centered, conservative' },
  { id: 'elegant-serif', label: 'Elegant Serif', desc: 'Italic accents, refined' },
  { id: 'academic', label: 'Academic', desc: 'Numbered sections, formal' },
  { id: 'swiss-minimal', label: 'Swiss Minimal', desc: 'Left-aligned, clean lines' },
  { id: 'whitespace-pro', label: 'Whitespace Pro', desc: 'Very airy, premium feel' },
  { id: 'career-path', label: 'Career Path', desc: 'Centered timeline spine' },
  { id: 'bauhaus', label: 'Bauhaus', desc: 'Geometric color blocks' },
  { id: 'color-block', label: 'Color Block', desc: 'Tinted alternating sections' },
  { id: 'gradient-hero', label: 'Gradient Hero', desc: 'Gradient banner header' },
  { id: 'card-style', label: 'Card Style', desc: 'Each section as a card' },
  { id: 'magazine', label: 'Magazine', desc: 'Editorial two-column' },
  { id: 'developer-dark', label: 'Developer Dark', desc: 'Terminal/code aesthetic' },
  { id: 'tech-stack', label: 'Tech Stack', desc: 'Skills-first, tag heavy' },
  { id: 'avatar-card', label: 'Avatar Card', desc: 'Centered avatar header card' },
] as const
type TemplateId = (typeof TEMPLATES)[number]['id']

const LEGACY_TEMPLATE_MAP: Record<string, TemplateId> = {
  modern: 'modern-sidebar',
  classic: 'classic-typographic',
  minimal: 'minimalist-mono',
}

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
    if (raw) {
      const parsed = { ...defaultPrefs(), ...JSON.parse(raw) }
      if (LEGACY_TEMPLATE_MAP[parsed.template]) parsed.template = LEGACY_TEMPLATE_MAP[parsed.template]
      if (!TEMPLATES.some(t => t.id === parsed.template)) parsed.template = defaultPrefs().template
      return parsed
    }
  } catch { /* ignore */ }
  return defaultPrefs()
}
function defaultPrefs(): ResumePrefs {
  return { template: 'executive-blue', accent: ACCENT_COLORS[0], summary: '', summaryOverride: false, hiddenSections: [] }
}

const getDynamicCandidateId = (): string => {
  if (typeof window === 'undefined') return ''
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
    } catch { }
  }
  return ''
}

export default function CandidateResumePage() {
  const candidateId = getDynamicCandidateId()
  const profile = useCandidateProfile()
  const [prefs, setPrefs] = useState<ResumePrefs>({
    template: 'executive-blue',
    accent: ACCENT_COLORS[0],
    summary: '',
    summaryOverride: false,
    hiddenSections: []
  })

  // Debounced effect to save preferences to database
  useEffect(() => {
    if (!candidateId) return
    if (!prefs.template) return

    const delayDebounce = setTimeout(async () => {
      try {
        await fetch(`${import.meta.env.VITE_CANDIDATE_API_URL}/api/Candidate/UpdateResumeMetadata`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            candidateId: parseInt(candidateId),
            resumeMetadata: JSON.stringify(prefs)
          })
        })
      } catch (err) {
        console.error('Failed to save resume preferences to database', err)
      }
    }, 400) // Fast direct database updates on click/type

    return () => clearTimeout(delayDebounce)
  }, [prefs, candidateId])

  const effectiveSummary = prefs.summaryOverride ? prefs.summary : profile.about
  const { score, checklist } = getProfileCompleteness(profile)

  const [expDrawer, setExpDrawer] = useState<DrawerState<Experience>>({ open: false, editing: null })
  const [eduDrawer, setEduDrawer] = useState<DrawerState<Education>>({ open: false, editing: null })
  const [projDrawer, setProjDrawer] = useState<DrawerState<Project>>({ open: false, editing: null })

  useEffect(() => {
    if (!candidateId) return
    fetch(`${import.meta.env.VITE_CANDIDATE_API_URL}/api/Candidate/GetProfile?candidateId=${candidateId}`)
      .then(res => res.json())
      .then(resData => {
        if (resData.success && resData.data) {
          const data = resData.data;
          setCandidateProfile({
            firstName: data.firstName || '', lastName: data.lastName || '',
            email: data.email || '', phone: data.phone || '',
            location: data.location || '', dob: data.dob || '',
            headline: data.headline || '', about: data.about || '',
            website: data.website || '', linkedin: data.linkedin || '',
            github: data.github || '', portfolio: data.portfolio || '',
          })
          if (data.resumeMetadata) {
            try {
              const parsed = JSON.parse(data.resumeMetadata)
              setPrefs(prev => ({ ...prev, ...parsed }))
            } catch (e) {
              console.error("Error parsing resumeMetadata", e)
            }
          }
        }
      })
    fetch(`${import.meta.env.VITE_CANDIDATE_API_URL}/api/Candidate/GetExperienceByCandidateId?candidateId=${candidateId}`)
      .then(res => res.json())
      .then(r => { if (r.success && r.data) setCandidateProfile({ experience: r.data.map((item: any) => ({ id: item.experienceId.toString(), role: item.role, company: item.company, from: item.fromDate, to: item.toDate, current: item.isCurrent, desc: item.description })) }) })
    fetch(`${import.meta.env.VITE_CANDIDATE_API_URL}/api/Candidate/GetEducationByCandidateId?candidateId=${candidateId}`)
      .then(res => res.json())
      .then(r => { if (r.success && r.data) setCandidateProfile({ education: r.data.map((item: any) => ({ id: item.educationId.toString(), degree: item.degree, school: item.school, field: item.field, from: item.fromDate, to: item.toDate, current: item.isCurrent, grade: item.grade, desc: item.description })) }) })
    fetch(`${import.meta.env.VITE_CANDIDATE_API_URL}/api/Candidate/GetProjectsByCandidateId?candidateId=${candidateId}`)
      .then(res => res.json())
      .then(r => { if (r.success && r.data) setCandidateProfile({ projects: r.data.map((item: any) => ({ id: item.projectId.toString(), title: item.title, tech: item.tech, link: item.link, completedOn: item.completedOn, desc: item.description })) }) })
    fetch(`${import.meta.env.VITE_CANDIDATE_API_URL}/api/Candidate/GetSkillsByCandidateId?candidateId=${candidateId}`)
      .then(res => res.json())
      .then(r => { if (r.success && r.data) setCandidateProfile({ skills: r.data }) })
    fetch(`${import.meta.env.VITE_CANDIDATE_API_URL}/api/Candidate/GetCertificatesByCandidateId?candidateId=${candidateId}`)
      .then(res => res.json())
      .then(r => {
        if (r.success && r.data) {
          setCandidateProfile({
            certificates: r.data.map((c: any) => ({
              id: c.CertificateID?.toString() || c.certificateID?.toString(),
              name: c.CertificateName || c.certificateName,
              issuer: c.Issuer || c.issuer,
              date: c.IssuedOn || c.issuedOn,
            }))
          })
        }
      })
  }, [candidateId])

  const refreshExperience = () => {
    fetch(`${import.meta.env.VITE_CANDIDATE_API_URL}/api/Candidate/GetExperienceByCandidateId?candidateId=${candidateId}`)
      .then(res => res.json())
      .then(r => { if (r.success && r.data) setCandidateProfile({ experience: r.data.map((item: any) => ({ id: item.experienceId.toString(), role: item.role, company: item.company, from: item.fromDate, to: item.toDate, current: item.isCurrent, desc: item.description })) }) })
  }
  const refreshEducation = () => {
    fetch(`${import.meta.env.VITE_CANDIDATE_API_URL}/api/Candidate/GetEducationByCandidateId?candidateId=${candidateId}`)
      .then(res => res.json())
      .then(r => { if (r.success && r.data) setCandidateProfile({ education: r.data.map((item: any) => ({ id: item.educationId.toString(), degree: item.degree, school: item.school, field: item.field, from: item.fromDate, to: item.toDate, current: item.isCurrent, grade: item.grade, desc: item.description })) }) })
  }
  const refreshProjects = () => {
    fetch(`${import.meta.env.VITE_CANDIDATE_API_URL}/api/Candidate/GetProjectsByCandidateId?candidateId=${candidateId}`)
      .then(res => res.json())
      .then(r => { if (r.success && r.data) setCandidateProfile({ projects: r.data.map((item: any) => ({ id: item.projectId.toString(), title: item.title, tech: item.tech, link: item.link, completedOn: item.completedOn, desc: item.description })) }) })
  }
  const refreshSkills = () => {
    fetch(`${import.meta.env.VITE_CANDIDATE_API_URL}/api/Candidate/GetSkillsByCandidateId?candidateId=${candidateId}`)
      .then(res => res.json())
      .then(r => { if (r.success && r.data) setCandidateProfile({ skills: r.data }) })
  }

  const handleSaveExperience = (e: Experience) => {
    const payload = { experienceId: expDrawer.editing ? parseInt(expDrawer.editing.id) : 0, candidateId: parseInt(candidateId), role: e.role, company: e.company, fromDate: e.from, toDate: e.to, isCurrent: e.current, description: e.desc }
    fetch(`${import.meta.env.VITE_CANDIDATE_API_URL}/api/Candidate/SaveExperience`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) })
      .then(res => res.json()).then(r => { if (r.success) { toast.success(expDrawer.editing ? 'Experience updated' : 'Experience added'); refreshExperience() } })
  }
  const handleSaveEducation = (d: Education) => {
    const payload = { educationId: eduDrawer.editing ? parseInt(eduDrawer.editing.id) : 0, candidateId: parseInt(candidateId), degree: d.degree, school: d.school, field: d.field, fromDate: d.from, toDate: d.to, isCurrent: d.current, grade: d.grade, description: d.desc }
    fetch(`${import.meta.env.VITE_CANDIDATE_API_URL}/api/Candidate/SaveEducation`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) })
      .then(res => res.json()).then(r => { if (r.success) { toast.success(eduDrawer.editing ? 'Education updated' : 'Education added'); refreshEducation() } })
  }
  const handleSaveProject = (p: Project) => {
    const payload = { projectId: projDrawer.editing ? parseInt(projDrawer.editing.id) : 0, candidateId: parseInt(candidateId), title: p.title, tech: p.tech, link: p.link, completedOn: p.completedOn, description: p.desc }
    fetch(`${import.meta.env.VITE_CANDIDATE_API_URL}/api/Candidate/SaveProject`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) })
      .then(res => res.json()).then(r => { if (r.success) { toast.success(projDrawer.editing ? 'Project updated' : 'Project added'); refreshProjects() } })
  }

  const handleDeleteExperience = (id: string) => {
    fetch(`${import.meta.env.VITE_CANDIDATE_API_URL}/api/Candidate/DeleteExperience?experienceId=${id}`, { method: 'POST' })
      .then(res => res.json()).then(r => { if (r.success) { toast.success('Experience removed'); refreshExperience() } })
  }
  const handleDeleteEducation = (id: string) => {
    fetch(`${import.meta.env.VITE_CANDIDATE_API_URL}/api/Candidate/DeleteEducation?educationId=${id}`, { method: 'POST' })
      .then(res => res.json()).then(r => { if (r.success) { toast.success('Education removed'); refreshEducation() } })
  }
  const handleDeleteProject = (id: string) => {
    fetch(`${import.meta.env.VITE_CANDIDATE_API_URL}/api/Candidate/DeleteProject?projectId=${id}`, { method: 'POST' })
      .then(res => res.json()).then(r => { if (r.success) { toast.success('Project removed'); refreshProjects() } })
  }
  const handleAddSkill = (skillName: string) => {
    fetch(`${import.meta.env.VITE_CANDIDATE_API_URL}/api/Candidate/AddSkill`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ candidateId: parseInt(candidateId), skillName }) })
      .then(res => res.json()).then(r => { if (r.success) { toast.success('Skill added'); refreshSkills() } })
  }
  const handleDeleteSkill = (skillName: string) => {
    fetch(`${import.meta.env.VITE_CANDIDATE_API_URL}/api/Candidate/DeleteSkill`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ candidateId: parseInt(candidateId), skillName }) })
      .then(res => res.json()).then(r => { if (r.success) { toast.success('Skill removed'); refreshSkills() } })
  }

  const toggleSectionHidden = (key: string) => {
    setPrefs(p => ({ ...p, hiddenSections: p.hiddenSections.includes(key) ? p.hiddenSections.filter(x => x !== key) : [...p.hiddenSections, key] }))
  }
  const isHidden = (key: string) => prefs.hiddenSections.includes(key)

  const loadScript = (src: string): Promise<void> => {
    return new Promise((resolve, reject) => {
      if (document.querySelector(`script[src="${src}"]`)) {
        resolve()
        return
      }
      const script = document.createElement('script')
      script.src = src
      script.onload = () => resolve()
      script.onerror = () => reject(new Error(`Failed to load script ${src}`))
      document.head.appendChild(script)
    })
  }

  const handleDownload = async () => {
    const previewEl = document.getElementById('resume-preview-content')
    if (!previewEl) {
      toast.error('Preview element not found')
      return
    }

    try {
      toast.loading('Generating PDF...', { id: 'pdf-toast' })
      await loadScript('https://cdnjs.cloudflare.com/ajax/libs/html2pdf.js/0.10.1/html2pdf.bundle.min.js')
      
      // @ts-ignore
      const html2pdf = window.html2pdf
      if (!html2pdf) {
        throw new Error('html2pdf library not loaded')
      }

      const opt = {
        margin:       [0.3, 0.3, 0.3, 0.3],
        filename:     `${profile.firstName}-${profile.lastName}-resume.pdf`.toLowerCase().replace(/\s+/g, '-'),
        image:        { type: 'jpeg', quality: 0.98 },
        html2canvas:  { scale: 2, useCORS: true, logging: false },
        jsPDF:        { unit: 'in', format: 'letter', orientation: 'portrait' }
      }

      await html2pdf().from(previewEl).set(opt).save()
      toast.success('Resume downloaded as PDF', { id: 'pdf-toast' })
    } catch (err) {
      console.error(err)
      toast.error('Failed to generate PDF. Please try again.', { id: 'pdf-toast' })
    }
  }

  const handlePrint = () => {
    const previewEl = document.getElementById('resume-preview-content')
    if (!previewEl) {
      toast.error('Preview element not found')
      return
    }

    const w = window.open('', '_blank', 'width=850,height=1100')
    if (!w) {
      toast.error('Pop-up blocked — allow pop-ups to print')
      return
    }

    // Get all style and link tags from main document to preserve Tailwind/styling
    const styles = Array.from(document.querySelectorAll('link[rel="stylesheet"], style'))
      .map(el => el.outerHTML)
      .join('\n')

    w.document.write(`
      <!DOCTYPE html>
      <html>
        <head>
          <meta charset="utf-8">
          <title>${profile.firstName} ${profile.lastName} — Resume</title>
          ${styles}
          <style>
            /* Ensure background colors and colors print properly */
            * {
              -webkit-print-color-adjust: exact !important;
              print-color-adjust: exact !important;
            }
            body {
              background-color: white !important;
            }
            @media print {
              @page {
                size: A4;
                margin: 15mm;
              }
              body {
                margin: 0;
                padding: 0;
              }
            }
          </style>
        </head>
        <body class="bg-white">
          <div style="width: 210mm; min-height: 297mm; margin: 0 auto; background: white;">
            ${previewEl.innerHTML}
          </div>
          <script>
            window.addEventListener('DOMContentLoaded', () => {
              setTimeout(() => {
                window.focus();
                window.print();
              }, 500);
            });
          </script>
        </body>
      </html>
    `)
    w.document.close()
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
                    onRemove={() => handleDeleteExperience(e.id)}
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
                    onRemove={() => handleDeleteEducation(d.id)}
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
                    onRemove={() => handleDeleteProject(p.id)}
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
                  <SkillsEditor skills={profile.skills} onAdd={handleAddSkill} onRemove={handleDeleteSkill} />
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
              {/* Accent Color card at the top */}
              <Card>
                <CardHeader className="pb-2"><CardTitle className="text-sm font-semibold">Accent color</CardTitle></CardHeader>
                <CardContent>
                  <div className="flex flex-wrap gap-2">
                    {ACCENT_COLORS.map((c) => (
                      <button
                        key={c}
                        type="button"
                        onClick={() => setPrefs(p => ({ ...p, accent: c }))}
                        className={cn('h-8 w-8 rounded-full border-2 transition-transform shadow-sm',
                          prefs.accent === c ? 'scale-110 border-foreground ring-2 ring-primary/20' : 'border-transparent')}
                        style={{ backgroundColor: c }}
                        aria-label={`Accent color ${c}`}
                      />
                    ))}
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm flex items-center gap-2">
                    <Palette className="h-4 w-4" />Resume styles
                    <Badge variant="outline" className="text-[9px] py-0 h-4 ml-1">{TEMPLATES.length}</Badge>
                  </CardTitle>
                  <p className="text-[10px] text-muted-foreground mt-0.5">Choose a visual starting point.</p>
                </CardHeader>
                <CardContent>
                  <ScrollArea className="h-[460px] pr-3 -mr-3">
                  <div className="grid grid-cols-2 gap-2.5">
                    {TEMPLATES.map((t) => (
                      <button
                        key={t.id}
                        type="button"
                        onClick={() => setPrefs(p => ({ ...p, template: t.id }))}
                        className={cn(
                          'group flex flex-col gap-1.5 p-1.5 rounded-md border-2 transition-all text-left',
                          prefs.template === t.id
                            ? 'border-primary ring-2 ring-primary/20'
                            : 'border-border hover:border-muted-foreground/40'
                        )}
                      >
                        <div className="relative aspect-[3/4] w-full overflow-hidden rounded bg-white shadow-sm">
                          <ResumeThumbnail template={t.id} accent={prefs.accent} profile={profile} />
                          {prefs.template === t.id && (
                            <div className="absolute top-1 right-1 bg-primary text-primary-foreground rounded-full p-0.5 z-10">
                              <CheckCircle2 className="h-3 w-3" />
                            </div>
                          )}
                        </div>
                        <p className="text-[10px] font-medium leading-tight text-center">{t.label}</p>
                      </button>
                    ))}
                  </div>
                  </ScrollArea>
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

function SkillsEditor({ skills, onAdd, onRemove }: { skills: string[]; onAdd: (skill: string) => void; onRemove: (skill: string) => void }) {
  const [input, setInput] = useState('')
  const add = () => {
    const v = input.trim()
    if (!v) return
    if (skills.includes(v)) { toast.error('Skill already added'); return }
    if (skills.length >= 20) { toast.error('Max 20 skills'); return }
    onAdd(v)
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
              <button onClick={() => onRemove(s)} className="ml-1 hover:text-destructive" aria-label={`Remove ${s}`}>×</button>
            </Badge>
          ))}
        </div>
      )}
    </>
  )
}

function TemplateMockup({ id, accent }: { id: string; accent: string }) {
  if (id === 'executive') {
    return (
      <div className="w-full h-24 bg-white border rounded overflow-hidden flex flex-col relative shadow-sm">
        <div className="h-5 w-full shrink-0" style={{ backgroundColor: accent }} />
        <div className="p-2 space-y-1 flex-1">
          <div className="h-1 w-1/3 bg-slate-300 rounded" />
          <div className="h-1 w-1/2 bg-slate-200 rounded" />
          <div className="space-y-1.5 mt-2">
            <div className="h-1 w-1/4 rounded" style={{ backgroundColor: `${accent}80` }} />
            <div className="h-0.5 w-full bg-slate-100 rounded" />
            <div className="h-0.5 w-5/6 bg-slate-100 rounded" />
          </div>
        </div>
      </div>
    )
  }
  if (id === 'modern') {
    return (
      <div className="w-full h-24 bg-white border rounded overflow-hidden flex relative shadow-sm">
        <div className="w-[30%] h-full shrink-0" style={{ backgroundColor: accent }} />
        <div className="p-2 space-y-1.5 flex-1">
          <div className="h-1 w-2/3 bg-slate-300 rounded" />
          <div className="h-1 w-full bg-slate-100 rounded" />
          <div className="space-y-1.5 mt-2">
            <div className="h-1 w-1/3 rounded" style={{ backgroundColor: `${accent}80` }} />
            <div className="h-0.5 w-full bg-slate-100 rounded" />
            <div className="h-0.5 w-5/6 bg-slate-100 rounded" />
          </div>
        </div>
      </div>
    )
  }
  if (id === 'classic') {
    return (
      <div className="w-full h-24 bg-white border rounded overflow-hidden flex flex-col p-2 space-y-1 relative shadow-sm items-center">
        <div className="h-1.5 w-1/3 rounded" style={{ backgroundColor: accent }} />
        <div className="h-1 w-1/2 bg-slate-200 rounded" />
        <div className="space-y-1 mt-2 w-full">
          <div className="h-1 w-1/4 rounded self-start" style={{ backgroundColor: `${accent}80` }} />
          <div className="h-0.5 w-full bg-slate-100 rounded" />
          <div className="h-0.5 w-5/6 bg-slate-100 rounded" />
        </div>
      </div>
    )
  }
  if (id === 'minimal') {
    return (
      <div className="w-full h-24 bg-white border rounded overflow-hidden flex flex-col p-2 space-y-1 relative shadow-sm">
        <div className="h-1 w-1/4 bg-slate-400 rounded" style={{ backgroundColor: accent }} />
        <div className="h-1 w-1/2 bg-slate-200 rounded" />
        <div className="space-y-1 mt-2 w-full">
          <div className="h-0.5 w-full bg-slate-100 rounded" />
          <div className="h-0.5 w-full bg-slate-100 rounded" />
        </div>
      </div>
    )
  }
  if (id === 'bold') {
    return (
      <div className="w-full h-24 bg-white border rounded overflow-hidden flex flex-col p-2 space-y-1 relative shadow-sm">
        <div className="h-1 w-1/3 bg-slate-300 rounded" />
        <div className="space-y-1.5 mt-2">
          <div className="h-2 w-full rounded flex items-center px-1" style={{ backgroundColor: accent }}>
            <div className="h-0.5 w-1/4 bg-white/70 rounded" />
          </div>
          <div className="h-0.5 w-5/6 bg-slate-100 rounded" />
          <div className="h-2 w-full rounded flex items-center px-1" style={{ backgroundColor: accent }}>
            <div className="h-0.5 w-1/3 bg-white/70 rounded" />
          </div>
          <div className="h-0.5 w-4/5 bg-slate-100 rounded" />
        </div>
      </div>
    )
  }
  if (id === 'chrono') {
    return (
      <div className="w-full h-24 bg-white border rounded overflow-hidden flex flex-col p-2 space-y-1 relative pl-4 shadow-sm">
        <div className="absolute left-2 top-2 bottom-2 w-[1px] bg-slate-200" />
        <div className="absolute left-[6px] top-[10px] h-[5px] w-[5px] rounded-full border border-white" style={{ backgroundColor: accent }} />
        <div className="absolute left-[6px] top-[30px] h-[5px] w-[5px] rounded-full border border-white" style={{ backgroundColor: accent }} />
        <div className="h-1 w-1/2 bg-slate-300 rounded" />
        <div className="h-1 w-1/3 bg-slate-100 rounded" />
        <div className="space-y-1 mt-2">
          <div className="h-0.5 w-full bg-slate-100 rounded" />
        </div>
      </div>
    )
  }
  return null
}

function ResumePreview(props: {
  template: TemplateId; accent: string; profile: CandidateProfile; summary: string; hidden: string[]
}) {
  return (
    <div id="resume-preview-content" className="w-full bg-white select-text text-foreground">
      {(() => {
        switch (props.template) {
          case 'executive-blue':       return <ExecutiveBlueTemplate {...props} />
          case 'modern-sidebar':       return <ModernSidebarTemplate {...props} />
          case 'classic-typographic':  return <ClassicTypographicTemplate {...props} />
          case 'minimalist-mono':      return <MinimalistMonoTemplate {...props} />
          case 'minimalist-dark':      return <MinimalistDarkTemplate {...props} />
          case 'bold-graphic':         return <BoldGraphicTemplate {...props} />
          case 'bold-red':             return <BoldGraphicTemplate {...props} accent="#dc2626" />
          case 'chronological':        return <ChronologicalTemplate {...props} />
          case 'corporate-navy':       return <CorporateNavyTemplate {...props} />
          case 'photo-sidebar':        return <PhotoSidebarTemplate {...props} />
          case 'banner-modern':        return <BannerModernTemplate {...props} />
          case 'tech-banner':          return <TechBannerTemplate {...props} />
          case 'harvard-classic':      return <HarvardClassicTemplate {...props} />
          case 'elegant-serif':        return <ElegantSerifTemplate {...props} />
          case 'academic':             return <AcademicTemplate {...props} />
          case 'swiss-minimal':        return <SwissMinimalTemplate {...props} />
          case 'whitespace-pro':       return <WhitespaceProTemplate {...props} />
          case 'career-path':          return <CareerPathTemplate {...props} />
          case 'bauhaus':              return <BauhausTemplate {...props} />
          case 'color-block':          return <ColorBlockTemplate {...props} />
          case 'gradient-hero':        return <GradientHeroTemplate {...props} />
          case 'card-style':           return <CardStyleTemplate {...props} />
          case 'magazine':             return <MagazineTemplate {...props} />
          case 'developer-dark':       return <DeveloperDarkTemplate {...props} />
          case 'tech-stack':           return <TechStackTemplate {...props} />
          case 'avatar-card':          return <AvatarCardTemplate {...props} />
          default:                     return <ExecutiveBlueTemplate {...props} />
        }
      })()}
    </div>
  )
}

type TemplateProps = {
  accent: string; profile: CandidateProfile; summary: string; hidden: string[]
}
const getFullName = (p: CandidateProfile) => `${p.firstName} ${p.lastName}`.trim() || 'Your name'
const isShown = (hidden: string[], k: string) => !hidden.includes(k)

function ContactList({ profile, dark, compact }: { profile: CandidateProfile; dark?: boolean; compact?: boolean }) {
  const sz = compact ? 'text-[9px]' : 'text-[10px]'
  const items = [
    profile.email && { icon: Mail, val: profile.email },
    profile.phone && { icon: Phone, val: profile.phone },
    profile.location && { icon: MapPin, val: profile.location },
    profile.website && { icon: Globe, val: profile.website },
    profile.linkedin && { icon: Linkedin, val: profile.linkedin },
    profile.github && { icon: Github, val: profile.github },
  ].filter(Boolean) as Array<{ icon: React.ComponentType<{ className?: string }>; val: string }>
  return (
    <div className={cn('space-y-1.5', sz, dark ? 'opacity-95' : 'opacity-90')}>
      {items.map((it, i) => (
        <p key={i} className="flex items-center gap-1.5 break-all"><it.icon className="h-3 w-3 shrink-0" />{it.val}</p>
      ))}
    </div>
  )
}

// ── 1. Executive Blue — dark sidebar, full-height accent column ──
function ExecutiveBlueTemplate({ accent, profile, summary, hidden }: TemplateProps) {
  const fullName = getFullName(profile)
  return (
    <div className="grid grid-cols-[36%_1fr] min-h-[820px] text-foreground">
      <div className="p-6 text-white" style={{ backgroundColor: accent }}>
        <p className="text-lg font-bold leading-tight">{fullName}</p>
        <p className="text-xs opacity-90 mt-1">{profile.headline || 'Your headline'}</p>
        <Separator className="my-4 bg-white/30" />
        <SectionHeading dark>Contact</SectionHeading>
        <ContactList profile={profile} dark />
        {isShown(hidden, 'skills') && profile.skills.length > 0 && (
          <>
            <SectionHeading dark className="mt-4">Skills</SectionHeading>
            <div className="flex flex-wrap gap-1">
              {profile.skills.map((s) => (
                <span key={s} className="text-[9px] bg-white/20 px-1.5 py-0.5 rounded">{s}</span>
              ))}
            </div>
          </>
        )}
        {isShown(hidden, 'education') && profile.education.length > 0 && (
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
        {isShown(hidden, 'experience') && profile.experience.length > 0 && (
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
        {isShown(hidden, 'projects') && profile.projects.length > 0 && (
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
        {isShown(hidden, 'certificates') && profile.certificates.length > 0 && (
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

// ── 2. Modern Sidebar — right colored sidebar, large name header on left ──
function ModernSidebarTemplate({ accent, profile, summary, hidden }: TemplateProps) {
  const fullName = getFullName(profile)
  const initials = (profile.firstName.charAt(0) + profile.lastName.charAt(0)).toUpperCase() || 'YN'
  return (
    <div className="grid grid-cols-[1fr_36%] min-h-[820px] text-foreground">
      <div className="p-6 bg-white text-zinc-900 space-y-4">
        <div>
          <h2 className="text-2xl font-extrabold tracking-tight" style={{ color: accent }}>{fullName}</h2>
          <p className="text-sm opacity-80">{profile.headline || 'Your headline'}</p>
        </div>
        {summary && (
          <div>
            <SectionHeading color={accent}>Summary</SectionHeading>
            <p className="text-[11px] leading-relaxed">{summary}</p>
          </div>
        )}
        {isShown(hidden, 'experience') && profile.experience.length > 0 && (
          <div>
            <SectionHeading color={accent}>Experience</SectionHeading>
            <div className="space-y-2.5">
              {profile.experience.map((e) => (
                <div key={e.id}>
                  <p className="text-[11px] font-semibold">{e.role} · <span className="font-normal opacity-80">{e.company}</span></p>
                  <p className="text-[9px] opacity-70">{e.from} – {e.current ? 'Present' : e.to}</p>
                  {e.desc && <p className="text-[10px] mt-0.5 leading-relaxed">{e.desc}</p>}
                </div>
              ))}
            </div>
          </div>
        )}
        {isShown(hidden, 'projects') && profile.projects.length > 0 && (
          <div>
            <SectionHeading color={accent}>Projects</SectionHeading>
            <div className="space-y-2">
              {profile.projects.map((p) => (
                <div key={p.id}>
                  <p className="text-[11px] font-semibold">{p.title}</p>
                  <p className="text-[9px] opacity-70">{p.tech}</p>
                  {p.desc && <p className="text-[10px] leading-relaxed">{p.desc}</p>}
                </div>
              ))}
            </div>
          </div>
        )}
        {isShown(hidden, 'certificates') && profile.certificates.length > 0 && (
          <div>
            <SectionHeading color={accent}>Certificates</SectionHeading>
            <div className="space-y-1.5">
              {profile.certificates.map((c) => (
                <div key={c.id} className="text-[10px]">
                  <p className="font-medium">{c.name}</p>
                  <p className="opacity-70">{c.issuer} · {c.date}</p>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
      <div className="p-6 text-white space-y-4" style={{ backgroundColor: accent }}>
        <div className="flex flex-col items-center text-center">
          <div className="h-16 w-16 rounded-full bg-white/20 border-2 border-white/40 flex items-center justify-center text-lg font-bold">
            {initials}
          </div>
        </div>
        <div>
          <SectionHeading dark>Contact</SectionHeading>
          <ContactList profile={profile} dark />
        </div>
        {isShown(hidden, 'skills') && profile.skills.length > 0 && (
          <div>
            <SectionHeading dark>Skills</SectionHeading>
            <div className="space-y-1">
              {profile.skills.map((s) => (
                <p key={s} className="text-[10px] opacity-95">{s}</p>
              ))}
            </div>
          </div>
        )}
        {isShown(hidden, 'education') && profile.education.length > 0 && (
          <div>
            <SectionHeading dark>Education</SectionHeading>
            {profile.education.map((d) => (
              <div key={d.id} className="text-[10px] mb-2 opacity-95">
                <p className="font-semibold">{d.degree}</p>
                <p>{d.school}</p>
                <p className="opacity-80">{d.from}–{d.current ? 'Present' : d.to}</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

// ── 3. Classic Typographic — centered serif header, traditional one column ──
function ClassicTypographicTemplate({ accent, profile, summary, hidden }: TemplateProps) {
  const fullName = getFullName(profile)
  return (
    <div className="p-10 bg-white text-zinc-900 min-h-[820px]" style={{ fontFamily: 'Georgia, "Times New Roman", serif' }}>
      <div className="text-center pb-4 border-b-2" style={{ borderColor: accent }}>
        <h2 className="text-3xl font-bold tracking-wide" style={{ color: accent }}>{fullName.toUpperCase()}</h2>
        <p className="text-sm italic opacity-80 mt-1">{profile.headline || 'Your headline'}</p>
        <p className="text-[10px] opacity-70 mt-2">
          {[profile.email, profile.phone, profile.location, profile.website].filter(Boolean).join(' · ')}
        </p>
      </div>
      {summary && <Section title="Summary" accent={accent}><p className="text-[11px] leading-relaxed italic">{summary}</p></Section>}
      {isShown(hidden, 'experience') && profile.experience.length > 0 && (
        <Section title="Experience" accent={accent}>
          {profile.experience.map((e) => (
            <div key={e.id} className="mb-2.5">
              <div className="flex items-baseline justify-between">
                <p className="text-[12px] font-bold">{e.role}, <span className="italic font-normal">{e.company}</span></p>
                <p className="text-[10px] opacity-70">{e.from} – {e.current ? 'Present' : e.to}</p>
              </div>
              {e.desc && <p className="text-[10px] mt-0.5">{e.desc}</p>}
            </div>
          ))}
        </Section>
      )}
      {isShown(hidden, 'education') && profile.education.length > 0 && (
        <Section title="Education" accent={accent}>
          {profile.education.map((d) => (
            <div key={d.id} className="text-[10px] mb-1">
              <p className="font-bold">{d.degree}, <span className="italic font-normal">{d.school}</span></p>
              <p className="opacity-70">{d.from} – {d.current ? 'Present' : d.to}{d.grade ? ` · ${d.grade}` : ''}</p>
            </div>
          ))}
        </Section>
      )}
      {isShown(hidden, 'projects') && profile.projects.length > 0 && (
        <Section title="Projects" accent={accent}>
          {profile.projects.map((p) => (
            <div key={p.id} className="mb-1.5">
              <p className="text-[11px] font-bold">{p.title} <span className="italic font-normal opacity-70">— {p.tech}</span></p>
              {p.desc && <p className="text-[10px]">{p.desc}</p>}
            </div>
          ))}
        </Section>
      )}
      {isShown(hidden, 'skills') && profile.skills.length > 0 && (
        <Section title="Skills" accent={accent}><p className="text-[10px]">{profile.skills.join(' · ')}</p></Section>
      )}
      {isShown(hidden, 'certificates') && profile.certificates.length > 0 && (
        <Section title="Certificates" accent={accent}>
          {profile.certificates.map((c) => (
            <p key={c.id} className="text-[10px]"><span className="font-bold">{c.name}</span> — <span className="italic">{c.issuer}</span>, {c.date}</p>
          ))}
        </Section>
      )}
    </div>
  )
}

// ── 4. Minimalist Mono — light, airy, thin borders only ──
function MinimalistMonoTemplate({ accent, profile, summary, hidden }: TemplateProps) {
  const fullName = getFullName(profile)
  return (
    <div className="p-12 bg-white text-zinc-900 min-h-[820px]">
      <div>
        <h2 className="text-3xl font-light tracking-tight">{fullName}</h2>
        <p className="text-xs opacity-70 mt-1 uppercase tracking-widest">{profile.headline || 'Your headline'}</p>
      </div>
      <div className="mt-3 text-[10px] opacity-70 flex flex-wrap gap-x-3 gap-y-1">
        {[profile.email, profile.phone, profile.location, profile.website, profile.linkedin, profile.github].filter(Boolean).map((v, i) => (
          <span key={i}>{v}</span>
        ))}
      </div>
      <div className="h-px w-full mt-6 mb-5" style={{ backgroundColor: accent }} />
      {summary && (
        <div className="mb-5">
          <p className="text-[10px] uppercase tracking-widest mb-1.5" style={{ color: accent }}>Summary</p>
          <p className="text-[11px] leading-relaxed">{summary}</p>
        </div>
      )}
      {isShown(hidden, 'experience') && profile.experience.length > 0 && (
        <MinimalSection title="Experience" accent={accent}>
          {profile.experience.map((e) => (
            <div key={e.id} className="mb-3 grid grid-cols-[80px_1fr] gap-3">
              <p className="text-[9px] opacity-60 pt-0.5">{e.from} – {e.current ? 'Present' : e.to}</p>
              <div>
                <p className="text-[11px] font-medium">{e.role}</p>
                <p className="text-[10px] opacity-70">{e.company}</p>
                {e.desc && <p className="text-[10px] mt-1 leading-relaxed">{e.desc}</p>}
              </div>
            </div>
          ))}
        </MinimalSection>
      )}
      {isShown(hidden, 'education') && profile.education.length > 0 && (
        <MinimalSection title="Education" accent={accent}>
          {profile.education.map((d) => (
            <div key={d.id} className="mb-2 grid grid-cols-[80px_1fr] gap-3">
              <p className="text-[9px] opacity-60 pt-0.5">{d.from} – {d.current ? 'Present' : d.to}</p>
              <div>
                <p className="text-[11px] font-medium">{d.degree}</p>
                <p className="text-[10px] opacity-70">{d.school}{d.grade ? ` · ${d.grade}` : ''}</p>
              </div>
            </div>
          ))}
        </MinimalSection>
      )}
      {isShown(hidden, 'projects') && profile.projects.length > 0 && (
        <MinimalSection title="Projects" accent={accent}>
          {profile.projects.map((p) => (
            <div key={p.id} className="mb-2">
              <p className="text-[11px] font-medium">{p.title}</p>
              <p className="text-[9px] opacity-60">{p.tech}</p>
              {p.desc && <p className="text-[10px] mt-0.5">{p.desc}</p>}
            </div>
          ))}
        </MinimalSection>
      )}
      {isShown(hidden, 'skills') && profile.skills.length > 0 && (
        <MinimalSection title="Skills" accent={accent}>
          <p className="text-[10px] leading-relaxed">{profile.skills.join(', ')}</p>
        </MinimalSection>
      )}
      {isShown(hidden, 'certificates') && profile.certificates.length > 0 && (
        <MinimalSection title="Certificates" accent={accent}>
          {profile.certificates.map((c) => (
            <p key={c.id} className="text-[10px] mb-0.5">{c.name} — {c.issuer}, {c.date}</p>
          ))}
        </MinimalSection>
      )}
    </div>
  )
}

// ── 5. Minimalist Dark — dark background variant ──
function MinimalistDarkTemplate({ accent, profile, summary, hidden }: TemplateProps) {
  const fullName = getFullName(profile)
  return (
    <div className="p-12 bg-zinc-900 text-zinc-100 min-h-[820px]">
      <div>
        <h2 className="text-3xl font-light tracking-tight">{fullName}</h2>
        <p className="text-xs opacity-70 mt-1 uppercase tracking-widest">{profile.headline || 'Your headline'}</p>
      </div>
      <div className="mt-3 text-[10px] opacity-70 flex flex-wrap gap-x-3 gap-y-1">
        {[profile.email, profile.phone, profile.location, profile.website, profile.linkedin, profile.github].filter(Boolean).map((v, i) => (
          <span key={i}>{v}</span>
        ))}
      </div>
      <div className="h-px w-full mt-6 mb-5" style={{ backgroundColor: accent }} />
      {summary && (
        <div className="mb-5">
          <p className="text-[10px] uppercase tracking-widest mb-1.5" style={{ color: accent }}>Summary</p>
          <p className="text-[11px] leading-relaxed opacity-90">{summary}</p>
        </div>
      )}
      {isShown(hidden, 'experience') && profile.experience.length > 0 && (
        <MinimalSection title="Experience" accent={accent}>
          {profile.experience.map((e) => (
            <div key={e.id} className="mb-3 grid grid-cols-[80px_1fr] gap-3">
              <p className="text-[9px] opacity-60 pt-0.5">{e.from} – {e.current ? 'Present' : e.to}</p>
              <div>
                <p className="text-[11px] font-medium">{e.role}</p>
                <p className="text-[10px] opacity-70">{e.company}</p>
                {e.desc && <p className="text-[10px] mt-1 leading-relaxed opacity-90">{e.desc}</p>}
              </div>
            </div>
          ))}
        </MinimalSection>
      )}
      {isShown(hidden, 'education') && profile.education.length > 0 && (
        <MinimalSection title="Education" accent={accent}>
          {profile.education.map((d) => (
            <div key={d.id} className="mb-2 grid grid-cols-[80px_1fr] gap-3">
              <p className="text-[9px] opacity-60 pt-0.5">{d.from} – {d.current ? 'Present' : d.to}</p>
              <div>
                <p className="text-[11px] font-medium">{d.degree}</p>
                <p className="text-[10px] opacity-70">{d.school}{d.grade ? ` · ${d.grade}` : ''}</p>
              </div>
            </div>
          ))}
        </MinimalSection>
      )}
      {isShown(hidden, 'projects') && profile.projects.length > 0 && (
        <MinimalSection title="Projects" accent={accent}>
          {profile.projects.map((p) => (
            <div key={p.id} className="mb-2">
              <p className="text-[11px] font-medium">{p.title}</p>
              <p className="text-[9px] opacity-60">{p.tech}</p>
              {p.desc && <p className="text-[10px] mt-0.5 opacity-90">{p.desc}</p>}
            </div>
          ))}
        </MinimalSection>
      )}
      {isShown(hidden, 'skills') && profile.skills.length > 0 && (
        <MinimalSection title="Skills" accent={accent}>
          <p className="text-[10px] leading-relaxed opacity-90">{profile.skills.join(', ')}</p>
        </MinimalSection>
      )}
      {isShown(hidden, 'certificates') && profile.certificates.length > 0 && (
        <MinimalSection title="Certificates" accent={accent}>
          {profile.certificates.map((c) => (
            <p key={c.id} className="text-[10px] mb-0.5 opacity-90">{c.name} — {c.issuer}, {c.date}</p>
          ))}
        </MinimalSection>
      )}
    </div>
  )
}

// ── 6. Bold Graphic — full-width color bar header ──
function BoldGraphicTemplate({ accent, profile, summary, hidden }: TemplateProps) {
  const fullName = getFullName(profile)
  return (
    <div className="bg-white text-zinc-900 min-h-[820px]">
      <div className="px-8 py-6 text-white" style={{ backgroundColor: accent }}>
        <h2 className="text-3xl font-black tracking-tight uppercase">{fullName}</h2>
        <p className="text-sm opacity-95 mt-1">{profile.headline || 'Your headline'}</p>
      </div>
      <div className="px-8 py-3 bg-zinc-900 text-white text-[10px] flex flex-wrap gap-x-4 gap-y-1">
        {[profile.email, profile.phone, profile.location, profile.website, profile.linkedin, profile.github].filter(Boolean).map((v, i) => (
          <span key={i}>{v}</span>
        ))}
      </div>
      <div className="p-8 grid grid-cols-[1fr_180px] gap-6">
        <div className="space-y-4">
          {summary && (
            <div>
              <BoldHeading accent={accent}>Summary</BoldHeading>
              <p className="text-[11px] leading-relaxed">{summary}</p>
            </div>
          )}
          {isShown(hidden, 'experience') && profile.experience.length > 0 && (
            <div>
              <BoldHeading accent={accent}>Experience</BoldHeading>
              <div className="space-y-2.5">
                {profile.experience.map((e) => (
                  <div key={e.id}>
                    <p className="text-[11px] font-bold">{e.role}</p>
                    <div className="flex items-baseline justify-between">
                      <p className="text-[10px] opacity-80">{e.company}</p>
                      <p className="text-[9px] opacity-70">{e.from} – {e.current ? 'Present' : e.to}</p>
                    </div>
                    {e.desc && <p className="text-[10px] mt-0.5 leading-relaxed">{e.desc}</p>}
                  </div>
                ))}
              </div>
            </div>
          )}
          {isShown(hidden, 'projects') && profile.projects.length > 0 && (
            <div>
              <BoldHeading accent={accent}>Projects</BoldHeading>
              <div className="space-y-2">
                {profile.projects.map((p) => (
                  <div key={p.id}>
                    <p className="text-[11px] font-bold">{p.title}</p>
                    <p className="text-[10px] opacity-70">{p.tech}</p>
                    {p.desc && <p className="text-[10px]">{p.desc}</p>}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
        <div className="space-y-4">
          {isShown(hidden, 'education') && profile.education.length > 0 && (
            <div>
              <BoldHeading accent={accent}>Education</BoldHeading>
              {profile.education.map((d) => (
                <div key={d.id} className="text-[10px] mb-2">
                  <p className="font-bold">{d.degree}</p>
                  <p className="opacity-80">{d.school}</p>
                  <p className="opacity-70">{d.from}–{d.current ? 'Present' : d.to}</p>
                </div>
              ))}
            </div>
          )}
          {isShown(hidden, 'skills') && profile.skills.length > 0 && (
            <div>
              <BoldHeading accent={accent}>Skills</BoldHeading>
              <div className="flex flex-wrap gap-1">
                {profile.skills.map((s) => (
                  <span key={s} className="text-[9px] px-1.5 py-0.5 rounded" style={{ backgroundColor: `${accent}20`, color: accent }}>{s}</span>
                ))}
              </div>
            </div>
          )}
          {isShown(hidden, 'certificates') && profile.certificates.length > 0 && (
            <div>
              <BoldHeading accent={accent}>Certificates</BoldHeading>
              <div className="space-y-1">
                {profile.certificates.map((c) => (
                  <div key={c.id} className="text-[10px]">
                    <p className="font-bold">{c.name}</p>
                    <p className="opacity-70">{c.issuer} · {c.date}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

// ── 7. Chronological — timeline with year markers on left ──
function ChronologicalTemplate({ accent, profile, summary, hidden }: TemplateProps) {
  const fullName = getFullName(profile)
  return (
    <div className="p-8 bg-white text-zinc-900 min-h-[820px]">
      <div className="flex items-baseline justify-between pb-3 border-b" style={{ borderColor: `${accent}40` }}>
        <div>
          <h2 className="text-2xl font-bold" style={{ color: accent }}>{fullName}</h2>
          <p className="text-xs opacity-80">{profile.headline || 'Your headline'}</p>
        </div>
        <div className="text-right text-[10px] opacity-70 space-y-0.5">
          {profile.email && <p>{profile.email}</p>}
          {profile.phone && <p>{profile.phone}</p>}
          {profile.location && <p>{profile.location}</p>}
        </div>
      </div>
      {summary && (
        <div className="mt-4">
          <p className="text-[10px] uppercase tracking-widest mb-1.5 font-semibold" style={{ color: accent }}>Profile</p>
          <p className="text-[11px] leading-relaxed">{summary}</p>
        </div>
      )}
      {isShown(hidden, 'experience') && profile.experience.length > 0 && (
        <div className="mt-5">
          <p className="text-[10px] uppercase tracking-widest mb-2 font-semibold" style={{ color: accent }}>Experience</p>
          <div className="relative pl-5 border-l-2" style={{ borderColor: `${accent}40` }}>
            {profile.experience.map((e) => (
              <div key={e.id} className="relative mb-3">
                <span className="absolute -left-[1.6rem] top-1 h-2.5 w-2.5 rounded-full" style={{ backgroundColor: accent }} />
                <p className="text-[9px] font-bold opacity-70" style={{ color: accent }}>{e.from} – {e.current ? 'Present' : e.to}</p>
                <p className="text-[11px] font-semibold">{e.role} <span className="font-normal opacity-80">· {e.company}</span></p>
                {e.desc && <p className="text-[10px] mt-0.5 leading-relaxed">{e.desc}</p>}
              </div>
            ))}
          </div>
        </div>
      )}
      {isShown(hidden, 'education') && profile.education.length > 0 && (
        <div className="mt-5">
          <p className="text-[10px] uppercase tracking-widest mb-2 font-semibold" style={{ color: accent }}>Education</p>
          <div className="relative pl-5 border-l-2" style={{ borderColor: `${accent}40` }}>
            {profile.education.map((d) => (
              <div key={d.id} className="relative mb-2.5">
                <span className="absolute -left-[1.6rem] top-1 h-2.5 w-2.5 rounded-full" style={{ backgroundColor: accent }} />
                <p className="text-[9px] font-bold opacity-70" style={{ color: accent }}>{d.from} – {d.current ? 'Present' : d.to}</p>
                <p className="text-[11px] font-semibold">{d.degree} <span className="font-normal opacity-80">· {d.school}</span></p>
                {d.grade && <p className="text-[10px] opacity-70">{d.grade}</p>}
              </div>
            ))}
          </div>
        </div>
      )}
      {isShown(hidden, 'projects') && profile.projects.length > 0 && (
        <div className="mt-5">
          <p className="text-[10px] uppercase tracking-widest mb-2 font-semibold" style={{ color: accent }}>Projects</p>
          <div className="grid grid-cols-2 gap-3">
            {profile.projects.map((p) => (
              <div key={p.id} className="text-[10px] border rounded p-2" style={{ borderColor: `${accent}30` }}>
                <p className="text-[11px] font-semibold">{p.title}</p>
                <p className="text-[9px] opacity-70">{p.tech}</p>
                {p.desc && <p className="mt-0.5">{p.desc}</p>}
              </div>
            ))}
          </div>
        </div>
      )}
      <div className="grid grid-cols-2 gap-5 mt-5">
        {isShown(hidden, 'skills') && profile.skills.length > 0 && (
          <div>
            <p className="text-[10px] uppercase tracking-widest mb-1.5 font-semibold" style={{ color: accent }}>Skills</p>
            <p className="text-[10px] leading-relaxed">{profile.skills.join(' · ')}</p>
          </div>
        )}
        {isShown(hidden, 'certificates') && profile.certificates.length > 0 && (
          <div>
            <p className="text-[10px] uppercase tracking-widest mb-1.5 font-semibold" style={{ color: accent }}>Certificates</p>
            {profile.certificates.map((c) => (
              <p key={c.id} className="text-[10px] mb-0.5"><span className="font-medium">{c.name}</span> — {c.issuer}</p>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

// ── Shared section body renderers — used by the larger template set below ──
function ExpItems({ items, color, compact }: { items: Experience[]; color?: string; compact?: boolean }) {
  return (
    <div className={cn(compact ? 'space-y-2' : 'space-y-2.5')}>
      {items.map((e) => (
        <div key={e.id}>
          <div className="flex items-baseline justify-between gap-2">
            <p className="text-[11px] font-semibold">{e.role} <span className="font-normal opacity-70">· {e.company}</span></p>
            <p className="text-[9px] opacity-70 whitespace-nowrap" style={color ? { color } : undefined}>{e.from} – {e.current ? 'Present' : e.to}</p>
          </div>
          {e.desc && <p className="text-[10px] mt-0.5 leading-relaxed opacity-90">{e.desc}</p>}
        </div>
      ))}
    </div>
  )
}
function EduItems({ items, color }: { items: Education[]; color?: string }) {
  return (
    <div className="space-y-1.5">
      {items.map((d) => (
        <div key={d.id} className="text-[10px]">
          <p className="font-semibold text-[11px]">{d.degree}</p>
          <p className="opacity-80">{d.school}</p>
          <p className="opacity-70" style={color ? { color } : undefined}>{d.from}–{d.current ? 'Present' : d.to}{d.grade ? ` · ${d.grade}` : ''}</p>
        </div>
      ))}
    </div>
  )
}
function ProjItems({ items }: { items: Project[] }) {
  return (
    <div className="space-y-2">
      {items.map((p) => (
        <div key={p.id}>
          <p className="text-[11px] font-semibold">{p.title} <span className="font-normal opacity-70">· {p.tech}</span></p>
          {p.desc && <p className="text-[10px] leading-relaxed opacity-90">{p.desc}</p>}
        </div>
      ))}
    </div>
  )
}
function SkillTags({ skills, accent, variant = 'pill', dark }: { skills: string[]; accent: string; variant?: 'pill' | 'outline' | 'filled' | 'inline' | 'bar'; dark?: boolean }) {
  if (variant === 'inline') return <p className="text-[10px] leading-relaxed opacity-90">{skills.join(' · ')}</p>
  if (variant === 'bar') {
    return (
      <div className="space-y-1">
        {skills.map((s) => (
          <div key={s} className="flex items-center gap-2">
            <span className="text-[10px] flex-1">{s}</span>
            <div className="h-1 w-12 rounded-full" style={{ backgroundColor: `${accent}30` }}>
              <div className="h-full rounded-full" style={{ width: '80%', backgroundColor: accent }} />
            </div>
          </div>
        ))}
      </div>
    )
  }
  return (
    <div className="flex flex-wrap gap-1">
      {skills.map((s) => {
        if (variant === 'outline') return <span key={s} className="text-[9px] px-1.5 py-0.5 rounded border" style={{ borderColor: accent, color: accent }}>{s}</span>
        if (variant === 'filled') return <span key={s} className="text-[9px] px-1.5 py-0.5 rounded text-white" style={{ backgroundColor: accent }}>{s}</span>
        return <span key={s} className={cn('text-[9px] px-1.5 py-0.5 rounded', dark ? 'bg-white/20' : '')} style={dark ? undefined : { backgroundColor: `${accent}20`, color: accent }}>{s}</span>
      })}
    </div>
  )
}
function CertItems({ items, accent }: { items: Certificate[]; accent?: string }) {
  return (
    <div className="space-y-1">
      {items.map((c) => (
        <div key={c.id} className="text-[10px] flex items-start gap-2">
          {accent && <Award className="h-3 w-3 mt-0.5 shrink-0" style={{ color: accent }} />}
          <div>
            <p className="font-medium">{c.name}</p>
            <p className="opacity-70">{c.issuer} · {c.date}</p>
          </div>
        </div>
      ))}
    </div>
  )
}
function ContactInline({ profile, separator = ' · ' }: { profile: CandidateProfile; separator?: string }) {
  return <span>{[profile.email, profile.phone, profile.location, profile.website, profile.linkedin, profile.github].filter(Boolean).join(separator)}</span>
}

// ── 9. Corporate Navy — conservative dark navy left sidebar ──
function CorporateNavyTemplate({ accent, profile, summary, hidden }: TemplateProps) {
  const fullName = getFullName(profile)
  return (
    <div className="grid grid-cols-[32%_1fr] min-h-[820px]">
      <div className="bg-slate-900 text-white p-6 space-y-4">
        <div>
          <p className="text-xl font-bold leading-tight" style={{ fontFamily: 'Georgia, serif' }}>{fullName}</p>
          <p className="text-[11px] opacity-80 mt-1">{profile.headline || 'Your headline'}</p>
          <div className="h-0.5 w-10 mt-2" style={{ backgroundColor: accent }} />
        </div>
        <div>
          <SectionHeading dark>Contact</SectionHeading>
          <ContactList profile={profile} dark />
        </div>
        {isShown(hidden, 'skills') && profile.skills.length > 0 && (
          <div>
            <SectionHeading dark>Skills</SectionHeading>
            <SkillTags skills={profile.skills} accent={accent} variant="bar" />
          </div>
        )}
        {isShown(hidden, 'education') && profile.education.length > 0 && (
          <div><SectionHeading dark>Education</SectionHeading><EduItems items={profile.education} /></div>
        )}
      </div>
      <div className="p-6 space-y-4 bg-white text-zinc-900">
        {summary && <div><p className="text-[10px] font-bold uppercase tracking-wider mb-1.5" style={{ color: accent }}>Profile</p><p className="text-[11px] leading-relaxed">{summary}</p></div>}
        {isShown(hidden, 'experience') && profile.experience.length > 0 && (
          <div><p className="text-[10px] font-bold uppercase tracking-wider mb-1.5" style={{ color: accent }}>Experience</p><ExpItems items={profile.experience} /></div>
        )}
        {isShown(hidden, 'projects') && profile.projects.length > 0 && (
          <div><p className="text-[10px] font-bold uppercase tracking-wider mb-1.5" style={{ color: accent }}>Projects</p><ProjItems items={profile.projects} /></div>
        )}
        {isShown(hidden, 'certificates') && profile.certificates.length > 0 && (
          <div><p className="text-[10px] font-bold uppercase tracking-wider mb-1.5" style={{ color: accent }}>Certificates</p><CertItems items={profile.certificates} accent={accent} /></div>
        )}
      </div>
    </div>
  )
}

// ── 10. Photo Sidebar — left sidebar with prominent avatar ──
function PhotoSidebarTemplate({ accent, profile, summary, hidden }: TemplateProps) {
  const fullName = getFullName(profile)
  const initials = (profile.firstName.charAt(0) + profile.lastName.charAt(0)).toUpperCase() || 'YN'
  return (
    <div className="grid grid-cols-[38%_1fr] min-h-[820px]">
      <div className="bg-zinc-100 p-6 space-y-4 text-zinc-900">
        <div className="flex flex-col items-center text-center">
          <div className="h-24 w-24 rounded-full flex items-center justify-center text-2xl font-bold text-white shadow-md" style={{ backgroundColor: accent }}>{initials}</div>
          <p className="text-base font-bold mt-3">{fullName}</p>
          <p className="text-[11px] opacity-70">{profile.headline || 'Your headline'}</p>
        </div>
        <div className="h-px w-full" style={{ backgroundColor: `${accent}40` }} />
        <div><p className="text-[10px] font-bold uppercase tracking-wider mb-1.5" style={{ color: accent }}>Contact</p><ContactList profile={profile} /></div>
        {isShown(hidden, 'skills') && profile.skills.length > 0 && (
          <div><p className="text-[10px] font-bold uppercase tracking-wider mb-1.5" style={{ color: accent }}>Skills</p><SkillTags skills={profile.skills} accent={accent} variant="filled" /></div>
        )}
        {isShown(hidden, 'education') && profile.education.length > 0 && (
          <div><p className="text-[10px] font-bold uppercase tracking-wider mb-1.5" style={{ color: accent }}>Education</p><EduItems items={profile.education} color={accent} /></div>
        )}
      </div>
      <div className="bg-white p-6 space-y-4 text-zinc-900">
        {summary && <div><p className="text-[10px] font-bold uppercase tracking-wider mb-1.5" style={{ color: accent }}>About me</p><p className="text-[11px] leading-relaxed">{summary}</p></div>}
        {isShown(hidden, 'experience') && profile.experience.length > 0 && (
          <div><p className="text-[10px] font-bold uppercase tracking-wider mb-1.5" style={{ color: accent }}>Experience</p><ExpItems items={profile.experience} color={accent} /></div>
        )}
        {isShown(hidden, 'projects') && profile.projects.length > 0 && (
          <div><p className="text-[10px] font-bold uppercase tracking-wider mb-1.5" style={{ color: accent }}>Projects</p><ProjItems items={profile.projects} /></div>
        )}
        {isShown(hidden, 'certificates') && profile.certificates.length > 0 && (
          <div><p className="text-[10px] font-bold uppercase tracking-wider mb-1.5" style={{ color: accent }}>Certificates</p><CertItems items={profile.certificates} accent={accent} /></div>
        )}
      </div>
    </div>
  )
}

// ── 11. Banner Modern — full-width accent banner header ──
function BannerModernTemplate({ accent, profile, summary, hidden }: TemplateProps) {
  const fullName = getFullName(profile)
  return (
    <div className="bg-white text-zinc-900 min-h-[820px]">
      <div className="px-8 py-8 text-white flex items-end justify-between" style={{ backgroundColor: accent }}>
        <div>
          <h2 className="text-3xl font-bold">{fullName}</h2>
          <p className="text-sm opacity-95 mt-1">{profile.headline || 'Your headline'}</p>
        </div>
        <div className="text-right text-[10px] space-y-0.5 opacity-95">
          {profile.email && <p>{profile.email}</p>}
          {profile.phone && <p>{profile.phone}</p>}
          {profile.location && <p>{profile.location}</p>}
        </div>
      </div>
      <div className="p-8 grid grid-cols-[1fr_180px] gap-8">
        <div className="space-y-4">
          {summary && <div><p className="text-[10px] font-bold uppercase tracking-wider mb-1.5" style={{ color: accent }}>Summary</p><p className="text-[11px] leading-relaxed">{summary}</p></div>}
          {isShown(hidden, 'experience') && profile.experience.length > 0 && (
            <div><p className="text-[10px] font-bold uppercase tracking-wider mb-1.5" style={{ color: accent }}>Experience</p><ExpItems items={profile.experience} /></div>
          )}
          {isShown(hidden, 'projects') && profile.projects.length > 0 && (
            <div><p className="text-[10px] font-bold uppercase tracking-wider mb-1.5" style={{ color: accent }}>Projects</p><ProjItems items={profile.projects} /></div>
          )}
        </div>
        <div className="space-y-4">
          {isShown(hidden, 'skills') && profile.skills.length > 0 && (
            <div><p className="text-[10px] font-bold uppercase tracking-wider mb-1.5" style={{ color: accent }}>Skills</p><SkillTags skills={profile.skills} accent={accent} variant="outline" /></div>
          )}
          {isShown(hidden, 'education') && profile.education.length > 0 && (
            <div><p className="text-[10px] font-bold uppercase tracking-wider mb-1.5" style={{ color: accent }}>Education</p><EduItems items={profile.education} /></div>
          )}
          {isShown(hidden, 'certificates') && profile.certificates.length > 0 && (
            <div><p className="text-[10px] font-bold uppercase tracking-wider mb-1.5" style={{ color: accent }}>Certificates</p><CertItems items={profile.certificates} /></div>
          )}
        </div>
      </div>
    </div>
  )
}

// ── 12. Tech Banner — dark banner, developer feel ──
function TechBannerTemplate({ accent, profile, summary, hidden }: TemplateProps) {
  const fullName = getFullName(profile)
  return (
    <div className="bg-white text-zinc-900 min-h-[820px]" style={{ fontFamily: 'ui-monospace, "Cascadia Code", Menlo, monospace' }}>
      <div className="px-8 py-6 bg-zinc-900 text-white relative overflow-hidden">
        <div className="absolute inset-0 opacity-20" style={{ backgroundImage: `linear-gradient(135deg, ${accent} 0%, transparent 50%)` }} />
        <div className="relative">
          <p className="text-[10px] opacity-60">$ whoami</p>
          <h2 className="text-2xl font-bold mt-1">{fullName}</h2>
          <p className="text-[11px]" style={{ color: accent }}># {profile.headline || 'Your headline'}</p>
          <div className="text-[10px] mt-3 space-y-0.5 opacity-90">
            {profile.email && <p><span style={{ color: accent }}>email:</span> {profile.email}</p>}
            {profile.github && <p><span style={{ color: accent }}>github:</span> {profile.github}</p>}
            {profile.linkedin && <p><span style={{ color: accent }}>linkedin:</span> {profile.linkedin}</p>}
            {profile.location && <p><span style={{ color: accent }}>location:</span> {profile.location}</p>}
          </div>
        </div>
      </div>
      <div className="p-6 space-y-4">
        {summary && <div><p className="text-[10px] font-bold mb-1.5"># Summary</p><p className="text-[11px] leading-relaxed">{summary}</p></div>}
        {isShown(hidden, 'experience') && profile.experience.length > 0 && (
          <div><p className="text-[10px] font-bold mb-1.5"># Experience</p><ExpItems items={profile.experience} color={accent} /></div>
        )}
        {isShown(hidden, 'projects') && profile.projects.length > 0 && (
          <div><p className="text-[10px] font-bold mb-1.5"># Projects</p><ProjItems items={profile.projects} /></div>
        )}
        {isShown(hidden, 'skills') && profile.skills.length > 0 && (
          <div><p className="text-[10px] font-bold mb-1.5"># Stack</p><SkillTags skills={profile.skills} accent={accent} variant="outline" /></div>
        )}
        <div className="grid grid-cols-2 gap-4">
          {isShown(hidden, 'education') && profile.education.length > 0 && (
            <div><p className="text-[10px] font-bold mb-1.5"># Education</p><EduItems items={profile.education} /></div>
          )}
          {isShown(hidden, 'certificates') && profile.certificates.length > 0 && (
            <div><p className="text-[10px] font-bold mb-1.5"># Certs</p><CertItems items={profile.certificates} /></div>
          )}
        </div>
      </div>
    </div>
  )
}

// ── 13. Harvard Classic — very traditional, centered, conservative ──
function HarvardClassicTemplate({ accent: _accent, profile, summary, hidden }: TemplateProps) {
  const fullName = getFullName(profile)
  return (
    <div className="p-10 bg-white text-zinc-900 min-h-[820px]" style={{ fontFamily: '"Times New Roman", Times, serif' }}>
      <div className="text-center pb-3 border-b-2 border-zinc-900">
        <h2 className="text-2xl font-bold tracking-wide">{fullName.toUpperCase()}</h2>
        <p className="text-[11px] mt-1"><ContactInline profile={profile} /></p>
      </div>
      {summary && (
        <Section title="Summary" accent="#1f2937"><p className="text-[11px] leading-relaxed">{summary}</p></Section>
      )}
      {isShown(hidden, 'education') && profile.education.length > 0 && (
        <Section title="Education" accent="#1f2937">
          {profile.education.map((d) => (
            <div key={d.id} className="mb-2">
              <div className="flex items-baseline justify-between">
                <p className="text-[11px] font-bold">{d.school}</p>
                <p className="text-[10px]">{d.from} – {d.current ? 'Present' : d.to}</p>
              </div>
              <p className="text-[10px] italic">{d.degree}{d.grade ? `, ${d.grade}` : ''}</p>
            </div>
          ))}
        </Section>
      )}
      {isShown(hidden, 'experience') && profile.experience.length > 0 && (
        <Section title="Experience" accent="#1f2937">
          {profile.experience.map((e) => (
            <div key={e.id} className="mb-2">
              <div className="flex items-baseline justify-between">
                <p className="text-[11px] font-bold">{e.company}</p>
                <p className="text-[10px]">{e.from} – {e.current ? 'Present' : e.to}</p>
              </div>
              <p className="text-[10px] italic">{e.role}</p>
              {e.desc && <p className="text-[10px] mt-0.5">{e.desc}</p>}
            </div>
          ))}
        </Section>
      )}
      {isShown(hidden, 'projects') && profile.projects.length > 0 && (
        <Section title="Projects" accent="#1f2937">
          {profile.projects.map((p) => (
            <div key={p.id} className="mb-1.5"><p className="text-[11px] font-bold">{p.title} <span className="italic font-normal">— {p.tech}</span></p>{p.desc && <p className="text-[10px]">{p.desc}</p>}</div>
          ))}
        </Section>
      )}
      {isShown(hidden, 'skills') && profile.skills.length > 0 && (
        <Section title="Skills" accent="#1f2937"><p className="text-[10px]">{profile.skills.join(', ')}</p></Section>
      )}
      {isShown(hidden, 'certificates') && profile.certificates.length > 0 && (
        <Section title="Certifications" accent="#1f2937">
          {profile.certificates.map((c) => (
            <p key={c.id} className="text-[10px]"><span className="font-bold">{c.name}</span>, <span className="italic">{c.issuer}</span> ({c.date})</p>
          ))}
        </Section>
      )}
    </div>
  )
}

// ── 14. Elegant Serif — italic accents, refined ──
function ElegantSerifTemplate({ accent, profile, summary, hidden }: TemplateProps) {
  const fullName = getFullName(profile)
  return (
    <div className="p-10 bg-stone-50 text-zinc-900 min-h-[820px]" style={{ fontFamily: 'Georgia, "Book Antiqua", serif' }}>
      <div className="text-center mb-6">
        <p className="text-[10px] uppercase tracking-[0.3em] italic" style={{ color: accent }}>Curriculum Vitae</p>
        <h2 className="text-4xl font-normal mt-2" style={{ fontFamily: '"Playfair Display", Georgia, serif' }}>{fullName}</h2>
        <p className="text-sm italic opacity-80 mt-1">{profile.headline || 'Your headline'}</p>
        <div className="flex justify-center mt-3"><div className="w-12 h-0.5" style={{ backgroundColor: accent }} /></div>
        <p className="text-[10px] opacity-70 mt-2"><ContactInline profile={profile} separator=" • " /></p>
      </div>
      {summary && (
        <div className="mb-5 px-6"><p className="text-[12px] leading-relaxed italic text-center">"{summary}"</p></div>
      )}
      {isShown(hidden, 'experience') && profile.experience.length > 0 && (
        <ElegantSection title="Experience" accent={accent}>
          {profile.experience.map((e) => (
            <div key={e.id} className="mb-3">
              <p className="text-[12px] font-semibold">{e.role}</p>
              <p className="text-[11px] italic opacity-80">{e.company} • {e.from} – {e.current ? 'Present' : e.to}</p>
              {e.desc && <p className="text-[10px] mt-1 leading-relaxed">{e.desc}</p>}
            </div>
          ))}
        </ElegantSection>
      )}
      {isShown(hidden, 'education') && profile.education.length > 0 && (
        <ElegantSection title="Education" accent={accent}>
          {profile.education.map((d) => (
            <div key={d.id} className="mb-2">
              <p className="text-[11px] font-semibold">{d.degree}</p>
              <p className="text-[10px] italic opacity-80">{d.school} • {d.from} – {d.current ? 'Present' : d.to}</p>
            </div>
          ))}
        </ElegantSection>
      )}
      {isShown(hidden, 'projects') && profile.projects.length > 0 && (
        <ElegantSection title="Projects" accent={accent}><ProjItems items={profile.projects} /></ElegantSection>
      )}
      {isShown(hidden, 'skills') && profile.skills.length > 0 && (
        <ElegantSection title="Skills" accent={accent}><p className="text-[10px] italic">{profile.skills.join(' • ')}</p></ElegantSection>
      )}
      {isShown(hidden, 'certificates') && profile.certificates.length > 0 && (
        <ElegantSection title="Distinctions" accent={accent}><CertItems items={profile.certificates} /></ElegantSection>
      )}
    </div>
  )
}
function ElegantSection({ title, accent, children }: { title: string; accent: string; children: React.ReactNode }) {
  return (
    <div className="mt-5">
      <div className="flex items-center gap-2 mb-2">
        <div className="h-px flex-1" style={{ backgroundColor: `${accent}60` }} />
        <p className="text-[11px] uppercase tracking-[0.25em]" style={{ color: accent }}>{title}</p>
        <div className="h-px flex-1" style={{ backgroundColor: `${accent}60` }} />
      </div>
      {children}
    </div>
  )
}

// ── 15. Academic — numbered formal sections ──
function AcademicTemplate({ accent, profile, summary, hidden }: TemplateProps) {
  const fullName = getFullName(profile)
  const sectionsRendered: Array<{ title: string; body: React.ReactNode }> = []
  if (summary) sectionsRendered.push({ title: 'Summary', body: <p className="text-[11px] leading-relaxed">{summary}</p> })
  if (isShown(hidden, 'education') && profile.education.length > 0) sectionsRendered.push({ title: 'Education', body: <EduItems items={profile.education} /> })
  if (isShown(hidden, 'experience') && profile.experience.length > 0) sectionsRendered.push({ title: 'Experience', body: <ExpItems items={profile.experience} /> })
  if (isShown(hidden, 'projects') && profile.projects.length > 0) sectionsRendered.push({ title: 'Projects', body: <ProjItems items={profile.projects} /> })
  if (isShown(hidden, 'skills') && profile.skills.length > 0) sectionsRendered.push({ title: 'Skills', body: <p className="text-[10px]">{profile.skills.join(', ')}</p> })
  if (isShown(hidden, 'certificates') && profile.certificates.length > 0) sectionsRendered.push({ title: 'Certifications', body: <CertItems items={profile.certificates} /> })

  return (
    <div className="p-10 bg-white text-zinc-900 min-h-[820px]" style={{ fontFamily: '"Cambria", Georgia, serif' }}>
      <div className="pb-3 border-b-2" style={{ borderColor: accent }}>
        <h2 className="text-2xl font-bold">{fullName}</h2>
        <p className="text-[11px] opacity-80 mt-1">{profile.headline}</p>
        <p className="text-[10px] opacity-70 mt-1"><ContactInline profile={profile} /></p>
      </div>
      {sectionsRendered.map((s, i) => (
        <div key={s.title} className="mt-5">
          <p className="text-[11px] font-bold uppercase mb-2">{i + 1}. {s.title}</p>
          <div className="pl-4 border-l-2" style={{ borderColor: `${accent}50` }}>{s.body}</div>
        </div>
      ))}
    </div>
  )
}

// ── 16. Swiss Minimal — left-aligned, sans-serif, big whitespace ──
function SwissMinimalTemplate({ accent, profile, summary, hidden }: TemplateProps) {
  const fullName = getFullName(profile)
  return (
    <div className="p-12 bg-white text-zinc-900 min-h-[820px]" style={{ fontFamily: '"Helvetica Neue", Arial, sans-serif' }}>
      <div className="grid grid-cols-[1fr_2fr] gap-8 pb-6 border-b" style={{ borderColor: accent }}>
        <div>
          <p className="text-[10px] uppercase tracking-widest opacity-60">Résumé</p>
          <h2 className="text-3xl font-bold mt-1 leading-tight">{fullName}</h2>
        </div>
        <div className="text-[10px] space-y-0.5 opacity-80">
          <p>{profile.headline}</p>
          {profile.email && <p>{profile.email}</p>}
          {profile.phone && <p>{profile.phone}</p>}
          {profile.location && <p>{profile.location}</p>}
          {profile.linkedin && <p>{profile.linkedin}</p>}
        </div>
      </div>
      {summary && (
        <div className="grid grid-cols-[1fr_2fr] gap-8 mt-6"><p className="text-[10px] uppercase tracking-widest" style={{ color: accent }}>Summary</p><p className="text-[12px] leading-relaxed">{summary}</p></div>
      )}
      {isShown(hidden, 'experience') && profile.experience.length > 0 && (
        <div className="grid grid-cols-[1fr_2fr] gap-8 mt-6"><p className="text-[10px] uppercase tracking-widest" style={{ color: accent }}>Experience</p><div><ExpItems items={profile.experience} /></div></div>
      )}
      {isShown(hidden, 'education') && profile.education.length > 0 && (
        <div className="grid grid-cols-[1fr_2fr] gap-8 mt-6"><p className="text-[10px] uppercase tracking-widest" style={{ color: accent }}>Education</p><div><EduItems items={profile.education} /></div></div>
      )}
      {isShown(hidden, 'projects') && profile.projects.length > 0 && (
        <div className="grid grid-cols-[1fr_2fr] gap-8 mt-6"><p className="text-[10px] uppercase tracking-widest" style={{ color: accent }}>Projects</p><div><ProjItems items={profile.projects} /></div></div>
      )}
      {isShown(hidden, 'skills') && profile.skills.length > 0 && (
        <div className="grid grid-cols-[1fr_2fr] gap-8 mt-6"><p className="text-[10px] uppercase tracking-widest" style={{ color: accent }}>Skills</p><p className="text-[11px]">{profile.skills.join(', ')}</p></div>
      )}
      {isShown(hidden, 'certificates') && profile.certificates.length > 0 && (
        <div className="grid grid-cols-[1fr_2fr] gap-8 mt-6"><p className="text-[10px] uppercase tracking-widest" style={{ color: accent }}>Certificates</p><div><CertItems items={profile.certificates} /></div></div>
      )}
    </div>
  )
}

// ── 17. Whitespace Pro — extremely airy, premium ──
function WhitespaceProTemplate({ accent, profile, summary, hidden }: TemplateProps) {
  const fullName = getFullName(profile)
  return (
    <div className="px-16 py-14 bg-white text-zinc-900 min-h-[820px]">
      <div className="text-center mb-10">
        <h2 className="text-4xl font-light tracking-[0.05em]">{fullName}</h2>
        <p className="text-[11px] uppercase tracking-[0.4em] mt-3 opacity-70">{profile.headline || 'Your headline'}</p>
        <div className="flex justify-center mt-4"><div className="h-0.5 w-8" style={{ backgroundColor: accent }} /></div>
      </div>
      <div className="text-center text-[10px] opacity-70 mb-8 space-x-3">
        {[profile.email, profile.phone, profile.location].filter(Boolean).map((v, i) => <span key={i}>{v}</span>)}
      </div>
      {summary && <p className="text-[12px] leading-loose text-center max-w-md mx-auto mb-10">{summary}</p>}
      {isShown(hidden, 'experience') && profile.experience.length > 0 && (
        <div className="mb-8">
          <p className="text-center text-[10px] uppercase tracking-[0.4em] mb-4" style={{ color: accent }}>— Experience —</p>
          <div className="space-y-3 max-w-md mx-auto">{profile.experience.map((e) => (
            <div key={e.id} className="text-center">
              <p className="text-[12px] font-medium">{e.role}</p>
              <p className="text-[10px] opacity-70">{e.company} · {e.from} – {e.current ? 'Present' : e.to}</p>
              {e.desc && <p className="text-[10px] mt-1 leading-relaxed">{e.desc}</p>}
            </div>
          ))}</div>
        </div>
      )}
      {isShown(hidden, 'education') && profile.education.length > 0 && (
        <div className="mb-8">
          <p className="text-center text-[10px] uppercase tracking-[0.4em] mb-4" style={{ color: accent }}>— Education —</p>
          <div className="space-y-2 max-w-md mx-auto">{profile.education.map((d) => (
            <div key={d.id} className="text-center text-[11px]">
              <p className="font-medium">{d.degree}</p>
              <p className="opacity-70 text-[10px]">{d.school} · {d.from}–{d.current ? 'Present' : d.to}</p>
            </div>
          ))}</div>
        </div>
      )}
      {isShown(hidden, 'skills') && profile.skills.length > 0 && (
        <div className="mb-6">
          <p className="text-center text-[10px] uppercase tracking-[0.4em] mb-3" style={{ color: accent }}>— Skills —</p>
          <p className="text-center text-[11px]">{profile.skills.join(' · ')}</p>
        </div>
      )}
      {isShown(hidden, 'certificates') && profile.certificates.length > 0 && (
        <div>
          <p className="text-center text-[10px] uppercase tracking-[0.4em] mb-3" style={{ color: accent }}>— Certificates —</p>
          {profile.certificates.map((c) => <p key={c.id} className="text-center text-[10px]">{c.name} — {c.issuer}</p>)}
        </div>
      )}
    </div>
  )
}

// ── 18. Career Path — centered timeline spine ──
function CareerPathTemplate({ accent, profile, summary, hidden }: TemplateProps) {
  const fullName = getFullName(profile)
  return (
    <div className="p-8 bg-white text-zinc-900 min-h-[820px]">
      <div className="text-center pb-4">
        <h2 className="text-2xl font-bold" style={{ color: accent }}>{fullName}</h2>
        <p className="text-xs opacity-80">{profile.headline || 'Your headline'}</p>
        <p className="text-[10px] opacity-70 mt-1"><ContactInline profile={profile} /></p>
      </div>
      {summary && <p className="text-[11px] leading-relaxed text-center max-w-lg mx-auto mb-6 italic">{summary}</p>}
      {isShown(hidden, 'experience') && profile.experience.length > 0 && (
        <div className="relative">
          <div className="absolute left-1/2 top-0 bottom-0 w-0.5" style={{ backgroundColor: `${accent}40`, transform: 'translateX(-50%)' }} />
          {profile.experience.map((e, i) => (
            <div key={e.id} className={cn('relative mb-4 grid grid-cols-2 gap-6 items-start', i % 2 === 1 && 'direction-rtl')}>
              <span className="absolute left-1/2 top-1 h-3 w-3 rounded-full border-2 border-white shadow" style={{ backgroundColor: accent, transform: 'translateX(-50%)' }} />
              {i % 2 === 0 ? (
                <>
                  <div className="text-right pr-4">
                    <p className="text-[11px] font-semibold">{e.role}</p>
                    <p className="text-[10px] opacity-80">{e.company}</p>
                    <p className="text-[9px] opacity-70" style={{ color: accent }}>{e.from} – {e.current ? 'Present' : e.to}</p>
                  </div>
                  <div className="pl-4">
                    {e.desc && <p className="text-[10px] leading-relaxed">{e.desc}</p>}
                  </div>
                </>
              ) : (
                <>
                  <div className="text-right pr-4">
                    {e.desc && <p className="text-[10px] leading-relaxed">{e.desc}</p>}
                  </div>
                  <div className="pl-4">
                    <p className="text-[11px] font-semibold">{e.role}</p>
                    <p className="text-[10px] opacity-80">{e.company}</p>
                    <p className="text-[9px] opacity-70" style={{ color: accent }}>{e.from} – {e.current ? 'Present' : e.to}</p>
                  </div>
                </>
              )}
            </div>
          ))}
        </div>
      )}
      <div className="grid grid-cols-3 gap-4 mt-6">
        {isShown(hidden, 'education') && profile.education.length > 0 && (
          <div><p className="text-[10px] uppercase tracking-widest mb-1.5 font-semibold" style={{ color: accent }}>Education</p><EduItems items={profile.education} /></div>
        )}
        {isShown(hidden, 'skills') && profile.skills.length > 0 && (
          <div><p className="text-[10px] uppercase tracking-widest mb-1.5 font-semibold" style={{ color: accent }}>Skills</p><SkillTags skills={profile.skills} accent={accent} /></div>
        )}
        {isShown(hidden, 'certificates') && profile.certificates.length > 0 && (
          <div><p className="text-[10px] uppercase tracking-widest mb-1.5 font-semibold" style={{ color: accent }}>Certificates</p><CertItems items={profile.certificates} /></div>
        )}
      </div>
    </div>
  )
}

// ── 19. Bauhaus — geometric color blocks ──
function BauhausTemplate({ accent, profile, summary, hidden }: TemplateProps) {
  const fullName = getFullName(profile)
  return (
    <div className="bg-white text-zinc-900 min-h-[820px] relative overflow-hidden">
      <div className="absolute top-0 right-0 w-32 h-32 rounded-full" style={{ backgroundColor: accent, opacity: 0.85 }} />
      <div className="absolute top-20 left-0 w-24 h-24" style={{ backgroundColor: '#fbbf24', opacity: 0.85 }} />
      <div className="absolute top-0 left-32 w-16 h-16" style={{ backgroundColor: '#0f172a' }} />
      <div className="relative p-8">
        <div className="mt-32 pl-4 border-l-4" style={{ borderColor: accent }}>
          <h2 className="text-4xl font-black uppercase leading-none">{fullName}</h2>
          <p className="text-sm opacity-80 mt-2">{profile.headline || 'Your headline'}</p>
        </div>
        <div className="grid grid-cols-[1fr_180px] gap-6 mt-6">
          <div className="space-y-4">
            {summary && <div><BoldHeading accent={accent}>About</BoldHeading><p className="text-[11px] leading-relaxed">{summary}</p></div>}
            {isShown(hidden, 'experience') && profile.experience.length > 0 && (
              <div><BoldHeading accent={accent}>Experience</BoldHeading><ExpItems items={profile.experience} /></div>
            )}
            {isShown(hidden, 'projects') && profile.projects.length > 0 && (
              <div><BoldHeading accent={accent}>Projects</BoldHeading><ProjItems items={profile.projects} /></div>
            )}
          </div>
          <div className="space-y-4">
            <div><BoldHeading accent={accent}>Contact</BoldHeading><ContactList profile={profile} /></div>
            {isShown(hidden, 'skills') && profile.skills.length > 0 && (
              <div><BoldHeading accent={accent}>Skills</BoldHeading><SkillTags skills={profile.skills} accent={accent} variant="filled" /></div>
            )}
            {isShown(hidden, 'education') && profile.education.length > 0 && (
              <div><BoldHeading accent={accent}>Education</BoldHeading><EduItems items={profile.education} /></div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

// ── 20. Color Block — alternating tinted sections ──
function ColorBlockTemplate({ accent, profile, summary, hidden }: TemplateProps) {
  const fullName = getFullName(profile)
  return (
    <div className="bg-white text-zinc-900 min-h-[820px]">
      <div className="px-8 py-6 text-white" style={{ backgroundColor: accent }}>
        <h2 className="text-3xl font-bold">{fullName}</h2>
        <p className="text-sm opacity-95 mt-1">{profile.headline || 'Your headline'}</p>
        <div className="flex flex-wrap gap-3 text-[10px] mt-2 opacity-95">
          {[profile.email, profile.phone, profile.location, profile.linkedin].filter(Boolean).map((v, i) => <span key={i}>{v}</span>)}
        </div>
      </div>
      {summary && (
        <div className="px-8 py-4 bg-white"><p className="text-[10px] font-bold uppercase tracking-wider mb-1.5" style={{ color: accent }}>Summary</p><p className="text-[11px] leading-relaxed">{summary}</p></div>
      )}
      {isShown(hidden, 'experience') && profile.experience.length > 0 && (
        <div className="px-8 py-4" style={{ backgroundColor: `${accent}10` }}>
          <p className="text-[10px] font-bold uppercase tracking-wider mb-1.5" style={{ color: accent }}>Experience</p><ExpItems items={profile.experience} />
        </div>
      )}
      {isShown(hidden, 'projects') && profile.projects.length > 0 && (
        <div className="px-8 py-4 bg-white"><p className="text-[10px] font-bold uppercase tracking-wider mb-1.5" style={{ color: accent }}>Projects</p><ProjItems items={profile.projects} /></div>
      )}
      {isShown(hidden, 'education') && profile.education.length > 0 && (
        <div className="px-8 py-4" style={{ backgroundColor: `${accent}10` }}>
          <p className="text-[10px] font-bold uppercase tracking-wider mb-1.5" style={{ color: accent }}>Education</p><EduItems items={profile.education} />
        </div>
      )}
      <div className="grid grid-cols-2 px-8 py-4 gap-6 bg-white">
        {isShown(hidden, 'skills') && profile.skills.length > 0 && (
          <div><p className="text-[10px] font-bold uppercase tracking-wider mb-1.5" style={{ color: accent }}>Skills</p><SkillTags skills={profile.skills} accent={accent} /></div>
        )}
        {isShown(hidden, 'certificates') && profile.certificates.length > 0 && (
          <div><p className="text-[10px] font-bold uppercase tracking-wider mb-1.5" style={{ color: accent }}>Certificates</p><CertItems items={profile.certificates} /></div>
        )}
      </div>
    </div>
  )
}

// ── 21. Gradient Hero — gradient banner header ──
function GradientHeroTemplate({ accent, profile, summary, hidden }: TemplateProps) {
  const fullName = getFullName(profile)
  return (
    <div className="bg-white text-zinc-900 min-h-[820px]">
      <div className="px-8 py-10 text-white relative overflow-hidden" style={{ backgroundImage: `linear-gradient(135deg, ${accent} 0%, #1e1b4b 100%)` }}>
        <h2 className="text-4xl font-extrabold tracking-tight">{fullName}</h2>
        <p className="text-base opacity-95 mt-1">{profile.headline || 'Your headline'}</p>
        <div className="flex flex-wrap gap-x-4 gap-y-1 text-[10px] mt-3 opacity-95">
          {[profile.email, profile.phone, profile.location, profile.website, profile.linkedin, profile.github].filter(Boolean).map((v, i) => <span key={i}>{v}</span>)}
        </div>
      </div>
      <div className="p-8 grid grid-cols-[1fr_200px] gap-6">
        <div className="space-y-4">
          {summary && <div><BoldHeading accent={accent}>Profile</BoldHeading><p className="text-[11px] leading-relaxed">{summary}</p></div>}
          {isShown(hidden, 'experience') && profile.experience.length > 0 && (
            <div><BoldHeading accent={accent}>Experience</BoldHeading><ExpItems items={profile.experience} color={accent} /></div>
          )}
          {isShown(hidden, 'projects') && profile.projects.length > 0 && (
            <div><BoldHeading accent={accent}>Projects</BoldHeading><ProjItems items={profile.projects} /></div>
          )}
        </div>
        <div className="space-y-4">
          {isShown(hidden, 'skills') && profile.skills.length > 0 && (
            <div><BoldHeading accent={accent}>Skills</BoldHeading><SkillTags skills={profile.skills} accent={accent} variant="filled" /></div>
          )}
          {isShown(hidden, 'education') && profile.education.length > 0 && (
            <div><BoldHeading accent={accent}>Education</BoldHeading><EduItems items={profile.education} /></div>
          )}
          {isShown(hidden, 'certificates') && profile.certificates.length > 0 && (
            <div><BoldHeading accent={accent}>Certificates</BoldHeading><CertItems items={profile.certificates} accent={accent} /></div>
          )}
        </div>
      </div>
    </div>
  )
}

// ── 22. Card Style — each section in its own card ──
function CardStyleTemplate({ accent, profile, summary, hidden }: TemplateProps) {
  const fullName = getFullName(profile)
  return (
    <div className="p-6 bg-zinc-100 text-zinc-900 min-h-[820px] space-y-3">
      <div className="bg-white rounded-lg p-5 shadow-sm border-l-4" style={{ borderColor: accent }}>
        <h2 className="text-2xl font-bold">{fullName}</h2>
        <p className="text-sm opacity-80">{profile.headline || 'Your headline'}</p>
        <div className="flex flex-wrap gap-x-3 gap-y-1 text-[10px] opacity-70 mt-2">
          {[profile.email, profile.phone, profile.location, profile.linkedin, profile.github].filter(Boolean).map((v, i) => <span key={i}>{v}</span>)}
        </div>
      </div>
      <div className="grid grid-cols-[1fr_200px] gap-3">
        <div className="space-y-3">
          {summary && (
            <div className="bg-white rounded-lg p-4 shadow-sm"><p className="text-[10px] font-bold uppercase tracking-wider mb-1.5" style={{ color: accent }}>Summary</p><p className="text-[11px] leading-relaxed">{summary}</p></div>
          )}
          {isShown(hidden, 'experience') && profile.experience.length > 0 && (
            <div className="bg-white rounded-lg p-4 shadow-sm"><p className="text-[10px] font-bold uppercase tracking-wider mb-1.5" style={{ color: accent }}>Experience</p><ExpItems items={profile.experience} /></div>
          )}
          {isShown(hidden, 'projects') && profile.projects.length > 0 && (
            <div className="bg-white rounded-lg p-4 shadow-sm"><p className="text-[10px] font-bold uppercase tracking-wider mb-1.5" style={{ color: accent }}>Projects</p><ProjItems items={profile.projects} /></div>
          )}
        </div>
        <div className="space-y-3">
          {isShown(hidden, 'skills') && profile.skills.length > 0 && (
            <div className="bg-white rounded-lg p-3 shadow-sm"><p className="text-[10px] font-bold uppercase tracking-wider mb-1.5" style={{ color: accent }}>Skills</p><SkillTags skills={profile.skills} accent={accent} /></div>
          )}
          {isShown(hidden, 'education') && profile.education.length > 0 && (
            <div className="bg-white rounded-lg p-3 shadow-sm"><p className="text-[10px] font-bold uppercase tracking-wider mb-1.5" style={{ color: accent }}>Education</p><EduItems items={profile.education} /></div>
          )}
          {isShown(hidden, 'certificates') && profile.certificates.length > 0 && (
            <div className="bg-white rounded-lg p-3 shadow-sm"><p className="text-[10px] font-bold uppercase tracking-wider mb-1.5" style={{ color: accent }}>Certificates</p><CertItems items={profile.certificates} /></div>
          )}
        </div>
      </div>
    </div>
  )
}

// ── 23. Magazine — editorial two-column layout ──
function MagazineTemplate({ accent, profile, summary, hidden }: TemplateProps) {
  const fullName = getFullName(profile)
  return (
    <div className="p-8 bg-white text-zinc-900 min-h-[820px]" style={{ fontFamily: 'Georgia, serif' }}>
      <div className="pb-3 border-b-4" style={{ borderColor: accent }}>
        <p className="text-[10px] uppercase tracking-[0.3em]" style={{ color: accent }}>Issue 01 · {new Date().getFullYear()}</p>
        <h2 className="text-5xl font-black tracking-tight mt-1 leading-none">{fullName}</h2>
        <p className="text-sm italic opacity-80 mt-2">{profile.headline || 'Your headline'}</p>
      </div>
      <div className="grid grid-cols-2 gap-6 mt-5" style={{ columnRule: '1px solid #ddd' }}>
        <div className="space-y-4">
          {summary && (
            <div>
              <p className="text-[10px] font-bold uppercase tracking-wider mb-1.5" style={{ color: accent }}>Featured</p>
              <p className="text-[11px] leading-relaxed first-letter:text-3xl first-letter:font-bold first-letter:float-left first-letter:mr-1 first-letter:leading-none">{summary}</p>
            </div>
          )}
          {isShown(hidden, 'experience') && profile.experience.length > 0 && (
            <div><p className="text-[10px] font-bold uppercase tracking-wider mb-1.5" style={{ color: accent }}>Story</p><ExpItems items={profile.experience} /></div>
          )}
        </div>
        <div className="space-y-4">
          {isShown(hidden, 'projects') && profile.projects.length > 0 && (
            <div><p className="text-[10px] font-bold uppercase tracking-wider mb-1.5" style={{ color: accent }}>Features</p><ProjItems items={profile.projects} /></div>
          )}
          {isShown(hidden, 'education') && profile.education.length > 0 && (
            <div><p className="text-[10px] font-bold uppercase tracking-wider mb-1.5" style={{ color: accent }}>Background</p><EduItems items={profile.education} /></div>
          )}
          {isShown(hidden, 'skills') && profile.skills.length > 0 && (
            <div><p className="text-[10px] font-bold uppercase tracking-wider mb-1.5" style={{ color: accent }}>Index</p><p className="text-[10px] italic">{profile.skills.join(' · ')}</p></div>
          )}
          {isShown(hidden, 'certificates') && profile.certificates.length > 0 && (
            <div><p className="text-[10px] font-bold uppercase tracking-wider mb-1.5" style={{ color: accent }}>Credits</p><CertItems items={profile.certificates} /></div>
          )}
        </div>
      </div>
      <div className="text-center text-[9px] opacity-60 mt-6 border-t pt-3"><ContactInline profile={profile} /></div>
    </div>
  )
}

// ── 24. Developer Dark — terminal/code aesthetic ──
function DeveloperDarkTemplate({ accent, profile, summary, hidden }: TemplateProps) {
  const fullName = getFullName(profile)
  return (
    <div className="p-6 bg-zinc-950 text-zinc-200 min-h-[820px]" style={{ fontFamily: 'ui-monospace, "Cascadia Code", Menlo, monospace' }}>
      <div className="border rounded-md p-4 bg-zinc-900 border-zinc-800">
        <div className="flex items-center gap-1.5 mb-3">
          <span className="h-2 w-2 rounded-full bg-red-500" />
          <span className="h-2 w-2 rounded-full bg-yellow-500" />
          <span className="h-2 w-2 rounded-full bg-green-500" />
          <span className="text-[9px] opacity-60 ml-2">~/resume.json</span>
        </div>
        <pre className="text-[10px] leading-relaxed whitespace-pre-wrap">
{`{
  `}<span style={{ color: accent }}>"name"</span>{`: `}<span className="text-emerald-400">{`"${fullName}"`}</span>{`,
  `}<span style={{ color: accent }}>"role"</span>{`: `}<span className="text-emerald-400">{`"${profile.headline || 'Your headline'}"`}</span>{`,
  `}<span style={{ color: accent }}>"contact"</span>{`: {
    `}<span style={{ color: accent }}>"email"</span>{`: `}<span className="text-emerald-400">{`"${profile.email}"`}</span>{`,
    `}<span style={{ color: accent }}>"github"</span>{`: `}<span className="text-emerald-400">{`"${profile.github || ''}"`}</span>{`
  }
}`}
        </pre>
      </div>
      <div className="mt-4 space-y-4">
        {summary && <div><p className="text-[11px] mb-1" style={{ color: accent }}>{'// summary'}</p><p className="text-[11px] leading-relaxed opacity-90">{summary}</p></div>}
        {isShown(hidden, 'experience') && profile.experience.length > 0 && (
          <div><p className="text-[11px] mb-2" style={{ color: accent }}>{'// experience.log'}</p>
            <div className="space-y-2">{profile.experience.map((e) => (
              <div key={e.id} className="border-l-2 pl-2" style={{ borderColor: accent }}>
                <p className="text-[11px]"><span style={{ color: accent }}>›</span> {e.role} <span className="opacity-70">@{e.company}</span></p>
                <p className="text-[9px] opacity-60">{e.from} – {e.current ? 'Present' : e.to}</p>
                {e.desc && <p className="text-[10px] opacity-90 mt-0.5">{e.desc}</p>}
              </div>
            ))}</div>
          </div>
        )}
        {isShown(hidden, 'skills') && profile.skills.length > 0 && (
          <div><p className="text-[11px] mb-1" style={{ color: accent }}>{'// stack'}</p>
            <div className="flex flex-wrap gap-1">{profile.skills.map((s) => (
              <span key={s} className="text-[9px] px-1.5 py-0.5 border rounded" style={{ borderColor: accent, color: accent }}>{s}</span>
            ))}</div>
          </div>
        )}
        <div className="grid grid-cols-2 gap-4">
          {isShown(hidden, 'education') && profile.education.length > 0 && (
            <div><p className="text-[11px] mb-1" style={{ color: accent }}>{'// edu'}</p><EduItems items={profile.education} /></div>
          )}
          {isShown(hidden, 'certificates') && profile.certificates.length > 0 && (
            <div><p className="text-[11px] mb-1" style={{ color: accent }}>{'// certs'}</p><CertItems items={profile.certificates} /></div>
          )}
        </div>
      </div>
    </div>
  )
}

// ── 25. Tech Stack — skills-first, tag-heavy layout ──
function TechStackTemplate({ accent, profile, summary, hidden }: TemplateProps) {
  const fullName = getFullName(profile)
  return (
    <div className="p-8 bg-white text-zinc-900 min-h-[820px]">
      <div>
        <h2 className="text-3xl font-bold tracking-tight">{fullName}</h2>
        <p className="text-sm opacity-80">{profile.headline || 'Your headline'}</p>
        <div className="flex flex-wrap gap-x-3 gap-y-1 text-[10px] opacity-70 mt-2">
          {[profile.email, profile.phone, profile.location, profile.github, profile.linkedin].filter(Boolean).map((v, i) => <span key={i}>{v}</span>)}
        </div>
      </div>
      {isShown(hidden, 'skills') && profile.skills.length > 0 && (
        <div className="mt-5 p-4 rounded-lg border-2" style={{ borderColor: accent, backgroundColor: `${accent}08` }}>
          <p className="text-[10px] font-bold uppercase tracking-wider mb-2" style={{ color: accent }}>Tech Stack</p>
          <div className="flex flex-wrap gap-1.5">{profile.skills.map((s) => (
            <span key={s} className="text-[10px] px-2 py-1 rounded font-mono font-medium" style={{ backgroundColor: accent, color: 'white' }}>{s}</span>
          ))}</div>
        </div>
      )}
      {summary && (
        <div className="mt-4"><p className="text-[10px] font-bold uppercase tracking-wider mb-1.5" style={{ color: accent }}>About</p><p className="text-[11px] leading-relaxed">{summary}</p></div>
      )}
      {isShown(hidden, 'experience') && profile.experience.length > 0 && (
        <div className="mt-4"><p className="text-[10px] font-bold uppercase tracking-wider mb-1.5" style={{ color: accent }}>Experience</p><ExpItems items={profile.experience} /></div>
      )}
      {isShown(hidden, 'projects') && profile.projects.length > 0 && (
        <div className="mt-4">
          <p className="text-[10px] font-bold uppercase tracking-wider mb-1.5" style={{ color: accent }}>Projects</p>
          <div className="grid grid-cols-2 gap-3">{profile.projects.map((p) => (
            <div key={p.id} className="border rounded p-2.5" style={{ borderColor: `${accent}40` }}>
              <p className="text-[11px] font-semibold">{p.title}</p>
              <p className="text-[9px] font-mono opacity-70">{p.tech}</p>
              {p.desc && <p className="text-[10px] mt-1">{p.desc}</p>}
            </div>
          ))}</div>
        </div>
      )}
      <div className="grid grid-cols-2 gap-5 mt-4">
        {isShown(hidden, 'education') && profile.education.length > 0 && (
          <div><p className="text-[10px] font-bold uppercase tracking-wider mb-1.5" style={{ color: accent }}>Education</p><EduItems items={profile.education} /></div>
        )}
        {isShown(hidden, 'certificates') && profile.certificates.length > 0 && (
          <div><p className="text-[10px] font-bold uppercase tracking-wider mb-1.5" style={{ color: accent }}>Certifications</p><CertItems items={profile.certificates} accent={accent} /></div>
        )}
      </div>
    </div>
  )
}

// ── 26. Avatar Card — header card with circular avatar ──
function AvatarCardTemplate({ accent, profile, summary, hidden }: TemplateProps) {
  const fullName = getFullName(profile)
  const initials = (profile.firstName.charAt(0) + profile.lastName.charAt(0)).toUpperCase() || 'YN'
  return (
    <div className="p-6 bg-zinc-50 text-zinc-900 min-h-[820px]">
      <div className="bg-white rounded-2xl shadow-lg p-6 flex items-center gap-5 border-t-4" style={{ borderColor: accent }}>
        <div className="h-20 w-20 rounded-full flex items-center justify-center text-2xl font-bold text-white shrink-0" style={{ backgroundColor: accent }}>{initials}</div>
        <div className="flex-1">
          <h2 className="text-2xl font-bold">{fullName}</h2>
          <p className="text-sm opacity-80">{profile.headline || 'Your headline'}</p>
          <div className="flex flex-wrap gap-x-3 gap-y-1 text-[10px] opacity-70 mt-1.5">
            {[profile.email, profile.phone, profile.location, profile.linkedin].filter(Boolean).map((v, i) => <span key={i}>{v}</span>)}
          </div>
        </div>
      </div>
      <div className="grid grid-cols-[1fr_200px] gap-4 mt-4">
        <div className="space-y-3">
          {summary && (
            <div className="bg-white rounded-xl p-4 shadow-sm"><p className="text-[10px] font-bold uppercase tracking-wider mb-1.5" style={{ color: accent }}>About</p><p className="text-[11px] leading-relaxed">{summary}</p></div>
          )}
          {isShown(hidden, 'experience') && profile.experience.length > 0 && (
            <div className="bg-white rounded-xl p-4 shadow-sm"><p className="text-[10px] font-bold uppercase tracking-wider mb-1.5" style={{ color: accent }}>Experience</p><ExpItems items={profile.experience} /></div>
          )}
          {isShown(hidden, 'projects') && profile.projects.length > 0 && (
            <div className="bg-white rounded-xl p-4 shadow-sm"><p className="text-[10px] font-bold uppercase tracking-wider mb-1.5" style={{ color: accent }}>Projects</p><ProjItems items={profile.projects} /></div>
          )}
        </div>
        <div className="space-y-3">
          {isShown(hidden, 'skills') && profile.skills.length > 0 && (
            <div className="bg-white rounded-xl p-3 shadow-sm"><p className="text-[10px] font-bold uppercase tracking-wider mb-1.5" style={{ color: accent }}>Skills</p><SkillTags skills={profile.skills} accent={accent} /></div>
          )}
          {isShown(hidden, 'education') && profile.education.length > 0 && (
            <div className="bg-white rounded-xl p-3 shadow-sm"><p className="text-[10px] font-bold uppercase tracking-wider mb-1.5" style={{ color: accent }}>Education</p><EduItems items={profile.education} /></div>
          )}
          {isShown(hidden, 'certificates') && profile.certificates.length > 0 && (
            <div className="bg-white rounded-xl p-3 shadow-sm"><p className="text-[10px] font-bold uppercase tracking-wider mb-1.5" style={{ color: accent }}>Certificates</p><CertItems items={profile.certificates} accent={accent} /></div>
          )}
        </div>
      </div>
    </div>
  )
}

function MinimalSection({ title, accent, children }: { title: string; accent: string; children: React.ReactNode }) {
  return (
    <div className="mt-4">
      <p className="text-[10px] uppercase tracking-widest mb-2" style={{ color: accent }}>{title}</p>
      {children}
    </div>
  )
}

function BoldHeading({ accent, children }: { accent: string; children: React.ReactNode }) {
  return (
    <p className="text-[11px] font-black uppercase tracking-wider mb-2 pb-1 border-b-2" style={{ color: accent, borderColor: accent }}>
      {children}
    </p>
  )
}

// ── Thumbnail = the actual ResumePreview, scaled down to fit the picker card ──
function ResumeThumbnail({ template, accent, profile }: { template: TemplateId; accent: string; profile: CandidateProfile }) {
  const containerRef = useRef<HTMLDivElement>(null)
  const [scale, setScale] = useState(0.2)
  const BASE_WIDTH = 615
  const BASE_HEIGHT = 820

  useLayoutEffect(() => {
    const el = containerRef.current
    if (!el) return
    const compute = () => setScale(el.clientWidth / BASE_WIDTH)
    compute()
    const ro = new ResizeObserver(compute)
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  return (
    <div ref={containerRef} className="absolute inset-0 overflow-hidden bg-white pointer-events-none select-none">
      <div
        style={{
          width: `${BASE_WIDTH}px`,
          height: `${BASE_HEIGHT}px`,
          transform: `scale(${scale})`,
          transformOrigin: 'top left',
        }}
      >
        <ResumePreview
          template={template}
          accent={accent}
          profile={profile}
          summary={profile.about}
          hidden={[]}
        />
      </div>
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
