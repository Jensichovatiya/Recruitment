import { useState, useEffect } from 'react'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Separator } from '@/components/ui/separator'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Progress } from '@/components/ui/progress'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { FileUpload } from '@/components/ui/file-upload'
import { DatePicker } from '@/components/ui/date-picker'
import { TagInput } from '@/components/ui/tag-input'
import {
  ArrowLeft, Save, Briefcase,
  GraduationCap, FileText, Star, User, CheckCircle2,
  AlertCircle, Plus, Loader2, Trash2
} from 'lucide-react'
import { Link, useParams, useNavigate } from 'react-router-dom'
import { toast } from 'sonner'
import { cn } from '@/lib/utils'
import { candidateService } from '@/operation/api/candidateService'
import apiClient from '@/operation/api/apiClient'
import jobService from '@/operation/api/jobService'
import employeeService from '@/Recruitment.API/master/employeeService'

/* ── Section header ───────────────────────────────────────────────────── */
function Section({ id, icon: Icon, title, desc, children }: {
  id: string; icon: React.ComponentType<{ className?: string }>; title: string; desc?: string; children: React.ReactNode
}) {
  return (
    <Card id={id} className="scroll-mt-24">
      <CardContent className="p-6">
        <div className="flex items-center gap-3 mb-5">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary/10">
            <Icon className="h-4.5 w-4.5 text-primary" />
          </div>
          <div>
            <h3 className="text-sm font-semibold">{title}</h3>
            {desc && <p className="text-[10px] text-muted-foreground">{desc}</p>}
          </div>
        </div>
        {children}
      </CardContent>
    </Card>
  )
}

/* ── Field wrapper with validation ────────────────────────────────────── */
function Field({ label, required, error, children, className }: {
  label: string; required?: boolean; error?: string; children: React.ReactNode; className?: string
}) {
  return (
    <div className={cn('space-y-1.5', className)}>
      <Label className="text-xs font-medium">
        {label}
        {required && <span className="text-destructive ml-0.5">*</span>}
      </Label>
      {children}
      {error && <p className="text-[10px] text-destructive flex items-center gap-1"><AlertCircle className="h-3 w-3" />{error}</p>}
    </div>
  )
}

interface ExperienceEntry { id: string; title: string; company: string; from: string; to: string; current: boolean; description: string }
interface EducationEntry { id: string; degree: string; field: string; institution: string; from: string; to: string }

/* ── Sidebar nav items ────────────────────────────────────────────────── */
const NAV_ITEMS = [
  { id: 'basic', label: 'Basic Info', icon: User },
  { id: 'professional', label: 'Professional', icon: Briefcase },
  { id: 'resume', label: 'Resume & Links', icon: FileText },
  { id: 'application', label: 'Application', icon: Star },
  { id: 'education', label: 'Education', icon: GraduationCap },
]

/* ══════════════════════════════════════════════════════════════════════════
   PAGE
   ══════════════════════════════════════════════════════════════════════════ */

