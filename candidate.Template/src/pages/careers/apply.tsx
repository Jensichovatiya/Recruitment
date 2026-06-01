import { useState, useEffect, useRef, useCallback } from 'react'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Checkbox } from '@/components/ui/checkbox'
import {
  Briefcase, ArrowLeft, CheckCircle2, MapPin, Clock, Loader2,
  Upload, X, FileText, AlertCircle, Building2, Users, Star,
  ChevronRight, Shield, Sparkles
} from 'lucide-react'
import { Link, useParams } from 'react-router-dom'
import { toast } from 'sonner'
import careerSiteService from '@/Recruitment.API/master/careerSiteService'
import formBuilderService from '@/Recruitment.API/master/formBuilderService'

/* ─── Types ──────────────────────────────────────────────────────────── */
interface FormField {
  id: string
  name: string
  type: string
  label: string
  placeholder?: string
  required?: boolean
  options?: string[]
  description?: string
  columns?: number
  defaultValue?: string
}

interface ResumeFile {
  file: File
  name: string
  size: number
  preview?: string
}

/* ─── Constants ──────────────────────────────────────────────────────── */
const RESUME_MAX_SIZE = 5 * 1024 * 1024 // 5MB
const ALLOWED_RESUME_TYPES = [
  'application/pdf',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'text/plain',
  'image/jpeg',
  'image/png',
  'image/jpg',
]
const ALLOWED_RESUME_EXTENSIONS = ['.pdf', '.doc', '.docx', '.txt', '.jpg', '.jpeg', '.png']

const BUTTON_TYPES = ['submit', 'reset', 'primary-btn', 'secondary-btn', 'danger-btn', 'button']

/* ─── Validation helpers ─────────────────────────────────────────────── */
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const PHONE_RE = /^\+?[\d\s\-().]{10,15}$/

function isEmailField(f: FormField): boolean {
  return f.type === 'email' || ['email', 'e-mail', 'mail'].some(k => f.id?.toLowerCase().includes(k) || f.name?.toLowerCase().includes(k) || f.label?.toLowerCase().includes(k))
}
function isPhoneField(f: FormField): boolean {
  return f.type === 'phone' || f.type === 'tel' || ['phone', 'mobile', 'contact'].some(k => f.id?.toLowerCase().includes(k) || f.name?.toLowerCase().includes(k) || f.label?.toLowerCase().includes(k))
}
function isFirstName(f: FormField): boolean {
  return ['first_name', 'firstname', 'first name'].some(k => f.name?.toLowerCase() === k || f.label?.toLowerCase() === k)
}
function isLastName(f: FormField): boolean {
  return ['last_name', 'lastname', 'last name'].some(k => f.name?.toLowerCase() === k || f.label?.toLowerCase() === k)
}

function validateField(f: FormField, value: string): string {
  const v = value?.trim() ?? ''
  if (f.required && !v) return `${f.label} is required`
  if (v) {
    if (isEmailField(f) && !EMAIL_RE.test(v)) return 'Please enter a valid email address'
    if (isPhoneField(f) && !PHONE_RE.test(v.replace(/[\s\-().]/g, ''))) return 'Please enter a valid phone number (min 10 digits)'
  }
  return ''
}

function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

