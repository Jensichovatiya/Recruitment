import { useState, useEffect } from 'react'
import { cn } from '@/lib/utils'
import {
  MapPin, Mail, Phone, Globe, Linkedin, Github,
  Plus, Pencil, Trash2, Briefcase, GraduationCap, Code,
  Award, Languages, Camera, Save, ArrowLeft, ArrowRight,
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

import { toast } from 'sonner'
import { CandidatePortalLayout } from '@/components/layout/candidate-portal-layout'
import { DatePicker } from '@/components/ui/date-picker'
import {
  useCandidateProfile, setCandidateProfile,
  type Experience, type Education, type Project,
} from '@/lib/candidate-profile-store'
import { ExperienceDrawer, EducationDrawer, ProjectDrawer } from '@/components/candidate/profile-form-drawers'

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
    } catch {}
  }
  return ''
}

const validateName = (name: string): string => {
  const trimmed = (name || '').trim()
  if (!trimmed) {
    return 'Name is required'
  }
  if (trimmed.length < 3) {
    return 'Must be at least 3 characters'
  }
  const regex = /^[a-zA-Z\s]+$/
  if (!regex.test(trimmed)) {
    return 'Only letters and spaces are allowed'
  }
  return ''
}

const validateEmail = (email: string): string => {
  const val = email || ''
  if (!val) {
    return 'Email is required'
  }
  if (/[A-Z]/.test(val)) {
    return 'Capital letters are not allowed'
  }
  const emailRegex = /^[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}$/
  if (!emailRegex.test(val)) {
    return 'Invalid email format'
  }
  return ''
}

const validatePhone = (phone: string): string => {
  const val = phone || ''
  if (!val) {
    return 'Phone number is required'
  }
  const regex = /^\d+$/
  if (!regex.test(val)) {
    return 'Only numbers are allowed'
  }
  if (val.length > 15) {
    return 'Must not be more than 15 digits'
  }
  return ''
}

const validateRequired = (val: string, name: string): string => {
  return (val || '').trim() ? '' : `${name} is required`
}

const parseDobString = (dobStr: string): Date | undefined => {
  if (!dobStr) return undefined
  const cleaned = dobStr.trim()
  if (/^\d{4}-\d{2}-\d{2}/.test(cleaned)) {
    const d = new Date(cleaned)
    return isNaN(d.getTime()) ? undefined : d
  }
  const match = cleaned.match(/^(\d{2})-(\d{2})-(\d{4})/)
  if (match) {
    const day = parseInt(match[1], 10)
    const month = parseInt(match[2], 10) - 1
    const year = parseInt(match[3], 10)
    const d = new Date(year, month, day)
    return isNaN(d.getTime()) ? undefined : d
  }
  const d = new Date(cleaned)
  return isNaN(d.getTime()) ? undefined : d
}

const validateDob = (val: string): string => {
  if (!val) {
    return 'Date of birth is required'
  }
  const birthDate = parseDobString(val)
  if (!birthDate) {
    return 'Invalid date format'
  }
  const today = new Date()
  let age = today.getFullYear() - birthDate.getFullYear()
  const m = today.getMonth() - birthDate.getMonth()
  if (m < 0 || (m === 0 && today.getDate() < birthDate.getDate())) {
    age--
  }
  if (age < 5) {
    return 'Candidate must be at least 5 years old'
  }
  return ''
}

const validateAbout = (val: string): string => {
  const trimmed = (val || '').trim()
  if (!trimmed) {
    return 'About summary is required'
  }
  if (trimmed.length < 10) {
    return 'Please write at least 10 characters'
  }
  return ''
}

