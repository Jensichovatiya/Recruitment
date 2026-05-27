import { useState, useEffect, useRef } from 'react'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Checkbox } from '@/components/ui/checkbox'
import {
  Briefcase, ArrowLeft, CheckCircle2, MapPin, Clock, Loader2,
} from 'lucide-react'
import { Link, useParams } from 'react-router-dom'
import { toast } from 'sonner'
import careerSiteService from '@/Recruitment.API/master/careerSiteService'
import formBuilderService from '@/Recruitment.API/master/formBuilderService'

export default function ApplyPage() {
  const { id } = useParams()
  const [submitted, setSubmitted] = useState(false)
  const [loading, setLoading] = useState(true)
  const [job, setJob] = useState<any>(null)
  const [submitting, setSubmitting] = useState(false)
  const [dynamicForm, setDynamicForm] = useState<any>(null)

  const [form, setForm] = useState({
    firstName: '', lastName: '', email: '', phone: '', currentLocation: '',
    linkedIn: '', portfolio: '', noticePeriod: '',
    expectedSalary: '', termsAccepted: false,
    resumeUrl: '',
    coverLetter: '',
    hearAboutUs: ''
  })
  const u = (p: Partial<typeof form>) => setForm((prev) => ({ ...prev, ...p }))
  const [dynamicAnswers, setDynamicAnswers] = useState<Record<string, string>>({})
  const fileInputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (id) {
      careerSiteService.getJobDetails(id).then(res => {
        if (res.success) setJob(res.data)
        setLoading(false)
      })

      formBuilderService.loadForm(parseInt(id)).then(res => {
        if (res.success && res.data) {
          setDynamicForm(JSON.parse(res.data))
        }
      })
    }
  }, [id])

  const handleSubmit = async () => {
    let payloadFirstName = form.firstName;
    let payloadLastName = form.lastName;
    let payloadEmail = form.email;
    let payloadPhone = form.phone;

    if (dynamicForm) {
      // Validate dynamic fields based on builder settings
      const missingRequired = dynamicForm.fields.filter((f: any) => f.required && !dynamicAnswers[f.id]);
      if (missingRequired.length > 0) {
        toast.error(`Please fill required field: ${missingRequired[0].label}`);
        return;
      }

      const findFieldVal = (keywords: string[]) => {
        const field = dynamicForm.fields.find((f: any) => 
          keywords.some(kw => f.label?.toLowerCase().includes(kw) || f.name?.toLowerCase().includes(kw))
        );
        return field ? dynamicAnswers[field.id] : '';
      };
      payloadFirstName = findFieldVal(['first name', 'firstname']) || 'Dynamic';
      payloadLastName = findFieldVal(['last name', 'lastname']) || 'Candidate';
      payloadEmail = findFieldVal(['email']) || 'dynamic@candidate.com';
      payloadPhone = findFieldVal(['phone', 'mobile']) || '0000000000';
    } else {
      if (!payloadFirstName || !payloadEmail || !payloadPhone) { 
        toast.error('Please fill required fields (First Name, Email, Phone)'); 
        return 
      }
    }
    if (!form.termsAccepted) { toast.error('Please accept the terms'); return }
    
    setSubmitting(true)
    try {
      const salaryStr = form.expectedSalary.replace(/[^0-9.]/g, '');
      const salary = salaryStr ? parseFloat(salaryStr) : 0;

      const res = await careerSiteService.submitApplication({
        jobId: job.jobId,
        formId: dynamicForm?.formId,
        firstName: payloadFirstName,
        lastName: payloadLastName,
        email: payloadEmail,
        phone: payloadPhone,
        currentLocation: form.currentLocation,
        linkedIn: form.linkedIn,
        portfolio: form.portfolio,
        noticePeriod: form.noticePeriod,
        expectedSalary: salary,
        resumeUrl: form.resumeUrl,
        answers: [
          ...(dynamicForm?.fields.map((f: any) => ({
            key: f.id,
            name: f.name || '',
            label: f.label || '',
            type: f.type || '',
            value: dynamicAnswers[f.id] || ''
          })) || []),
          {
            key: 'cover_letter',
            name: 'cover_letter',
            label: 'Cover Letter',
            type: 'textarea',
            value: form.coverLetter || ''
          },
          {
            key: 'hear_about_us',
            name: 'hear_about_us',
            label: 'How did you hear about us?',
            type: 'select',
            value: form.hearAboutUs || ''
          }
        ]
      })

      if (res.success) {
        setSubmitted(true)
      } else {
        toast.error(res.message || 'Submission failed')
      }
    } catch (err) {
      toast.error('An error occurred during submission')
    } finally {
      setSubmitting(false)
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    )
  }

  if (!job) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center space-y-4">
        <p className="text-muted-foreground text-lg">Job not found.</p>
        <Button asChild><Link to="/careers">Back to Job Board</Link></Button>
      </div>
    )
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
            <p className="text-muted-foreground mb-2">Thank you for applying for <span className="font-semibold text-foreground">{job.jobTitle}</span></p>
            <p className="text-sm text-muted-foreground mb-6">We'll review your application and get back to you soon. You can track your application status in your dashboard.</p>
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
              <p className="text-sm font-semibold">Applying for: {job.jobTitle}</p>
              <div className="flex items-center gap-3 mt-0.5 text-xs text-muted-foreground">
                <span className="flex items-center gap-1"><MapPin className="h-3 w-3" />{job.location}</span>
                <span className="flex items-center gap-1"><Clock className="h-3 w-3" />{job.employmentType}</span>
                <Badge variant="outline" className="text-[9px]">{job.department}</Badge>
              </div>
            </div>
          </CardContent>
        </Card>

        <h1 className="text-xl font-bold mb-6">Application Form</h1>

        <div className="space-y-6">
          {dynamicForm ? (
            <div className="grid grid-cols-12 gap-5">
              {dynamicForm.fields.map((f: any) => (
                <div key={f.id} style={{ gridColumn: `span ${f.columns || 12}` }}>
                  <Label className="text-sm font-medium mb-1.5 block">{f.label}{f.required && <span className="text-red-500 ml-0.5">*</span>}</Label>
                  {f.type === 'text' || f.type === 'email' || f.type === 'phone' ? (
                    <Input 
                      placeholder={f.placeholder} 
                      value={dynamicAnswers[f.id] || ''} 
                      onChange={(e) => setDynamicAnswers({...dynamicAnswers, [f.id]: e.target.value})} 
                    />
                  ) : f.type === 'textarea' ? (
                    <textarea 
                      className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50" 
                      placeholder={f.placeholder} 
                      rows={4} 
                      value={dynamicAnswers[f.id] || ''} 
                      onChange={(e) => setDynamicAnswers({...dynamicAnswers, [f.id]: e.target.value})} 
                    />
                  ) : f.type === 'select' ? (
                    <Select 
                      value={dynamicAnswers[f.id] || ''} 
                      onValueChange={(val) => setDynamicAnswers({...dynamicAnswers, [f.id]: val})}
                    >
                      <SelectTrigger><SelectValue placeholder={f.placeholder || 'Select...'} /></SelectTrigger>
                      <SelectContent>{f.options?.map((o: string) => <SelectItem key={o} value={o}>{o}</SelectItem>)}</SelectContent>
                    </Select>
                  ) : (
                    <Input 
                      placeholder={f.placeholder} 
                      value={dynamicAnswers[f.id] || ''} 
                      onChange={(e) => setDynamicAnswers({...dynamicAnswers, [f.id]: e.target.value})} 
                    /> // Fallback
                  )}
                  {f.description && <p className="text-xs text-muted-foreground mt-1">{f.description}</p>}
                </div>
              ))}
            </div>
          ) : (
            <div className="p-8 text-center text-muted-foreground border rounded-lg bg-card">
              <p className="text-lg font-semibold mb-1">No Application Form Configured</p>
              <p className="text-sm">Please contact the recruiter or check back later.</p>
            </div>
          )}

          {/* Resume & Cover Letter */}
          <Card>
            <CardContent className="p-5 space-y-4">
              <h3 className="text-sm font-semibold">Resume & Cover Letter</h3>
              <div className="space-y-1.5">
                <Label className="text-xs">Resume / CV *</Label>
                <div 
                  className="border-2 border-dashed rounded-lg p-6 text-center cursor-pointer hover:bg-muted/50 transition-colors"
                  onClick={() => fileInputRef.current?.click()}
                >
                  <input 
                    type="file" 
                    ref={fileInputRef} 
                    className="hidden" 
                    accept=".pdf,.doc,.docx"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) {
                        toast.success(`File selected: ${file.name}`);
                        u({ resumeUrl: file.name }); 
                      }
                    }} 
                  />
                  <div className="flex flex-col items-center gap-2">
                    <div className="h-10 w-10 rounded-full bg-muted flex items-center justify-center">
                      <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-5 w-5 text-muted-foreground"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/></svg>
                    </div>
                    <p className="text-sm font-medium">Upload your resume (PDF, DOC up to 1MB)</p>
                    <p className="text-xs text-muted-foreground">Accepted: .pdf, .doc, .docx · Max 1 MB per file</p>
                  </div>
                </div>
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs">Cover Letter</Label>
                <textarea 
                  className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50" 
                  placeholder="Tell us why you're interested in this role..." 
                  rows={4} 
                  value={form.coverLetter} 
                  onChange={(e) => u({ coverLetter: e.target.value })} 
                />
              </div>
            </CardContent>
          </Card>

          {/* Additional Information */}
          <Card>
            <CardContent className="p-5 space-y-4">
              <h3 className="text-sm font-semibold">Additional Information</h3>
              <div className="space-y-1.5">
                <Label className="text-xs">How did you hear about us?</Label>
                <Select value={form.hearAboutUs} onValueChange={(v) => u({ hearAboutUs: v })}>
                  <SelectTrigger><SelectValue placeholder="Select" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="LinkedIn">LinkedIn</SelectItem>
                    <SelectItem value="Indeed">Indeed</SelectItem>
                    <SelectItem value="Friend">Friend / Referral</SelectItem>
                    <SelectItem value="Website">Company Website</SelectItem>
                    <SelectItem value="Other">Other</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </CardContent>
          </Card>

          {/* Terms */}
          <div className="flex items-start gap-2">
            <Checkbox id="terms" checked={form.termsAccepted} onCheckedChange={(c) => u({ termsAccepted: !!c })} className="mt-0.5" />
            <Label htmlFor="terms" className="text-xs text-muted-foreground font-normal leading-normal">
              I confirm that the information provided is accurate. I agree to the <span className="text-primary underline cursor-pointer">Privacy Policy</span> and <span className="text-primary underline cursor-pointer">Terms of Service</span>.
            </Label>
          </div>

          {/* Submit */}
          <div className="flex gap-3">
            <Button variant="outline" className="flex-1" asChild><Link to={`/careers/jobs/${id}`}>Cancel</Link></Button>
            <Button className="flex-1" onClick={handleSubmit} disabled={submitting}>
              {submitting ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <CheckCircle2 className="mr-2 h-4 w-4" />}
              Submit Application
            </Button>
          </div>
        </div>
      </div>
    </div>
  )
}