export default function AddCandidatePage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const isEdit = !!id
  const [loading, setLoading] = useState(isEdit)
  const [isLoadingZip, setIsLoadingZip] = useState(false)
  const [activeJobs, setActiveJobs] = useState<any[]>([])
  const [loadingJobs, setLoadingJobs] = useState(false)
  const [jobsError, setJobsError] = useState(false)
  const [employeeLookups, setEmployeeLookups] = useState<any>(null)

  const [form, setForm] = useState({
    candidateId: 0,
    firstName: '', lastName: '',
    email: '', phone: '',
    gender: '', dob: '',
    teamId: '',
    address1: '', zipcode: '',
    city: '', state: '', country: '',
    expectedSalary: '',
    currentSalary: '', noticePeriod: '',
    skills: [] as string[],
    linkedin: '', portfolio: '',
    notes: '',
    appliedFor: '', source: '',
    referredBy: '', agency: '',
    tags: [] as string[],
    resumeUrl: '',
    experiences: [{ id: `e${Date.now()}`, title: '', company: '', from: '', to: '', current: false, description: '' }] as ExperienceEntry[],
    educations: [{ id: `ed${Date.now()}`, degree: '', field: '', institution: '', from: '', to: '' }] as EducationEntry[],
  })

  useEffect(() => {
    if (isEdit && id) {
      // In edit mode: load jobs + lookups first, then fill candidate data
      // This prevents race condition where Select has no options yet when value is set
      Promise.all([fetchActiveJobs(), fetchEmployeeLookups()]).then(() => {
        fetchCandidate()
      })
    } else {
      fetchActiveJobs()
      fetchEmployeeLookups()
    }
  }, [id])

  const fetchEmployeeLookups = async () => {
    try {
      const res = await employeeService.getLookups()
      if (res.success) setEmployeeLookups(res.data)
    } catch (e) { console.error(e) }
  }


  const fetchActiveJobs = async () => {
    setLoadingJobs(true)
    setJobsError(false)
    try {
      const res = await jobService.getAll()
      if (res.success && res.data && res.data.length > 0) {
        // Show all jobs except explicitly closed ones
        // Note: jobs with null/empty status are also shown
        const active = res.data.filter(j => {
          const s = (j.status || '').toLowerCase()
          return s !== 'closed'
        })
        // If filter removes everything, show all jobs
        setActiveJobs(active.length > 0 ? active : res.data)
      } else if (res.success && (!res.data || res.data.length === 0)) {
        setActiveJobs([])
      } else {
        setJobsError(true)
      }
    } catch (err) {
      console.error('Error fetching active jobs:', err)
      setJobsError(true)
    } finally {
      setLoadingJobs(false)
    }
  }

  // Map DB source name to Select option value
  const normalizeSource = (src: string): string => {
    if (!src) return ''
    const map: Record<string, string> = {
      'job board': 'job-board', 'job-board': 'job-board',
      'referral': 'referral',
      'linkedin': 'linkedin',
      'career page': 'career-page', 'career-page': 'career-page',
      'agency': 'agency',
      'walk-in': 'walk-in', 'walk in': 'walk-in',
    }
    return map[src.toLowerCase()] || src.toLowerCase()
  }

  const fetchCandidate = async () => {
    setLoading(true)
    try {
      const res = await candidateService.getById(id!)
      if (res.success && res.data) {
        const d = res.data as any
        setForm({
          candidateId: d.candidateId || 0,
          firstName: d.firstName || '',
          lastName: d.lastName || '',
          email: d.email || '',
          phone: d.phone || '',
          gender: d.gender || '',
          dob: d.dateOfBirth ? d.dateOfBirth.substring(0, 10) : '',
          teamId: d.teamId ? String(d.teamId) : '',
          address1: d.address || d.locationName || '',
          zipcode: d.zipCode || d.zipcode || '',
          city: d.city || '',
          state: d.state || '',
          country: d.country || '',
          expectedSalary: d.expectedSalary?.toString() || '',
          currentSalary: d.currentSalary?.toString() || '',
          noticePeriod: d.noticePeriod?.toString().trim().toLowerCase() || '',
          skills: d.skills || [],
          linkedin: d.linkedInUrl || d.linkedIn || '',
          portfolio: d.portfolioUrl || '',
          notes: d.aboutInfo || d.notes || '',
          appliedFor: d.appliedJobId ? String(d.appliedJobId) : '',
          source: normalizeSource(d.source || ''),
          referredBy: d.referredBy || '',
          agency: d.agencyName || '',
          tags: d.tags ? (Array.isArray(d.tags) ? d.tags : d.tags.split(',').filter(Boolean)) : [],
          resumeUrl: d.resumeUrl || '',
          experiences: d.experience?.length ? d.experience.map((e: any) => ({
            id: e.experienceId.toString(),
            title: e.jobTitle,
            company: e.company,
            from: e.fromDate?.substring(0, 10) || '',
            to: e.toDate?.substring(0, 10) || '',
            current: e.isCurrent,
            description: e.description
          })) : [{ id: `e${Date.now()}`, title: '', company: '', from: '', to: '', current: false, description: '' }],
          educations: d.educationList?.length ? d.educationList.map((e: any) => ({
            id: e.educationId.toString(),
            degree: e.degree,
            field: e.fieldOfStudy,
            institution: e.institutionName,
            from: e.startDate?.substring(0, 4) || '',
            to: e.endDate?.substring(0, 4) || ''
          })) : [{ id: `ed${Date.now()}`, degree: '', field: '', institution: '', from: '', to: '' }],
        })
      }
    } catch (error) {
      toast.error("Failed to fetch candidate details")
    } finally {
      setLoading(false)
    }
  }

  const [errors, setErrors] = useState<Record<string, string>>({})
  const [activeSection, setActiveSection] = useState('basic')
  const u = (patch: Partial<typeof form>) => {
    setForm((p) => ({ ...p, ...patch }))
    setErrors((prev) => {
      const next = { ...prev }
      Object.keys(patch).forEach(k => delete next[k])
      return next
    })
  }

  const handleZipcodeLookup = async (zipcode: string) => {
    if (!zipcode || zipcode.length < 4) return
    try {
      setIsLoadingZip(true)
      const response = await fetch(`/location-api/location/byzipcode?zipCode=${encodeURIComponent(zipcode)}`)
      if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`)
      const result = await response.json()
      if (result.success && result.data?.length > 0) {
        const loc = result.data[0]
        u({
          city: loc.city_name || '',
          state: loc.state_name || '',
          country: loc.country_name || ''
        })
      } else {
        console.warn('Zipcode lookup returned no data', result)
      }
    } catch (err) {
      console.error('Zipcode lookup error:', err)
      toast.error('Failed to auto-fill zipcode! Please check connection.')
    } finally {
      setIsLoadingZip(false)
    }
  }

  const fullName = `${form.firstName} ${form.lastName}`.trim()
  const initials = `${form.firstName?.[0] || ''}${form.lastName?.[0] || ''}`.toUpperCase()

  // Completion percentage
  const filledCount = [form.firstName, form.lastName, form.email, form.phone, form.firstName ? 'y' : '', form.experiences[0]?.title, form.appliedFor, form.source, form.skills.length > 0 ? 'y' : ''].filter(Boolean).length
  const completion = Math.round((filledCount / 9) * 100)

  const validate = () => {
    const e: Record<string, string> = {}
    if (!form.firstName) e.firstName = 'First name is required'
    else if (!/^[a-zA-Z\s-]+$/.test(form.firstName)) e.firstName = 'First name must contain only letters'

    if (form.lastName && !/^[a-zA-Z\s-]+$/.test(form.lastName)) e.lastName = 'Last name must contain only letters'

    if (!form.email) e.email = 'Email is required'
    else if (!/\S+@\S+\.\S+/.test(form.email)) e.email = 'Invalid email format'

    if (form.phone && !/^[+0-9\s-()]{10,15}$/.test(form.phone)) e.phone = 'Invalid phone number'

    if (form.expectedSalary) {
      const exp = parseFloat(form.expectedSalary.replace(/[^0-9.]/g, ''))
      if (isNaN(exp) || exp < 0) e.expectedSalary = 'Invalid expected salary'
    }
    if (form.currentSalary) {
      const cur = parseFloat(form.currentSalary.replace(/[^0-9.]/g, ''))
      if (isNaN(cur) || cur < 0) e.currentSalary = 'Invalid current salary'
    }

    // Date validations
    const today = new Date()
    for (let i = 0; i < form.experiences.length; i++) {
      const exp = form.experiences[i]
      if (exp.from) {
        const fromD = new Date(exp.from)
        if (fromD > today) { e.general = `Experience ${i + 1}: 'From' date cannot be in the future`; break; }
        if (exp.to && !exp.current) {
          const toD = new Date(exp.to)
          if (toD > today) { e.general = `Experience ${i + 1}: 'To' date cannot be in the future`; break; }
          if (fromD > toD) { e.general = `Experience ${i + 1}: 'From' date must be before 'To' date`; break; }
        }
      } else if (exp.to && !exp.current) {
        const toD = new Date(exp.to)
        if (toD > today) { e.general = `Experience ${i + 1}: 'To' date cannot be in the future`; break; }
      }
    }

    if (!e.general) {
      for (let i = 0; i < form.educations.length; i++) {
        const edu = form.educations[i]
        if (edu.from && edu.to) {
          if (parseInt(edu.from) > parseInt(edu.to)) { e.general = `Education ${i + 1}: 'From' year must be before 'To' year`; break; }
        }
      }
    }

    setErrors(e)
    return e
  }

  const handleSave = async () => {
    const errs = validate()
    const keys = Object.keys(errs)
    if (keys.length > 0) {
      toast.error(errs[keys[0]])
      return
    }

    try {
      const payload = {
        ...form,
        id: isEdit ? id : null,
        candidateId: form.candidateId,
        zipCode: form.zipcode,
        address: form.address1,
        address1: form.address1,
        dateOfBirth: form.dob ? new Date(form.dob) : null,
        agencyName: form.agency,
        sourceFrom: form.source,   // SP reads $.sourceFrom
        appliedJobId: form.appliedFor ? parseInt(form.appliedFor) : null,
        teamId: form.teamId ? parseInt(form.teamId) : null,
        portfolioUrl: form.portfolio,
        linkedIn: form.linkedin,
        expectedSalary: form.expectedSalary ? parseFloat(form.expectedSalary.replace(/[^0-9.]/g, '')) : null,
        currentSalary: form.currentSalary ? parseFloat(form.currentSalary.replace(/[^0-9.]/g, '')) : null,
        skills: form.skills.join(','),
        tags: form.tags.join(','),
        experience: form.experiences
          .filter(e => e.title.trim() !== '' || e.company.trim() !== '')
          .map(e => ({
            experienceId: isEdit ? parseInt(e.id) || 0 : 0,
            jobTitle: e.title,
            company: e.company,
            fromDate: e.from ? new Date(e.from) : null,
            toDate: e.to ? new Date(e.to) : null,
            isCurrent: e.current,
            description: e.description
          })),
        education: form.educations
          .filter(e => e.degree.trim() !== '' || e.institution.trim() !== '' || e.field.trim() !== '')
          .map(e => ({
            educationId: isEdit ? parseInt(e.id) || 0 : 0,
            degree: e.degree,
            fieldOfStudy: e.field,
            institutionName: e.institution,
            startDate: e.from ? new Date(e.from) : null,
            endDate: e.to ? new Date(e.to) : null
          })),
        userActionBy: 'Admin'
      }

      const res = await candidateService.save(payload)
      if (res.success) {
        toast.success(isEdit ? 'Candidate updated successfully' : 'Candidate added successfully')
        navigate('/recruitment/candidates')
      } else {
        toast.error(res.message || "Failed to save candidate")
      }
    } catch (error) {
      toast.error("An error occurred while saving")
    }
  }

  const scrollTo = (id: string) => {
    setActiveSection(id)
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  const jobOptions = activeJobs.map(job => ({
    value: job.jobId?.toString() || '',
    label: job.title || ''
  }))

  let jobsEmptyText = "No active jobs available"
  if (loadingJobs) jobsEmptyText = "Loading jobs..."
  if (jobsError) jobsEmptyText = "Failed to load jobs"

  return (
    <div className="space-y-6 relative">
      {loading && (
        <div className="absolute inset-0 z-50 flex items-center justify-center bg-background/50 backdrop-blur-sm rounded-lg">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      )}
      {/* ── Top bar ── */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Button variant="ghost" size="icon-sm" asChild><Link to="/recruitment/candidates"><ArrowLeft className="h-4 w-4" /></Link></Button>
          <div>
            <h1 className="text-xl font-bold tracking-tight">{isEdit ? 'Edit Candidate' : 'Add New Candidate'}</h1>
            <p className="text-xs text-muted-foreground">{isEdit ? `Updating ${fullName}'s profile` : 'Fill in the details to add a candidate to the pipeline'}</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 mr-2">
            <Progress value={completion} className="h-1.5 w-20" />
            <span className="text-[10px] text-muted-foreground font-medium">{completion}%</span>
          </div>
          <Button variant="outline" size="sm" asChild><Link to="/recruitment/candidates">Cancel</Link></Button>
          <Button size="sm" onClick={handleSave}><Save className="mr-2 h-3.5 w-3.5" />{isEdit ? 'Update' : 'Save'}</Button>
        </div>
      </div>

      <div className="flex gap-6">
        {/* ── Left: Sticky sidebar nav ── */}
        <div className="w-[180px] shrink-0 hidden lg:block">
          <div className="sticky top-4 space-y-1">
            {/* Live preview mini card */}
            {fullName && (
              <div className="rounded-lg border bg-gradient-to-br from-primary/5 to-primary/10 p-3 mb-4">
                <div className="flex items-center gap-2 mb-2">
                  <Avatar size="sm" className="border border-background shadow-sm">
                    <AvatarFallback className="text-[10px] bg-primary/20 text-primary font-bold">{initials}</AvatarFallback>
                  </Avatar>
                  <div className="min-w-0">
                    <p className="text-xs font-semibold truncate">{fullName}</p>
                    <p className="text-[9px] text-muted-foreground truncate">{form.appliedFor || 'No title'}</p>
                  </div>
                </div>
                <div className="flex items-center gap-1.5">
                  <Progress value={completion} className="h-1 flex-1" />
                  <span className="text-[9px] text-muted-foreground">{completion}%</span>
                </div>
              </div>
            )}

            {/* Nav links */}
            {NAV_ITEMS.map(({ id, label, icon: Icon }) => (
              <button key={id} onClick={() => scrollTo(id)}
                className={cn('flex items-center gap-2 w-full rounded-md px-3 py-2 text-xs font-medium transition-colors text-left',
                  activeSection === id ? 'bg-primary/10 text-primary' : 'text-muted-foreground hover:text-foreground hover:bg-muted')}>
                <Icon className="h-3.5 w-3.5 shrink-0" />
                {label}
              </button>
            ))}

            <Separator className="my-3" />

            <Button size="sm" className="w-full text-xs" onClick={handleSave}><Save className="mr-2 h-3.5 w-3.5" />{isEdit ? 'Update' : 'Save'}</Button>
          </div>
        </div>

        {/* ── Right: Form sections ── */}
        <div className="flex-1 space-y-5">

          {/* Basic Information */}
          <Section id="basic" icon={User} title="Basic Information" desc="Personal contact details">
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <Field label="First Name" required error={errors.firstName}>
                  <Input value={form.firstName} onChange={(e) => u({ firstName: e.target.value })} placeholder="First name"
                    className={cn(errors.firstName && 'border-destructive focus-visible:ring-destructive')} />
                </Field>
                <Field label="Last Name" error={errors.lastName}>
                  <Input value={form.lastName} onChange={(e) => u({ lastName: e.target.value })} placeholder="Last name"
                    className={cn(errors.lastName && 'border-destructive focus-visible:ring-destructive')} />
                </Field>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <Field label="Email" required error={errors.email}>
                  <Input type="email" value={form.email} onChange={(e) => u({ email: e.target.value })} placeholder="candidate@email.com"
                    className={cn(errors.email && 'border-destructive focus-visible:ring-destructive')} />
                </Field>
                <Field label="Phone" error={errors.phone}>
                  <Input type="tel" value={form.phone} onChange={(e) => { const v = e.target.value.replace(/[^0-9+\-\s()]/g, ''); u({ phone: v }) }} placeholder="+91 XXXXX XXXXX" maxLength={15}
                    className={cn(errors.phone && 'border-destructive focus-visible:ring-destructive')} />
                </Field>
              </div>
              <div className="grid grid-cols-3 gap-4">
                <Field label="Gender">
                  <Select key={`gender-${form.gender}`} value={form.gender} onValueChange={(v) => u({ gender: v })}>
                    <SelectTrigger><SelectValue placeholder="Select" /></SelectTrigger>
                    <SelectContent><SelectItem value="Male">Male</SelectItem><SelectItem value="Female">Female</SelectItem><SelectItem value="Other">Other</SelectItem></SelectContent>
                  </Select>
                </Field>
                <Field label="Team">
                  <Select key={`team-${form.teamId}-${employeeLookups?.teams?.length}`} value={form.teamId} onValueChange={(v) => u({ teamId: v })}>
                    <SelectTrigger><SelectValue placeholder="Select team" /></SelectTrigger>
                    <SelectContent>{employeeLookups?.teams?.map((t: any) => <SelectItem key={t.id} value={String(t.id)}>{t.name}</SelectItem>)}</SelectContent>
                  </Select>
                </Field>
                <Field label="Date of Birth">
                  <DatePicker
                    value={form.dob ? new Date(form.dob) : undefined}
                    onValueChange={(d) => u({ dob: d ? `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}` : '' })}
                    placeholder="Select date"
                    maxDate={new Date()}
                    captionLayout="dropdown"
                    startMonth={new Date(1940, 0)}
                    endMonth={new Date()}
                  />
                </Field>
              </div>
              <Field label="Address"><Input value={form.address1} onChange={(e) => u({ address1: e.target.value })} placeholder="Street address, Building, Floor" /></Field>
              <div className="grid grid-cols-4 gap-4">
                <Field label={isLoadingZip ? "Zipcode (Loading...)" : "Zipcode"}>
                  <Input
                    value={form.zipcode}
                    onChange={(e) => {
                      const v = e.target.value.replace(/[^a-zA-Z0-9\s-]/g, '');
                      u({ zipcode: v });
                    }}
                    onBlur={(e) => handleZipcodeLookup(e.target.value)}
                    placeholder="Zipcode"
                    maxLength={10}
                  />
                </Field>
                <Field label="City"><Input value={form.city} onChange={(e) => u({ city: e.target.value })} placeholder="City" /></Field>
                <Field label="State"><Input value={form.state} onChange={(e) => u({ state: e.target.value })} placeholder="State" /></Field>
                <Field label="Country"><Input value={form.country} onChange={(e) => u({ country: e.target.value })} placeholder="Country" /></Field>
              </div>
            </div>
          </Section>

          {/* Professional Details */}
          <Section id="professional" icon={Briefcase} title="Work Experience" desc="Add all relevant positions for resume building">
            <div className="space-y-4">
              {form.experiences.map((exp, i) => (
                <div key={exp.id} className="rounded-lg border p-4 space-y-3 relative group">
                  <div className="flex items-center justify-between">
                    <p className="text-xs font-semibold text-muted-foreground">Experience {i + 1}</p>
                    <Button variant="ghost" size="icon" className="h-7 w-7 text-destructive hover:bg-destructive/10 hover:text-destructive shrink-0"
                      onClick={() => u({ experiences: form.experiences.filter((_, j) => j !== i) })}
                      title="Delete Experience">
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <Field label="Job Title"><Input value={exp.title} onChange={(e) => { const n = [...form.experiences]; n[i] = { ...exp, title: e.target.value }; u({ experiences: n }) }} placeholder="e.g., Senior Designer" /></Field>
                    <Field label="Company"><Input value={exp.company} onChange={(e) => { const n = [...form.experiences]; n[i] = { ...exp, company: e.target.value }; u({ experiences: n }) }} placeholder="Company name" /></Field>
                  </div>
                  <div className="grid grid-cols-3 gap-3">
                    <Field label="From"><DatePicker value={exp.from ? new Date(exp.from) : undefined} onValueChange={(d) => { const n = [...form.experiences]; n[i] = { ...exp, from: d ? `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}` : '' }; u({ experiences: n }) }} placeholder="Start date" formatStr="dd MMM yyyy" maxDate={new Date()} /></Field>
                    <Field label="To"><DatePicker value={exp.to ? new Date(exp.to) : undefined} onValueChange={(d) => { const n = [...form.experiences]; n[i] = { ...exp, to: d ? `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}` : '' }; u({ experiences: n }) }} placeholder="End date" formatStr="dd MMM yyyy" disabled={exp.current} maxDate={new Date()} /></Field>
                    <div className="flex items-end pb-1"><label className="flex items-center gap-1.5 text-xs"><input type="checkbox" checked={exp.current} onChange={(e) => { const n = [...form.experiences]; n[i] = { ...exp, current: e.target.checked, to: '' }; u({ experiences: n }) }} className="rounded" />Current</label></div>
                  </div>
                  <Field label="Description"><Textarea value={exp.description} onChange={(e) => { const n = [...form.experiences]; n[i] = { ...exp, description: e.target.value }; u({ experiences: n }) }} placeholder="Key responsibilities and achievements..." rows={2} /></Field>
                </div>
              ))}
              <Button variant="outline" size="sm" className="w-full" onClick={() => u({ experiences: [...form.experiences, { id: `e${Date.now()}`, title: '', company: '', from: '', to: '', current: false, description: '' }] })}>
                <Plus className="mr-2 h-3.5 w-3.5" />Add Experience
              </Button>

              <Separator />

              <div className="grid grid-cols-2 gap-4">
                <Field label="Expected Salary" error={errors.expectedSalary}>
                  <Input value={form.expectedSalary} onChange={(e) => u({ expectedSalary: e.target.value })} placeholder="e.g., ₹18L"
                    className={cn(errors.expectedSalary && 'border-destructive focus-visible:ring-destructive')} />
                </Field>
                <Field label="Current Salary" error={errors.currentSalary}>
                  <Input value={form.currentSalary} onChange={(e) => u({ currentSalary: e.target.value })} placeholder="e.g., ₹15L"
                    className={cn(errors.currentSalary && 'border-destructive focus-visible:ring-destructive')} />
                </Field>
              </div>
              <Field label="Notice Period">
                <Select value={form.noticePeriod} onValueChange={(v) => u({ noticePeriod: v })}>
                  <SelectTrigger><SelectValue placeholder="Select notice period" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="0">Immediate</SelectItem>
                    <SelectItem value="15">2 Weeks</SelectItem>
                    <SelectItem value="30">1 Month</SelectItem>
                    <SelectItem value="60">2 Months</SelectItem>
                    <SelectItem value="90">3 Months</SelectItem>
                  </SelectContent>
                </Select>
              </Field>
              <Field label="Skills">
                <TagInput value={form.skills} onChange={(v) => u({ skills: v })} placeholder="Type a skill and press Enter..."
                  suggestions={['React', 'TypeScript', 'Figma', 'Node.js', 'Python', 'SQL', 'AWS', 'Docker', 'Communication', 'Leadership', 'Design Thinking', 'Product Strategy', 'Agile']} />
              </Field>
            </div>
          </Section>

          {/* Resume & Links */}
          <Section id="resume" icon={FileText} title="Resume & Links" desc="Documents and social profiles">
            <div className="space-y-4">
              <Field label="Resume / CV">
                <FileUpload 
                  variant="dropzone" 
                  accept=".pdf,.doc,.docx,.txt,.rtf,.png,.jpg,.jpeg,.html,.htm,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document,text/html" 
                  maxSize={5 * 1024 * 1024} 
                  placeholder={form.resumeUrl ? `Current Resume: ${form.resumeUrl.split('/').pop()}` : "Drop resume here or click to browse (PDF, DOC, HTML up to 5MB)"}
                  onChange={(files) => {
                    if (files && files.length > 0) {
                      u({ resumeUrl: files[0].name })
                    } else {
                      u({ resumeUrl: '' })
                    }
                  }}
                />
                 {form.resumeUrl && (
                  <p className="text-xs text-muted-foreground mt-1 flex items-center gap-1">
                    <FileText className="h-3.5 w-3.5 text-primary shrink-0" />
                    Current File: <a href={form.resumeUrl.startsWith('http') ? form.resumeUrl : (form.resumeUrl.startsWith('/') ? form.resumeUrl : '/' + form.resumeUrl)} target="_blank" rel="noopener noreferrer" className="text-primary hover:underline font-medium truncate max-w-[300px]">{form.resumeUrl.split('/').pop()}</a>
                  </p>
                )}
              </Field>
              <div className="grid grid-cols-2 gap-4">
                <Field label="LinkedIn"><Input value={form.linkedin} onChange={(e) => u({ linkedin: e.target.value })} placeholder="linkedin.com/in/..." /></Field>
                <Field label="Portfolio"><Input value={form.portfolio} onChange={(e) => u({ portfolio: e.target.value })} placeholder="portfolio URL" /></Field>
              </div>
              <Field label="Notes"><Textarea value={form.notes} onChange={(e) => u({ notes: e.target.value })} placeholder="Any internal notes about this candidate..." rows={3} /></Field>
            </div>
          </Section>

          {/* Application Details */}
          <Section id="application" icon={Star} title="Application Details" desc="Job and sourcing information">
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <Field label="Applying For" required error={errors.appliedFor}>
                  <Select key={`job-${form.appliedFor}-${activeJobs.length}`} value={form.appliedFor} onValueChange={(v) => u({ appliedFor: v })}>
                    <SelectTrigger className={cn(errors.appliedFor && 'border-destructive', 'w-full')}>
                      <SelectValue placeholder={loadingJobs ? "Loading jobs..." : "Select job"} />
                    </SelectTrigger>
                    <SelectContent>
                      {activeJobs.map(job => (
                        <SelectItem key={job.jobId} value={String(job.jobId)}>
                          {job.jobTitle} {job.department ? `(${job.department})` : ''}
                        </SelectItem>
                      ))}
                      {activeJobs.length === 0 && !loadingJobs && (
                        <div className="p-2 text-sm text-muted-foreground text-center">
                          {jobsError ? "Failed to load jobs" : "No active jobs"}
                        </div>
                      )}
                    </SelectContent>
                  </Select>
                </Field>
                <Field label="Source" required error={errors.source}>
                  <Select key={`source-${form.source}`} value={form.source} onValueChange={(v) => u({ source: v })}>
                    <SelectTrigger className={cn(errors.source && 'border-destructive')}><SelectValue placeholder="How did they apply?" /></SelectTrigger>
                    <SelectContent><SelectItem value="job-board">Job Board</SelectItem><SelectItem value="referral">Referral</SelectItem><SelectItem value="linkedin">LinkedIn</SelectItem><SelectItem value="career-page">Career Page</SelectItem><SelectItem value="agency">Agency</SelectItem><SelectItem value="walk-in">Walk-in</SelectItem></SelectContent>
                  </Select>
                </Field>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <Field label="Referred By"><Input value={form.referredBy} onChange={(e) => u({ referredBy: e.target.value })} placeholder="Referrer name" /></Field>
                <Field label="Agency"><Input value={form.agency} onChange={(e) => u({ agency: e.target.value })} placeholder="Agency name" /></Field>
              </div>
              <Field label="Tags">
                <TagInput value={form.tags} onChange={(v) => u({ tags: v })} variant="secondary" placeholder="Add tags..." suggestions={['strong', 'referral', 'urgent', 'top-pick', 'culture-fit']} />
              </Field>
            </div>
          </Section>

          {/* Education */}
          <Section id="education" icon={GraduationCap} title="Education" desc="Add all degrees and certifications for resume building">
            <div className="space-y-4">
              {form.educations.map((edu, i) => (
                <div key={edu.id} className="rounded-lg border p-4 space-y-3 relative group">
                  <div className="flex items-center justify-between">
                    <p className="text-xs font-semibold text-muted-foreground">Education {i + 1}</p>
                    <Button variant="ghost" size="icon" className="h-7 w-7 text-destructive hover:bg-destructive/10 hover:text-destructive shrink-0"
                      onClick={() => u({ educations: form.educations.filter((_, j) => j !== i) })}
                      title="Delete Education">
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                  <Field label="Degree">
                    <Select value={edu.degree} onValueChange={(v) => { const n = [...form.educations]; n[i] = { ...edu, degree: v }; u({ educations: n }) }}>
                      <SelectTrigger><SelectValue placeholder="Select degree" /></SelectTrigger>
                      <SelectContent><SelectItem value="high-school">High School</SelectItem><SelectItem value="diploma">Diploma</SelectItem><SelectItem value="bachelor">Bachelor's</SelectItem><SelectItem value="master">Master's</SelectItem><SelectItem value="phd">PhD</SelectItem><SelectItem value="certification">Certification</SelectItem></SelectContent>
                    </Select>
                  </Field>
                  <div className="grid grid-cols-2 gap-3">
                    <Field label="Field of Study"><Input value={edu.field} onChange={(e) => { const n = [...form.educations]; n[i] = { ...edu, field: e.target.value }; u({ educations: n }) }} placeholder="e.g., Computer Science" /></Field>
                    <Field label="Institution"><Input value={edu.institution} onChange={(e) => { const n = [...form.educations]; n[i] = { ...edu, institution: e.target.value }; u({ educations: n }) }} placeholder="University name" /></Field>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <Field label="From"><Input value={edu.from} onChange={(e) => { const n = [...form.educations]; n[i] = { ...edu, from: e.target.value }; u({ educations: n }) }} placeholder="e.g., 2016" /></Field>
                    <Field label="To"><Input value={edu.to} onChange={(e) => { const n = [...form.educations]; n[i] = { ...edu, to: e.target.value }; u({ educations: n }) }} placeholder="e.g., 2020" /></Field>
                  </div>
                </div>
              ))}
              <Button variant="outline" size="sm" className="w-full" onClick={() => u({ educations: [...form.educations, { id: `ed${Date.now()}`, degree: '', field: '', institution: '', from: '', to: '' }] })}>
                <Plus className="mr-2 h-3.5 w-3.5" />Add Education
              </Button>
            </div>
          </Section>

          {/* Bottom actions */}
          <div className="flex items-center justify-between pt-2 pb-8">
            <Button variant="outline" asChild><Link to="/recruitment/candidates">Cancel</Link></Button>
            <div className="flex gap-2">
              <Button variant="outline" onClick={() => { toast.info('Saved as draft'); navigate('/recruitment/candidates') }}>Save as Draft</Button>
              <Button onClick={handleSave}>
                {isEdit ? <><CheckCircle2 className="mr-2 h-4 w-4" />Update Candidate</> : <><Save className="mr-2 h-4 w-4" />Save Candidate</>}
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
