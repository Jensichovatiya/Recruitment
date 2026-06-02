import { useRef, useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import {
  User, Camera, Save, Eye, Github, Linkedin, Twitter, Globe,
  Plus, X, BadgeCheck, MapPin, Languages, Sparkles, Award,
  ExternalLink, AlertCircle, Mail, Phone, ShieldCheck,
} from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Textarea } from '@/components/ui/textarea'
import { Separator } from '@/components/ui/separator'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { TutorPortalLayout } from '@/components/layout/tutor-portal-layout'
import { toast } from 'sonner'
import { cn } from '@/lib/utils'

interface TutorProfile {
  handle: string
  displayName: string
  avatarUrl: string
  headline: string
  bio: string
  location: string
  timezone: string
  primaryLanguage: string
  spokenLanguages: string[]
  expertise: string[]
  yearsExperience: number
  social: {
    website: string
    linkedin: string
    github: string
    twitter: string
  }
  verifications: {
    email: { verified: boolean; value: string }
    phone: { verified: boolean; value: string }
    identity: { verified: boolean }
    expert: { verified: boolean }
  }
  visibility: 'public' | 'unlisted'
}

const INITIAL: TutorProfile = {
  handle: '',
  displayName: '',
  avatarUrl: '',
  headline: '',
  bio: '',
  location: '',
  timezone: 'Asia/Kolkata',
  primaryLanguage: 'English',
  spokenLanguages: ['English'],
  expertise: [],
  yearsExperience: 0,
  social: {
    website: '',
    linkedin: '',
    github: '',
    twitter: '',
  },
  verifications: {
    email: { verified: false, value: '' },
    phone: { verified: false, value: '' },
    identity: { verified: false },
    expert: { verified: false },
  },
  visibility: 'public',
}

const BIO_MAX = 600
const HEADLINE_MAX = 120

const getDynamicTutorId = (): string => {
  if (typeof window === 'undefined') return '1'
  const params = new URLSearchParams(window.location.search)
  const queryId = params.get('tutorId')
  if (queryId) {
    window.localStorage.setItem('tutorId', queryId)
    return queryId
  }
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
  return '1'
}