/* ─── DynamicField component ─────────────────────────────────────────── */
function DynamicField({
  field, value, error, onChange, onBlur
}: {
  field: FormField
  value: string
  error?: string
  onChange: (val: string) => void
  onBlur: () => void
}) {
  const hasError = !!error
  const baseInput = `w-full rounded-xl border bg-background px-3 py-2.5 text-sm transition-all duration-150
    focus:outline-none focus:ring-2 focus:ring-offset-1
    ${hasError ? 'border-red-400 focus:ring-red-400/40 bg-red-50/5' : 'border-border focus:ring-primary/30 focus:border-primary'}`

  const colSpan = field.columns === 6 ? 'col-span-1' : 'col-span-2'

  return (
    <div className={colSpan}>
      <label className={`block text-xs font-semibold mb-1.5 ${hasError ? 'text-red-500' : 'text-foreground/80'}`}>
        {field.label}
        {field.required && <span className="text-red-500 ml-0.5">*</span>}
      </label>

      {(field.type === 'text' || field.type === 'email' || field.type === 'phone' || field.type === 'tel' || field.type === 'url' || field.type === 'number') ? (
        <input
          type={field.type === 'phone' ? 'tel' : field.type}
          className={baseInput}
          placeholder={field.placeholder || ''}
          value={value}
          onChange={e => onChange(e.target.value)}
          onBlur={onBlur}
          autoComplete={isEmailField(field) ? 'email' : isPhoneField(field) ? 'tel' : undefined}
        />
      ) : field.type === 'textarea' ? (
        <textarea
          className={`${baseInput} resize-none`}
          placeholder={field.placeholder || ''}
          rows={4}
          value={value}
          onChange={e => onChange(e.target.value)}
          onBlur={onBlur}
        />
      ) : field.type === 'select' ? (
        <Select value={value} onValueChange={val => { onChange(val); onBlur() }}>
          <SelectTrigger className={`rounded-xl ${hasError ? 'border-red-400' : ''}`}>
            <SelectValue placeholder={field.placeholder || 'Select an option'} />
          </SelectTrigger>
          <SelectContent>
            {field.options?.map(opt => (
              <SelectItem key={opt} value={opt}>{opt}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      ) : field.type === 'checkbox' ? (
        <div className="flex items-center gap-2 mt-1">
          <Checkbox
            checked={value === 'true'}
            onCheckedChange={checked => { onChange(checked ? 'true' : 'false'); onBlur() }}
            className={hasError ? 'border-red-400' : ''}
          />
          <span className="text-sm text-muted-foreground">{field.placeholder}</span>
        </div>
      ) : field.type === 'radio' ? (
        <div className="flex flex-wrap gap-3 mt-1">
          {field.options?.map(opt => (
            <label key={opt} className="flex items-center gap-2 cursor-pointer">
              <input
                type="radio"
                name={field.id}
                value={opt}
                checked={value === opt}
                onChange={() => { onChange(opt); onBlur() }}
                className="accent-primary"
              />
              <span className="text-sm">{opt}</span>
            </label>
          ))}
        </div>
      ) : field.type === 'date' ? (
        <input
          type="date"
          className={baseInput}
          value={value}
          onChange={e => onChange(e.target.value)}
          onBlur={onBlur}
        />
      ) : (
        /* fallback */
        <input
          className={baseInput}
          placeholder={field.placeholder || ''}
          value={value}
          onChange={e => onChange(e.target.value)}
          onBlur={onBlur}
        />
      )}

      {hasError && (
        <p className="flex items-center gap-1 mt-1 text-[11px] font-medium text-red-500">
          <AlertCircle className="h-3 w-3 shrink-0" />{error}
        </p>
      )}
      {field.description && !hasError && (
        <p className="mt-1 text-[11px] text-muted-foreground">{field.description}</p>
      )}
    </div>
  )
}

/* ══════════════════════════════════════════════════════════════════════
   PAGE
══════════════════════════════════════════════════════════════════════ */
export default function ApplyPage() {
  const { id } = useParams<{ id: string }>()

  /* ── Data states ─────────────────────────────────────────────────── */
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [submitted, setSubmitted] = useState(false)
  const [job, setJob] = useState<any>(null)
  const [formFields, setFormFields] = useState<FormField[]>([])
  const [formId, setFormId] = useState<number | null>(null)

  /* ── Form values ─────────────────────────────────────────────────── */
  const [answers, setAnswers] = useState<Record<string, string>>({})
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [touched, setTouched] = useState<Record<string, boolean>>({})

  /* ── Resume ──────────────────────────────────────────────────────── */
  const [resumeFile, setResumeFile] = useState<ResumeFile | null>(null)
  const [resumeError, setResumeError] = useState('')
  const [isDragging, setIsDragging] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)

  /* ── Fixed extras ────────────────────────────────────────────────── */
  const [coverLetter, setCoverLetter] = useState('')
  const [hearAboutUs, setHearAboutUs] = useState('')
  const [termsAccepted, setTermsAccepted] = useState(false)
  const [termsError, setTermsError] = useState('')

  /* ── Load job + form ─────────────────────────────────────────────── */
  useEffect(() => {
    if (!id) return
    const jobId = parseInt(id)

    Promise.all([
      careerSiteService.getJobDetails(id),
      formBuilderService.loadForm(jobId),
    ]).then(([jobRes, formRes]) => {
      if (jobRes.success) setJob(jobRes.data)

      if (formRes.success && formRes.data) {
        try {
          const parsed = typeof formRes.data === 'string' ? JSON.parse(formRes.data) : formRes.data
          let rawFields: any[] = parsed.fields || (Array.isArray(parsed) ? parsed : [])
          // Filter button types + heading/divider (non-input)
          const filtered = rawFields.filter((f: any) =>
            !BUTTON_TYPES.includes(f.type) && f.type !== 'heading' && f.type !== 'divider' && f.type !== 'paragraph'
          )
          setFormFields(filtered)
          if (parsed.formId) setFormId(parsed.formId)
          // Init answers with defaultValue if provided
          const init: Record<string, string> = {}
          filtered.forEach((f: any) => { init[f.id] = f.defaultValue || '' })
          setAnswers(init)
        } catch (e) {
          console.error('Failed to parse form schema:', e)
        }
      }
    }).finally(() => setLoading(false))
  }, [id])

  /* ── Field change handler ────────────────────────────────────────── */
  const handleChange = useCallback((fieldId: string, value: string) => {
    setAnswers(prev => ({ ...prev, [fieldId]: value }))
    // Clear error on typing
    if (errors[fieldId]) {
      setErrors(prev => { const c = { ...prev }; delete c[fieldId]; return c })
    }
  }, [errors])

  const handleBlur = useCallback((field: FormField) => {
    setTouched(prev => ({ ...prev, [field.id]: true }))
    const err = validateField(field, answers[field.id] || '')
    setErrors(prev => {
      const c = { ...prev }
      if (err) c[field.id] = err; else delete c[field.id]
      return c
    })
  }, [answers])

  /* ── Resume upload ───────────────────────────────────────────────── */
  const processResumeFile = (file: File) => {
    setResumeError('')
    const ext = '.' + file.name.split('.').pop()?.toLowerCase()
    if (!ALLOWED_RESUME_EXTENSIONS.includes(ext) && !ALLOWED_RESUME_TYPES.includes(file.type)) {
      setResumeError(`Invalid file format. Allowed: ${ALLOWED_RESUME_EXTENSIONS.join(', ')}`)
      return
    }
    if (file.size > RESUME_MAX_SIZE) {
      setResumeError(`File too large. Maximum size is ${formatFileSize(RESUME_MAX_SIZE)}`)
      return
    }
    setResumeFile({ file, name: file.name, size: file.size })
  }

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(false)
    const file = e.dataTransfer.files?.[0]
    if (file) processResumeFile(file)
  }

  /* ── Validate all on submit ──────────────────────────────────────── */
  const validate = (): boolean => {
    const newErrors: Record<string, string> = {}
    formFields.forEach(f => {
      const err = validateField(f, answers[f.id] || '')
      if (err) newErrors[f.id] = err
    })
    if (!resumeFile) newErrors['__resume'] = 'Please upload your resume / CV'
    if (!termsAccepted) newErrors['__terms'] = 'You must accept the terms to submit'

    setErrors(newErrors)
    // Mark all as touched
    const allTouched: Record<string, boolean> = {}
    formFields.forEach(f => { allTouched[f.id] = true })
    setTouched(allTouched)

    if (newErrors['__resume']) setResumeError(newErrors['__resume'])
    if (newErrors['__terms']) setTermsError(newErrors['__terms'])

    const fieldErrors = Object.keys(newErrors).filter(k => k !== '__resume' && k !== '__terms')
    return fieldErrors.length === 0 && !newErrors['__resume'] && !newErrors['__terms']
  }

  /* ── Extract key fields from dynamic answers ─────────────────────── */
  const extractField = (keywords: string[]): string => {
    const field = formFields.find(f =>
      keywords.some(kw =>
        f.name?.toLowerCase().includes(kw) ||
        f.label?.toLowerCase().includes(kw) ||
        f.id?.toLowerCase().includes(kw)
      )
    )
    return field ? (answers[field.id] || '') : ''
  }

  /* ── Submit ──────────────────────────────────────────────────────── */
  const handleSubmit = async () => {
    if (!validate()) {
      toast.error('Please fix the errors before submitting')
      return
    }

    setSubmitting(true)
    try {
      // Upload resume first if there's a file
      let resumeUrl = ''
      if (resumeFile) {
        const apiBase = import.meta.env.VITE_RECRUITMENT_API_URL || 'http://localhost:55462'
        const formData = new FormData()
        formData.append('file', resumeFile.file)
        try {
          const uploadRes = await fetch(`${apiBase}/api/CareerSite/upload-resume`, {
            method: 'POST',
            body: formData,
          })
          const uploadJson = await uploadRes.json()
          if (uploadJson.success && uploadJson.data) {
            resumeUrl = uploadJson.data
          } else {
            // Fallback: use filename (backend stores locally)
            resumeUrl = `/uploads/resumes/${resumeFile.name}`
          }
        } catch {
          resumeUrl = `/uploads/resumes/${resumeFile.name}`
        }
      }

      // Build answers array
      const answersPayload = formFields.map(f => ({
        key: f.id,
        name: f.name || f.id,
        label: f.label || '',
        type: f.type || 'text',
        value: answers[f.id] || '',
      }))

      if (coverLetter) {
        answersPayload.push({ key: 'cover_letter', name: 'cover_letter', label: 'Cover Letter', type: 'textarea', value: coverLetter })
      }
      if (hearAboutUs) {
        answersPayload.push({ key: 'hear_about_us', name: 'hear_about_us', label: 'How did you hear about us?', type: 'select', value: hearAboutUs })
      }

      const firstName = extractField(['first name', 'firstname', 'first_name']) || 'Applicant'
      const lastName = extractField(['last name', 'lastname', 'last_name']) || ''
      const email = extractField(['email', 'e-mail', 'mail']) || 'applicant@example.com'
      const phone = extractField(['phone', 'mobile', 'contact']) || ''
      const location = extractField(['location', 'city', 'address']) || ''
      const linkedIn = extractField(['linkedin']) || ''
      const portfolio = extractField(['portfolio', 'website']) || ''

      const expectedSalaryRaw = extractField(['expected salary', 'salary', 'ctc'])
      const expectedSalary = expectedSalaryRaw ? parseFloat(expectedSalaryRaw.replace(/[^0-9.]/g, '')) || 0 : 0
      const noticePeriod = extractField(['notice period', 'notice']) || ''

      const res = await careerSiteService.submitApplication({
        jobId: job.jobId || parseInt(id!),
        formId: formId || undefined,
        firstName,
        lastName,
        email,
        phone,
        currentLocation: location,
        linkedIn,
        portfolio,
        noticePeriod,
        expectedSalary,
        resumeUrl,
        answers: answersPayload,
      })

      if (res.success) {
        setSubmitted(true)
        window.scrollTo({ top: 0, behavior: 'smooth' })
      } else {
        toast.error(res.message || 'Submission failed. Please try again.')
      }
    } catch (err) {
      toast.error('An error occurred during submission. Please try again.')
    } finally {
      setSubmitting(false)
    }
  }

  /* ── isFormValid (for button disable hint) ───────────────────────── */
  const hasRequiredErrors = formFields.some(f => f.required && !(answers[f.id]?.trim()))

  /* ══════════════════════════════════════════════════════════════════
     RENDER: LOADING
  ══════════════════════════════════════════════════════════════════ */
  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-background to-muted/30 flex items-center justify-center">
        <div className="text-center space-y-4">
          <div className="relative mx-auto w-16 h-16">
            <div className="absolute inset-0 rounded-full bg-primary/20 animate-ping" />
            <div className="relative flex items-center justify-center w-16 h-16 rounded-full bg-primary/10">
              <Loader2 className="h-7 w-7 text-primary animate-spin" />
            </div>
          </div>
          <p className="text-sm text-muted-foreground font-medium">Loading application form…</p>
        </div>
      </div>
    )
  }

  /* ══════════════════════════════════════════════════════════════════
     RENDER: NOT FOUND
  ══════════════════════════════════════════════════════════════════ */
  if (!job) {
    return (
      <div className="min-h-screen bg-background flex flex-col items-center justify-center gap-4 px-6">
        <div className="h-16 w-16 rounded-2xl bg-muted flex items-center justify-center">
          <Briefcase className="h-8 w-8 text-muted-foreground" />
        </div>
        <h1 className="text-xl font-bold">Job not found</h1>
        <p className="text-muted-foreground text-sm">This job may no longer be available.</p>
        <Button asChild variant="outline">
          <Link to="/careers"><ArrowLeft className="mr-2 h-4 w-4" />Browse All Jobs</Link>
        </Button>
      </div>
    )
  }

  /* ══════════════════════════════════════════════════════════════════
     RENDER: SUCCESS
  ══════════════════════════════════════════════════════════════════ */
  if (submitted) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-background via-background to-green-50/20 dark:to-green-950/10 flex flex-col">
        <Header />
        <div className="flex-1 flex items-center justify-center p-6">
          <div className="text-center max-w-lg animate-in fade-in slide-in-from-bottom-4 duration-500">
            {/* Animated checkmark */}
            <div className="relative mx-auto mb-8 w-28 h-28">
              <div className="absolute inset-0 rounded-full bg-green-500/10 animate-ping animation-delay-200" />
              <div className="absolute inset-2 rounded-full bg-green-500/10 animate-ping animation-delay-400" />
              <div className="relative flex items-center justify-center w-28 h-28 rounded-full bg-gradient-to-br from-green-400 to-emerald-500 shadow-xl shadow-green-500/30">
                <CheckCircle2 className="h-14 w-14 text-white" strokeWidth={1.5} />
              </div>
            </div>

            <h1 className="text-3xl font-bold mb-3">Application Submitted! 🎉</h1>
            <p className="text-muted-foreground mb-2">
              Thank you for applying for{' '}
              <span className="font-semibold text-foreground">{job.jobTitle}</span>
            </p>
            <p className="text-sm text-muted-foreground mb-8 leading-relaxed">
              We've received your application and will review it shortly.
              Our team typically responds within 5–7 business days. 
              You can track your application status below.
            </p>

            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <Button variant="outline" asChild className="rounded-xl">
                <Link to="/careers">
                  <ArrowLeft className="mr-2 h-4 w-4" />Browse More Jobs
                </Link>
              </Button>
              <Button asChild className="rounded-xl shadow-lg shadow-primary/25">
                <Link to="/careers/my-applications">
                  <CheckCircle2 className="mr-2 h-4 w-4" />Track Application
                </Link>
              </Button>
            </div>
          </div>
        </div>
      </div>
    )
  }

  /* ══════════════════════════════════════════════════════════════════
     RENDER: FORM
  ══════════════════════════════════════════════════════════════════ */
  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-primary/5">
      <Header showBack id={id} />

      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-8 pb-16">
        {/* ── Job Banner ────────────────────────────────────────────── */}
        <div className="relative mb-8 rounded-2xl overflow-hidden border border-primary/15 bg-gradient-to-r from-primary/10 via-primary/5 to-transparent">
          <div className="absolute inset-0 bg-gradient-to-r from-primary/5 to-transparent" />
          <div className="relative p-5 flex items-center gap-4">
            <div className="h-14 w-14 rounded-xl bg-primary/15 border border-primary/20 flex items-center justify-center shrink-0">
              <Briefcase className="h-7 w-7 text-primary" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-xs text-primary font-semibold uppercase tracking-wide mb-0.5">Applying for</p>
              <h2 className="text-base font-bold truncate">{job.jobTitle}</h2>
              <div className="flex flex-wrap items-center gap-x-4 gap-y-1 mt-1.5 text-xs text-muted-foreground">
                {job.location && (
                  <span className="flex items-center gap-1"><MapPin className="h-3 w-3" />{job.location}</span>
                )}
                {job.employmentType && (
                  <span className="flex items-center gap-1"><Clock className="h-3 w-3" />{job.employmentType}</span>
                )}
                {job.department && (
                  <span className="flex items-center gap-1"><Building2 className="h-3 w-3" />{job.department}</span>
                )}
                {job.openings > 0 && (
                  <span className="flex items-center gap-1"><Users className="h-3 w-3" />{job.openings} openings</span>
                )}
              </div>
            </div>
            <Badge variant="outline" className="text-[10px] border-primary/30 text-primary bg-primary/5 shrink-0">
              Open
            </Badge>
          </div>
        </div>

        {/* ── Progress hint ─────────────────────────────────────────── */}
        <div className="flex items-center gap-2 mb-6">
          <div className="h-7 w-7 rounded-full bg-primary/10 flex items-center justify-center">
            <Sparkles className="h-3.5 w-3.5 text-primary" />
          </div>
          <h1 className="text-xl font-bold tracking-tight">Application Form</h1>
          {formFields.length > 0 && (
            <span className="ml-auto text-xs text-muted-foreground">
              {formFields.filter(f => f.required).length} required fields
            </span>
          )}
        </div>

        <div className="space-y-5">

          {/* ═══════════════════════════════════════════════════════════
              DYNAMIC FORM FIELDS
          ═══════════════════════════════════════════════════════════ */}
          {formFields.length > 0 ? (
            <Card className="rounded-2xl border shadow-sm overflow-hidden">
              <div className="h-1 bg-gradient-to-r from-primary via-primary/80 to-primary/40" />
              <CardContent className="p-6">
                <div className="flex items-center gap-2 mb-5">
                  <Star className="h-4 w-4 text-primary" />
                  <h3 className="text-sm font-semibold">Personal Information</h3>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  {formFields.map(field => (
                    <DynamicField
                      key={field.id}
                      field={field}
                      value={answers[field.id] || ''}
                      error={touched[field.id] ? errors[field.id] : undefined}
                      onChange={val => handleChange(field.id, val)}
                      onBlur={() => handleBlur(field)}
                    />
                  ))}
                </div>
              </CardContent>
            </Card>
          ) : (
            /* ── No form configured: show default fallback ─────────── */
            <Card className="rounded-2xl border shadow-sm overflow-hidden">
              <div className="h-1 bg-gradient-to-r from-primary via-primary/80 to-primary/40" />
              <CardContent className="p-6">
                <div className="flex items-center gap-2 mb-5">
                  <Star className="h-4 w-4 text-primary" />
                  <h3 className="text-sm font-semibold">Personal Information</h3>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <DefaultField label="First Name" required fieldKey="__first_name" answers={answers} errors={errors} touched={touched} setAnswers={setAnswers} setErrors={setErrors} setTouched={setTouched} />
                  <DefaultField label="Last Name" fieldKey="__last_name" answers={answers} errors={errors} touched={touched} setAnswers={setAnswers} setErrors={setErrors} setTouched={setTouched} />
                  <DefaultField label="Email Address" required type="email" fieldKey="__email" answers={answers} errors={errors} touched={touched} setAnswers={setAnswers} setErrors={setErrors} setTouched={setTouched} />
                  <DefaultField label="Phone Number" required type="tel" fieldKey="__phone" answers={answers} errors={errors} touched={touched} setAnswers={setAnswers} setErrors={setErrors} setTouched={setTouched} />
                  <div className="col-span-2">
                    <DefaultField label="Current Location" fieldKey="__location" placeholder="City, Country" answers={answers} errors={errors} touched={touched} setAnswers={setAnswers} setErrors={setErrors} setTouched={setTouched} />
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {/* ═══════════════════════════════════════════════════════════
              RESUME UPLOAD
          ═══════════════════════════════════════════════════════════ */}
          <Card className={`rounded-2xl border shadow-sm overflow-hidden transition-colors ${resumeError ? 'border-red-400' : ''}`}>
            <div className={`h-1 ${resumeError ? 'bg-red-400' : 'bg-gradient-to-r from-violet-500 via-violet-400 to-violet-300'}`} />
            <CardContent className="p-6 space-y-4">
              <div className="flex items-center gap-2">
                <FileText className={`h-4 w-4 ${resumeError ? 'text-red-500' : 'text-violet-500'}`} />
                <h3 className={`text-sm font-semibold ${resumeError ? 'text-red-500' : ''}`}>Resume &amp; Cover Letter</h3>
              </div>

              {/* Resume Upload Area */}
              <div className="space-y-1.5">
                <label className={`text-xs font-semibold ${resumeError ? 'text-red-500' : 'text-foreground/80'}`}>
                  Resume / CV <span className="text-red-500">*</span>
                </label>

                {resumeFile ? (
                  /* ── File selected ──────────────────────────────── */
                  <div className="flex items-center gap-3 p-4 rounded-xl border border-green-300 bg-green-50/10 dark:bg-green-950/10">
                    <div className="h-10 w-10 rounded-lg bg-green-100 dark:bg-green-900/30 flex items-center justify-center shrink-0">
                      <FileText className="h-5 w-5 text-green-600" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium truncate">{resumeFile.name}</p>
                      <p className="text-xs text-muted-foreground">{formatFileSize(resumeFile.size)}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="flex items-center gap-1 text-xs text-green-600 font-medium">
                        <CheckCircle2 className="h-3.5 w-3.5" />Ready
                      </div>
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        className="h-7 w-7 p-0 rounded-lg hover:bg-red-100 hover:text-red-600"
                        onClick={() => { setResumeFile(null); setResumeError('') }}
                      >
                        <X className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                ) : (
                  /* ── Drop zone ──────────────────────────────────── */
                  <div
                    className={`relative border-2 border-dashed rounded-xl p-8 text-center cursor-pointer transition-all duration-200
                      ${isDragging
                        ? 'border-primary bg-primary/5 scale-[1.01]'
                        : resumeError
                          ? 'border-red-400 bg-red-50/10 hover:border-red-400'
                          : 'border-border hover:border-primary/50 hover:bg-muted/30'
                      }`}
                    onClick={() => fileInputRef.current?.click()}
                    onDragOver={e => { e.preventDefault(); setIsDragging(true) }}
                    onDragLeave={() => setIsDragging(false)}
                    onDrop={handleDrop}
                  >
                    <input
                      ref={fileInputRef}
                      type="file"
                      className="hidden"
                      accept={ALLOWED_RESUME_EXTENSIONS.join(',')}
                      onChange={e => {
                        const file = e.target.files?.[0]
                        if (file) processResumeFile(file)
                        e.target.value = ''
                      }}
                    />
                    <div className={`mx-auto mb-3 h-12 w-12 rounded-xl flex items-center justify-center
                      ${resumeError ? 'bg-red-100 dark:bg-red-900/30' : 'bg-muted'}`}>
                      <Upload className={`h-6 w-6 ${resumeError ? 'text-red-500' : 'text-muted-foreground'}`} />
                    </div>
                    <p className={`text-sm font-semibold mb-1 ${resumeError ? 'text-red-700 dark:text-red-400' : ''}`}>
                      {isDragging ? 'Drop your resume here' : 'Upload your resume'}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      Drag &amp; drop or <span className="text-primary font-medium">browse</span>
                    </p>
                    <p className="text-[11px] text-muted-foreground/70 mt-2">
                      PDF, DOC, DOCX, TXT, JPG, PNG · Max {formatFileSize(RESUME_MAX_SIZE)}
                    </p>
                  </div>
                )}

                {resumeError && (
                  <p className="flex items-center gap-1 text-[11px] font-medium text-red-500">
                    <AlertCircle className="h-3 w-3 shrink-0" />{resumeError}
                  </p>
                )}
              </div>

              {/* Cover Letter */}
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-foreground/80">Cover Letter</label>
                <textarea
                  className="w-full rounded-xl border border-border bg-background px-3 py-2.5 text-sm
                    focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-all
                    resize-none placeholder:text-muted-foreground/60"
                  placeholder="Tell us why you're excited about this role and what makes you a great fit…"
                  rows={5}
                  value={coverLetter}
                  onChange={e => setCoverLetter(e.target.value)}
                />
              </div>
            </CardContent>
          </Card>

          {/* ═══════════════════════════════════════════════════════════
              ADDITIONAL INFORMATION
          ═══════════════════════════════════════════════════════════ */}
          <Card className="rounded-2xl border shadow-sm overflow-hidden">
            <div className="h-1 bg-gradient-to-r from-amber-500 via-amber-400 to-amber-300" />
            <CardContent className="p-6 space-y-4">
              <div className="flex items-center gap-2">
                <ChevronRight className="h-4 w-4 text-amber-500" />
                <h3 className="text-sm font-semibold">Additional Information</h3>
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-foreground/80">How did you hear about us?</label>
                <Select value={hearAboutUs} onValueChange={setHearAboutUs}>
                  <SelectTrigger className="rounded-xl">
                    <SelectValue placeholder="Select source" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="LinkedIn">LinkedIn</SelectItem>
                    <SelectItem value="Indeed">Indeed</SelectItem>
                    <SelectItem value="Naukri">Naukri</SelectItem>
                    <SelectItem value="Friend">Friend / Referral</SelectItem>
                    <SelectItem value="Company Website">Company Website</SelectItem>
                    <SelectItem value="Social Media">Social Media</SelectItem>
                    <SelectItem value="Job Fair">Job Fair</SelectItem>
                    <SelectItem value="Other">Other</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </CardContent>
          </Card>

          {/* ═══════════════════════════════════════════════════════════
              TERMS
          ═══════════════════════════════════════════════════════════ */}
          <div className={`rounded-xl border p-4 transition-colors ${termsError ? 'border-red-400 bg-red-50/5' : 'border-border bg-muted/20'}`}>
            <div className="flex items-start gap-3">
              <div className="mt-0.5">
                <Checkbox
                  id="terms"
                  checked={termsAccepted}
                  onCheckedChange={checked => {
                    setTermsAccepted(!!checked)
                    if (checked) setTermsError('')
                  }}
                  className={`${termsError ? 'border-red-500 data-[state=checked]:bg-red-500' : ''}`}
                />
              </div>
              <div>
                <label htmlFor="terms" className={`text-sm cursor-pointer leading-relaxed ${termsError ? 'text-red-600 dark:text-red-400' : 'text-foreground/80'}`}>
                  I confirm that all information provided is accurate and complete. I agree to the{' '}
                  <span className="text-primary underline cursor-pointer font-medium">Privacy Policy</span>{' '}
                  and{' '}
                  <span className="text-primary underline cursor-pointer font-medium">Terms of Service</span>.
                </label>
                {termsError && (
                  <p className="flex items-center gap-1 mt-1.5 text-[11px] font-medium text-red-500">
                    <Shield className="h-3 w-3 shrink-0" />{termsError}
                  </p>
                )}
              </div>
            </div>
          </div>

          {/* ═══════════════════════════════════════════════════════════
              ACTION BUTTONS
          ═══════════════════════════════════════════════════════════ */}
          <div className="flex gap-3 pt-2">
            <Button
              variant="outline"
              className="flex-1 rounded-xl h-11"
              asChild
              disabled={submitting}
            >
              <Link to={`/careers/jobs/${id}`}>
                <ArrowLeft className="mr-2 h-4 w-4" />Back to Job
              </Link>
            </Button>
            <Button
              className="flex-1 h-11 rounded-xl font-semibold shadow-lg shadow-primary/25 relative overflow-hidden group"
              onClick={handleSubmit}
              disabled={submitting}
            >
              <span className="absolute inset-0 bg-white/10 opacity-0 group-hover:opacity-100 transition-opacity" />
              {submitting ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />Submitting…
                </>
              ) : (
                <>
                  <CheckCircle2 className="mr-2 h-4 w-4" />Submit Application
                </>
              )}
            </Button>
          </div>

          {/* Required fields legend */}
          <p className="text-center text-[11px] text-muted-foreground">
            <span className="text-red-500">*</span> Required fields must be filled before submitting
          </p>
        </div>
      </div>
    </div>
  )
}

