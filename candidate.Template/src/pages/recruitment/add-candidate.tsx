import { useState, useEffect } from 'react'
import { Card, CardContent } from '@/components/ui/card'
import { RichEditor } from '@/components/ui/rich-editor'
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
  AlertCircle, Plus, Loader2, Camera, X, Download, Trash2
} from 'lucide-react'
import { Link, useParams, useNavigate } from 'react-router-dom'
import { toast } from 'sonner'
import { cn } from '@/lib/utils'
import { candidateService } from '@/operation/api/candidateService'
import apiClient from '@/operation/api/apiClient'
import jobService from '@/operation/api/jobService'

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
  const [activeJobs, setActiveJobs] = useState<any[]>([])
  const [loadingJobs, setLoadingJobs] = useState(false)
  const [jobsError, setJobsError] = useState(false)

  const [profileImagePreview, setProfileImagePreview] = useState<string | null>(null)
  const [imageError, setImageError] = useState<string | null>(null)
  const [hasImageError, setHasImageError] = useState(false)

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    const allowedTypes = ["image/jpeg", "image/png", "image/webp"]
    if (!allowedTypes.includes(file.type)) {
      setImageError("Only JPG, PNG, WEBP files are allowed")
      return
    }
    if (file.size > 2 * 1024 * 1024) {
      setImageError("Image size must be under 2MB")
      return
    }

    setImageError(null)
    setHasImageError(false)
    const reader = new FileReader()
    reader.onload = () => {
      const result = reader.result as string
      setProfileImagePreview(result)
      u({ profileImageUrl: result })
    }
    reader.readAsDataURL(file)
  }

  const handleRemoveImage = () => {
    setProfileImagePreview(null)
    setImageError(null)
    setHasImageError(false)
    u({ profileImageUrl: '' })
  }

  const handleResumeChange = async (files: File[]) => {
    if (files && files.length > 0) {
      const file = files[0];
      toast.info('Uploading resume...', { id: 'upload-resume' });
      const url = await candidateService.uploadResume(file);
      if (url) {
        u({ resumeUrl: url });
        toast.success('Resume uploaded successfully', { id: 'upload-resume' });
      } else {
        toast.error('Failed to upload resume', { id: 'upload-resume' });
      }
    }
  }

  const [form, setForm] = useState({
    candidateId: 0,
    firstName: '', lastName: '',
    email: '', phone: '',
    gender: '', dob: '',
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
    experiences: [{ id: `e${Date.now()}`, title: '', company: '', from: '', to: '', current: false, description: '' }] as ExperienceEntry[],
    educations: [{ id: `ed${Date.now()}`, degree: '', field: '', institution: '', from: '', to: '' }] as EducationEntry[],
    resumeUrl: '', profileImageUrl: '',
  })

  useEffect(() => {
    fetchActiveJobs()
    if (isEdit && id) {
      fetchCandidate()
    }
  }, [id])

  const fetchActiveJobs = async () => {
    setLoadingJobs(true)
    setJobsError(false)
    try {
      const res = await jobService.getAll()
      if (res.success && res.data) {
        const active = res.data.filter(j => j.status && j.status.toLowerCase() !== 'closed' && j.status.toLowerCase() !== 'draft')
        setActiveJobs(active)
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
          dob: d.dateOfBirth ? d.dateOfBirth.split('T')[0] : '',
          address1: d.address || '',
          zipcode: d.zipCode || '',
          city: d.city || '',
          state: d.state || '',
          country: d.country || '',
          expectedSalary: d.expectedSalary?.toString() || '',
          currentSalary: d.currentSalary?.toString() || '',
          noticePeriod: d.noticePeriod?.toString() || '',
          skills: d.skills || [],
          linkedin: d.linkedInUrl || '',
          portfolio: d.portfolioUrl || '',
          notes: d.aboutInfo || '',
          appliedFor: d.jobId?.toString() || '',
          source: d.source || '',
          referredBy: d.referredBy || '',
          agency: d.agencyName || '',
          tags: d.tags ? d.tags.split(',') : [],
          experiences: d.experience?.length ? d.experience.map((e: any) => ({
            id: e.experienceId.toString(),
            title: e.jobTitle,
            company: e.company,
            from: e.fromDate?.substring(0, 7) || '',
            to: e.toDate?.substring(0, 7) || '',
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
          resumeUrl: d.resumeUrl || '',
          profileImageUrl: (d as any).profileImage || '',
        })
        if ((d as any).profileImage) {
          setProfileImagePreview((d as any).profileImage)
        }
      }
    } catch (error) {
      toast.error("Failed to fetch candidate details")
    } finally {
      setLoading(false)
    }
  }

  const [errors, setErrors] = useState<Record<string, string>>({})
  const [activeSection, setActiveSection] = useState('basic')
  const u = (patch: Partial<typeof form>) => { setForm((p) => ({ ...p, ...patch })); setErrors({}) }

  const fullName = `${form.firstName} ${form.lastName}`.trim()
  const initials = `${form.firstName?.[0] || ''}${form.lastName?.[0] || ''}`.toUpperCase()

  // Completion percentage
  const filledCount = [form.firstName, form.lastName, form.email, form.phone, form.firstName ? 'y' : '', form.experiences[0]?.title, form.appliedFor, form.source, form.skills.length > 0 ? 'y' : ''].filter(Boolean).length
  const completion = Math.round((filledCount / 9) * 100)

  const validate = () => {
    const e: Record<string, string> = {}
    if (!form.firstName) e.firstName = 'First name is required'
    if (!form.email) e.email = 'Email is required'
    if (form.email && !/\S+@\S+\.\S+/.test(form.email)) e.email = 'Invalid email format'
    if (!form.phone) e.phone = 'Phone number is required'
    if (!form.resumeUrl) e.resumeUrl = 'Resume / CV is required'
    if (!form.appliedFor) e.appliedFor = 'Please select a job'
    // if (!form.source) e.source = 'Please select a source'
    setErrors(e)
    return Object.keys(e).length === 0
  }

  const handleSave = async () => {
    if (!validate()) { toast.error('Please fix the errors before saving'); return }
    
    try {
      const payload = {
        candidateId: isEdit ? form.candidateId : 0,
        firstName: form.firstName,
        lastName: form.lastName,
        email: form.email,
        phone: form.phone,
        gender: form.gender,
        dateOfBirth: form.dob || null,
        address: form.address1,
        city: form.city,
        state: form.state,
        country: form.country,
        zipCode: form.zipcode,
        expectedSalary: form.expectedSalary ? parseFloat(form.expectedSalary.replace(/[^0-9.]/g, '')) : null,
        currentSalary: form.currentSalary ? parseFloat(form.currentSalary.replace(/[^0-9.]/g, '')) : null,
        noticePeriod: form.noticePeriod,
        linkedIn: form.linkedin,
        portfolioUrl: form.portfolio,
        notes: form.notes,
        jobId: form.appliedFor ? parseInt(form.appliedFor) : null,
        sourceFrom: form.source,
        referredBy: form.referredBy,
        agencyName: form.agency,
        skills: form.skills.join(','),
        tags: form.tags.join(','),
        experience: form.experiences.filter(e => e.title && e.company).map(e => ({
          experienceId: isEdit ? parseInt(e.id) || 0 : 0,
          jobTitle: e.title,
          company: e.company,
          fromDate: e.from ? new Date(e.from) : null,
          toDate: e.to ? new Date(e.to) : null,
          isCurrent: e.current,
          description: e.description
        })),
        education: form.educations.filter(e => e.degree && e.institution).map(e => ({
          educationId: isEdit ? parseInt(e.id) || 0 : 0,
          degree: e.degree,
          fieldOfStudy: e.field,
          institutionName: e.institution,
          startDate: e.from ? new Date(e.from) : null,
          endDate: e.to ? new Date(e.to) : null
        })),
        resumeUrl: form.resumeUrl,
        profileImage: form.profileImageUrl,
        userActionBy: 'Admin'
      }
      
      // @ts-ignore
      const res = await (candidateService as any).save(payload)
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
                    {profileImagePreview ? (
                      <img src={profileImagePreview} alt={fullName} className="w-full h-full object-cover rounded-full" />
                    ) : (
                      <AvatarFallback className="text-[10px] bg-primary/20 text-primary font-bold">{initials}</AvatarFallback>
                    )}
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
          {/* Profile Image Circular Uploader */}
          <div className="flex flex-col items-center justify-center p-4 rounded-lg border bg-card text-card-foreground shadow-sm mb-5">
            <div style={{ position: "relative", width: 80, height: 80 }} className="group">
              {profileImagePreview && !hasImageError ? (
                <img
                  src={profileImagePreview}
                  alt="Profile"
                  style={{ width: 80, height: 80, borderRadius: "50%", objectFit: "cover" }}
                  className="border border-border"
                  onError={() => {
                    setHasImageError(true);
                  }}
                />
              ) : (
                <div style={{
                  width: 80, height: 80, borderRadius: "50%",
                  background: "#E6F1FB", display: "flex",
                  alignItems: "center", justifyContent: "center",
                  fontSize: 24, fontWeight: 500, color: "#0C447C"
                }} className="border border-[#BCD2EE] flex items-center justify-center">
                  {initials || <User className="h-8 w-8 text-[#0C447C]" />}
                </div>
              )}
              <label style={{
                position: "absolute", bottom: 0, right: 0,
                background: "#185FA5", borderRadius: "50%",
                width: 24, height: 24, display: "flex",
                alignItems: "center", justifyContent: "center",
                cursor: "pointer"
              }} className="hover:bg-[#124b82] transition-colors shadow-md flex items-center justify-center">
                <Camera className="h-3.5 w-3.5 text-white" />
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  style={{ display: "none" }}
                  onChange={handleImageChange}
                />
              </label>
              {profileImagePreview && (
                <button onClick={handleRemoveImage} style={{
                  position: "absolute", top: 0, right: 0,
                  background: "#E24B4A", border: "none",
                  borderRadius: "50%", width: 20, height: 20,
                  cursor: "pointer", display: "flex",
                  alignItems: "center", justifyContent: "center"
                }} className="hover:bg-[#c93b3a] transition-colors shadow-md flex items-center justify-center">
                  <X className="h-3 w-3 text-white" />
                </button>
              )}
            </div>
            {imageError && <p className="text-[10px] text-destructive text-center mt-2 font-medium">{imageError}</p>}
          </div>

          {/* Basic Information */}
          <Section id="basic" icon={User} title="Basic Information" desc="Personal contact details">
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <Field label="First Name" required error={errors.firstName}>
                  <Input value={form.firstName} onChange={(e) => u({ firstName: e.target.value })} placeholder="First name"
                    className={cn(errors.firstName && 'border-destructive focus-visible:ring-destructive')} />
                </Field>
                <Field label="Last Name"><Input value={form.lastName} onChange={(e) => u({ lastName: e.target.value })} placeholder="Last name" /></Field>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <Field label="Email" required error={errors.email}>
                  <Input type="email" value={form.email} onChange={(e) => u({ email: e.target.value })} placeholder="candidate@email.com"
                    className={cn(errors.email && 'border-destructive focus-visible:ring-destructive')} />
                </Field>
                <Field label="Phone"><Input type="tel" value={form.phone} onChange={(e) => { const v = e.target.value.replace(/[^0-9+\-\s()]/g, ''); u({ phone: v }) }} placeholder="+91 XXXXX XXXXX" maxLength={15} /></Field>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <Field label="Gender">
                  <Select value={form.gender} onValueChange={(v) => u({ gender: v })}>
                    <SelectTrigger><SelectValue placeholder="Select" /></SelectTrigger>
                    <SelectContent><SelectItem value="Male">Male</SelectItem><SelectItem value="Female">Female</SelectItem><SelectItem value="Other">Other</SelectItem></SelectContent>
                  </Select>
                </Field>
                <Field label="Date of Birth">
                  <DatePicker value={form.dob ? new Date(form.dob) : undefined} onValueChange={(d) => u({ dob: d ? `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}` : '' })} placeholder="Select date" formatStr="dd MMM yyyy" maxDate={new Date()} captionLayout="dropdown" fromYear={1950} toYear={new Date().getFullYear()} />
                </Field>
              </div>
              <Field label="Address"><Input value={form.address1} onChange={(e) => u({ address1: e.target.value })} placeholder="Street address, Building, Floor" /></Field>
              <div className="grid grid-cols-4 gap-4">
                <Field label="Zipcode"><Input value={form.zipcode} onChange={(e) => { const v = e.target.value.replace(/[^a-zA-Z0-9\s-]/g, ''); u({ zipcode: v }) }} placeholder="Zipcode" maxLength={10} /></Field>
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
                    {form.experiences.length > 1 && (
                      <Button variant="ghost" size="icon-sm" className="opacity-0 group-hover:opacity-100 h-6 w-6"
                        onClick={() => u({ experiences: form.experiences.filter((_, j) => j !== i) })}>
                        <AlertCircle className="h-3 w-3 text-destructive" />
                      </Button>
                    )}
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <Field label="Job Title"><Input value={exp.title} onChange={(e) => { const n = [...form.experiences]; n[i] = { ...exp, title: e.target.value }; u({ experiences: n }) }} placeholder="e.g., Senior Designer" /></Field>
                    <Field label="Company"><Input value={exp.company} onChange={(e) => { const n = [...form.experiences]; n[i] = { ...exp, company: e.target.value }; u({ experiences: n }) }} placeholder="Company name" /></Field>
                  </div>
                  <div className="grid grid-cols-3 gap-3">
                    <Field label="From"><DatePicker value={exp.from ? new Date(exp.from) : undefined} onValueChange={(d) => { const n = [...form.experiences]; n[i] = { ...exp, from: d ? `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}` : '' }; u({ experiences: n }) }} placeholder="Start date" formatStr="MMM yyyy" /></Field>
                    <Field label="To"><DatePicker value={exp.to ? new Date(exp.to) : undefined} onValueChange={(d) => { const n = [...form.experiences]; n[i] = { ...exp, to: d ? `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}` : '' }; u({ experiences: n }) }} placeholder="End date" formatStr="MMM yyyy" disabled={exp.current} /></Field>
                    <div className="flex items-end pb-1"><label className="flex items-center gap-1.5 text-xs"><input type="checkbox" checked={exp.current} onChange={(e) => { const n = [...form.experiences]; n[i] = { ...exp, current: e.target.checked, to: '' }; u({ experiences: n }) }} className="rounded" />Current</label></div>
                  </div>
                  <Field label="Description"><RichEditor variant="rich" value={exp.description} onChange={(val) => { const n = [...form.experiences]; n[i] = { ...exp, description: val }; u({ experiences: n }) }} placeholder="Key responsibilities and achievements..." /></Field>
                </div>
              ))}
              <Button variant="outline" size="sm" className="w-full" onClick={() => u({ experiences: [...form.experiences, { id: `e${Date.now()}`, title: '', company: '', from: '', to: '', current: false, description: '' }] })}>
                <Plus className="mr-2 h-3.5 w-3.5" />Add Experience
              </Button>

              <Separator />

              <div className="grid grid-cols-2 gap-4">
                <Field label="Expected Salary"><Input value={form.expectedSalary} onChange={(e) => u({ expectedSalary: e.target.value })} placeholder="e.g., ₹18L" /></Field>
                <Field label="Current Salary"><Input value={form.currentSalary} onChange={(e) => u({ currentSalary: e.target.value })} placeholder="e.g., ₹15L" /></Field>
              </div>
              <Field label="Notice Period">
                <Select value={form.noticePeriod} onValueChange={(v) => u({ noticePeriod: v })}>
                  <SelectTrigger><SelectValue placeholder="Select notice period" /></SelectTrigger>
                  <SelectContent><SelectItem value="immediate">Immediate</SelectItem><SelectItem value="2w">2 Weeks</SelectItem><SelectItem value="1m">1 Month</SelectItem><SelectItem value="2m">2 Months</SelectItem><SelectItem value="3m">3 Months</SelectItem></SelectContent>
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
              <Field label="Resume / CV" required error={errors.resumeUrl}>
                {form.resumeUrl ? (
                  <div className="flex items-center gap-2 rounded-md border px-3 py-2 bg-muted/20 overflow-hidden">
                    <FileText className="h-4 w-4 text-primary shrink-0" />
                    <span className="text-sm font-medium flex-1 truncate min-w-0" title={form.resumeUrl}>{form.resumeUrl.split('/').pop()}</span>
                    <Button size="sm" variant="outline" className="shrink-0 whitespace-nowrap" onClick={(e) => { e.preventDefault(); candidateService.downloadResume(form.resumeUrl, fullName); }}>
                      <Download className="mr-1.5 h-3.5 w-3.5" /> Download
                    </Button>
                    <Button size="icon-sm" variant="ghost" className="shrink-0" onClick={() => u({ resumeUrl: '' })}>
                      <Trash2 className="h-4 w-4 text-destructive" />
                    </Button>
                  </div>
                ) : (
                  <FileUpload variant="dropzone" accept=".pdf,.doc,.docx,.txt,.rtf,.png,.jpg,.jpeg,.html,.htm,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document,text/html" maxSize={5 * 1024 * 1024} placeholder="Drop resume here or click to browse (PDF, DOC, HTML up to 5MB)" onChange={handleResumeChange} />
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
                  <Select value={form.appliedFor} onValueChange={(v) => u({ appliedFor: v })}>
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
                  <Select value={form.source} onValueChange={(v) => u({ source: v })}>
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
                    {form.educations.length > 1 && (
                      <Button variant="ghost" size="icon-sm" className="opacity-0 group-hover:opacity-100 h-6 w-6"
                        onClick={() => u({ educations: form.educations.filter((_, j) => j !== i) })}>
                        <AlertCircle className="h-3 w-3 text-destructive" />
                      </Button>
                    )}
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