export default function TutorProfilePage() {
  const tutorId = getDynamicTutorId()
  const [profile, setProfile] = useState<TutorProfile>(INITIAL)
  const [draft, setDraft] = useState<TutorProfile>(INITIAL)
  const [newExpertise, setNewExpertise] = useState('')
  const [newLanguage, setNewLanguage] = useState('')
  const [languages, setLanguages] = useState<string[]>([])
  const [timezones, setTimezones] = useState<string[]>([])
  const [loading, setLoading] = useState(true)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const [displayNameInvalid, setDisplayNameInvalid] = useState(false)

  const handleDisplayNameBlur = (event: React.FocusEvent<HTMLInputElement>) => {
    const val = event.target.value.trim();
    const related = event.relatedTarget as HTMLElement | null;
    if (related) {
      const text = (related.textContent || '').toLowerCase();
      if (text.includes('discard') || text.includes('preview')) {
        return;
      }
    }

    if (!val) {
      setDisplayNameInvalid(true);
      return;
    }
    if (val.length < 3) {
      setDisplayNameInvalid(true);
      return;
    }
    if (/[^a-zA-Z\s]/.test(val)) {
      setDisplayNameInvalid(true);
      return;
    }
    setDisplayNameInvalid(false);
  };

  const handleDisplayNameKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'Tab') {
      const val = event.currentTarget.value.trim();
      if (!val) {
        event.preventDefault();
        setDisplayNameInvalid(true);
        toast.error('Display name is required');
        return;
      }
      if (val.length < 3) {
        event.preventDefault();
        setDisplayNameInvalid(true);
        toast.error('Display name must be at least 3 characters');
        return;
      }
      if (/[^a-zA-Z\s]/.test(val)) {
        event.preventDefault();
        setDisplayNameInvalid(true);
        toast.error('Display name cannot contain symbols or digits');
        return;
      }
      setDisplayNameInvalid(false);
    }
  };

  const handleDisplayNameChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    u({ displayName: val });
    if (val.trim().length >= 3 && !/[^a-zA-Z\s]/.test(val)) {
      setDisplayNameInvalid(false);
    }
  };

  const [bioInvalid, setBioInvalid] = useState(false)

  const handleBioBlur = (event: React.FocusEvent<HTMLTextAreaElement>) => {
    const val = event.target.value.trim();
    const related = event.relatedTarget as HTMLElement | null;
    if (related) {
      const text = (related.textContent || '').toLowerCase();
      if (text.includes('discard') || text.includes('preview')) {
        return;
      }
    }

    if (!val) {
      setBioInvalid(true);
      return;
    }
    if (val.length < 10) {
      setBioInvalid(true);
      return;
    }
    setBioInvalid(false);
  };

  const handleBioKeyDown = (event: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === 'Tab') {
      const val = event.currentTarget.value.trim();
      if (!val) {
        event.preventDefault();
        setBioInvalid(true);
        toast.error('Bio is required');
        return;
      }
      if (val.length < 10) {
        event.preventDefault();
        setBioInvalid(true);
        toast.error('Bio must be at least 10 characters');
        return;
      }
      setBioInvalid(false);
    }
  };

  const handleBioChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const val = e.target.value;
    u({ bio: val });
    if (val.trim().length >= 10) {
      setBioInvalid(false);
    }
  };

  // ── Social link validation ──────────────────────────────────
  const [websiteError, setWebsiteError] = useState('')
  const [linkedinError, setLinkedinError] = useState('')
  const [githubError, setGithubError] = useState('')
  const [twitterError, setTwitterError] = useState('')

  const validateWebsite = (val: string): string => {
    if (!val.trim()) return 'Website URL is required'
    if (!/^https?:\/\/.+/.test(val.trim())) return 'Must start with https:// or http://'
    return ''
  }

  const validateLinkedin = (val: string): string => {
    if (!val.trim()) return 'LinkedIn username is required'
    if (/\s/.test(val.trim())) return 'No spaces allowed'
    return ''
  }

  const validateGithub = (val: string): string => {
    if (!val.trim()) return 'GitHub username is required'
    if (/\s/.test(val.trim())) return 'No spaces allowed'
    return ''
  }

  const validateTwitter = (val: string): string => {
    if (!val.trim()) return 'X / Twitter username is required'
    if (/\s/.test(val.trim())) return 'No spaces allowed'
    return ''
  }

  useEffect(() => {
    // Fetch lookups from General Master table dynamically
    fetch(`${import.meta.env.VITE_API_BASE_URL}/api/Lookup/GetAll`)
      .then(res => res.json())
      .then(resData => {
        if (resData.success && resData.data) {
          const lookups = resData.data as { lookupType: string; lookupValue: string; lookupText: string }[]
          const langs = lookups.filter(l => l.lookupType === 'Language').map(l => l.lookupText)
          const tzs = lookups.filter(l => l.lookupType === 'Timezone').map(l => l.lookupText)
          if (langs.length > 0) setLanguages(langs)
          if (tzs.length > 0) setTimezones(tzs)
        }
      })
      .catch(err => console.error("Error loading lookups:", err))

    // Fetch tutor profile details
    fetch(`${import.meta.env.VITE_API_BASE_URL}/api/Tutor/GetById/${tutorId}`)
      .then(res => res.json())
      .then(resData => {
        if (resData.success && resData.data) {
          const data = resData.data;
          const mappedProfile: TutorProfile = {
            handle: data.handle || '',
            displayName: data.fullName || '',
            avatarUrl: data.avatarUrl || '',
            headline: data.headline || '',
            bio: data.bio || '',
            location: data.location || '',
            timezone: data.timezone || 'Asia/Kolkata',
            primaryLanguage: data.primaryLanguage || 'English',
            spokenLanguages: data.spokenLanguages ? data.spokenLanguages.split(',') : ['English'],
            expertise: data.expertise ? data.expertise.split(',') : [],
            yearsExperience: data.yearsExperience || 0,
            social: {
              website: data.website || '',
              linkedin: data.linkedInURL || '',
              github: data.gitHub || '',
              twitter: data.twitter || '',
            },
            verifications: {
              email: { verified: data.emailVerified !== false, value: data.email || '' },
              phone: { verified: data.phoneVerified !== false, value: data.phone || '' },
              identity: { verified: data.identityVerified === true },
              expert: { verified: data.expertVerified !== false },
            },
            visibility: data.visibility || 'public'
          }
          setProfile(mappedProfile)
          setDraft(mappedProfile)
        }
        setLoading(false)
      })
      .catch(err => {
        console.error("Error loading tutor profile:", err)
        setLoading(false)
      })
  }, [tutorId])

  const isDirty = JSON.stringify(profile) !== JSON.stringify(draft)
  const completeness = computeCompleteness(draft)

  const u = (p: Partial<TutorProfile>) => setDraft(prev => ({ ...prev, ...p }))
  const updateSocial = (key: keyof TutorProfile['social'], value: string) => setDraft(prev => ({ ...prev, social: { ...prev.social, [key]: value } }))

  const handleAvatarUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    if (!file.type.startsWith('image/')) { toast.error('Please pick an image file'); return }
    if (file.size > 2 * 1024 * 1024) { toast.error('Image must be under 2 MB'); return }
    const reader = new FileReader()
    reader.onload = (ev) => u({ avatarUrl: ev.target?.result as string })
    reader.readAsDataURL(file)
  }

  const addExpertise = () => {
    const tag = newExpertise.trim()
    if (!tag) return
    if (tag.length > 30) { toast.error('Tag must be 30 chars or less'); return }
    if (draft.expertise.includes(tag)) { toast.error('Already added'); return }
    if (draft.expertise.length >= 12) { toast.error('Max 12 expertise tags'); return }
    u({ expertise: [...draft.expertise, tag] })
    setNewExpertise('')
  }

  const removeExpertise = (tag: string) => u({ expertise: draft.expertise.filter(t => t !== tag) })

  const addLanguage = () => {
    if (!newLanguage) return
    if (draft.spokenLanguages.includes(newLanguage)) { toast.error('Already added'); return }
    u({ spokenLanguages: [...draft.spokenLanguages, newLanguage] })
    setNewLanguage('')
  }

  const removeLanguage = (lang: string) => {
    if (draft.spokenLanguages.length === 1) { toast.error('At least one language required'); return }
    u({ spokenLanguages: draft.spokenLanguages.filter(l => l !== lang) })
  }

  const validate = (): string | null => {
    // Collect all errors at once so all fields show red simultaneously
    let firstError: string | null = null

    if (!draft.handle.trim()) firstError = firstError || 'Handle is required'
    else if (!/^[a-z0-9-]{3,30}$/.test(draft.handle)) firstError = firstError || 'Handle: 3–30 chars, lowercase letters/numbers/hyphens'

    const dnVal = draft.displayName.trim()
    if (!dnVal) { setDisplayNameInvalid(true); firstError = firstError || 'Display name is required' }
    else if (dnVal.length < 3) { setDisplayNameInvalid(true); firstError = firstError || 'Display name must be at least 3 characters' }
    else if (/[^a-zA-Z\s]/.test(dnVal)) { setDisplayNameInvalid(true); firstError = firstError || 'Display name cannot contain symbols or digits' }
    else if (draft.displayName.length > 60) { setDisplayNameInvalid(true); firstError = firstError || 'Display name must be 60 chars or less' }
    else setDisplayNameInvalid(false)

    if (!draft.headline.trim()) firstError = firstError || 'Headline is required'
    else if (draft.headline.length > HEADLINE_MAX) firstError = firstError || `Headline must be ${HEADLINE_MAX} chars or less`

    if (!draft.bio.trim()) { setBioInvalid(true); firstError = firstError || 'Bio is required' }
    else if (draft.bio.trim().length < 10) { setBioInvalid(true); firstError = firstError || 'Bio must be at least 10 characters' }
    else if (draft.bio.length > BIO_MAX) { setBioInvalid(true); firstError = firstError || `Bio must be ${BIO_MAX} chars or less` }
    else setBioInvalid(false)

    if (draft.expertise.length === 0) firstError = firstError || 'Add at least one expertise tag'

    // Social links — validate ALL and set all error states
    const wErr = validateWebsite(draft.social.website)
    setWebsiteError(wErr)
    if (wErr) firstError = firstError || `Website: ${wErr}`

    const lErr = validateLinkedin(draft.social.linkedin)
    setLinkedinError(lErr)
    if (lErr) firstError = firstError || `LinkedIn: ${lErr}`

    const gErr = validateGithub(draft.social.github)
    setGithubError(gErr)
    if (gErr) firstError = firstError || `GitHub: ${gErr}`

    const tErr = validateTwitter(draft.social.twitter)
    setTwitterError(tErr)
    if (tErr) firstError = firstError || `X/Twitter: ${tErr}`

    return firstError
  }

  const handleSave = () => {
    const err = validate()
    if (err) { toast.error(err); return }

    const payload = {
      tutorID: parseInt(tutorId),
      fullName: draft.displayName,
      email: draft.verifications.email.value,
      linkedInURL: draft.social.linkedin,
      whyTeach: draft.bio,
      primaryExpertise: draft.expertise[0] || '',
      yearsExperience: draft.yearsExperience,
      
      handle: draft.handle,
      avatarUrl: draft.avatarUrl,
      headline: draft.headline,
      bio: draft.bio,
      location: draft.location,
      timezone: draft.timezone,
      primaryLanguage: draft.primaryLanguage,
      spokenLanguages: draft.spokenLanguages.join(','),
      expertise: draft.expertise.join(','),
      website: draft.social.website,
      gitHub: draft.social.github,
      twitter: draft.social.twitter,
      emailVerified: draft.verifications.email.verified,
      phone: draft.verifications.phone.value,
      phoneVerified: draft.verifications.phone.verified,
      identityVerified: draft.verifications.identity.verified,
      expertVerified: draft.verifications.expert.verified,
      visibility: draft.visibility
    }

    fetch(`${import.meta.env.VITE_API_BASE_URL}/api/Tutor/AddEdit`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    })
    .then(res => res.json())
    .then(resData => {
      if (resData.success) {
        setProfile(draft)
        toast.success('Profile saved successfully!')
      } else {
        toast.error(resData.message || 'Failed to save profile')
      }
    })
    .catch(err => {
      console.error("Save error:", err)
      toast.error('Error connecting to Server')
    })
  }

  const handleReset = () => {
    setDraft(profile)
    toast('Changes discarded', { description: 'Reverted to last saved version' })
  }

  const initials = draft.displayName.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase()

  if (loading) {
    return (
      <TutorPortalLayout title="Profile" subtitle="Loading profile details...">
        <div className="flex items-center justify-center h-64 text-sm text-muted-foreground">
          Loading profile...
        </div>
      </TutorPortalLayout>
    )
  }

  return (
    <TutorPortalLayout
      title="Profile"
      subtitle="How students see you across the platform"
      actions={
        <div className="flex gap-2">
          <Button size="sm" variant="outline" asChild>
            <Link to={`/tutors/${profile.handle}`} target="_blank" rel="noopener noreferrer">
              <Eye className="mr-1.5 h-3.5 w-3.5" />Preview public
            </Link>
          </Button>
          <Button size="sm" variant="outline" onClick={handleReset} disabled={!isDirty}>Discard</Button>
          <Button size="sm" onClick={handleSave}>
            <Save className="mr-1.5 h-3.5 w-3.5" />Save changes
          </Button>
        </div>
      }
    >
      {isDirty && (
        <div className="mb-4 rounded-md border border-amber-500/30 bg-amber-500/5 p-3 flex items-center gap-2 text-xs text-amber-700 dark:text-amber-400">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>You have unsaved changes. Save them to update your public profile.</span>
        </div>
      )}

      <div className="grid lg:grid-cols-3 gap-5">
        <div className="lg:col-span-2 space-y-5">
          {/* Identity */}
          <Card>
            <CardHeader className="pb-2"><CardTitle className="text-sm flex items-center gap-2"><User className="h-4 w-4" />Identity</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-start gap-4">
                <div className="relative shrink-0">
                  <Avatar className="h-20 w-20">
                    {draft.avatarUrl ? <AvatarImage src={draft.avatarUrl} alt={draft.displayName} /> : null}
                    <AvatarFallback className="text-lg">{initials}</AvatarFallback>
                  </Avatar>
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="absolute -bottom-1 -right-1 h-7 w-7 rounded-full bg-primary text-primary-foreground flex items-center justify-center shadow-sm hover:bg-primary/90"
                    aria-label="Change avatar"
                  >
                    <Camera className="h-3.5 w-3.5" />
                  </button>
                  <input ref={fileInputRef} type="file" accept="image/*" className="hidden" onChange={handleAvatarUpload} />
                </div>
                <div className="flex-1 min-w-0 space-y-1">
                  <p className="text-xs font-medium">Profile photo</p>
                  <p className="text-[10px] text-muted-foreground">Square, at least 400×400 px. Max 2 MB. Visible on your public profile and course cards.</p>
                  {draft.avatarUrl && (
                    <Button variant="link" size="sm" className="h-auto p-0 text-[10px] text-destructive" onClick={() => u({ avatarUrl: '' })}>
                      Remove photo
                    </Button>
                  )}
                </div>
              </div>

              <Separator />

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <Label className="text-xs">Display name *</Label>
                  <Input 
                    value={draft.displayName} 
                    onChange={handleDisplayNameChange} 
                    onBlur={handleDisplayNameBlur}
                    onKeyDown={handleDisplayNameKeyDown}
                    maxLength={60} 
                    className={cn(
                      "h-9 text-xs transition-colors",
                      displayNameInvalid && "border-destructive focus-visible:ring-destructive"
                    )} 
                  />
                </div>
                <div className="space-y-1.5">
                  <Label className="text-xs">Public handle *</Label>
                  <div className="relative">
                    <span className="absolute left-2.5 top-1/2 -translate-y-1/2 text-xs text-muted-foreground">@</span>
                    <Input
                      value={draft.handle}
                      onChange={(e) => u({ handle: e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, '') })}
                      maxLength={30}
                      className="h-9 text-xs pl-6"
                    />
                  </div>
                  <p className="text-[10px] text-muted-foreground">tracket.io/tutors/<span className="font-medium">{draft.handle || 'your-handle'}</span></p>
                </div>
              </div>

              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <Label className="text-xs">Headline *</Label>
                  <span className={cn('text-[10px]', draft.headline.length > HEADLINE_MAX ? 'text-destructive' : 'text-muted-foreground')}>
                    {draft.headline.length}/{HEADLINE_MAX}
                  </span>
                </div>
                <Input
                  value={draft.headline}
                  onChange={(e) => u({ headline: e.target.value })}
                  placeholder="e.g. Senior React Engineer · ex-Airbnb · Course creator"
                  maxLength={HEADLINE_MAX}
                  className="h-9 text-xs"
                />
              </div>

              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <Label className="text-xs">Bio</Label>
                  <span className={cn('text-[10px]', draft.bio.length > BIO_MAX ? 'text-destructive' : 'text-muted-foreground')}>
                    {draft.bio.length}/{BIO_MAX}
                  </span>
                </div>
                <Textarea
                  value={draft.bio}
                  onChange={handleBioChange}
                  onBlur={handleBioBlur}
                  onKeyDown={handleBioKeyDown}
                  placeholder="Tell students who you are and why they should learn from you."
                  className={cn(
                    "text-xs min-h-[100px] transition-colors",
                    bioInvalid && "border-destructive focus-visible:ring-destructive"
                  )}
                  maxLength={BIO_MAX}
                />
              </div>
            </CardContent>
          </Card>

          {/* Expertise */}
          <Card>
            <CardHeader className="pb-2"><CardTitle className="text-sm flex items-center gap-2"><Sparkles className="h-4 w-4" />Expertise & experience</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <Label className="text-xs">Years of experience</Label>
                  <Input
                    type="number"
                    min={0}
                    max={60}
                    value={draft.yearsExperience}
                    onChange={(e) => u({ yearsExperience: Math.max(0, Math.min(60, Number(e.target.value) || 0)) })}
                    className="h-9 text-xs"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label className="text-xs">Primary teaching language</Label>
                  <Select value={draft.primaryLanguage} onValueChange={(v) => u({ primaryLanguage: v })}>
                    <SelectTrigger className="h-9 text-xs"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      {languages.map(l => <SelectItem key={l} value={l} className="text-xs">{l}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="space-y-1.5">
                <Label className="text-xs">Expertise tags * ({draft.expertise.length}/12)</Label>
                <div className="flex flex-wrap gap-1.5 min-h-[36px] p-2 border rounded-md">
                  {draft.expertise.map(tag => (
                    <Badge key={tag} variant="secondary" className="text-[10px] gap-1 pr-1">
                      {tag}
                      <button type="button" onClick={() => removeExpertise(tag)} className="hover:text-destructive" aria-label={`Remove ${tag}`}>
                        <X className="h-3 w-3" />
                      </button>
                    </Badge>
                  ))}
                  {draft.expertise.length === 0 && <span className="text-[10px] text-muted-foreground self-center">No tags yet</span>}
                </div>
                <div className="flex gap-2">
                  <Input
                    value={newExpertise}
                    onChange={(e) => setNewExpertise(e.target.value)}
                    onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); addExpertise() } }}
                    placeholder="Add a skill or technology…"
                    maxLength={30}
                    className="h-9 text-xs"
                  />
                  <Button size="sm" variant="outline" onClick={addExpertise} disabled={!newExpertise.trim() || draft.expertise.length >= 12}>
                    <Plus className="h-3 w-3 mr-1" />Add
                  </Button>
                </div>
              </div>

              <div className="space-y-1.5">
                <Label className="text-xs">Spoken languages</Label>
                <div className="flex flex-wrap gap-1.5 min-h-[36px] p-2 border rounded-md">
                  {draft.spokenLanguages.map(lang => (
                    <Badge key={lang} variant="outline" className="text-[10px] gap-1 pr-1">
                      <Languages className="h-3 w-3" />{lang}
                      <button type="button" onClick={() => removeLanguage(lang)} className="hover:text-destructive" aria-label={`Remove ${lang}`}>
                        <X className="h-3 w-3" />
                      </button>
                    </Badge>
                  ))}
                </div>
                <div className="flex gap-2">
                  <Select value={newLanguage} onValueChange={setNewLanguage}>
                    <SelectTrigger className="h-9 text-xs flex-1"><SelectValue placeholder="Pick a language…" /></SelectTrigger>
                    <SelectContent>
                      {languages.filter(l => !draft.spokenLanguages.includes(l)).map(l => (
                        <SelectItem key={l} value={l} className="text-xs">{l}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <Button size="sm" variant="outline" onClick={addLanguage} disabled={!newLanguage}>
                    <Plus className="h-3 w-3 mr-1" />Add
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Location */}
          <Card>
            <CardHeader className="pb-2"><CardTitle className="text-sm flex items-center gap-2"><MapPin className="h-4 w-4" />Location</CardTitle></CardHeader>
            <CardContent className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label className="text-xs">City, country</Label>
                <Input
                  value={draft.location}
                  onChange={(e) => u({ location: e.target.value })}
                  placeholder="e.g. Bengaluru, India"
                  maxLength={80}
                  className="h-9 text-xs"
                />
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs">Timezone</Label>
                <Select value={draft.timezone} onValueChange={(v) => u({ timezone: v })}>
                  <SelectTrigger className="h-9 text-xs"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {timezones.map(tz => <SelectItem key={tz} value={tz} className="text-xs">{tz}</SelectItem>)}
                  </SelectContent>
                </Select>
                <p className="text-[10px] text-muted-foreground">Used for live class scheduling.</p>
              </div>
            </CardContent>
          </Card>

          {/* Social */}
          <Card>
            <CardHeader className="pb-2"><CardTitle className="text-sm flex items-center gap-2"><Globe className="h-4 w-4" />Links</CardTitle></CardHeader>
            <CardContent className="space-y-3">
              <SocialField
                icon={<Globe className="h-3.5 w-3.5" />}
                label="Website"
                placeholder="https://example.com"
                prefix=""
                value={draft.social.website}
                error={websiteError}
                onChange={(v) => {
                  updateSocial('website', v)
                  setWebsiteError(validateWebsite(v))
                }}
                onBlur={() => setWebsiteError(validateWebsite(draft.social.website))}
                onKeyDown={(e) => {
                  if (e.key === 'Tab') {
                    const err = validateWebsite(draft.social.website)
                    if (err) { e.preventDefault(); setWebsiteError(err); toast.error(`Website: ${err}`) }
                  }
                }}
              />
              <SocialField
                icon={<Linkedin className="h-3.5 w-3.5" />}
                label="LinkedIn"
                placeholder="username"
                prefix="linkedin.com/in/"
                value={draft.social.linkedin}
                error={linkedinError}
                onChange={(v) => {
                  const clean = v.replace(/^.*linkedin\.com\/in\//, '').replace(/\/$/, '')
                  updateSocial('linkedin', clean)
                  setLinkedinError(validateLinkedin(clean))
                }}
                onBlur={() => setLinkedinError(validateLinkedin(draft.social.linkedin))}
                onKeyDown={(e) => {
                  if (e.key === 'Tab') {
                    const err = validateLinkedin(draft.social.linkedin)
                    if (err) { e.preventDefault(); setLinkedinError(err); toast.error(`LinkedIn: ${err}`) }
                  }
                }}
              />
              <SocialField
                icon={<Github className="h-3.5 w-3.5" />}
                label="GitHub"
                placeholder="username"
                prefix="github.com/"
                value={draft.social.github}
                error={githubError}
                onChange={(v) => {
                  const clean = v.replace(/^.*github\.com\//, '').replace(/\/$/, '')
                  updateSocial('github', clean)
                  setGithubError(validateGithub(clean))
                }}
                onBlur={() => setGithubError(validateGithub(draft.social.github))}
                onKeyDown={(e) => {
                  if (e.key === 'Tab') {
                    const err = validateGithub(draft.social.github)
                    if (err) { e.preventDefault(); setGithubError(err); toast.error(`GitHub: ${err}`) }
                  }
                }}
              />
              <SocialField
                icon={<Twitter className="h-3.5 w-3.5" />}
                label="X / Twitter"
                placeholder="username"
                prefix="x.com/"
                value={draft.social.twitter}
                error={twitterError}
                onChange={(v) => {
                  const clean = v.replace(/^@/, '').replace(/^.*(?:x|twitter)\.com\//, '').replace(/\/$/, '')
                  updateSocial('twitter', clean)
                  setTwitterError(validateTwitter(clean))
                }}
                onBlur={() => setTwitterError(validateTwitter(draft.social.twitter))}
                onKeyDown={(e) => {
                  if (e.key === 'Tab') {
                    const err = validateTwitter(draft.social.twitter)
                    if (err) { e.preventDefault(); setTwitterError(err); toast.error(`X/Twitter: ${err}`) }
                  }
                }}
              />
            </CardContent>
          </Card>
        </div>

        <div className="space-y-4">
          {/* Profile completeness */}
          <Card>
            <CardHeader className="pb-2"><CardTitle className="text-sm">Profile completeness</CardTitle></CardHeader>
            <CardContent>
              <div className="flex items-baseline gap-2 mb-2">
                <p className="text-2xl font-bold">{completeness.score}%</p>
                <p className="text-[10px] text-muted-foreground">{completeness.score === 100 ? 'All done!' : `${completeness.missing.length} item${completeness.missing.length === 1 ? '' : 's'} left`}</p>
              </div>
              <div className="h-1.5 bg-muted rounded-full overflow-hidden mb-3">
                <div className="h-full bg-primary transition-all" style={{ width: `${completeness.score}%` }} />
              </div>
              <ul className="space-y-1.5 text-xs">
                {completeness.checklist.map(item => (
                  <li key={item.label} className="flex items-center gap-2">
                    <span className={cn('h-3.5 w-3.5 rounded-full flex items-center justify-center text-[8px]', item.done ? 'bg-green-500 text-white' : 'border border-muted-foreground/40')}>
                      {item.done && '✓'}
                    </span>
                    <span className={cn('flex-1', item.done && 'text-muted-foreground line-through')}>{item.label}</span>
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>

          {/* Verification */}
          <Card>
            <CardHeader className="pb-2"><CardTitle className="text-sm flex items-center gap-2"><ShieldCheck className="h-4 w-4" />Verification</CardTitle></CardHeader>
            <CardContent className="space-y-3">
              <VerifyRow
                icon={<Mail className="h-3.5 w-3.5" />}
                label="Email"
                value={draft.verifications.email.value}
                verified={draft.verifications.email.verified}
                onAction={() => toast('Verification email sent')}
              />
              <VerifyRow
                icon={<Phone className="h-3.5 w-3.5" />}
                label="Phone"
                value={draft.verifications.phone.value}
                verified={draft.verifications.phone.verified}
                onAction={() => toast('OTP sent to your phone')}
              />
              <VerifyRow
                icon={<BadgeCheck className="h-3.5 w-3.5" />}
                label="Government ID"
                value={draft.verifications.identity.verified ? 'Verified' : 'Unlock skill-certified badge'}
                verified={draft.verifications.identity.verified}
                onAction={() => toast('Identity verification flow starting…')}
              />
              <VerifyRow
                icon={<Award className="h-3.5 w-3.5" />}
                label="Expert reviewer"
                value={draft.verifications.expert.verified ? 'Verified' : 'Apply for review'}
                verified={draft.verifications.expert.verified}
                onAction={() => toast('Expert application submitted')}
              />
            </CardContent>
          </Card>

          {/* Visibility */}
          <Card>
            <CardHeader className="pb-2"><CardTitle className="text-sm">Profile visibility</CardTitle></CardHeader>
            <CardContent className="space-y-2">
              <button
                type="button"
                onClick={() => u({ visibility: 'public' })}
                className={cn('w-full text-left p-3 rounded-md border text-xs transition-colors',
                  draft.visibility === 'public' ? 'border-primary bg-primary/5' : 'hover:border-foreground/30')}
              >
                <p className="font-medium">Public</p>
                <p className="text-[10px] text-muted-foreground">Anyone can find your profile via search</p>
              </button>
              <button
                type="button"
                onClick={() => u({ visibility: 'unlisted' })}
                className={cn('w-full text-left p-3 rounded-md border text-xs transition-colors',
                  draft.visibility === 'unlisted' ? 'border-primary bg-primary/5' : 'hover:border-foreground/30')}
              >
                <p className="font-medium">Unlisted</p>
                <p className="text-[10px] text-muted-foreground">Only people with the link can view</p>
              </button>
              <Button variant="outline" size="sm" className="w-full mt-1" asChild>
                <Link to={`/tutors/${profile.handle}`} target="_blank" rel="noopener noreferrer">
                  <ExternalLink className="h-3 w-3 mr-1" />View public profile
                </Link>
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </TutorPortalLayout>
  )
}

function SocialField({ icon, label, prefix, placeholder, value, error, onChange, onBlur, onKeyDown }: {
  icon: React.ReactNode
  label: string
  prefix: string
  placeholder: string
  value: string
  error?: string
  onChange: (v: string) => void
  onBlur?: () => void
  onKeyDown?: (e: React.KeyboardEvent<HTMLInputElement>) => void
}) {
  return (
    <div className="space-y-1">
      <Label className="text-xs flex items-center gap-1.5">{icon}{label} <span className="text-destructive">*</span></Label>
      <div className={cn(
        "flex items-center border rounded-md focus-within:ring-2 focus-within:ring-ring/40 focus-within:border-ring",
        error && "border-destructive focus-within:ring-destructive/40"
      )}>
        {prefix && <span className="text-[11px] text-muted-foreground pl-2.5 select-none shrink-0">{prefix}</span>}
        <Input
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onBlur={onBlur}
          onKeyDown={onKeyDown}
          placeholder={placeholder}
          className="h-9 text-xs border-0 focus-visible:ring-0 shadow-none"
        />
      </div>
      {error && <p className="text-[10px] text-destructive mt-0.5">{error}</p>}
    </div>
  )
}

function VerifyRow({ icon, label, value, verified, onAction }: {
  icon: React.ReactNode
  label: string
  value: string
  verified: boolean
  onAction: () => void
}) {
  return (
    <div className="flex items-center justify-between gap-2">
      <div className="flex items-center gap-2 min-w-0 flex-1">
        <div className="h-7 w-7 rounded-md bg-muted flex items-center justify-center shrink-0 text-muted-foreground">{icon}</div>
        <div className="min-w-0 flex-1">
          <p className="text-xs font-medium">{label}</p>
          <p className="text-[10px] text-muted-foreground truncate">{value}</p>
        </div>
      </div>
      {verified ? (
        <Badge variant="outline" className="text-[10px] gap-1 bg-green-500/15 text-green-700 dark:text-green-400 border-green-500/30">
          <BadgeCheck className="h-3 w-3" />Verified
        </Badge>
      ) : (
        <Button size="sm" variant="outline" className="h-7 text-[10px]" onClick={onAction}>Verify</Button>
      )}
    </div>
  )
}

function computeCompleteness(p: TutorProfile): { score: number; checklist: { label: string; done: boolean }[]; missing: string[] } {
  const checklist = [
    { label: 'Profile photo', done: !!p.avatarUrl },
    { label: 'Display name', done: p.displayName.trim().length > 0 },
    { label: 'Headline', done: p.headline.trim().length > 0 },
    { label: 'Bio (min 10 chars)', done: p.bio.trim().length >= 10 },
    { label: 'At least 3 expertise tags', done: p.expertise.length >= 3 },
    { label: 'Verify email', done: p.verifications.email.verified },
    { label: 'Verify phone', done: p.verifications.phone.verified },
    { label: 'Add a social link', done: !!(p.social.website || p.social.linkedin || p.social.github || p.social.twitter) },
  ]
  const done = checklist.filter(c => c.done).length
  const score = Math.round((done / checklist.length) * 100)
  return { score, checklist, missing: checklist.filter(c => !c.done).map(c => c.label) }
}