/* ─── Header component ───────────────────────────────────────────────── */
function Header({ showBack, id }: { showBack?: boolean; id?: string }) {
  return (
    <header className="sticky top-0 z-30 border-b bg-background/80 backdrop-blur-xl">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-3.5 flex items-center justify-between">
        <Link to="/careers" className="flex items-center gap-2.5 hover:opacity-80 transition-opacity">
          <div className="h-8 w-8 rounded-lg bg-primary flex items-center justify-center shadow-sm shadow-primary/30">
            <Briefcase className="h-4 w-4 text-primary-foreground" />
          </div>
          <span className="text-base font-bold">Tracket</span>
        </Link>
        {showBack && id && (
          <Link
            to={`/careers/jobs/${id}`}
            className="flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground transition-colors"
          >
            <ArrowLeft className="h-3.5 w-3.5" />Back to Job
          </Link>
        )}
      </div>
    </header>
  )
}

/* ─── DefaultField for fallback form ─────────────────────────────────── */
function DefaultField({
  label, required, type = 'text', fieldKey, placeholder,
  answers, errors, touched, setAnswers, setErrors, setTouched
}: {
  label: string; required?: boolean; type?: string; fieldKey: string; placeholder?: string
  answers: Record<string, string>; errors: Record<string, string>; touched: Record<string, boolean>
  setAnswers: any; setErrors: any; setTouched: any
}) {
  const value = answers[fieldKey] || ''
  const hasError = !!(touched[fieldKey] && errors[fieldKey])
  const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  const PHONE_RE = /^\+?[\d\s\-().]{10,15}$/

  const validate = (v: string) => {
    const t = v.trim()
    if (required && !t) return `${label} is required`
    if (t && type === 'email' && !EMAIL_RE.test(t)) return 'Invalid email address'
    if (t && type === 'tel' && !PHONE_RE.test(t.replace(/[\s\-().]/g, ''))) return 'Invalid phone number'
    return ''
  }

  const handleBlur = () => {
    setTouched((p: any) => ({ ...p, [fieldKey]: true }))
    const err = validate(value)
    setErrors((p: any) => { const c = { ...p }; if (err) c[fieldKey] = err; else delete c[fieldKey]; return c })
  }

  const handleChange = (v: string) => {
    setAnswers((p: any) => ({ ...p, [fieldKey]: v }))
    if (errors[fieldKey]) setErrors((p: any) => { const c = { ...p }; delete c[fieldKey]; return c })
  }

  return (
    <div>
      <label className={`block text-xs font-semibold mb-1.5 ${hasError ? 'text-red-500' : 'text-foreground/80'}`}>
        {label}{required && <span className="text-red-500 ml-0.5">*</span>}
      </label>
      <input
        type={type}
        className={`w-full rounded-xl border bg-background px-3 py-2.5 text-sm transition-all duration-150
          focus:outline-none focus:ring-2 focus:ring-offset-1
          ${hasError ? 'border-red-400 focus:ring-red-400/40' : 'border-border focus:ring-primary/30 focus:border-primary'}`}
        placeholder={placeholder || label}
        value={value}
        onChange={e => handleChange(e.target.value)}
        onBlur={handleBlur}
      />
      {hasError && (
        <p className="flex items-center gap-1 mt-1 text-[11px] font-medium text-red-500">
          <AlertCircle className="h-3 w-3 shrink-0" />{errors[fieldKey]}
        </p>
      )}
    </div>
  )
}