const validateUrl = (url: string, fieldName: string): string => {
  const val = (url || '').trim()
  if (!val) {
    return `${fieldName} is required`
  }
  // Broad URL regex supporting localhost, ports, IPs, and standard domains
  const urlRegex = /^(https?:\/\/)?(localhost|\d{1,3}\.\d{1,3}\.\d{1,3}\.\d{1,3}|[-a-zA-Z0-9@:%._\+~#=]{1,256}\.[a-zA-Z0-9()]{1,6})\b([-a-zA-Z0-9()@:%_\+.~#?&//=]*)$/i
  if (!urlRegex.test(val)) {
    return `Invalid ${fieldName} URL format`
  }
  return ''
}

const validateLinkedIn = (url: string): string => {
  return validateUrl(url, 'LinkedIn')
}

const validateGitHub = (url: string): string => {
  return validateUrl(url, 'GitHub')
}

export default function CandidateProfilePage() {
  const candidateId = getDynamicCandidateId()
  const profile = useCandidateProfile()
  const { experience, education, projects, skills, languages } = profile
  const [activeTab, setActiveTab] = useState('basic')
  const [skillInput, setSkillInput] = useState('')
  const [languageInput, setLanguageInput] = useState('')
  const [certificates, setCertificates] = useState<any[]>([])
  const [firstNameError, setFirstNameError] = useState('')
  const [lastNameError, setLastNameError] = useState('')
  const [emailError, setEmailError] = useState('')
  const [phoneError, setPhoneError] = useState('')
  const [locationError, setLocationError] = useState('')
  const [dobError, setDobError] = useState('')
  const [headlineError, setHeadlineError] = useState('')
  const [aboutError, setAboutError] = useState('')
  const [websiteError, setWebsiteError] = useState('')
  const [linkedinError, setLinkedinError] = useState('')
  const [githubError, setGithubError] = useState('')
  const [portfolioError, setPortfolioError] = useState('')

  const [expDialog, setExpDialog] = useState<{ open: boolean; editing: Experience | null }>({ open: false, editing: null })
  const [eduDialog, setEduDialog] = useState<{ open: boolean; editing: Education | null }>({ open: false, editing: null })
  const [projDialog, setProjDialog] = useState<{ open: boolean; editing: Project | null }>({ open: false, editing: null })

  useEffect(() => {
    if (!candidateId) return
    fetch(`${import.meta.env.VITE_CANDIDATE_API_URL}/api/Candidate/GetProfile?candidateId=${candidateId}`)
      .then(res => res.json())
      .then(resData => {
        if (resData.success && resData.data) {
          const data = resData.data;
          setCandidateProfile({
            username: data.username || '',
            firstName: data.firstName || '',
            lastName: data.lastName || '',
            email: data.email || '',
            phone: data.phone || '',
            location: data.location || '',
            dob: (() => {
              if (!data.dob) return ''
              const parsed = parseDobString(data.dob)
              if (!parsed) return ''
              return `${parsed.getFullYear()}-${String(parsed.getMonth() + 1).padStart(2, '0')}-${String(parsed.getDate()).padStart(2, '0')}`
            })(),
            headline: data.headline || '',
            about: data.about || '',
            website: data.website || '',
            linkedin: data.linkedin || '',
            github: data.github || '',
            portfolio: data.portfolio || '',
          })
        }
      })

    fetch(`${import.meta.env.VITE_CANDIDATE_API_URL}/api/Candidate/GetExperienceByCandidateId?candidateId=${candidateId}`)
      .then(res => res.json())
      .then(r => {
        if (r.success && r.data) {
          setCandidateProfile({ experience: r.data.map((item: any) => ({
            id: item.experienceId.toString(),
            role: item.role,
            company: item.company,
            from: item.fromDate,
            to: item.toDate,
            current: item.isCurrent,
            desc: item.description
          }))})
        }
      })

    fetch(`${import.meta.env.VITE_CANDIDATE_API_URL}/api/Candidate/GetEducationByCandidateId?candidateId=${candidateId}`)
      .then(res => res.json())
      .then(r => {
        if (r.success && r.data) {
          setCandidateProfile({ education: r.data.map((item: any) => ({
            id: item.educationId.toString(),
            degree: item.degree,
            school: item.school,
            field: item.field,
            from: item.fromDate,
            to: item.toDate,
            current: item.isCurrent,
            grade: item.grade,
            desc: item.description
          }))})
        }
      })

    fetch(`${import.meta.env.VITE_CANDIDATE_API_URL}/api/Candidate/GetProjectsByCandidateId?candidateId=${candidateId}`)
      .then(res => res.json())
      .then(r => {
        if (r.success && r.data) {
          setCandidateProfile({ projects: r.data.map((item: any) => ({
            id: item.projectId.toString(),
            title: item.title,
            tech: item.tech,
            link: item.link,
            completedOn: item.completedOn,
            desc: item.description
          }))})
        }
      })

    fetch(`${import.meta.env.VITE_CANDIDATE_API_URL}/api/Candidate/GetSkillsByCandidateId?candidateId=${candidateId}`)
      .then(res => res.json())
      .then(r => {
        if (r.success && r.data) {
          setCandidateProfile({ skills: r.data })
        }
      })

    fetch(`${import.meta.env.VITE_CANDIDATE_API_URL}/api/Candidate/GetLanguagesByCandidateId?candidateId=${candidateId}`)
      .then(res => res.json())
      .then(r => {
        if (r.success && r.data) {
          setCandidateProfile({ languages: r.data })
        }
      })

    fetch(`${import.meta.env.VITE_MENTORING_API_URL}/api/Certificates/GetAll/${candidateId}`)
      .then(res => res.json())
      .then(r => {
        if (r.success && r.data) {
          setCertificates(r.data)
        }
      })
  }, [candidateId])

  const handleNextFromBasic = () => {
    const fNameErr = validateName(profile.firstName)
    const lNameErr = validateName(profile.lastName)
    const emailErr = validateEmail(profile.email)
    const phoneErr = validatePhone(profile.phone)
    const locationErr = validateRequired(profile.location, 'Location')
    const dobErr = validateDob(profile.dob)
    const headlineErr = validateRequired(profile.headline, 'Headline')
    const aboutErr = validateAbout(profile.about)

    const websiteErr = validateUrl(profile.website, 'Website')
    const linkedinErr = validateLinkedIn(profile.linkedin)
    const githubErr = validateGitHub(profile.github)
    const portfolioErr = validateUrl(profile.portfolio, 'Portfolio')

    setFirstNameError(fNameErr)
    setLastNameError(lNameErr)
    setEmailError(emailErr)
    setPhoneError(phoneErr)
    setLocationError(locationErr)
    setDobError(dobErr)
    setHeadlineError(headlineErr)
    setAboutError(aboutErr)
    setWebsiteError(websiteErr)
    setLinkedinError(linkedinErr)
    setGithubError(githubErr)
    setPortfolioError(portfolioErr)

    if (fNameErr || lNameErr || emailErr || phoneErr || locationErr || dobErr || headlineErr || aboutErr || websiteErr || linkedinErr || githubErr || portfolioErr) {
      toast.error('Please fix validation errors before moving to the next section.')
      return
    }
    setActiveTab('experience')
  }

  const handleSaveProfile = () => {
    const fNameErr = validateName(profile.firstName)
    const lNameErr = validateName(profile.lastName)
    const emailErr = validateEmail(profile.email)
    const phoneErr = validatePhone(profile.phone)
    const locationErr = validateRequired(profile.location, 'Location')
    const dobErr = validateDob(profile.dob)
    const headlineErr = validateRequired(profile.headline, 'Headline')
    const aboutErr = validateAbout(profile.about)

    const websiteErr = validateUrl(profile.website, 'Website')
    const linkedinErr = validateLinkedIn(profile.linkedin)
    const githubErr = validateGitHub(profile.github)
    const portfolioErr = validateUrl(profile.portfolio, 'Portfolio')

    if (fNameErr || lNameErr || emailErr || phoneErr || locationErr || dobErr || headlineErr || aboutErr || websiteErr || linkedinErr || githubErr || portfolioErr) {
      setFirstNameError(fNameErr)
      setLastNameError(lNameErr)
      setEmailError(emailErr)
      setPhoneError(phoneErr)
      setLocationError(locationErr)
      setDobError(dobErr)
      setHeadlineError(headlineErr)
      setAboutError(aboutErr)
      setWebsiteError(websiteErr)
      setLinkedinError(linkedinErr)
      setGithubError(githubErr)
      setPortfolioError(portfolioErr)
      toast.error('Please fix validation errors in Basic Information and Social & Web.')
      return
    }

    const payload = {
      candidateId: parseInt(candidateId),
      username: profile.username,
      firstName: profile.firstName,
      lastName: profile.lastName,
      email: profile.email,
      phone: profile.phone,
      location: profile.location,
      dob: profile.dob,
      headline: profile.headline,
      about: profile.about,
      website: profile.website,
      linkedin: profile.linkedin,
      github: profile.github,
      portfolio: profile.portfolio,
      experience: JSON.stringify(profile.experience),
      education: JSON.stringify(profile.education),
      projects: JSON.stringify(profile.projects),
      skills: JSON.stringify(profile.skills),
      languages: JSON.stringify(profile.languages),
    }

    fetch(`${import.meta.env.VITE_CANDIDATE_API_URL}/api/Candidate/UpdateProfile`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    })
      .then(res => res.json())
      .then(resData => {
        if (resData.success) {
          toast.success('Profile saved successfully!')
        } else {
          toast.error(resData.message || 'Failed to save profile')
        }
      })
  }

  const handleSaveExperience = (e: Experience) => {
    const payload = {
      experienceId: expDialog.editing ? parseInt(expDialog.editing.id) : 0,
      candidateId: parseInt(candidateId),
      role: e.role,
      company: e.company,
      fromDate: e.from,
      toDate: e.to,
      isCurrent: e.current,
      description: e.desc
    }

    const url = `${import.meta.env.VITE_CANDIDATE_API_URL}/api/Candidate/SaveExperience`;

    fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    })
      .then(res => res.json())
      .then(resData => {
        if (resData.success) {
          toast.success(expDialog.editing ? 'Experience updated' : 'Experience added')
          fetch(`${import.meta.env.VITE_CANDIDATE_API_URL}/api/Candidate/GetExperienceByCandidateId?candidateId=${candidateId}`)
            .then(res => res.json())
            .then(r => {
              if (r.success && r.data) {
                setCandidateProfile({ experience: r.data.map((item: any) => ({
                  id: item.experienceId.toString(),
                  role: item.role,
                  company: item.company,
                  from: item.fromDate,
                  to: item.toDate,
                  current: item.isCurrent,
                  desc: item.description
                }))})
              }
            })
        }
      })
    setExpDialog({ open: false, editing: null })
  }

  const handleSaveEducation = (d: Education) => {
    const payload = {
      educationId: eduDialog.editing ? parseInt(eduDialog.editing.id) : 0,
      candidateId: parseInt(candidateId),
      degree: d.degree,
      school: d.school,
      field: d.field,
      fromDate: d.from,
      toDate: d.to,
      isCurrent: d.current,
      grade: d.grade,
      description: d.desc
    }

    const url = `${import.meta.env.VITE_CANDIDATE_API_URL}/api/Candidate/SaveEducation`;

    fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    })
      .then(res => res.json())
      .then(resData => {
        if (resData.success) {
          toast.success(eduDialog.editing ? 'Education updated' : 'Education added')
          fetch(`${import.meta.env.VITE_CANDIDATE_API_URL}/api/Candidate/GetEducationByCandidateId?candidateId=${candidateId}`)
            .then(res => res.json())
            .then(r => {
              if (r.success && r.data) {
                setCandidateProfile({ education: r.data.map((item: any) => ({
                  id: item.educationId.toString(),
                  degree: item.degree,
                  school: item.school,
                  field: item.field,
                  from: item.fromDate,
                  to: item.toDate,
                  current: item.isCurrent,
                  grade: item.grade,
                  desc: item.description
                }))})
              }
            })
        }
      })
    setEduDialog({ open: false, editing: null })
  }

  const handleSaveProject = (p: Project) => {
    const payload = {
      projectId: projDialog.editing ? parseInt(projDialog.editing.id) : 0,
      candidateId: parseInt(candidateId),
      title: p.title,
      tech: p.tech,
      link: p.link,
      completedOn: p.completedOn,
      description: p.desc
    }

    const url = `${import.meta.env.VITE_CANDIDATE_API_URL}/api/Candidate/SaveProject`;

    fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    })
      .then(res => res.json())
      .then(resData => {
        if (resData.success) {
          toast.success(projDialog.editing ? 'Project updated' : 'Project added')
          fetch(`${import.meta.env.VITE_CANDIDATE_API_URL}/api/Candidate/GetProjectsByCandidateId?candidateId=${candidateId}`)
            .then(res => res.json())
            .then(r => {
              if (r.success && r.data) {
                setCandidateProfile({ projects: r.data.map((item: any) => ({
                  id: item.projectId.toString(),
                  title: item.title,
                  tech: item.tech,
                  link: item.link,
                  completedOn: item.completedOn,
                  desc: item.description
                }))})
              }
            })
        }
      })
    setProjDialog({ open: false, editing: null })
  }

  const addSkill = () => {
    const v = skillInput.trim()
    if (!v || skills.includes(v)) return
    
    fetch(`${import.meta.env.VITE_CANDIDATE_API_URL}/api/Candidate/AddSkill`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ candidateId: parseInt(candidateId), skillName: v })
    })
      .then(res => res.json())
      .then(resData => {
        if (resData.success) {
          toast.success('Skill added')
          fetch(`${import.meta.env.VITE_CANDIDATE_API_URL}/api/Candidate/GetSkillsByCandidateId?candidateId=${candidateId}`)
            .then(res => res.json())
            .then(r => {
              if (r.success && r.data) {
                setCandidateProfile({ skills: r.data })
              }
            })
        }
      })
    setSkillInput('')
  }

  const deleteSkill = (s: string) => {
    fetch(`${import.meta.env.VITE_CANDIDATE_API_URL}/api/Candidate/DeleteSkill`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ candidateId: parseInt(candidateId), skillName: s })
    })
      .then(res => res.json())
      .then(resData => {
        if (resData.success) {
          toast.success('Skill deleted')
          fetch(`${import.meta.env.VITE_CANDIDATE_API_URL}/api/Candidate/GetSkillsByCandidateId?candidateId=${candidateId}`)
            .then(res => res.json())
            .then(r => {
              if (r.success && r.data) {
                setCandidateProfile({ skills: r.data })
              }
            })
        }
      })
  }

  const addLanguage = () => {
    const v = languageInput.trim()
    if (!v) return
    if (languages.some(l => l.toLowerCase() === v.toLowerCase())) {
      toast.error('Language already added'); return
    }
    
    fetch(`${import.meta.env.VITE_CANDIDATE_API_URL}/api/Candidate/AddLanguage`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ candidateId: parseInt(candidateId), languageName: v })
    })
      .then(res => res.json())
      .then(resData => {
        if (resData.success) {
          toast.success('Language added')
          fetch(`${import.meta.env.VITE_CANDIDATE_API_URL}/api/Candidate/GetLanguagesByCandidateId?candidateId=${candidateId}`)
            .then(res => res.json())
            .then(r => {
              if (r.success && r.data) {
                setCandidateProfile({ languages: r.data })
              }
            })
        }
      })
    setLanguageInput('')
  }

  const deleteLanguage = (l: string) => {
    fetch(`${import.meta.env.VITE_CANDIDATE_API_URL}/api/Candidate/DeleteLanguage`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ candidateId: parseInt(candidateId), languageName: l })
    })
      .then(res => res.json())
      .then(resData => {
        if (resData.success) {
          toast.success('Language deleted')
          fetch(`${import.meta.env.VITE_CANDIDATE_API_URL}/api/Candidate/GetLanguagesByCandidateId?candidateId=${candidateId}`)
            .then(res => res.json())
            .then(r => {
              if (r.success && r.data) {
                setCandidateProfile({ languages: r.data })
              }
            })
        }
      })
  }

  return (
    <CandidatePortalLayout
      title="My Profile"
      subtitle="Build a complete profile that recruiters can find"
      actions={
        <Button size="sm" onClick={handleSaveProfile}>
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
              <p className="mt-3 text-sm font-semibold">{profile.firstName} {profile.lastName}</p>
              <p className="text-xs text-muted-foreground">{profile.headline || 'Add a headline'}</p>
              {/* <div className="mt-3 flex flex-wrap justify-center gap-1.5">
                <Badge variant="outline" className="text-[10px]">Open to work</Badge>
                <Badge variant="outline" className="text-[10px]">Remote</Badge>
              </div> */}
            </div>
            <Separator className="my-4" />
            <div className="space-y-2 text-xs">
              {profile.email && <div className="flex items-center gap-2 text-muted-foreground"><Mail className="h-3.5 w-3.5 shrink-0" /><span className="truncate">{profile.email}</span></div>}
              {profile.phone && <div className="flex items-center gap-2 text-muted-foreground"><Phone className="h-3.5 w-3.5 shrink-0" /><span className="truncate">{profile.phone}</span></div>}
              {profile.location && <div className="flex items-center gap-2 text-muted-foreground"><MapPin className="h-3.5 w-3.5 shrink-0" /><span className="truncate">{profile.location}</span></div>}
              {profile.website && <div className="flex items-center gap-2 text-muted-foreground"><Globe className="h-3.5 w-3.5 shrink-0" /><span className="truncate">{profile.website}</span></div>}
              {profile.linkedin && <div className="flex items-center gap-2 text-muted-foreground"><Linkedin className="h-3.5 w-3.5 shrink-0" /><span className="truncate">{profile.linkedin}</span></div>}
              {profile.github && <div className="flex items-center gap-2 text-muted-foreground"><Github className="h-3.5 w-3.5 shrink-0" /><span className="truncate">{profile.github}</span></div>}
            </div>
          </CardContent>
        </Card>

        {/* Right: tabs */}
        <div className="lg:col-span-2 space-y-6">
          <Tabs value={activeTab} onValueChange={setActiveTab}>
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
                  <Field
                    label="First name"
                    value={profile.firstName}
                    error={firstNameError}
                    onChange={(e) => {
                      const val = e.target.value
                      setCandidateProfile({ firstName: val })
                      setFirstNameError(validateName(val))
                    }}
                    onBlur={() => setFirstNameError(validateName(profile.firstName))}
                  />
                  <Field
                    label="Last name"
                    value={profile.lastName}
                    error={lastNameError}
                    onChange={(e) => {
                      const val = e.target.value
                      setCandidateProfile({ lastName: val })
                      setLastNameError(validateName(val))
                    }}
                    onBlur={() => setLastNameError(validateName(profile.lastName))}
                  />
                  <Field
                    label="Email"
                    type="email"
                    value={profile.email}
                    error={emailError}
                    onChange={(e) => {
                      const val = e.target.value
                      setCandidateProfile({ email: val })
                      setEmailError(validateEmail(val))
                    }}
                    onBlur={() => setEmailError(validateEmail(profile.email))}
                  />
                  <Field
                    label="Phone"
                    value={profile.phone}
                    error={phoneError}
                    maxLength={15}
                    onChange={(e) => {
                      const val = e.target.value.replace(/\D/g, '').slice(0, 15)
                      setCandidateProfile({ phone: val })
                      setPhoneError(validatePhone(val))
                    }}
                    onBlur={() => setPhoneError(validatePhone(profile.phone))}
                  />
                  <Field
                    label="Location"
                    value={profile.location}
                    error={locationError}
                    onChange={(e) => {
                      const val = e.target.value
                      setCandidateProfile({ location: val })
                      setLocationError(validateRequired(val, 'Location'))
                    }}
                    onBlur={() => setLocationError(validateRequired(profile.location, 'Location'))}
                  />
                  <div>
                    <Label className="text-xs">Date of birth</Label>
                    <DatePicker
                      value={parseDobString(profile.dob)}
                      onValueChange={(d) => {
                        const val = d ? `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}` : ''
                        setCandidateProfile({ dob: val })
                        setDobError(validateDob(val))
                      }}
                      placeholder="Select your DOB"
                      maxDate={new Date()}
                      className={cn("mt-1 h-9 text-xs", dobError && "border-destructive focus:ring-destructive")}
                      onKeyDown={(e) => {
                        if (e.key === 'Tab') {
                          if (!profile.dob) {
                            e.preventDefault()
                            toast.error('Date of birth cannot be empty.')
                          }
                        }
                      }}
                    />
                    {dobError && <p className="text-[10px] text-destructive mt-1">{dobError}</p>}
                  </div>
                  <div className="sm:col-span-2">
                    <Label className="text-xs">Headline</Label>
                    <Input
                      value={profile.headline}
                      className={cn("mt-1 h-9 text-xs", headlineError && "border-destructive focus-visible:ring-destructive")}
                      onChange={(e) => {
                        const val = e.target.value
                        setCandidateProfile({ headline: val })
                        setHeadlineError(validateRequired(val, 'Headline'))
                      }}
                      onBlur={(e) => {
                        const val = e.currentTarget.value || ''
                        setHeadlineError(validateRequired(val, 'Headline'))
                      }}
                      onKeyDown={(e) => {
                        if (e.key === 'Tab') {
                          const val = e.currentTarget.value || ''
                          if (!val.trim()) {
                            e.preventDefault()
                            toast.error('Headline cannot be empty.')
                          }
                        }
                      }}
                      maxLength={120}
                    />
                    {headlineError && <p className="text-[10px] text-destructive mt-1">{headlineError}</p>}
                  </div>
                  <div className="sm:col-span-2">
                    <div className="flex items-center justify-between">
                      <Label className="text-xs">About</Label>
                      <span className="text-[10px] text-muted-foreground">{profile.about.length}/600</span>
                    </div>
                    <Textarea
                      rows={4}
                      className={cn("mt-1 text-xs", aboutError && "border-destructive focus-visible:ring-destructive")}
                      value={profile.about}
                      onChange={(e) => {
                        const val = e.target.value
                        setCandidateProfile({ about: val })
                        setAboutError(validateAbout(val))
                      }}
                      onBlur={(e) => {
                        const val = e.currentTarget.value || ''
                        setAboutError(validateAbout(val))
                      }}
                      onKeyDown={(e) => {
                        if (e.key === 'Tab') {
                          const val = e.currentTarget.value || ''
                          if (!val.trim()) {
                            e.preventDefault()
                            toast.error('About cannot be empty.')
                          }
                        }
                      }}
                      maxLength={600}
                    />
                    {aboutError && <p className="text-[10px] text-destructive mt-1">{aboutError}</p>}
                  </div>
                </CardContent>
              </Card>

              <Card className="mt-4">
                <CardHeader className="pb-2"><CardTitle className="text-sm">Social & web</CardTitle></CardHeader>
                <CardContent className="grid gap-3 sm:grid-cols-2">
                  <Field
                    label="Website"
                    value={profile.website}
                    error={websiteError}
                    onChange={(e) => {
                      const val = e.target.value
                      setCandidateProfile({ website: val })
                      setWebsiteError(validateUrl(val, 'Website'))
                    }}
                    onBlur={() => setWebsiteError(validateUrl(profile.website, 'Website'))}
                  />
                  <Field
                    label="LinkedIn"
                    value={profile.linkedin}
                    error={linkedinError}
                    onChange={(e) => {
                      const val = e.target.value
                      setCandidateProfile({ linkedin: val })
                      setLinkedinError(validateLinkedIn(val))
                    }}
                    onBlur={() => setLinkedinError(validateLinkedIn(profile.linkedin))}
                  />
                  <Field
                    label="GitHub"
                    value={profile.github}
                    error={githubError}
                    onChange={(e) => {
                      const val = e.target.value
                      setCandidateProfile({ github: val })
                      setGithubError(validateGitHub(val))
                    }}
                    onBlur={() => setGithubError(validateGitHub(profile.github))}
                  />
                  <Field
                    label="Portfolio"
                    value={profile.portfolio}
                    error={portfolioError}
                    onChange={(e) => {
                      const val = e.target.value
                      setCandidateProfile({ portfolio: val })
                      setPortfolioError(validateUrl(val, 'Portfolio'))
                    }}
                    onBlur={() => setPortfolioError(validateUrl(profile.portfolio, 'Portfolio'))}
                  />
                </CardContent>
              </Card>
              <div className="flex justify-end items-center mt-4">
                <Button onClick={handleNextFromBasic} className="flex items-center gap-1 text-xs">
                  Next <ArrowRight className="h-3.5 w-3.5" />
                </Button>
              </div>
            </TabsContent>

            {/* Experience */}
            <TabsContent value="experience" className="mt-4">
              <Card>
                <CardHeader className="pb-2 flex flex-row items-center justify-between">
                  <CardTitle className="text-sm flex items-center gap-2"><Briefcase className="h-4 w-4" />Work experience</CardTitle>
                  <Button size="sm" variant="outline" className="h-7 text-xs" onClick={() => setExpDialog({ open: true, editing: null })}>
                    <Plus className="mr-1 h-3.5 w-3.5" />Add experience
                  </Button>
                </CardHeader>
                <CardContent className="space-y-3">
                  {experience.map((e) => (
                    <div key={e.id} className="rounded-md border p-3 flex gap-3">
                      <div className="h-9 w-9 rounded-md bg-primary/10 text-primary flex items-center justify-center shrink-0">
                        <Briefcase className="h-4 w-4" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium">{e.role} · <span className="text-muted-foreground font-normal">{e.company}</span></p>
                        <p className="text-[10px] text-muted-foreground">{e.from} – {e.current ? 'Present' : e.to}</p>
                        {e.desc && <p className="text-xs mt-1 text-muted-foreground whitespace-pre-line">{e.desc}</p>}
                      </div>
                      <div className="flex gap-1 shrink-0">
                        <Button size="icon-sm" variant="ghost" onClick={() => setExpDialog({ open: true, editing: e })} aria-label="Edit"><Pencil className="h-3.5 w-3.5" /></Button>
                        <Button size="icon-sm" variant="ghost" className="text-destructive" onClick={() => {
                          fetch(`${import.meta.env.VITE_CANDIDATE_API_URL}/api/Candidate/DeleteExperience?experienceId=${e.id}`, { method: 'POST' })
                            .then(res => res.json())
                            .then(r => {
                              if (r.success) {
                                toast.success('Experience removed')
                                fetch(`${import.meta.env.VITE_CANDIDATE_API_URL}/api/Candidate/GetExperienceByCandidateId?candidateId=${candidateId}`)
                                  .then(res => res.json())
                                  .then(r => { if (r.success && r.data) setCandidateProfile({ experience: r.data.map((item: any) => ({ id: item.experienceId.toString(), role: item.role, company: item.company, from: item.fromDate, to: item.toDate, current: item.isCurrent, desc: item.description })) }) })
                              }
                            })
                        }} aria-label="Remove"><Trash2 className="h-3.5 w-3.5" /></Button>
                      </div>
                    </div>
                  ))}
                  {experience.length === 0 && (
                    <div className="text-center py-8">
                      <Briefcase className="h-8 w-8 text-muted-foreground/30 mx-auto mb-2" />
                      <p className="text-xs text-muted-foreground mb-3">No experience yet</p>
                      <Button size="sm" variant="outline" onClick={() => setExpDialog({ open: true, editing: null })}>
                        <Plus className="mr-1 h-3.5 w-3.5" />Add your first role
                      </Button>
                    </div>
                  )}
                </CardContent>
              </Card>
              <div className="flex justify-between items-center mt-4">
                <Button variant="outline" onClick={() => setActiveTab('basic')} className="flex items-center gap-1 text-xs">
                  <ArrowLeft className="h-3.5 w-3.5" /> Back
                </Button>
                <Button onClick={() => setActiveTab('education')} className="flex items-center gap-1 text-xs">
                  Next <ArrowRight className="h-3.5 w-3.5" />
                </Button>
              </div>
            </TabsContent>

            {/* Education */}
            <TabsContent value="education" className="mt-4">
              <Card>
                <CardHeader className="pb-2 flex flex-row items-center justify-between">
                  <CardTitle className="text-sm flex items-center gap-2"><GraduationCap className="h-4 w-4" />Education</CardTitle>
                  <Button size="sm" variant="outline" className="h-7 text-xs" onClick={() => setEduDialog({ open: true, editing: null })}>
                    <Plus className="mr-1 h-3.5 w-3.5" />Add education
                  </Button>
                </CardHeader>
                <CardContent className="space-y-3">
                  {education.map((d) => (
                    <div key={d.id} className="rounded-md border p-3 flex gap-3">
                      <div className="h-9 w-9 rounded-md bg-primary/10 text-primary flex items-center justify-center shrink-0">
                        <GraduationCap className="h-4 w-4" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium">{d.degree}{d.field ? ` · ${d.field}` : ''}</p>
                        <p className="text-xs text-muted-foreground">{d.school}</p>
                        <p className="text-[10px] text-muted-foreground">
                          {d.from} – {d.current ? 'Present' : d.to}{d.grade ? ` · ${d.grade}` : ''}
                        </p>
                        {d.desc && <p className="text-xs mt-1 text-muted-foreground whitespace-pre-line">{d.desc}</p>}
                      </div>
                      <div className="flex gap-1 shrink-0">
                        <Button size="icon-sm" variant="ghost" onClick={() => setEduDialog({ open: true, editing: d })} aria-label="Edit"><Pencil className="h-3.5 w-3.5" /></Button>
                        <Button size="icon-sm" variant="ghost" className="text-destructive" onClick={() => {
                          fetch(`${import.meta.env.VITE_CANDIDATE_API_URL}/api/Candidate/DeleteEducation?educationId=${d.id}`, { method: 'POST' })
                            .then(res => res.json())
                            .then(r => {
                              if (r.success) {
                                toast.success('Education removed')
                                fetch(`${import.meta.env.VITE_CANDIDATE_API_URL}/api/Candidate/GetEducationByCandidateId?candidateId=${candidateId}`)
                                  .then(res => res.json())
                                  .then(r => { if (r.success && r.data) setCandidateProfile({ education: r.data.map((item: any) => ({ id: item.educationId.toString(), degree: item.degree, school: item.school, field: item.field, from: item.fromDate, to: item.toDate, current: item.isCurrent, grade: item.grade, desc: item.description })) }) })
                              }
                            })
                        }} aria-label="Remove"><Trash2 className="h-3.5 w-3.5" /></Button>
                      </div>
                    </div>
                  ))}
                  {education.length === 0 && (
                    <div className="text-center py-8">
                      <GraduationCap className="h-8 w-8 text-muted-foreground/30 mx-auto mb-2" />
                      <p className="text-xs text-muted-foreground mb-3">No education added yet</p>
                      <Button size="sm" variant="outline" onClick={() => setEduDialog({ open: true, editing: null })}>
                        <Plus className="mr-1 h-3.5 w-3.5" />Add your school
                      </Button>
                    </div>
                  )}
                </CardContent>
              </Card>
              <div className="flex justify-between items-center mt-4">
                <Button variant="outline" onClick={() => setActiveTab('experience')} className="flex items-center gap-1 text-xs">
                  <ArrowLeft className="h-3.5 w-3.5" /> Back
                </Button>
                <Button onClick={() => setActiveTab('skills')} className="flex items-center gap-1 text-xs">
                  Next <ArrowRight className="h-3.5 w-3.5" />
                </Button>
              </div>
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
                        <button onClick={() => deleteSkill(s)} className="ml-1 hover:text-destructive">×</button>
                      </Badge>
                    ))}
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="pb-2"><CardTitle className="text-sm flex items-center gap-2"><Languages className="h-4 w-4" />Languages</CardTitle></CardHeader>
                <CardContent>
                  <div className="flex gap-2 mb-3">
                    <Input
                      value={languageInput}
                      onChange={(e) => setLanguageInput(e.target.value)}
                      placeholder="Add a language (e.g. Spanish)"
                      className="h-9 text-xs"
                      onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), addLanguage())}
                    />
                    <Button size="sm" onClick={addLanguage}>Add</Button>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {languages.map((l) => (
                      <Badge key={l} variant="secondary" className="text-xs gap-1 pr-1">
                        {l}
                        <button onClick={() => deleteLanguage(l)} className="ml-1 hover:text-destructive">×</button>
                      </Badge>
                    ))}
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="pb-2"><CardTitle className="text-sm flex items-center gap-2"><Award className="h-4 w-4" />Certificates</CardTitle></CardHeader>
                <CardContent className="space-y-3">
                  {certificates.map((c) => (
                    <div key={c.certificateNumber} className="rounded-md border p-3 flex gap-3">
                      <div className="h-9 w-9 rounded-md bg-primary/10 text-primary flex items-center justify-center shrink-0">
                        <Award className="h-4 w-4" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium">{c.certificateName}</p>
                        <p className="text-xs text-muted-foreground">{c.issuer}</p>
                        <p className="text-[10px] text-muted-foreground">Issued {new Date(c.issuedOn).toLocaleDateString()}</p>
                      </div>
                    </div>
                  ))}
                  {certificates.length === 0 && (
                    <div className="text-muted-foreground text-xs py-4 text-center">
                      No certificates earned yet.
                    </div>
                  )}
                </CardContent>
              </Card>
              <div className="flex justify-between items-center mt-4">
                <Button variant="outline" onClick={() => setActiveTab('education')} className="flex items-center gap-1 text-xs">
                  <ArrowLeft className="h-3.5 w-3.5" /> Back
                </Button>
                <Button onClick={() => setActiveTab('projects')} className="flex items-center gap-1 text-xs">
                  Next <ArrowRight className="h-3.5 w-3.5" />
                </Button>
              </div>
            </TabsContent>

            {/* Projects */}
            <TabsContent value="projects" className="mt-4">
              <Card>
                <CardHeader className="pb-2 flex flex-row items-center justify-between">
                  <CardTitle className="text-sm flex items-center gap-2"><Code className="h-4 w-4" />Projects</CardTitle>
                  <Button size="sm" variant="outline" className="h-7 text-xs" onClick={() => setProjDialog({ open: true, editing: null })}>
                    <Plus className="mr-1 h-3.5 w-3.5" />Add project
                  </Button>
                </CardHeader>
                <CardContent className="space-y-3">
                  {projects.map((p) => (
                    <div key={p.id} className="rounded-md border p-3 flex gap-3">
                      <div className="h-9 w-9 rounded-md bg-primary/10 text-primary flex items-center justify-center shrink-0">
                        <Code className="h-4 w-4" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium">{p.title}</p>
                        {p.tech && <p className="text-[10px] text-muted-foreground">{p.tech}</p>}
                        {p.link && (
                          <a href={p.link.startsWith('http') ? p.link : `https://${p.link}`} target="_blank" rel="noopener noreferrer" className="text-[10px] text-primary hover:underline break-all">
                            {p.link}
                          </a>
                        )}
                        {p.completedOn && <p className="text-[10px] text-muted-foreground">Completed {p.completedOn}</p>}
                        {p.desc && <p className="text-xs mt-1 text-muted-foreground whitespace-pre-line">{p.desc}</p>}
                      </div>
                      <div className="flex gap-1 shrink-0">
                        <Button size="icon-sm" variant="ghost" onClick={() => setProjDialog({ open: true, editing: p })} aria-label="Edit"><Pencil className="h-3.5 w-3.5" /></Button>
                        <Button size="icon-sm" variant="ghost" className="text-destructive" onClick={() => {
                          fetch(`${import.meta.env.VITE_CANDIDATE_API_URL}/api/Candidate/DeleteProject?projectId=${p.id}`, { method: 'POST' })
                            .then(res => res.json())
                            .then(r => {
                              if (r.success) {
                                toast.success('Project removed')
                                fetch(`${import.meta.env.VITE_CANDIDATE_API_URL}/api/Candidate/GetProjectsByCandidateId?candidateId=${candidateId}`)
                                  .then(res => res.json())
                                  .then(r => { if (r.success && r.data) setCandidateProfile({ projects: r.data.map((item: any) => ({ id: item.projectId.toString(), title: item.title, tech: item.tech, link: item.link, completedOn: item.completedOn, desc: item.description })) }) })
                              }
                            })
                        }} aria-label="Remove"><Trash2 className="h-3.5 w-3.5" /></Button>
                      </div>
                    </div>
                  ))}
                  {projects.length === 0 && (
                    <div className="text-center py-8">
                      <Code className="h-8 w-8 text-muted-foreground/30 mx-auto mb-2" />
                      <p className="text-xs text-muted-foreground mb-3">No projects added yet</p>
                      <Button size="sm" variant="outline" onClick={() => setProjDialog({ open: true, editing: null })}>
                        <Plus className="mr-1 h-3.5 w-3.5" />Add your first project
                      </Button>
                    </div>
                  )}
                </CardContent>
              </Card>
              <div className="flex justify-between items-center mt-4">
                <Button variant="outline" onClick={() => setActiveTab('skills')} className="flex items-center gap-1 text-xs">
                  <ArrowLeft className="h-3.5 w-3.5" /> Back
                </Button>
                <Button onClick={handleSaveProfile} className="flex items-center gap-1 text-xs">
                  <Save className="mr-1.5 h-3.5 w-3.5" /> Save changes
                </Button>
              </div>
            </TabsContent>
          </Tabs>
        </div>
      </div>

      <ExperienceDrawer
        state={expDialog}
        onClose={() => setExpDialog({ open: false, editing: null })}
        onSave={handleSaveExperience}
      />
      <EducationDrawer
        state={eduDialog}
        onClose={() => setEduDialog({ open: false, editing: null })}
        onSave={handleSaveEducation}
      />
      <ProjectDrawer
        state={projDialog}
        onClose={() => setProjDialog({ open: false, editing: null })}
        onSave={handleSaveProject}
      />
    </CandidatePortalLayout>
  )
}

function Field({ label, error, onBlur, onKeyDown, ...props }: { label: string; error?: string } & Omit<React.InputHTMLAttributes<HTMLInputElement>, 'size'>) {
  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Tab') {
      const val = e.currentTarget.value || ''
      if (!val.trim()) {
        e.preventDefault()
        toast.error(`${label} cannot be empty.`)
        return
      }
    }
    if (onKeyDown) {
      onKeyDown(e)
    }
  }

  const handleBlur = (e: React.FocusEvent<HTMLInputElement>) => {
    if (onBlur) {
      onBlur(e)
    }
  }

  return (
    <div>
      <Label className="text-xs">{label}</Label>
      <Input
        {...props}
        onKeyDown={handleKeyDown}
        onBlur={handleBlur}
        className={cn("mt-1 h-9 text-xs", error && "border-destructive focus-visible:ring-destructive")}
      />
      {error && <p className="text-[10px] text-destructive mt-1">{error}</p>}
    </div>
  )
}

