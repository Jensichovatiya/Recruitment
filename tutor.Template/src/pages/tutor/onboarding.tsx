import { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  ArrowRight, ArrowLeft, CheckCircle2, Briefcase,
  DollarSign, Sparkles, Trophy, Users, Globe, Upload,
  Award
} from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import { Separator } from '@/components/ui/separator'
import { cn } from '@/lib/utils'
import { toast } from 'sonner'

const STEPS = ['About you', 'Your expertise', 'Your first course', 'Payouts & terms']

const PERKS = [
  { icon: DollarSign, title: 'Earn 70-90%', desc: 'Industry-leading revenue share' },
  { icon: Users, title: 'Reach millions', desc: '2.4M+ candidates browse Tracket' },
  { icon: Globe, title: 'Global audience', desc: '180+ countries served' },
  { icon: Trophy, title: 'Premium tooling', desc: 'Studio-grade course builder, AI-assisted' },
]




export default function TutorOnboardingPage() {
  const navigate = useNavigate()
  const [step, setStep] = useState(0)
  const [showApp, setShowApp] = useState(false)
  const [isUploading, setIsUploading] = useState(false)


  const [formData, setFormData] = useState({
    tutorID: 0,
    fullName: '',
    email: '',
    linkedInURL: '',
    whyTeach: '',
    primaryExpertise: '',
    yearsExperience: '',
    notableClients: '',
    teachingHistory: '',
    courseTitle: '',
    shortDescription: '',
    courseOutline: '',
    sampleVideoURL: '',
    countryOfResidence: 'India',
    taxID: '',
    payoutMethod: '',
    spokenLanguages: '',
    createdBy: 'Admin',
    sourceFrom: 'Web Portal'
  })

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target
    setFormData(prev => ({ ...prev, [name]: value }))
  }

  const getTutorId = (): string | null => {
    const savedId = window.localStorage.getItem('tutorId')
    if (savedId) return savedId

    const authRaw = window.localStorage.getItem('auth')
    if (authRaw) {
      try {
        const parsed = JSON.parse(authRaw)
        if (parsed?.userId) {
          return parsed.userId.toString()
        }
      } catch {}
    }
    return null
  }

  useEffect(() => {
    const fetchTutorData = async () => {
      const tutorIdStr = getTutorId()
      if (tutorIdStr) {
        try {
          const res = await fetch(`${import.meta.env.VITE_TUTOR_API_URL}/api/Tutor/onboarding/${tutorIdStr}`)
          if (res.ok) {
            const result = await res.json()
            if (result.success && result.data) {
              const data = result.data
              setFormData({
                tutorID: data.tutorID || parseInt(tutorIdStr, 10),
                fullName: data.fullName || '',
                email: data.email || '',
                linkedInURL: data.linkedInURL || '',
                whyTeach: data.whyTeach || '',
                primaryExpertise: data.primaryExpertise || '',
                yearsExperience: data.yearsExperience?.toString() || '',
                notableClients: data.notableClients || '',
                teachingHistory: data.teachingHistory || '',
                courseTitle: data.courseTitle || '',
                shortDescription: data.shortDescription || '',
                courseOutline: data.courseOutline || '',
                sampleVideoURL: data.sampleVideoURL || '',
                countryOfResidence: data.countryOfResidence || 'India',
                taxID: data.taxID || '',
                payoutMethod: data.payoutMethod || '',
                spokenLanguages: data.spokenLanguages || '',
                createdBy: data.createdBy || 'Admin',
                sourceFrom: data.sourceFrom || 'Web Portal'
              })
              setShowApp(true) // Open directly in edit mode
            }
          }
        } catch (err) {
          console.error("Error fetching tutor onboarding data:", err)
        }
      }
    }
    fetchTutorData()
  }, [])

  if (!showApp) {
    return (
      <div className="min-h-screen bg-background">
        <header className="sticky top-0 z-20 backdrop-blur bg-background/80 border-b">
          <div className="max-w-6xl mx-auto px-6 h-14 flex items-center justify-between">
            <Link to="/" className="flex items-center gap-2">
              <div className="h-8 w-8 rounded-md bg-primary text-primary-foreground flex items-center justify-center"><Briefcase className="h-4 w-4" /></div>
              <span className="text-base font-bold">Tracket</span>
            </Link>
            <Button asChild size="sm" variant="outline" className="text-xs"><Link to="/auth/portal">Already a tutor? Sign in</Link></Button>
          </div>
        </header>

        <section className="max-w-5xl mx-auto px-6 py-16 text-center">
          <Badge variant="outline" className="text-[10px] mb-4"><Sparkles className="h-3 w-3 mr-1 text-amber-500" />Become a Tracket Tutor</Badge>
          <h1 className="text-3xl sm:text-5xl font-bold tracking-tight">Teach what you love.<br /><span className="text-primary">Earn more doing it.</span></h1>
          <p className="text-sm text-muted-foreground mt-4 max-w-2xl mx-auto">Tracket helps experts turn knowledge into a thriving income — with the tools, audience, and payouts to make it happen.</p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center mt-7">
            <Button size="lg" onClick={() => setShowApp(true)}>Apply to teach<ArrowRight className="ml-1.5 h-4 w-4" /></Button>
            <Button size="lg" variant="outline">Learn more</Button>
          </div>
        </section>

        <section className="max-w-5xl mx-auto px-6 py-12">
          <div className="grid sm:grid-cols-4 gap-4">
            {PERKS.map((p) => {
              const Icon = p.icon
              return (
                <Card key={p.title}>
                  <CardContent className="p-5">
                    <div className="h-9 w-9 rounded-md bg-primary/10 text-primary flex items-center justify-center mb-3"><Icon className="h-4 w-4" /></div>
                    <p className="text-sm font-semibold">{p.title}</p>
                    <p className="text-[10px] text-muted-foreground mt-1">{p.desc}</p>
                  </CardContent>
                </Card>
              )
            })}
          </div>
        </section>

        <section className="bg-muted/30 border-y py-12">
          <div className="max-w-4xl mx-auto px-6">
            <h2 className="text-2xl font-bold text-center">Earnings calculator</h2>
            <p className="text-sm text-muted-foreground text-center mt-2">Realistic numbers from active tutors</p>
            <div className="grid sm:grid-cols-3 gap-4 mt-8">
              {[
                { students: '100', earn: '₹15K' },
                { students: '1,000', earn: '₹1.5L' },
                { students: '10,000', earn: '₹15L' }
              ].map((t) => (
                <Card key={t.students}>
                  <CardContent className="p-6 text-center">
                    <p className="text-xs text-muted-foreground">{t.students} students</p>
                    <p className="text-3xl font-bold text-primary mt-2">{t.earn}</p>
                    <p className="text-[10px] text-muted-foreground">per month</p>
                  </CardContent>
                </Card>
              ))}
            </div>
            <p className="text-[10px] text-muted-foreground text-center mt-4">Based on average ₹1,500 course price + 70% revenue share</p>
          </div>
        </section>

        <section className="max-w-3xl mx-auto px-6 py-16 text-center">
          <h2 className="text-2xl font-bold">Ready to start teaching?</h2>
          <p className="text-sm text-muted-foreground mt-2">It takes less than 5 minutes to apply.</p>
          <Button size="lg" className="mt-5" onClick={() => setShowApp(true)}>Start application<ArrowRight className="ml-1.5 h-4 w-4" /></Button>
        </section>
      </div>
    )
  }

  const submitApplication = async () => {
    try {
      // Convert yearsExperience to number if provided
      const tutorIdStr = getTutorId()
      const dataToSubmit = {
        ...formData,
        tutorID: formData.tutorID || (tutorIdStr ? parseInt(tutorIdStr, 10) : 0),
        yearsExperience: formData.yearsExperience ? parseInt(formData.yearsExperience) : 0
      }

      const response = await fetch(`${import.meta.env.VITE_TUTOR_API_URL}/api/Tutor/AddEdit`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(dataToSubmit)
      })
      const data = await response.json()
      if (data.success) {
        if (data.data?.tutorID) {
          window.localStorage.setItem('tutorId', data.data.tutorID.toString())
        }
        toast.success('Application submitted!')
        navigate('/tutor/dashboard')
      } else {
        toast.error(data.message || 'Error submitting application')
      }
    } catch (error) {
      console.error('Error:', error)
      toast.error('Failed to submit application')
    }
  }

  const validateStep = () => {
    if (step === 0) {
      if (!formData.fullName.trim()) return "Full name is required."
      if (!formData.email.trim()) return "Email is required."
      if (!formData.linkedInURL.trim()) return "LinkedIn / portfolio URL is required."
      if (!formData.spokenLanguages.trim()) return "Languages you teach in is required."
      if (!formData.whyTeach.trim()) return "Reason for teaching is required."
    }
    if (step === 1) {
      if (!formData.primaryExpertise.trim()) return "Primary expertise is required."
      if (!formData.yearsExperience.toString().trim()) return "Years of experience is required."
      if (!formData.notableClients.trim()) return "Notable employers / clients is required."
      if (!formData.teachingHistory.trim()) return "Teaching history is required."
    }
    if (step === 2) {
      if (!formData.courseTitle.trim()) return "Course title is required."
      if (!formData.shortDescription.trim()) return "Short description is required."
      if (!formData.courseOutline.trim()) return "Course outline is required."
    }
    if (step === 3) {
      if (!formData.countryOfResidence.trim()) return "Country of residence is required."
      if (!formData.taxID.trim()) return "PAN / Tax ID is required."
      if (!formData.payoutMethod.trim()) return "Payout method is required."
    }
    return null
  }

  const next = () => {
    const errorMsg = validateStep()
    if (errorMsg) {
      toast.error(errorMsg)
      return
    }

    if (step < STEPS.length - 1) {
      setStep(step + 1)
    } else {
      submitApplication()
    }
  }

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b">
        <div className="max-w-3xl mx-auto px-6 h-14 flex items-center gap-3">
          <button onClick={() => setShowApp(false)} className="text-xs text-muted-foreground hover:text-foreground"><ArrowLeft className="h-3.5 w-3.5 inline mr-1" />Back</button>
          <Separator orientation="vertical" className="h-6" />
          <p className="text-sm font-semibold">Tutor application</p>
          <span className="ml-auto text-[10px] text-muted-foreground">Step {step + 1} of {STEPS.length}</span>
        </div>
      </header>

      <div className="max-w-3xl mx-auto px-6 py-8">
        <Progress value={((step + 1) / STEPS.length) * 100} className="h-1.5 mb-6" />
        <div className="flex items-center justify-between mb-6">
          {STEPS.map((s, i) => (
            <div key={s} className="flex items-center gap-2 flex-1">
              <div className={cn('h-7 w-7 rounded-full flex items-center justify-center text-[10px] font-bold',
                i < step ? 'bg-primary text-primary-foreground' :
                i === step ? 'bg-primary/20 text-primary ring-2 ring-primary/30' :
                'bg-muted text-muted-foreground')}>
                {i < step ? <CheckCircle2 className="h-4 w-4" /> : i + 1}
              </div>
              <span className={cn('text-[10px]', i === step ? 'font-medium' : 'text-muted-foreground')}>{s}</span>
            </div>
          ))}
        </div>

        <Card>
          <CardHeader><CardTitle className="text-base">{STEPS[step]}</CardTitle></CardHeader>
          <CardContent className="space-y-3">
            {step === 0 && (
              <>
                <div><Label className="text-xs">Full name</Label><Input name="fullName" value={formData.fullName} onChange={handleChange} className="mt-1 h-9 text-xs" /></div>
                <div><Label className="text-xs">Email</Label><Input type="email" name="email" value={formData.email} onChange={handleChange} className="mt-1 h-9 text-xs" /></div>
                <div><Label className="text-xs">LinkedIn / portfolio URL</Label><Input name="linkedInURL" value={formData.linkedInURL} onChange={handleChange} className="mt-1 h-9 text-xs" /></div>
                <div><Label className="text-xs">Languages you teach in</Label><Input name="spokenLanguages" value={formData.spokenLanguages} onChange={handleChange} placeholder="e.g. English, Hindi, Spanish" className="mt-1 h-9 text-xs" /></div>
                <div><Label className="text-xs">Why do you want to teach on Tracket?</Label><Textarea name="whyTeach" value={formData.whyTeach} onChange={handleChange} rows={4} className="mt-1 text-xs" /></div>
              </>
            )}
            {step === 1 && (
              <>
                <div><Label className="text-xs">Primary expertise</Label><Input name="primaryExpertise" value={formData.primaryExpertise} onChange={handleChange} placeholder="e.g. React, Data Science, UX Design" className="mt-1 h-9 text-xs" /></div>
                <div><Label className="text-xs">Years of professional experience</Label><Input type="number" name="yearsExperience" value={formData.yearsExperience} onChange={handleChange} className="mt-1 h-9 text-xs" /></div>
                <div><Label className="text-xs">Notable employers / clients</Label><Textarea name="notableClients" value={formData.notableClients} onChange={handleChange} rows={2} className="mt-1 text-xs" /></div>
                <div><Label className="text-xs">Have you taught before?</Label><Textarea name="teachingHistory" value={formData.teachingHistory} onChange={handleChange} placeholder="Workshops, university, YouTube, etc." rows={3} className="mt-1 text-xs" /></div>
              </>
            )}
            {step === 2 && (
              <>
                <div><Label className="text-xs">Course title</Label><Input name="courseTitle" value={formData.courseTitle} onChange={handleChange} className="mt-1 h-9 text-xs" placeholder="e.g. The Complete React Bootcamp" /></div>
                <div><Label className="text-xs">Short description</Label><Textarea name="shortDescription" value={formData.shortDescription} onChange={handleChange} rows={3} className="mt-1 text-xs" /></div>
                <div><Label className="text-xs">Outline (one bullet per lesson)</Label><Textarea name="courseOutline" value={formData.courseOutline} onChange={handleChange} rows={6} className="mt-1 text-xs font-mono" placeholder="• Intro\n• JSX basics\n…" /></div>
                <div 
                  className="border-2 border-dashed rounded-md p-4 text-center bg-muted/30 cursor-pointer hover:bg-muted/50"
                  onClick={() => document.getElementById('video-upload')?.click()}
                >
                  <Upload className="h-6 w-6 text-muted-foreground mx-auto mb-2" />
                  <p className="text-xs">{formData.sampleVideoURL ? `Selected: ${formData.sampleVideoURL}` : 'Upload a sample lesson video (optional)'}</p>
                  <p className="text-[10px] text-muted-foreground">3-5 min, MP4, max 200 MB</p>
                  <input 
                    type="file" 
                    id="video-upload" 
                    className="hidden" 
                    accept="video/mp4" 
                    onChange={async (e) => {
                      const file = e.target.files?.[0]
                      if (file) {
                        try {
                          setIsUploading(true)
                          const uploadData = new FormData()
                          uploadData.append('file', file)
                          
                          toast.loading('Uploading video...', { id: 'upload' })
                          const res = await fetch(`${import.meta.env.VITE_TUTOR_API_URL}/api/Tutor/UploadVideo`, {
                            method: 'POST',
                            body: uploadData
                          })
                          const data = await res.json()
                          
                          if (data.success && data.url) {
                            toast.success(`Video uploaded successfully!`, { id: 'upload' })
                            setFormData(prev => ({ ...prev, sampleVideoURL: data.url }))
                          } else {
                            toast.error('Upload failed', { id: 'upload' })
                          }
                        } catch (err) {
                          console.error(err)
                          toast.error('Error uploading video', { id: 'upload' })
                        } finally {
                          setIsUploading(false)
                        }
                      }
                    }}
                  />
                  {isUploading && <Progress value={undefined} className="h-1 mt-2" />}
                </div>
              </>
            )}
            {step === 3 && (
              <>
                <div><Label className="text-xs">Country of residence</Label><Input name="countryOfResidence" value={formData.countryOfResidence} onChange={handleChange} className="mt-1 h-9 text-xs" /></div>
                <div><Label className="text-xs">PAN / Tax ID</Label><Input name="taxID" value={formData.taxID} onChange={handleChange} className="mt-1 h-9 text-xs" /></div>
                <div><Label className="text-xs">Payout method</Label><Input name="payoutMethod" value={formData.payoutMethod} onChange={handleChange} placeholder="UPI ID or bank account" className="mt-1 h-9 text-xs" /></div>
                <Card className="bg-primary/5 border-primary/30">
                  <CardContent className="p-4 text-xs space-y-1">
                    <p className="font-semibold flex items-center gap-1.5"><Award className="h-4 w-4 text-primary" />You're agreeing to:</p>
                    <p className="text-muted-foreground">Tracket Tutor Terms · 70/30 default revenue share · Monthly payouts · Content originality policy</p>
                  </CardContent>
                </Card>
              </>
            )}
          </CardContent>
        </Card>

        <div className="flex justify-between mt-5">
          <Button variant="outline" disabled={step === 0 || isUploading} onClick={() => setStep(step - 1)}><ArrowLeft className="h-3.5 w-3.5 mr-1" />Back</Button>
          <Button disabled={isUploading} onClick={next}>{step === STEPS.length - 1 ? 'Submit' : 'Next'}<ArrowRight className="h-3.5 w-3.5 ml-1" /></Button>
        </div>
      </div>
    </div>
  )
}
