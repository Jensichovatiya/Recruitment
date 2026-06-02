import { useState } from 'react'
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
  const [errors, setErrors] = useState<Record<string, string>>({})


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
    createdBy: 'Admin',
    sourceFrom: 'Web Portal'
  })

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target
    setFormData(prev => ({ ...prev, [name]: value }))

    if (step === 0) {
      setErrors(prev => {
        const nextErrors = { ...prev }
        
        if (name === 'fullName') {
          if (!value.trim()) {
            nextErrors.fullName = 'Full name is required'
          } else if (!/^[a-zA-Z\s]+$/.test(value)) {
            nextErrors.fullName = 'Name cannot contain symbols or numbers'
          } else {
            const firstName = value.trim().split(/\s+/)[0] || ''
            if (firstName.length < 3) {
              nextErrors.fullName = 'First name must be at least 3 characters long'
            } else {
              delete nextErrors.fullName
            }
          }
        }

        if (name === 'email') {
          if (!value.trim()) {
            nextErrors.email = 'Email is required'
          } else {
            const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
            if (!emailRegex.test(value)) {
              nextErrors.email = 'Invalid email format'
            } else if (/[A-Z]/.test(value)) {
              nextErrors.email = 'Email cannot contain capital letters'
            } else {
              delete nextErrors.email
            }
          }
        }

        if (name === 'linkedInURL') {
          if (!value.trim()) {
            nextErrors.linkedInURL = 'LinkedIn / portfolio URL is required'
          } else {
            try {
              const urlStr = value.startsWith('http://') || value.startsWith('https://') 
                ? value 
                : `https://${value}`
              const parsed = new URL(urlStr)
              if (!parsed.hostname.includes('.')) {
                nextErrors.linkedInURL = 'Please enter a valid URL'
              } else {
                delete nextErrors.linkedInURL
              }
            } catch (_) {
              nextErrors.linkedInURL = 'Please enter a valid URL'
            }
          }
        }

        if (name === 'whyTeach') {
          if (!value.trim()) {
            nextErrors.whyTeach = 'Description is required'
          } else if (value.trim().length < 10) {
            nextErrors.whyTeach = 'Description must be at least 10 characters long'
          } else {
            delete nextErrors.whyTeach
          }
        }

        return nextErrors
      })
    } else if (step === 1) {
      setErrors(prev => {
        const nextErrors = { ...prev }

        if (name === 'primaryExpertise') {
          if (!value.trim()) {
            nextErrors.primaryExpertise = 'Primary expertise is required'
          } else if (value.trim().length < 3) {
            nextErrors.primaryExpertise = 'Primary expertise must be at least 3 characters long'
          } else {
            delete nextErrors.primaryExpertise
          }
        }

        if (name === 'yearsExperience') {
          if (!value.trim()) {
            nextErrors.yearsExperience = 'Years of professional experience is required'
          } else if (isNaN(parseInt(value)) || parseInt(value) < 0) {
            nextErrors.yearsExperience = 'Please enter a valid number of years'
          } else {
            delete nextErrors.yearsExperience
          }
        }

        if (name === 'notableClients') {
          if (!value.trim()) {
            nextErrors.notableClients = 'Notable employers / clients is required'
          } else if (value.trim().length < 3) {
            nextErrors.notableClients = 'Notable employers / clients must be at least 3 characters long'
          } else {
            delete nextErrors.notableClients
          }
        }

        if (name === 'teachingHistory') {
          if (!value.trim()) {
            nextErrors.teachingHistory = 'Teaching history description is required'
          } else if (value.trim().length < 10) {
            nextErrors.teachingHistory = 'Teaching history must be at least 10 characters long'
          } else {
            delete nextErrors.teachingHistory
          }
        }

        return nextErrors
      })
    } else if (step === 2) {
      setErrors(prev => {
        const nextErrors = { ...prev }

        if (name === 'courseTitle') {
          if (!value.trim()) {
            nextErrors.courseTitle = 'Course title is required'
          } else if (value.trim().length < 3) {
            nextErrors.courseTitle = 'Course title must be at least 3 characters long'
          } else {
            delete nextErrors.courseTitle
          }
        }

        if (name === 'shortDescription') {
          if (!value.trim()) {
            nextErrors.shortDescription = 'Short description is required'
          } else if (value.trim().length < 10) {
            nextErrors.shortDescription = 'Short description must be at least 10 characters long'
          } else {
            delete nextErrors.shortDescription
          }
        }

        if (name === 'courseOutline') {
          if (!value.trim()) {
            nextErrors.courseOutline = 'Outline is required'
          } else if (value.trim().length < 10) {
            nextErrors.courseOutline = 'Outline must be at least 10 characters long'
          } else {
            delete nextErrors.courseOutline
          }
        }

        return nextErrors
      })
    } else if (step === 3) {
      setErrors(prev => {
        const nextErrors = { ...prev }

        if (name === 'countryOfResidence') {
          if (!value.trim()) {
            nextErrors.countryOfResidence = 'Country of residence is required'
          } else if (value.trim().length < 3) {
            nextErrors.countryOfResidence = 'Country of residence must be at least 3 characters long'
          } else {
            delete nextErrors.countryOfResidence
          }
        }

        if (name === 'taxID') {
          if (!value.trim()) {
            nextErrors.taxID = 'PAN / Tax ID is required'
          } else if (value.trim().length < 5) {
            nextErrors.taxID = 'PAN / Tax ID must be at least 5 characters long'
          } else {
            delete nextErrors.taxID
          }
        }

        if (name === 'payoutMethod') {
          if (!value.trim()) {
            nextErrors.payoutMethod = 'Payout method is required'
          } else if (value.trim().length < 3) {
            nextErrors.payoutMethod = 'Payout method must be at least 3 characters long'
          } else {
            delete nextErrors.payoutMethod
          }
        }

        return nextErrors
      })
    } else {
      if (errors[name]) {
        setErrors(prev => {
          const nextErrors = { ...prev }
          delete nextErrors[name]
          return nextErrors
        })
      }
    }
  }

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

  const validateStep = (currentStep: number): boolean => {
    const newErrors: Record<string, string> = {}

    if (currentStep === 0) {
      if (!formData.fullName.trim()) {
        newErrors.fullName = 'Full name is required'
      } else {
        if (!/^[a-zA-Z\s]+$/.test(formData.fullName)) {
          newErrors.fullName = 'Name cannot contain symbols or numbers'
        } else {
          const firstName = formData.fullName.trim().split(/\s+/)[0] || ''
          if (firstName.length < 3) {
            newErrors.fullName = 'First name must be at least 3 characters long'
          }
        }
      }

      if (!formData.email.trim()) {
        newErrors.email = 'Email is required'
      } else {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
        if (!emailRegex.test(formData.email)) {
          newErrors.email = 'Invalid email format'
        } else if (/[A-Z]/.test(formData.email)) {
          newErrors.email = 'Email cannot contain capital letters'
        }
      }

      if (!formData.linkedInURL.trim()) {
        newErrors.linkedInURL = 'LinkedIn / portfolio URL is required'
      } else {
        try {
          const urlStr = formData.linkedInURL.startsWith('http://') || formData.linkedInURL.startsWith('https://') 
            ? formData.linkedInURL 
            : `https://${formData.linkedInURL}`
          const parsed = new URL(urlStr)
          if (!parsed.hostname.includes('.')) {
            newErrors.linkedInURL = 'Please enter a valid URL'
          }
        } catch (_) {
          newErrors.linkedInURL = 'Please enter a valid URL'
        }
      }

      if (!formData.whyTeach.trim()) {
        newErrors.whyTeach = 'Description is required'
      } else if (formData.whyTeach.trim().length < 10) {
        newErrors.whyTeach = 'Description must be at least 10 characters long'
      }
    } else if (currentStep === 1) {
      if (!formData.primaryExpertise.trim()) {
        newErrors.primaryExpertise = 'Primary expertise is required'
      } else if (formData.primaryExpertise.trim().length < 3) {
        newErrors.primaryExpertise = 'Primary expertise must be at least 3 characters long'
      }
      if (!formData.yearsExperience.trim()) {
        newErrors.yearsExperience = 'Years of professional experience is required'
      } else if (isNaN(parseInt(formData.yearsExperience)) || parseInt(formData.yearsExperience) < 0) {
        newErrors.yearsExperience = 'Please enter a valid number of years'
      }
      if (!formData.notableClients.trim()) {
        newErrors.notableClients = 'Notable employers / clients is required'
      } else if (formData.notableClients.trim().length < 3) {
        newErrors.notableClients = 'Notable employers / clients must be at least 3 characters long'
      }
      if (!formData.teachingHistory.trim()) {
        newErrors.teachingHistory = 'Teaching history description is required'
      } else if (formData.teachingHistory.trim().length < 10) {
        newErrors.teachingHistory = 'Teaching history must be at least 10 characters long'
      }
    } else if (currentStep === 2) {
      if (!formData.courseTitle.trim()) {
        newErrors.courseTitle = 'Course title is required'
      } else if (formData.courseTitle.trim().length < 3) {
        newErrors.courseTitle = 'Course title must be at least 3 characters long'
      }
      if (!formData.shortDescription.trim()) {
        newErrors.shortDescription = 'Short description is required'
      } else if (formData.shortDescription.trim().length < 10) {
        newErrors.shortDescription = 'Short description must be at least 10 characters long'
      }
      if (!formData.courseOutline.trim()) {
        newErrors.courseOutline = 'Outline is required'
      } else if (formData.courseOutline.trim().length < 10) {
        newErrors.courseOutline = 'Outline must be at least 10 characters long'
      }
    } else if (currentStep === 3) {
      if (!formData.countryOfResidence.trim()) {
        newErrors.countryOfResidence = 'Country of residence is required'
      } else if (formData.countryOfResidence.trim().length < 3) {
        newErrors.countryOfResidence = 'Country of residence must be at least 3 characters long'
      }
      if (!formData.taxID.trim()) {
        newErrors.taxID = 'PAN / Tax ID is required'
      } else if (formData.taxID.trim().length < 5) {
        newErrors.taxID = 'PAN / Tax ID must be at least 5 characters long'
      }
      if (!formData.payoutMethod.trim()) {
        newErrors.payoutMethod = 'Payout method is required'
      } else if (formData.payoutMethod.trim().length < 3) {
        newErrors.payoutMethod = 'Payout method must be at least 3 characters long'
      }
    }

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const submitApplication = async () => {
    try {
      // Convert yearsExperience to number if provided
      const dataToSubmit = {
        ...formData,
        yearsExperience: formData.yearsExperience ? parseInt(formData.yearsExperience) : 0
      }

      const response = await fetch('http://localhost:5238/api/Tutor/AddEdit', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(dataToSubmit)
      })
      const data = await response.json()
      if (data.success) {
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

  const next = () => {
    if (!validateStep(step)) {
      toast.error('Please fix the validation errors before proceeding.')
      return
    }
    if (step < STEPS.length - 1) {
      setStep(step + 1)
    } else {
      submitApplication()
    }
  }

  const firstNameVal = formData.fullName.trim().split(/\s+/)[0] || ''
  const isFullNameValid = formData.fullName.trim() !== '' && 
    /^[a-zA-Z\s]+$/.test(formData.fullName) && 
    firstNameVal.length >= 3 &&
    !errors.fullName

  const isEmailValid = isFullNameValid && 
    formData.email.trim() !== '' && 
    /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email) && 
    !/[A-Z]/.test(formData.email) &&
    !errors.email

  let isLinkedInValid = false
  if (isEmailValid && formData.linkedInURL.trim() !== '' && !errors.linkedInURL) {
    try {
      const urlStr = formData.linkedInURL.startsWith('http://') || formData.linkedInURL.startsWith('https://') 
        ? formData.linkedInURL 
        : `https://${formData.linkedInURL}`
      const parsed = new URL(urlStr)
      if (parsed.hostname.includes('.')) {
        isLinkedInValid = true
      }
    } catch (_) {}
  }

  const isPrimaryExpertiseValid = formData.primaryExpertise.trim() !== '' && 
    formData.primaryExpertise.trim().length >= 3 && 
    !errors.primaryExpertise

  const isYearsExperienceValid = isPrimaryExpertiseValid && 
    formData.yearsExperience.trim() !== '' && 
    !isNaN(parseInt(formData.yearsExperience)) && 
    parseInt(formData.yearsExperience) >= 0 &&
    !errors.yearsExperience

  const isNotableClientsValid = isYearsExperienceValid && 
    formData.notableClients.trim() !== '' && 
    formData.notableClients.trim().length >= 3 &&
    !errors.notableClients

  const isCourseTitleValid = formData.courseTitle.trim() !== '' && 
    formData.courseTitle.trim().length >= 3 && 
    !errors.courseTitle

  const isShortDescriptionValid = isCourseTitleValid && 
    formData.shortDescription.trim() !== '' && 
    formData.shortDescription.trim().length >= 10 && 
    !errors.shortDescription

  const isCourseOutlineValid = isShortDescriptionValid && 
    formData.courseOutline.trim() !== '' && 
    formData.courseOutline.trim().length >= 10 && 
    !errors.courseOutline

  const isCountryOfResidenceValid = formData.countryOfResidence.trim() !== '' && 
    formData.countryOfResidence.trim().length >= 3 && 
    !errors.countryOfResidence

  const isTaxIDValid = isCountryOfResidenceValid && 
    formData.taxID.trim() !== '' && 
    formData.taxID.trim().length >= 5 && 
    !errors.taxID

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
                <div>
                  <Label className="text-xs">Full name</Label>
                  <Input name="fullName" value={formData.fullName} onChange={handleChange} className={cn("mt-1 h-9 text-xs", errors.fullName && "border-destructive")} />
                  {errors.fullName && <p className="text-[10px] text-destructive mt-1">{errors.fullName}</p>}
                </div>
                <div>
                  <Label className={cn("text-xs", !isFullNameValid && "opacity-50")}>Email</Label>
                  <Input type="email" name="email" value={formData.email} onChange={handleChange} disabled={!isFullNameValid} className={cn("mt-1 h-9 text-xs", errors.email && "border-destructive")} />
                  {errors.email && <p className="text-[10px] text-destructive mt-1">{errors.email}</p>}
                </div>
                <div>
                  <Label className={cn("text-xs", !isEmailValid && "opacity-50")}>LinkedIn / portfolio URL</Label>
                  <Input name="linkedInURL" value={formData.linkedInURL} onChange={handleChange} disabled={!isEmailValid} className={cn("mt-1 h-9 text-xs", errors.linkedInURL && "border-destructive")} />
                  {errors.linkedInURL && <p className="text-[10px] text-destructive mt-1">{errors.linkedInURL}</p>}
                </div>
                <div>
                  <Label className={cn("text-xs", !isLinkedInValid && "opacity-50")}>Why do you want to teach on Tracket?</Label>
                  <Textarea name="whyTeach" value={formData.whyTeach} onChange={handleChange} disabled={!isLinkedInValid} rows={4} className={cn("mt-1 text-xs", errors.whyTeach && "border-destructive")} />
                  {errors.whyTeach && <p className="text-[10px] text-destructive mt-1">{errors.whyTeach}</p>}
                </div>
              </>
            )}
            {step === 1 && (
              <>
                <div>
                  <Label className="text-xs">Primary expertise</Label>
                  <Input name="primaryExpertise" value={formData.primaryExpertise} onChange={handleChange} placeholder="e.g. React, Data Science, UX Design" className={cn("mt-1 h-9 text-xs", errors.primaryExpertise && "border-destructive")} />
                  {errors.primaryExpertise && <p className="text-[10px] text-destructive mt-1">{errors.primaryExpertise}</p>}
                </div>
                <div>
                  <Label className={cn("text-xs", !isPrimaryExpertiseValid && "opacity-50")}>Years of professional experience</Label>
                  <Input type="number" name="yearsExperience" value={formData.yearsExperience} onChange={handleChange} disabled={!isPrimaryExpertiseValid} className={cn("mt-1 h-9 text-xs", errors.yearsExperience && "border-destructive")} />
                  {errors.yearsExperience && <p className="text-[10px] text-destructive mt-1">{errors.yearsExperience}</p>}
                </div>
                <div>
                  <Label className={cn("text-xs", !isYearsExperienceValid && "opacity-50")}>Notable employers / clients</Label>
                  <Textarea name="notableClients" value={formData.notableClients} onChange={handleChange} disabled={!isYearsExperienceValid} rows={2} className={cn("mt-1 text-xs", errors.notableClients && "border-destructive")} />
                  {errors.notableClients && <p className="text-[10px] text-destructive mt-1">{errors.notableClients}</p>}
                </div>
                <div>
                  <Label className={cn("text-xs", !isNotableClientsValid && "opacity-50")}>Have you taught before?</Label>
                  <Textarea name="teachingHistory" value={formData.teachingHistory} onChange={handleChange} disabled={!isNotableClientsValid} placeholder="Workshops, university, YouTube, etc." rows={3} className={cn("mt-1 text-xs", errors.teachingHistory && "border-destructive")} />
                  {errors.teachingHistory && <p className="text-[10px] text-destructive mt-1">{errors.teachingHistory}</p>}
                </div>
              </>
            )}
            {step === 2 && (
              <>
                <div>
                  <Label className="text-xs">Course title</Label>
                  <Input name="courseTitle" value={formData.courseTitle} onChange={handleChange} className={cn("mt-1 h-9 text-xs", errors.courseTitle && "border-destructive")} placeholder="e.g. The Complete React Bootcamp" />
                  {errors.courseTitle && <p className="text-[10px] text-destructive mt-1">{errors.courseTitle}</p>}
                </div>
                <div>
                  <Label className={cn("text-xs", !isCourseTitleValid && "opacity-50")}>Short description</Label>
                  <Textarea name="shortDescription" value={formData.shortDescription} onChange={handleChange} disabled={!isCourseTitleValid} rows={3} className={cn("mt-1 text-xs", errors.shortDescription && "border-destructive")} />
                  {errors.shortDescription && <p className="text-[10px] text-destructive mt-1">{errors.shortDescription}</p>}
                </div>
                <div>
                  <Label className={cn("text-xs", !isShortDescriptionValid && "opacity-50")}>Outline (one bullet per lesson)</Label>
                  <Textarea name="courseOutline" value={formData.courseOutline} onChange={handleChange} disabled={!isShortDescriptionValid} rows={6} className={cn("mt-1 text-xs font-mono", errors.courseOutline && "border-destructive")} placeholder="• Intro\n• JSX basics\n…" />
                  {errors.courseOutline && <p className="text-[10px] text-destructive mt-1">{errors.courseOutline}</p>}
                </div>
                <div 
                  className={cn("border-2 border-dashed rounded-md p-4 text-center bg-muted/30 cursor-pointer hover:bg-muted/50", !isCourseOutlineValid && "pointer-events-none opacity-50")}
                  onClick={() => {
                    if (isCourseOutlineValid) {
                      document.getElementById('video-upload')?.click()
                    }
                  }}
                >
                  <Upload className="h-6 w-6 text-muted-foreground mx-auto mb-2" />
                  <p className="text-xs">{formData.sampleVideoURL ? `Selected: ${formData.sampleVideoURL}` : 'Upload a sample lesson video (optional)'}</p>
                  <p className="text-[10px] text-muted-foreground">3-5 min, MP4, max 200 MB</p>
                  <input 
                    type="file" 
                    id="video-upload" 
                    className="hidden" 
                    accept="video/mp4" 
                    onChange={(e) => {
                      const file = e.target.files?.[0]
                      if (file) {
                        toast.success(`Selected file: ${file.name}`)
                        setFormData(prev => ({ ...prev, sampleVideoURL: file.name }))
                      }
                    }}
                  />
                </div>
              </>
            )}
            {step === 3 && (
              <>
                <div>
                  <Label className="text-xs">Country of residence</Label>
                  <Input name="countryOfResidence" value={formData.countryOfResidence} onChange={handleChange} className={cn("mt-1 h-9 text-xs", errors.countryOfResidence && "border-destructive")} />
                  {errors.countryOfResidence && <p className="text-[10px] text-destructive mt-1">{errors.countryOfResidence}</p>}
                </div>
                <div>
                  <Label className={cn("text-xs", !isCountryOfResidenceValid && "opacity-50")}>PAN / Tax ID</Label>
                  <Input name="taxID" value={formData.taxID} onChange={handleChange} disabled={!isCountryOfResidenceValid} className={cn("mt-1 h-9 text-xs", errors.taxID && "border-destructive")} />
                  {errors.taxID && <p className="text-[10px] text-destructive mt-1">{errors.taxID}</p>}
                </div>
                <div>
                  <Label className={cn("text-xs", !isTaxIDValid && "opacity-50")}>Payout method</Label>
                  <Input name="payoutMethod" value={formData.payoutMethod} onChange={handleChange} disabled={!isTaxIDValid} placeholder="UPI ID or bank account" className={cn("mt-1 h-9 text-xs", errors.payoutMethod && "border-destructive")} />
                  {errors.payoutMethod && <p className="text-[10px] text-destructive mt-1">{errors.payoutMethod}</p>}
                </div>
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
          <Button variant="outline" disabled={step === 0} onClick={() => setStep(step - 1)}><ArrowLeft className="h-3.5 w-3.5 mr-1" />Back</Button>
          <Button onClick={next}>{step === STEPS.length - 1 ? 'Submit' : 'Next'}<ArrowRight className="h-3.5 w-3.5 ml-1" /></Button>
        </div>
      </div>
    </div>
  )
}
