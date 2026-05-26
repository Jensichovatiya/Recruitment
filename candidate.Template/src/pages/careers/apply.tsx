import { useState, useEffect } from 'react'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'

import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { FileUpload } from '@/components/ui/file-upload'
import { Checkbox } from '@/components/ui/checkbox'
import {
  Briefcase, ArrowLeft, CheckCircle2, MapPin, Clock, Loader2,
} from 'lucide-react'
import { Link, useParams } from 'react-router-dom'
import { toast } from 'sonner'
import { candidateService } from '@/operation/api/candidateService'
import jobService from '@/operation/api/jobService'
import { useDynamicCandidateId } from '@/hooks/use-dynamic-candidate'

export default function ApplyPage() {
  const { id } = useParams()
  const candidateId = useDynamicCandidateId()

  const [submitted, setSubmitted] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [profileLoading, setProfileLoading] = useState(false)
  const [fields, setFields] = useState<any[]>([])
  const [dynamicForm, setDynamicForm] = useState<any>({})
  const [job, setJob] = useState<any>(null)

  const [form, setForm] = useState({
    firstName: '', lastName: '', email: '', phone: '', location: '',
    linkedin: '', portfolio: '', coverLetter: '', noticePeriod: '',
    expectedSalary: '', howHeard: '', termsAccepted: false,
  })

  // Check if actually logged in as a candidate (to prevent recruiter or random pre-fill)
  const isCandidate = () => {
    try {
      const auth = JSON.parse(window.localStorage.getItem('auth') || '{}')
      return auth?.role === 'Candidate' || auth?.roleType === 'Candidate' || auth?.role?.toLowerCase() === 'candidate'
    } catch {
      return false
    }
  }

  // Pre-fill form with candidate profile data (same pattern as checkout.tsx)
  useEffect(() => {
    if (!candidateId || !isCandidate()) return
    setProfileLoading(true)
    fetch(`${import.meta.env.VITE_CANDIDATE_API_URL}/api/Candidate/GetProfile?candidateId=${candidateId}`)
      .then(res => res.json())
      .then(res => {
        if (res.success && res.data) {
          const p = res.data
          setForm(prev => ({
            ...prev,
            firstName:      p.firstName      || '',
            lastName:       p.lastName       || '',
            email:          p.email          || '',
            phone:          p.phone          || '',
            location:       p.location       || '',
            linkedin:       p.linkedIn       || '',
            portfolio:      p.portfolioUrl   || '',
            noticePeriod:   p.noticePeriod   ? String(p.noticePeriod) : '',
            expectedSalary: p.expectedSalary ? String(p.expectedSalary) : '',
          }))
          // Also pre-fill dynamic form fields by matching field names
          setDynamicForm((prev: any) => ({
            ...prev,
            firstName:      p.firstName      || prev.firstName      || '',
            first_name:     p.firstName      || prev.first_name     || '',
            lastName:       p.lastName       || prev.lastName       || '',
            last_name:      p.lastName       || prev.last_name      || '',
            email:          p.email          || prev.email          || '',
            phone:          p.phone          || prev.phone          || '',
            location:       p.location       || prev.location       || '',
            linkedin:       p.linkedIn       || prev.linkedin       || '',
            portfolio:      p.portfolioUrl   || prev.portfolio      || '',
          }))
        } else {
          toast.error('Could not load profile data')
        }
      })
      .catch(() => toast.error('Could not load profile data'))
      .finally(() => setProfileLoading(false))
  }, [candidateId])

  useEffect(() => {
    if (!id) return

    jobService.getById(id).then(res => {
      if (res.success) setJob(res.data)
    }).catch(err => console.error('Error fetching job:', err))

    fetch(`${import.meta.env.VITE_RECRUITMENT_API_URL}/api/formbuilder/load/${id}`)
      .then(res => res.json())
      .then(res => {
        if (res.success && res.data) {
          const formData = JSON.parse(res.data)
          setFields(formData.fields || [])
          // Initialize dynamic form state without overwriting existing data
          setDynamicForm((prev: any) => {
            const nextForm = { ...prev }
            formData.fields.forEach((f: any) => {
              if (nextForm[f.name] === undefined) {
                nextForm[f.name] = ''
              }
            })
            return nextForm
          })
        }
      })
      .catch(err => console.error('Error fetching form:', err))
  }, [id])
  const u = (p: Partial<typeof form>) => setForm((prev) => ({ ...prev, ...p }))

  const handleSubmit = async () => {
    let emailToSave = form.email
    if (fields.length > 0) {
      // Find an email field in the dynamic form
      const emailField = fields.find(f => f.name && f.name.toLowerCase() === 'email')
      if (emailField) {
        emailToSave = dynamicForm[emailField.name]
      }
      
      // Basic check for required fields in the dynamic form
      const missingRequired = fields.some(f => f.required && !dynamicForm[f.name])
      if (missingRequired) {
        toast.error('Please fill required fields')
        return
      }
    } else {
      if (!form.firstName || !form.email || !form.phone) {
        toast.error('Please fill required fields')
        return
      }
    }

    if (!form.termsAccepted) {
      toast.error('Please accept the terms')
      return
    }

    setIsSubmitting(true)

    try {
      const payload = {
        jobId: parseInt(id!),
        firstName: form.firstName || dynamicForm['firstName'] || dynamicForm['first_name'] || 'Unknown',
        lastName: form.lastName || dynamicForm['lastName'] || dynamicForm['last_name'] || 'Unknown',
        email: emailToSave || 'unknown@example.com',
        phone: form.phone || dynamicForm['phone'] || '',
        location: form.location || dynamicForm['location'] || '',
        source: form.howHeard || 'Career Page',
        resume: null // Assuming resume upload is handled separately or attached later
      }

      const res = await candidateService.save(payload);
      if (res.success) {
        if (emailToSave) {
          localStorage.setItem('candidateEmail', emailToSave)
        }
        setSubmitted(true)
      } else {
        toast.error(res.message || 'Failed to submit application')
      }
    } catch (err) {
      toast.error('An error occurred while submitting')
    } finally {
      setIsSubmitting(false)
    }
  }

  if (submitted) {
    return (
      <div className="min-h-screen bg-background flex flex-col">
        <header className="border-b bg-card">
          <div className="max-w-3xl mx-auto px-6 py-4 flex items-center gap-2.5">
            <div className="h-9 w-9 rounded-lg bg-primary flex items-center justify-center"><Briefcase className="h-5 w-5 text-primary-foreground" /></div>
            <span className="text-lg font-bold">Tracket</span>
          </div>
        </header>
        <div className="flex-1 flex items-center justify-center">
          <div className="text-center max-w-md px-6">
            <div className="h-20 w-20 rounded-full bg-green-100 flex items-center justify-center mx-auto mb-6">
              <CheckCircle2 className="h-10 w-10 text-green-600" />
            </div>
            <h1 className="text-2xl font-bold mb-2">Application Submitted!</h1>
            <p className="text-muted-foreground mb-2">Thank you for applying for <span className="font-semibold text-foreground">{job ? (job.jobTitle || job.JobTitle) : 'this role'}</span></p>
            <p className="text-sm text-muted-foreground mb-6">We'll review your application and get back to you within 5-7 business days. You can track your application status in your dashboard.</p>
            <div className="flex gap-3 justify-center">
              <Button variant="outline" asChild><Link to="/careers">Browse More Jobs</Link></Button>
              <Button asChild><Link to="/careers/my-applications">Track Application</Link></Button>
            </div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b bg-card">
        <div className="max-w-3xl mx-auto px-6 py-4 flex items-center justify-between">
          <Link to="/careers" className="flex items-center gap-2.5">
            <div className="h-9 w-9 rounded-lg bg-primary flex items-center justify-center"><Briefcase className="h-5 w-5 text-primary-foreground" /></div>
            <span className="text-lg font-bold">Tracket</span>
          </Link>
          <Link to={`/careers/jobs/${id}`} className="text-sm text-muted-foreground hover:text-foreground flex items-center gap-1"><ArrowLeft className="h-4 w-4" />Back to Job</Link>
        </div>
      </header>

      <div className="max-w-3xl mx-auto px-6 py-8">
        {/* Job summary */}
        <Card className="mb-6 bg-primary/5 border-primary/20">
          <CardContent className="p-4 flex items-center gap-4">
            <div className="h-12 w-12 rounded-lg bg-primary/10 flex items-center justify-center shrink-0"><Briefcase className="h-6 w-6 text-primary" /></div>
            <div>
              <p className="text-sm font-semibold">Applying for: {job ? (job.jobTitle || job.JobTitle) : 'Loading...'}</p>
              <div className="flex items-center gap-3 mt-0.5 text-xs text-muted-foreground">
                <span className="flex items-center gap-1"><MapPin className="h-3 w-3" />{job ? (job.location || job.Location || 'Remote') : '...'}</span>
                <span className="flex items-center gap-1"><Clock className="h-3 w-3" />{job ? (job.type || job.Type || 'Full Time') : '...'}</span>
                {job && (job.department || job.Department) && <Badge variant="outline" className="text-[9px]">{job.department || job.Department}</Badge>}
              </div>
            </div>
          </CardContent>
        </Card>

        <h1 className="text-xl font-bold mb-6">
          Application Form
          {profileLoading && (
            <span className="ml-2 inline-flex items-center gap-1 text-xs font-normal text-muted-foreground">
              <Loader2 className="h-3 w-3 animate-spin" /> Loading your profile...
            </span>
          )}
        </h1>

        <div className="space-y-6">
          {/* Personal Info (Dynamic from API) */}
          <Card>
            <CardContent className="p-5 space-y-4">
              <h3 className="text-sm font-semibold">Personal Information</h3>
              <div className="grid grid-cols-2 gap-4">
                {fields.map((field) => (
                  <div key={field.id} className={`space-y-1.5 ${field.columns === 6 ? 'col-span-1' : 'col-span-2'}`}>
                    <Label className="text-xs">{field.label} {field.required ? '*' : ''}</Label>
                    <Input 
                      type={field.type} 
                      value={dynamicForm[field.name] || ''} 
                      onChange={(e) => setDynamicForm((prev: any) => ({ ...prev, [field.name]: e.target.value }))} 
                      placeholder={field.placeholder} 
                    />
                    {field.description && <p className="text-[10px] text-muted-foreground">{field.description}</p>}
                  </div>
                ))}
                {fields.length === 0 && (
                  <>
                    <div className="space-y-1.5"><Label className="text-xs">First Name *</Label><Input value={form.firstName} onChange={(e) => u({ firstName: e.target.value })} placeholder="First name" /></div>
                    <div className="space-y-1.5"><Label className="text-xs">Last Name *</Label><Input value={form.lastName} onChange={(e) => u({ lastName: e.target.value })} placeholder="Last name" /></div>
                    <div className="space-y-1.5"><Label className="text-xs">Email *</Label><Input type="email" value={form.email} onChange={(e) => u({ email: e.target.value })} placeholder="you@email.com" /></div>
                    <div className="space-y-1.5"><Label className="text-xs">Phone *</Label><Input type="tel" value={form.phone} onChange={(e) => u({ phone: e.target.value })} placeholder="+91 XXXXX XXXXX" /></div>
                    <div className="space-y-1.5"><Label className="text-xs">Current Location</Label><Input value={form.location} onChange={(e) => u({ location: e.target.value })} placeholder="City, Country" /></div>
                  </>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Professional */}
          <Card>
            <CardContent className="p-5 space-y-4">
              <h3 className="text-sm font-semibold">Professional Details</h3>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5"><Label className="text-xs">LinkedIn Profile</Label><Input value={form.linkedin} onChange={(e) => u({ linkedin: e.target.value })} placeholder="linkedin.com/in/..." /></div>
                <div className="space-y-1.5"><Label className="text-xs">Portfolio / Website</Label><Input value={form.portfolio} onChange={(e) => u({ portfolio: e.target.value })} placeholder="yourwebsite.com" /></div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5"><Label className="text-xs">Notice Period</Label>
                  <Select value={form.noticePeriod} onValueChange={(v) => u({ noticePeriod: v })}><SelectTrigger><SelectValue placeholder="Select" /></SelectTrigger><SelectContent><SelectItem value="immediate">Immediate</SelectItem><SelectItem value="2w">2 Weeks</SelectItem><SelectItem value="1m">1 Month</SelectItem><SelectItem value="2m">2 Months</SelectItem><SelectItem value="3m">3 Months</SelectItem></SelectContent></Select>
                </div>
                <div className="space-y-1.5"><Label className="text-xs">Expected Salary</Label><Input value={form.expectedSalary} onChange={(e) => u({ expectedSalary: e.target.value })} placeholder="e.g., ₹20L" /></div>
              </div>
            </CardContent>
          </Card>

          {/* Resume */}
          <Card>
            <CardContent className="p-5 space-y-4">
              <h3 className="text-sm font-semibold">Resume & Cover Letter</h3>
              <div className="space-y-1.5"><Label className="text-xs">Resume / CV *</Label><FileUpload variant="dropzone" accept=".pdf,.doc,.docx,.txt,.rtf,.png,.jpg,.jpeg,.html,.htm,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document,text/html" maxSize={5 * 1024 * 1024} placeholder="Upload your resume (PDF, DOC, TXT, HTML up to 5MB)" /></div>
              <div className="space-y-1.5"><Label className="text-xs">Cover Letter</Label><Textarea value={form.coverLetter} onChange={(e) => u({ coverLetter: e.target.value })} placeholder="Tell us why you're interested in this role..." rows={4} /></div>
            </CardContent>
          </Card>

          {/* Additional */}
          <Card>
            <CardContent className="p-5 space-y-4">
              <h3 className="text-sm font-semibold">Additional Information</h3>
              <div className="space-y-1.5"><Label className="text-xs">How did you hear about us?</Label>
                <Select value={form.howHeard} onValueChange={(v) => u({ howHeard: v })}><SelectTrigger><SelectValue placeholder="Select" /></SelectTrigger><SelectContent><SelectItem value="linkedin">LinkedIn</SelectItem><SelectItem value="indeed">Indeed</SelectItem><SelectItem value="referral">Employee Referral</SelectItem><SelectItem value="career-page">Career Page</SelectItem><SelectItem value="social">Social Media</SelectItem><SelectItem value="other">Other</SelectItem></SelectContent></Select>
              </div>
            </CardContent>
          </Card>

          {/* Terms */}
          <div className="flex items-start gap-2">
            <Checkbox checked={form.termsAccepted} onCheckedChange={(c) => u({ termsAccepted: !!c })} className="mt-0.5" />
            <p className="text-xs text-muted-foreground">I confirm that the information provided is accurate. I agree to the <span className="text-primary underline cursor-pointer">Privacy Policy</span> and <span className="text-primary underline cursor-pointer">Terms of Service</span>.</p>
          </div>

          {/* Submit */}
          <div className="flex gap-3">
            <Button variant="outline" className="flex-1" asChild disabled={isSubmitting}><Link to={`/careers/jobs/${id}`}>Cancel</Link></Button>
            <Button className="flex-1" onClick={handleSubmit} disabled={isSubmitting}>
              {isSubmitting ? 'Submitting...' : <><CheckCircle2 className="mr-2 h-4 w-4" />Submit Application</>}
            </Button>
          </div>
        </div>
      </div>
    </div>
  )
}

