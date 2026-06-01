import { useState, useEffect } from 'react'
import {
  MapPin, Mail, Phone, Globe, Linkedin, Github,
  Plus, Pencil, Trash2, Briefcase, GraduationCap, Code,
  Award, Languages, Camera, Save,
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
  useCandidateProfile, setCandidateProfile, resetCandidateProfile,
  type Experience, type Education, type Project,
} from '@/lib/candidate-profile-store'
import { ExperienceDrawer, EducationDrawer, ProjectDrawer } from '@/components/candidate/profile-form-drawers'
import { useDynamicCandidateId } from '@/hooks/use-dynamic-candidate'
export default function CandidateProfilePage() {
  const candidateId = useDynamicCandidateId()
  const profile = useCandidateProfile()
  const { experience, education, projects, skills, languages } = profile
  const [skillInput, setSkillInput] = useState('')
  const [languageInput, setLanguageInput] = useState('')
  const [certificates, setCertificates] = useState<any[]>([])

  const [expDialog, setExpDialog] = useState<{ open: boolean; editing: Experience | null }>({ open: false, editing: null })
  const [eduDialog, setEduDialog] = useState<{ open: boolean; editing: Education | null }>({ open: false, editing: null })
  const [projDialog, setProjDialog] = useState<{ open: boolean; editing: Project | null }>({ open: false, editing: null })

  useEffect(() => {
    if (!candidateId) {
      resetCandidateProfile()
      return
    }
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
            dob: data.dob || '',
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
          setCandidateProfile({
            experience: r.data.map((item: any) => ({
              id: item.experienceId.toString(),
              role: item.role,
              company: item.company,
              from: item.fromDate,
              to: item.toDate,
              current: item.isCurrent,
              desc: item.description
            }))
          })
        }
      })

    fetch(`${import.meta.env.VITE_CANDIDATE_API_URL}/api/Candidate/GetEducationByCandidateId?candidateId=${candidateId}`)
      .then(res => res.json())
      .then(r => {
        if (r.success && r.data) {
          setCandidateProfile({
            education: r.data.map((item: any) => ({
              id: item.educationId.toString(),
              degree: item.degree,
              school: item.school,
              field: item.field,
              from: item.fromDate,
              to: item.toDate,
              current: item.isCurrent,
              grade: item.grade,
              desc: item.description
            }))
          })
        }
      })

    fetch(`${import.meta.env.VITE_CANDIDATE_API_URL}/api/Candidate/GetProjectsByCandidateId?candidateId=${candidateId}`)
      .then(res => res.json())
      .then(r => {
        if (r.success && r.data) {
          setCandidateProfile({
            projects: r.data.map((item: any) => ({
              id: item.projectId.toString(),
              title: item.title,
              tech: item.tech,
              link: item.link,
              completedOn: item.completedOn,
              desc: item.description
            }))
          })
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

  const handleSaveProfile = () => {
    const parsedId = parseInt(candidateId) || 0;

    // Validations
    if (!profile.firstName?.trim()) {
      toast.error('First name is required');
      return;
    }
    if (!/^[a-zA-Z\s-]+$/.test(profile.firstName)) {
      toast.error('First name must contain only letters');
      return;
    }
    if (profile.lastName && !/^[a-zA-Z\s-]+$/.test(profile.lastName)) {
      toast.error('Last name must contain only letters');
      return;
    }
    if (!profile.email?.trim()) {
      toast.error('Email is required');
      return;
    }
    if (!/\S+@\S+\.\S+/.test(profile.email)) {
      toast.error('Invalid email format');
      return;
    }
    if (profile.phone && !/^[+0-9\s-()]{10,15}$/.test(profile.phone)) {
      toast.error('Invalid phone number format (must be 10-15 digits)');
      return;
    }
    if (profile.dob) {
      const dobDate = new Date(profile.dob);
      const today = new Date();
      if (dobDate > today) {
        toast.error('Date of birth cannot be in the future');
        return;
      }
    }

    const payload = {
      candidateId: parsedId,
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
          if (resData.data && typeof resData.data !== 'boolean' && (parsedId === 0 || !parsedId)) {
            const authRaw = window.localStorage.getItem('auth')
            let parsed: any = {}
            if (authRaw) {
              try {
                parsed = JSON.parse(authRaw)
              } catch (e) {
                console.error('Failed to parse auth session:', e)
              }
            }
            // Update or initialize the auth session with new Candidate ID
            parsed.userId = resData.data.toString()
            if (!parsed.username) parsed.username = profile.firstName || 'Candidate'
            if (!parsed.email) parsed.email = profile.email || ''
            if (!parsed.role) parsed.role = 'Candidate'
            if (!parsed.token) parsed.token = 'mock-candidate-token'
            if (!parsed.accessToken) parsed.accessToken = 'mock-candidate-token'

            window.localStorage.setItem('auth', JSON.stringify(parsed))
            window.dispatchEvent(new Event('auth-changed'))
          }
        } else {
          toast.error(resData.message || 'Failed to save profile')
        }
      })
      .catch(err => {
        console.error('Error saving profile:', err)
        toast.error('Network error. Please check your connection and try again.')
      })
  }

  const handleSaveExperience = (e: Experience) => {
    const parsedCandidateId = parseInt(candidateId) || 0;
    if (parsedCandidateId === 0) {
      toast.error('Session expired or Candidate ID is missing. Please log in again.');
      return;
    }

    // Validations
    if (!e.role?.trim()) {
      toast.error('Role is required');
      return;
    }
    if (!e.company?.trim()) {
      toast.error('Company is required');
      return;
    }
    if (!e.from) {
      toast.error('Start date is required');
      return;
    }

    const today = new Date();
    const fromD = new Date(e.from);
    if (fromD > today) {
      toast.error("Experience 'From' date cannot be in the future");
      return;
    }

    if (e.to && !e.current) {
      const toD = new Date(e.to);
      if (toD > today) {
        toast.error("Experience 'To' date cannot be in the future");
        return;
      }
      if (fromD > toD) {
        toast.error("Experience 'From' date must be before 'To' date");
        return;
      }
    }

    const payload = {
      experienceId: expDialog.editing ? parseInt(expDialog.editing.id) : 0,
      candidateId: parsedCandidateId,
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
                setCandidateProfile({
                  experience: r.data.map((item: any) => ({
                    id: item.experienceId.toString(),
                    role: item.role,
                    company: item.company,
                    from: item.fromDate,
                    to: item.toDate,
                    current: item.isCurrent,
                    desc: item.description
                  }))
                })
              } else {
                toast.error(r.message || 'Failed to refresh experiences list')
              }
            })
            .catch(err => {
              console.error(err)
              toast.error('Failed to refresh experiences list due to network error.')
            })
        } else {
          toast.error(resData.message || 'Failed to save experience')
        }
      })
      .catch(err => {
        console.error(err)
        toast.error('Network error. Failed to save experience.')
      })
    setExpDialog({ open: false, editing: null })
  }

  const handleSaveEducation = (d: Education) => {
    const parsedCandidateId = parseInt(candidateId) || 0;
    if (parsedCandidateId === 0) {
      toast.error('Session expired or Candidate ID is missing. Please log in again.');
      return;
    }

    // Validations
    if (!d.school?.trim()) {
      toast.error('School/Institution is required');
      return;
    }
    if (!d.degree?.trim()) {
      toast.error('Degree is required');
      return;
    }
    if (!d.from) {
      toast.error('From date/year is required');
      return;
    }

    const today = new Date();
    const fromD = new Date(d.from);
    if (fromD > today) {
      toast.error("Education 'From' date cannot be in the future");
      return;
    }

    if (d.to && !d.current) {
      const toD = new Date(d.to);
      if (toD > today) {
        toast.error("Education 'To' date cannot be in the future");
        return;
      }
      if (fromD > toD) {
        toast.error("Education 'From' date must be before 'To' date");
        return;
      }
    }

    const payload = {
      educationId: eduDialog.editing ? parseInt(eduDialog.editing.id) : 0,
      candidateId: parsedCandidateId,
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
                setCandidateProfile({
                  education: r.data.map((item: any) => ({
                    id: item.educationId.toString(),
                    degree: item.degree,
                    school: item.school,
                    field: item.field,
                    from: item.fromDate,
                    to: item.toDate,
                    current: item.isCurrent,
                    grade: item.grade,
                    desc: item.description
                  }))
                })
              } else {
                toast.error(r.message || 'Failed to refresh education list')
              }
            })
            .catch(err => {
              console.error(err)
              toast.error('Failed to refresh education list due to network error.')
            })
        } else {
          toast.error(resData.message || 'Failed to save education')
        }
      })
      .catch(err => {
        console.error(err)
        toast.error('Network error. Failed to save education.')
      })
    setEduDialog({ open: false, editing: null })
  }

  const handleSaveProject = (p: Project) => {
    const parsedCandidateId = parseInt(candidateId) || 0;
    if (parsedCandidateId === 0) {
      toast.error('Session expired or Candidate ID is missing. Please log in again.');
      return;
    }

    // Validations
    if (!p.title?.trim()) {
      toast.error('Project title is required');
      return;
    }

    if (p.completedOn) {
      const completedD = new Date(p.completedOn);
      const today = new Date();
      if (completedD > today) {
        toast.error('Project completion date cannot be in the future');
        return;
      }
    }

    const payload = {
      projectId: projDialog.editing ? parseInt(projDialog.editing.id) : 0,
      candidateId: parsedCandidateId,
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
                setCandidateProfile({
                  projects: r.data.map((item: any) => ({
                    id: item.projectId.toString(),
                    title: item.title,
                    tech: item.tech,
                    link: item.link,
                    completedOn: item.completedOn,
                    desc: item.description
                  }))
                })
              } else {
                toast.error(r.message || 'Failed to refresh projects list')
              }
            })
            .catch(err => {
              console.error(err)
              toast.error('Failed to refresh projects list due to network error.')
            })
        } else {
          toast.error(resData.message || 'Failed to save project')
        }
      })
      .catch(err => {
        console.error(err)
        toast.error('Network error. Failed to save project.')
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
              } else {
                toast.error(r.message || 'Failed to refresh skills')
              }
            })
            .catch(err => {
              console.error(err)
              toast.error('Failed to refresh skills due to network error.')
            })
        } else {
          toast.error(resData.message || 'Failed to add skill')
        }
      })
      .catch(err => {
        console.error(err)
        toast.error('Network error. Failed to add skill.')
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
              } else {
                toast.error(r.message || 'Failed to refresh skills')
              }
            })
            .catch(err => {
              console.error(err)
              toast.error('Failed to refresh skills due to network error.')
            })
        } else {
          toast.error(resData.message || 'Failed to delete skill')
        }
      })
      .catch(err => {
        console.error(err)
        toast.error('Network error. Failed to delete skill.')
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
              } else {
                toast.error(r.message || 'Failed to refresh languages')
              }
            })
            .catch(err => {
              console.error(err)
              toast.error('Failed to refresh languages due to network error.')
            })
        } else {
          toast.error(resData.message || 'Failed to add language')
        }
      })
      .catch(err => {
        console.error(err)
        toast.error('Network error. Failed to add language.')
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
              } else {
                toast.error(r.message || 'Failed to refresh languages')
              }
            })
            .catch(err => {
              console.error(err)
              toast.error('Failed to refresh languages due to network error.')
            })
        } else {
          toast.error(resData.message || 'Failed to delete language')
        }
      })
      .catch(err => {
        console.error(err)
        toast.error('Network error. Failed to delete language.')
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
              <div className="mt-3 flex flex-wrap justify-center gap-1.5">
                <Badge variant="outline" className="text-[10px]">Open to work</Badge>
                <Badge variant="outline" className="text-[10px]">Remote</Badge>
              </div>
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
          <Tabs defaultValue="basic">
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
                  <Field label="First name" value={profile.firstName} onChange={(e) => setCandidateProfile({ firstName: e.target.value })} />
                  <Field label="Last name" value={profile.lastName} onChange={(e) => setCandidateProfile({ lastName: e.target.value })} />
                  <Field label="Email" type="email" value={profile.email} onChange={(e) => setCandidateProfile({ email: e.target.value })} />
                  <Field label="Phone" value={profile.phone} onChange={(e) => setCandidateProfile({ phone: e.target.value })} />
                  <Field label="Location" value={profile.location} onChange={(e) => setCandidateProfile({ location: e.target.value })} />
                  <div>
                    <Label className="text-xs">Date of birth</Label>
                    <Input
                      type="date"
                      value={profile.dob ? profile.dob.substring(0, 10) : ''}
                      onChange={(e) => setCandidateProfile({ dob: e.target.value })}
                      max={new Date().toISOString().split('T')[0]}
                      className="mt-1 h-9 text-xs"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <Label className="text-xs">Headline</Label>
                    <Input value={profile.headline} onChange={(e) => setCandidateProfile({ headline: e.target.value })} className="mt-1 h-9 text-xs" maxLength={120} />
                  </div>
                  <div className="sm:col-span-2">
                    <div className="flex items-center justify-between">
                      <Label className="text-xs">About</Label>
                      <span className="text-[10px] text-muted-foreground">{profile.about.length}/600</span>
                    </div>
                    <Textarea
                      rows={4}
                      className="mt-1 text-xs"
                      value={profile.about}
                      onChange={(e) => setCandidateProfile({ about: e.target.value })}
                      maxLength={600}
                    />
                  </div>
                </CardContent>
              </Card>

              <Card className="mt-4">
                <CardHeader className="pb-2"><CardTitle className="text-sm">Social & web</CardTitle></CardHeader>
                <CardContent className="grid gap-3 sm:grid-cols-2">
                  <Field label="Website" value={profile.website} onChange={(e) => setCandidateProfile({ website: e.target.value })} />
                  <Field label="LinkedIn" value={profile.linkedin} onChange={(e) => setCandidateProfile({ linkedin: e.target.value })} />
                  <Field label="GitHub" value={profile.github} onChange={(e) => setCandidateProfile({ github: e.target.value })} />
                  <Field label="Portfolio" value={profile.portfolio} onChange={(e) => setCandidateProfile({ portfolio: e.target.value })} />
                </CardContent>
              </Card>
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
                                  .then(r => {
                                    if (r.success && r.data) {
                                      setCandidateProfile({ experience: r.data.map((item: any) => ({ id: item.experienceId.toString(), role: item.role, company: item.company, from: item.fromDate, to: item.toDate, current: item.isCurrent, desc: item.description })) })
                                    } else {
                                      toast.error(r.message || 'Failed to refresh experiences list')
                                    }
                                  })
                                  .catch(err => {
                                    console.error(err)
                                    toast.error('Failed to refresh experiences list due to network error.')
                                  })
                              } else {
                                toast.error(r.message || 'Failed to remove experience')
                              }
                            })
                            .catch(err => {
                              console.error(err)
                              toast.error('Network error. Failed to remove experience.')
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
                                  .then(r => {
                                    if (r.success && r.data) {
                                      setCandidateProfile({ education: r.data.map((item: any) => ({ id: item.educationId.toString(), degree: item.degree, school: item.school, field: item.field, from: item.fromDate, to: item.toDate, current: item.isCurrent, grade: item.grade, desc: item.description })) })
                                    } else {
                                      toast.error(r.message || 'Failed to refresh education list')
                                    }
                                  })
                                  .catch(err => {
                                    console.error(err)
                                    toast.error('Failed to refresh education list due to network error.')
                                  })
                              } else {
                                toast.error(r.message || 'Failed to remove education')
                              }
                            })
                            .catch(err => {
                              console.error(err)
                              toast.error('Network error. Failed to remove education.')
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
                                  .then(r => {
                                    if (r.success && r.data) {
                                      setCandidateProfile({ projects: r.data.map((item: any) => ({ id: item.projectId.toString(), title: item.title, tech: item.tech, link: item.link, completedOn: item.completedOn, desc: item.description })) })
                                    } else {
                                      toast.error(r.message || 'Failed to refresh projects list')
                                    }
                                  })
                                  .catch(err => {
                                    console.error(err)
                                    toast.error('Failed to refresh projects list due to network error.')
                                  })
                              } else {
                                toast.error(r.message || 'Failed to remove project')
                              }
                            })
                            .catch(err => {
                              console.error(err)
                              toast.error('Network error. Failed to remove project.')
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

function Field({ label, ...props }: { label: string } & Omit<React.InputHTMLAttributes<HTMLInputElement>, 'size'>) {
  return (
    <div>
      <Label className="text-xs">{label}</Label>
      <Input {...props} className="mt-1 h-9 text-xs" />
    </div>
  )
}

