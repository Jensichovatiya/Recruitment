import { useState, useEffect } from 'react'
import employeeService from '@/Recruitment.API/master/employeeService'
import designationService from '@/Recruitment.API/master/designationService'
import { EmployeeRequest, EmployeeResponse, EmploymentLookupsDto } from '@/Recruitment.API/master/employeeTypes'
import { DesignationDetailDto } from '@/Recruitment.API/master/designationTypes'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Switch } from '@/components/ui/switch'
import { Textarea } from '@/components/ui/textarea'
import { Separator } from '@/components/ui/separator'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Progress } from '@/components/ui/progress'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { FileUpload } from '@/components/ui/file-upload'
import { TagInput } from '@/components/ui/tag-input'
import { DatePicker } from '@/components/ui/date-picker'
import {
  ArrowLeft, Save, Briefcase,
  GraduationCap, Clock, User, Heart,
  Shield, CreditCard, Plus, AlertCircle, CheckCircle2, Hash, ImageIcon, FileText
} from 'lucide-react'
import { Link, useParams, useNavigate } from 'react-router-dom'
import { toast } from 'sonner'
import { cn } from '@/lib/utils'

/* ── Section component ────────────────────────────────────────────────── */
function Section({ id, icon: Icon, title, desc, children }: {
  id: string; icon: React.ComponentType<{ className?: string }>; title: string; desc?: string; children: React.ReactNode
}) {
  return (
    <Card id={id} className="scroll-mt-24">
      <CardContent className="p-6">
        <div className="flex items-center gap-3 mb-5">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary/10">
            <Icon className="h-4 w-4 text-primary" />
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

/* ── Field wrapper ────────────────────────────────────────────────────── */
function Field({ label, required, error, children, className }: {
  label: string; required?: boolean; error?: string; children: React.ReactNode; className?: string
}) {
  return (
    <div className={cn('space-y-1.5', className)}>
      <Label className="text-xs font-medium">{label}{required && <span className="text-destructive ml-0.5">*</span>}</Label>
      {children}
      {error && <p className="text-[10px] text-destructive flex items-center gap-1"><AlertCircle className="h-3 w-3" />{error}</p>}
    </div>
  )
}

/* ── Types ─────────────────────────────────────────────────────────────── */
interface ExperienceEntry { id: string; title: string; company: string; from: string; to: string; current: boolean; description: string }
interface EducationEntry { id: string; degree: string; field: string; institution: string; from: string; to: string }

/* ── Existing data for edit ────────────────────────────────────────────── */
const EXISTING: Record<string, any> = {
  '1': {
    peopleCode: 'EMP-001', firstName: 'Ronald', lastName: 'Richards',
    email: 'Ronald_Richards@gmail.com', mobile: '+1-202-555-0101',
    gender: 'Male', dob: '1992-05-15',
    address1: '883 Coventry Court', city: 'Gulfport', state: 'Mississippi', country: 'United States', zipcode: '39501',
    locationId: 'l1', departmentId: 'd5', teamId: 't1', designation: 'Project Manager',
    employmentType: 'fulltime', joiningDate: '2021-03-17', relievingDate: '',
    managerId: '2', isActive: true,
    // Extended fields (separate tables)
    emergencyName: 'Robert Richards', emergencyRelation: 'Father', emergencyPhone: '+1-202-555-0167',
    skills: ['UI Design', 'Figma', 'Prototyping', 'Design Systems'],
    experiences: [
      { id: 'e1', title: 'Project Manager', company: 'Tech Solutions Inc', from: '2021-03', to: '', current: true, description: 'Managing design projects and team of 5 designers.' },
      { id: 'e2', title: 'Senior UI Designer', company: 'Creative Digital Agency', from: '2018-06', to: '2021-02', current: false, description: 'Led redesign of 3 major client platforms.' },
    ],
    educations: [
      { id: 'ed1', degree: 'bachelor', field: 'Information Technology', institution: 'State University', from: '2010', to: '2014' },
    ],
    bankName: '', accountNumber: '', ifsc: '', pan: '', pfNumber: '',
  },
}

/* ── Sidebar nav ──────────────────────────────────────────────────────── */
const NAV_ITEMS = [
  { id: 'personal', label: 'Personal Info', icon: User },
  { id: 'emergency', label: 'Emergency', icon: Heart },
  { id: 'employment', label: 'Employment', icon: Briefcase },
  { id: 'experience', label: 'Experience', icon: Clock },
  { id: 'education', label: 'Education', icon: GraduationCap },
  { id: 'documents', label: 'Documents', icon: Shield },
  { id: 'bank', label: 'Bank & Payroll', icon: CreditCard },
]

/* ══════════════════════════════════════════════════════════════════════════
   PAGE
   ══════════════════════════════════════════════════════════════════════════ */

export default function NewEmployeePage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [lookups, setLookups] = useState<EmploymentLookupsDto | null>(null)
  const [allDesignations, setAllDesignations] = useState<DesignationDetailDto[]>([])
  const [loading, setLoading] = useState(false)
  const [isEdit, setIsEdit] = useState(false)

  const [form, setForm] = useState({
    guidId: '', // Store the true GUID from the database
    // People table fields
    peopleCode: '', firstName: '', lastName: '',
    email: '', mobile: '',
    gender: '', dob: '',
    address1: '', city: '', state: '',
    country: '', zipcode: '',
    locationId: '', departmentId: '',
    teamId: '', designationId: '', designation: '',
    employmentType: '', employeeStatusId: '',
    joiningDate: '', relievingDate: '',
    managerId: '', isActive: true,
    // Extended tables
    emergencyName: '', emergencyRelation: '',
    emergencyPhone: '',
    skills: [] as string[],
    experiences: [{ id: `e${Date.now()}`, title: '', company: '', from: '', to: '', current: false, description: '' }] as ExperienceEntry[],
    educations: [{ id: `ed${Date.now()}`, degree: '', field: '', institution: '', from: '', to: '' }] as EducationEntry[],
    bankName: '', accountHolderName: '', accountNumber: '',
    ifsc: '', pan: '', pfNumber: '',
    profilePhotoFile: null as File | null,
    idProofsFiles: [] as File[],
    resumeFile: null as File | null,
    existingProfilePhoto: '',
    existingDocuments: [] as any[]
  })

  useEffect(() => {
    fetchLookups()
    if (id) {
      setIsEdit(true)
      fetchEmployee(id)
    }
  }, [id])

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setActiveSection(entry.target.id)
          }
        })
      },
      {
        root: null,
        rootMargin: '-15% 0px -65% 0px',
        threshold: 0
      }
    )

    NAV_ITEMS.forEach(({ id }) => {
      const el = document.getElementById(id)
      if (el) observer.observe(el)
    })

    return () => observer.disconnect()
  }, [lookups, form.experiences, form.educations])

  const fetchLookups = async () => {
    try {
      const res = await employeeService.getLookups()
      if (res.success) setLookups(res.data)
      
      const desigRes = await designationService.getAll()
      if (desigRes.success && desigRes.data) {
        setAllDesignations(desigRes.data)
      }
    } catch (error) {
      toast.error('Failed to fetch lookups')
    }
  }

  const fetchEmployee = async (employeeId: string) => {
    try {
      setLoading(true)
      const response: any = await employeeService.getById(employeeId)
      
      let res = response;
      if (typeof res === 'string') {
        try { res = JSON.parse(res) } catch (e) { console.error('Parse error', e) }
      }

      const isSuccess = res.success === true || res.Success === true || res.isSuccess === true;
      const rawData = res.data || res.Data || res.result || res;
      const finalData = Array.isArray(rawData) ? rawData[0] : rawData;

      if (isSuccess || finalData?.basicInfo) {
        const data = finalData || {}
        const basic = data.basicInfo || {}
        const personal = data.personalDetails || {}
        const payroll = data.payroll || {}

        setForm({
          guidId: basic.id || '',
          peopleCode: basic.employeeCode || '',
          firstName: basic.firstName || '',
          lastName: basic.lastName || '',
          email: basic.email || '',
          mobile: basic.phone || '',
          gender: basic.gender || '',
          dob: basic.dateOfBirth && !basic.dateOfBirth.startsWith('1900-01-01') ? basic.dateOfBirth.split('T')[0] : '',
          address1: basic.addressLine1 || '',
          city: basic.city || '',
          state: basic.state || '',
          country: basic.country || '',
          zipcode: basic.zipCode || '',
          locationId: String(basic.locationId || ''),
          departmentId: String(basic.departmentId || ''),
          teamId: String(basic.teamId || ''),
          designationId: String(basic.designationId || ''),
          designation: basic.designationName || '',
          employmentType: basic.employeeType || '',
          employeeStatusId: String(basic.employeeStatusId || ''),
          joiningDate: basic.joiningDate && !basic.joiningDate.startsWith('1900-01-01') ? basic.joiningDate.split('T')[0] : '',
          relievingDate: basic.relievingDate && !basic.relievingDate.startsWith('1900-01-01') ? basic.relievingDate.split('T')[0] : '',
          managerId: String(basic.managerId || ''),
          isActive: basic.isActive ?? true,
          emergencyName: personal.emergencyContactName || '',
          emergencyRelation: personal.emergencyContactRelation || '',
          emergencyPhone: personal.emergencyContactNumber || '',
          skills: basic.skills?.map((s: any) => s.skillName) || [],
          experiences: basic.workExperience?.map((e: any) => ({
            id: String(e.experienceId),
            title: e.jobTitle,
            company: e.company,
            from: e.fromDate && !e.fromDate.startsWith('1900-01-01') ? e.fromDate.split('T')[0] : '',
            to: e.toDate && !e.toDate.startsWith('1900-01-01') ? e.toDate.split('T')[0] : '',
            current: e.isCurrent ?? false,
            description: e.description
          })) || [],
          educations: basic.education?.map((e: any) => ({
            id: String(e.educationId),
            degree: e.degree,
            field: e.fieldOfStudy,
            institution: e.institutionName,
            from: e.startDate && !e.startDate.startsWith('1900-01-01') ? e.startDate.split('T')[0] : '',
            to: e.endDate && !e.endDate.startsWith('1900-01-01') ? e.endDate.split('T')[0] : ''
          })) || [],
          bankName: payroll.bankDetails?.bankName || '',
          accountHolderName: basic.accountHolderName || '',
          accountNumber: payroll.bankDetails?.accountNumber || '',
          ifsc: payroll.bankDetails?.ifsc || '',
          pan: payroll.bankDetails?.pan || '',
          pfNumber: payroll.statutoryInfo?.pf || '',
          profilePhotoFile: null,
          idProofsFiles: [],
          resumeFile: null,
          existingProfilePhoto: basic.profilePictureUrl || '',
          existingDocuments: basic.documents || []
        })
      }
    } catch (error) {
      toast.error('Failed to fetch employee details')
    } finally {
      setLoading(false)
    }
  }

  const [errors, setErrors] = useState<Record<string, string>>({})
  const [activeSection, setActiveSection] = useState('personal')
  const u = (patch: Partial<typeof form>) => { 
    setForm((p) => ({ ...p, ...patch })); 
    setErrors((prev) => {
      const next = { ...prev };
      Object.keys(patch).forEach(k => delete next[k]);
      return next;
    });
  }

  const fullName = `${form.firstName} ${form.lastName}`.trim()
  const initials = `${form.firstName?.[0] || ''}${form.lastName?.[0] || ''}`.toUpperCase()
  const filledCount = [form.peopleCode, form.firstName, form.email, form.mobile, form.departmentId, form.locationId, form.designationId, form.joiningDate, form.gender].filter(Boolean).length
  const completion = Math.round((filledCount / 9) * 100)

  const validate = () => {
    const e: Record<string, string> = {}
    if (!form.peopleCode.trim()) e.peopleCode = 'Employee code is required'
    if (!form.firstName.trim()) e.firstName = 'First name is required'
    if (form.firstName && form.firstName.length < 2) e.firstName = 'Minimum 2 characters'
    if (!form.email.trim()) e.email = 'Email is required'
    if (form.email && !/^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/.test(form.email)) e.email = 'Invalid email format (e.g. user@domain.com)'
    if (form.mobile && !/^\d{10,15}$/.test(form.mobile)) e.mobile = 'Invalid mobile (10-15 digits)'
    if (form.zipcode && !/^[a-zA-Z0-9\s-]{4,10}$/.test(form.zipcode)) e.zipcode = 'Invalid zipcode (4-10 chars)'
    if (!form.departmentId) e.departmentId = 'Department is required'
    if (!form.designationId) e.designationId = 'Designation is required'
    if (form.joiningDate && form.relievingDate && new Date(form.relievingDate) < new Date(form.joiningDate)) e.relievingDate = 'Relieving date must be after joining date'
    if (form.emergencyPhone && !/^\d{10,15}$/.test(form.emergencyPhone)) e.emergencyPhone = 'Invalid phone (10-15 digits)'
    if (form.pan && !/^[A-Z]{5}[0-9]{4}[A-Z]{1}$/.test(form.pan)) e.pan = 'Invalid PAN format (e.g. ABCDE1234F)'
    setErrors(e)
    return Object.keys(e).length === 0
  }

  const handleSave = async () => {
    if (!validate()) { toast.error('Please fix errors'); return }
    
    try {
      const request: EmployeeRequest = {
        id: isEdit && form.guidId ? form.guidId : '',
        employeeId: isEdit && id && !isNaN(parseInt(id)) ? parseInt(id) : 0,
        employeeCode: form.peopleCode,
        firstName: form.firstName,
        lastName: form.lastName,
        email: form.email,
        phone: form.mobile,
        gender: form.gender,
        dateOfBirth: form.dob || null,
        address: form.address1,
        addressLine1: form.address1,
        city: form.city,
        state: form.state,
        zipCode: form.zipcode,
        country: form.country,
        departmentId: form.departmentId ? parseInt(form.departmentId) : null,
        designationId: form.designationId ? parseInt(form.designationId) : null,
        employeeType: form.employmentType,
        employeeStatusId: form.employeeStatusId ? parseInt(form.employeeStatusId) : null,
        joiningDate: form.joiningDate ? `${form.joiningDate}T00:00:00` : null,
        relievingDate: form.relievingDate ? `${form.relievingDate}T00:00:00` : null,
        managerId: form.managerId ? parseInt(form.managerId) : null,
        locationId: form.locationId ? parseInt(form.locationId) : null,
        teamId: form.teamId ? parseInt(form.teamId) : null,
        isActive: form.isActive,
        emergencyContactName: form.emergencyName,
        emergencyContactRelation: form.emergencyRelation,
        emergencyContactPhone: form.emergencyPhone,
        bankName: form.bankName,
        accountHolderName: form.accountHolderName,
        accountNumber: form.accountNumber,
        ifscCode: form.ifsc,
        pfNumber: form.pfNumber,
        panNumber: form.pan,
        userActionBy: 'System',
        sourceFrom: 'Web',
        profilePictureUrl: form.existingProfilePhoto,
        workExperience: form.experiences.filter(e => e.title && e.company).map(e => ({
          experienceId: parseInt(e.id) || 0,
          jobTitle: e.title,
          company: e.company,
          fromDate: e.from ? `${e.from}T00:00:00` : null,
          toDate: e.to ? `${e.to}T00:00:00` : null,
          isCurrent: e.current,
          description: e.description || ''
        })),
        education: form.educations.filter(e => e.degree && e.institution).map(e => ({
          educationId: parseInt(e.id) || 0,
          institutionName: e.institution,
          degree: e.degree,
          fieldOfStudy: e.field || '',
          startDate: e.from ? `${e.from}T00:00:00` : null,
          endDate: e.to ? `${e.to}T00:00:00` : null,
          isCurrentlyStudying: false
        })),
        skills: form.skills.map(s => ({ skillId: 0, skillName: s })),
        documents: form.existingDocuments.map(d => ({
          documentId: d.documentId || 0,
          documentType: d.documentType,
          documentUrl: d.documentUrl,
          isVerified: d.isVerified || false
        }))
      }
      
      const res = await employeeService.save(request, form.profilePhotoFile, form.idProofsFiles, form.resumeFile)
      if (res.success) {
        toast.success(isEdit ? 'Employee updated' : 'Employee added')
        navigate('/recruitment/employees')
      } else {
        toast.error(res.message || 'Error saving employee')
      }
    } catch (error) {
      toast.error('Error saving employee')
    }
  }

  const handleZipBlur = async () => {
    if (!form.zipcode || form.zipcode.length < 4) return
 
    try {
      toast.loading('Fetching location for zip code...')
      const res = await fetch(`/location-api/location/byzipcode?zipCode=${encodeURIComponent(form.zipcode)}`)
      toast.dismiss()
 
      if (!res.ok) {
        throw new Error(`API responded with status: ${res.status}`)
      }
 
      const json = await res.json()
      if (json.success && json.data && json.data.length > 0) {
        const loc = json.data[0]
        u({
          city: loc.city_name || form.city,
          state: loc.state_name || form.state,
          country: loc.country_name || form.country
        })
        toast.success(`Location auto-filled: ${loc.city_name}, ${loc.state_name}`)
      } else {
        toast.error(json.message || 'No data found for this zip code')
      }
    } catch (error: any) {
      toast.dismiss()
      toast.error(`Zip code error: ${error.message}`)
      console.error('Failed to fetch location by zip:', error)
    }
  }

  const scrollTo = (id: string) => {
    setActiveSection(id)
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Button variant="ghost" size="icon-sm" asChild><Link to="/recruitment/employees"><ArrowLeft className="h-4 w-4" /></Link></Button>
          <div>
            <h1 className="text-xl font-bold tracking-tight">{isEdit ? 'Edit Employee' : 'Add New Employee'}</h1>
            <p className="text-xs text-muted-foreground">{isEdit ? `Updating ${fullName}'s profile` : 'Fill in details to add an employee'}</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 mr-2">
            <Progress value={completion} className="h-1.5 w-20" />
            <span className="text-[10px] text-muted-foreground font-medium">{completion}%</span>
          </div>
          <Button variant="outline" size="sm" asChild><Link to="/recruitment/employees">Cancel</Link></Button>
          <Button size="sm" onClick={handleSave}><Save className="mr-2 h-3.5 w-3.5" />{isEdit ? 'Update' : 'Save'}</Button>
        </div>
      </div>

      <div className="flex gap-6">
        {/* Sidebar nav */}
        <div className="w-[180px] shrink-0 hidden lg:block">
          <div className="sticky top-4 space-y-1">
            {fullName && (
              <div className="rounded-lg border bg-gradient-to-br from-primary/5 to-primary/10 p-3 mb-4">
                <div className="flex items-center gap-2 mb-2">
                  <Avatar size="sm" className="border border-background shadow-sm"><AvatarFallback className="text-[10px] bg-primary/20 text-primary font-bold">{initials}</AvatarFallback></Avatar>
                  <div className="min-w-0"><p className="text-xs font-semibold truncate">{fullName}</p><p className="text-[9px] text-muted-foreground truncate">{form.designation || 'No designation'}</p></div>
                </div>
                <div className="flex items-center gap-1.5"><Progress value={completion} className="h-1 flex-1" /><span className="text-[9px] text-muted-foreground">{completion}%</span></div>
              </div>
            )}
            {NAV_ITEMS.map(({ id, label, icon: Icon }) => (
              <button key={id} onClick={() => scrollTo(id)}
                className={cn('flex items-center gap-2 w-full rounded-md px-3 py-2 text-xs font-medium transition-colors text-left',
                  activeSection === id ? 'bg-primary/10 text-primary' : 'text-muted-foreground hover:text-foreground hover:bg-muted')}>
                <Icon className="h-3.5 w-3.5 shrink-0" />{label}
              </button>
            ))}
            <Separator className="my-3" />
            <Button size="sm" className="w-full text-xs" onClick={handleSave}><Save className="mr-2 h-3.5 w-3.5" />{isEdit ? 'Update' : 'Save'}</Button>
          </div>
        </div>

        {/* Form */}
        <div className="flex-1 space-y-5">
          {/* Personal Information */}
          <Section id="personal" icon={User} title="Personal Information" desc="Maps to People table — core identity and contact">
            <div className="space-y-4">
              <div className="grid grid-cols-3 gap-4">
                <Field label="Employee Code" required error={errors.peopleCode}>
                  <div className="flex gap-2">
                    <Input value={form.peopleCode} onChange={(e) => u({ peopleCode: e.target.value })} placeholder="e.g., EMP-001" className={cn(errors.peopleCode && 'border-destructive')} />
                    <Button type="button" variant="outline" size="icon" className="shrink-0" onClick={() => {
                      const code = `EMP-${Math.floor(Math.random() * 10)}-${Math.random().toString(36).substring(2, 6).toUpperCase()}`
                      u({ peopleCode: code })
                    }}>
                      <Hash className="h-4 w-4" />
                    </Button>
                  </div>
                </Field>
                <Field label="First Name" required error={errors.firstName}><Input value={form.firstName} onChange={(e) => u({ firstName: e.target.value })} placeholder="First name" className={cn(errors.firstName && 'border-destructive')} /></Field>
                <Field label="Last Name"><Input value={form.lastName} onChange={(e) => u({ lastName: e.target.value })} placeholder="Last name" /></Field>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <Field label="Email" required error={errors.email}>
                  <Input 
                    type="email" 
                    value={form.email} 
                    onChange={(e) => {
                      const v = e.target.value;
                      u({ email: v });
                      if (v && !/^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/.test(v)) {
                        setErrors(prev => ({ ...prev, email: 'Invalid email format' }));
                      } else {
                        setErrors(prev => ({ ...prev, email: undefined }));
                      }
                    }} 
                    placeholder="email@company.com" 
                    className={cn(errors.email && 'border-destructive')} 
                  />
                </Field>
                <Field label="Mobile" error={errors.mobile}><Input type="tel" value={form.mobile} onChange={(e) => { 
                  const original = e.target.value;
                  const v = original.replace(/[^0-9]/g, ''); 
                  u({ mobile: v });
                  if (original !== v) setTimeout(() => setErrors(prev => ({ ...prev, mobile: 'Characters and symbols are not allowed' })), 0);
                }} placeholder="e.g. 9876543210" maxLength={15} className={cn(errors.mobile && 'border-destructive')} /></Field>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <Field label="Gender">
                  <Select value={form.gender} onValueChange={(v) => u({ gender: v })}><SelectTrigger><SelectValue placeholder="Select" /></SelectTrigger><SelectContent><SelectItem value="Male">Male</SelectItem><SelectItem value="Female">Female</SelectItem><SelectItem value="Other">Other</SelectItem></SelectContent></Select>
                </Field>
                <Field label="Date of Birth"><DatePicker value={form.dob ? new Date(form.dob) : undefined} onValueChange={(d) => u({ dob: d ? `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}` : '' })} placeholder="Select date" maxDate={new Date()} /></Field>
              </div>
              <Separator />
              <p className="text-xs font-semibold text-muted-foreground">Address</p>
              <Field label="Address Line 1"><Input value={form.address1} onChange={(e) => u({ address1: e.target.value })} placeholder="Street address, Building, Floor" /></Field>
              <div className="grid grid-cols-4 gap-4">
                <Field label="Zipcode" error={errors.zipcode}><Input value={form.zipcode} onChange={(e) => { const v = e.target.value.replace(/[^a-zA-Z0-9\s-]/g, ''); u({ zipcode: v }) }} onBlur={handleZipBlur} placeholder="Zipcode" maxLength={10} className={cn(errors.zipcode && 'border-destructive')} /></Field>
                <Field label="City"><Input value={form.city} onChange={(e) => u({ city: e.target.value })} placeholder="City" /></Field>
                <Field label="State"><Input value={form.state} onChange={(e) => u({ state: e.target.value })} placeholder="State" /></Field>
                <Field label="Country"><Input value={form.country} onChange={(e) => u({ country: e.target.value })} placeholder="Country" /></Field>
              </div>
            </div>
          </Section>

          {/* Emergency Contact */}
          <Section id="emergency" icon={Heart} title="Emergency Contact" desc="In case of emergency">
            <div className="space-y-4">
              <div className="grid grid-cols-3 gap-4">
                <Field label="Contact Name"><Input value={form.emergencyName} onChange={(e) => u({ emergencyName: e.target.value })} placeholder="Full name" /></Field>
                <Field label="Relationship"><Input value={form.emergencyRelation} onChange={(e) => u({ emergencyRelation: e.target.value })} placeholder="e.g., Father, Spouse" /></Field>
                <Field label="Phone Number" error={errors.emergencyPhone}><Input value={form.emergencyPhone} onChange={(e) => { 
                  const original = e.target.value;
                  const v = original.replace(/[^0-9]/g, ''); 
                  u({ emergencyPhone: v });
                  if (original !== v) setTimeout(() => setErrors(prev => ({ ...prev, emergencyPhone: 'Characters and symbols are not allowed' })), 0);
                }} placeholder="e.g. 9876543210" maxLength={15} className={cn(errors.emergencyPhone && 'border-destructive')} /></Field>
              </div>
            </div>
          </Section>

          {/* Employment Details */}
          <Section id="employment" icon={Briefcase} title="Employment Details" desc="Maps to People table — LocationId, DepartmentId, TeamId, ManagerId">
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <Field label="Location (LocationId)">
                  <Select value={form.locationId} onValueChange={(v) => u({ locationId: v })}>
                    <SelectTrigger><SelectValue placeholder="Select location" /></SelectTrigger>
                    <SelectContent>{lookups?.locations?.map((l) => <SelectItem key={l.id} value={String(l.id)}>{l.name}</SelectItem>)}</SelectContent>
                  </Select>
                </Field>
                <Field label="Department (DepartmentId)" required error={errors.departmentId}>
                  <Select value={form.departmentId} onValueChange={(v) => u({ departmentId: v, designationId: '' })}>
                    <SelectTrigger className={cn(errors.departmentId && 'border-destructive')}><SelectValue placeholder="Select department" /></SelectTrigger>
                    <SelectContent>{lookups?.departments?.map((d) => <SelectItem key={d.id} value={String(d.id)}>{d.name}</SelectItem>)}</SelectContent>
                  </Select>
                </Field>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <Field label="Team (TeamId)">
                  <Select value={form.teamId} onValueChange={(v) => u({ teamId: v })}>
                    <SelectTrigger><SelectValue placeholder="Select team" /></SelectTrigger>
                    <SelectContent>{lookups?.teams?.map((t) => <SelectItem key={t.id} value={String(t.id)}>{t.name}</SelectItem>)}</SelectContent>
                  </Select>
                </Field>
                <Field label="Designation" required error={errors.designationId}>
                  <Select value={form.designationId} onValueChange={(v) => u({ designationId: v })}>
                    <SelectTrigger className={cn(errors.designationId && 'border-destructive')}><SelectValue placeholder="Select designation" /></SelectTrigger>
                    <SelectContent>
                      {allDesignations
                        .filter(d => !form.departmentId || d.departmentId === Number(form.departmentId))
                        .map((d) => <SelectItem key={d.designationId} value={String(d.designationId)}>{d.designationName}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </Field>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <Field label="Employment Type">
                  <Select value={form.employmentType} onValueChange={(v) => u({ employmentType: v })}>
                    <SelectTrigger><SelectValue placeholder="Select type" /></SelectTrigger>
                    <SelectContent>
                      {lookups?.employmentTypes?.map((et) => <SelectItem key={et.id} value={et.id}>{et.name}</SelectItem>) || (
                        <>
                          <SelectItem value="fulltime">Full Time</SelectItem>
                          <SelectItem value="parttime">Part Time</SelectItem>
                          <SelectItem value="contract">Contract</SelectItem>
                          <SelectItem value="intern">Intern</SelectItem>
                        </>
                      )}
                    </SelectContent>
                  </Select>
                </Field>
                <Field label="Employee Status">
                  <Select value={form.employeeStatusId} onValueChange={(v) => u({ employeeStatusId: v })}>
                    <SelectTrigger><SelectValue placeholder="Select status" /></SelectTrigger>
                    <SelectContent>
                      {lookups?.statuses?.map((st) => <SelectItem key={st.id} value={String(st.id)}>{st.name}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </Field>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <Field label="Manager (ManagerId)">
                  <Select value={form.managerId} onValueChange={(v) => u({ managerId: v })}>
                    <SelectTrigger><SelectValue placeholder="Select manager" /></SelectTrigger>
                    <SelectContent>{lookups?.managers?.filter((e) => e.id !== id).map((e) => <SelectItem key={e.id} value={String(e.id)}>{e.name}</SelectItem>)}</SelectContent>
                  </Select>
                </Field>
                <Field label="Joining Date"><DatePicker value={form.joiningDate ? new Date(form.joiningDate) : undefined} onValueChange={(d) => u({ joiningDate: d ? `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}` : '' })} placeholder="Select date" /></Field>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <Field label="Relieving Date" error={errors.relievingDate}><DatePicker value={form.relievingDate ? new Date(form.relievingDate) : undefined} onValueChange={(d) => u({ relievingDate: d ? `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}` : '' })} placeholder="Select date (if applicable)" minDate={form.joiningDate ? new Date(form.joiningDate) : undefined} /></Field>
                <div className="flex flex-col justify-end h-full">
                  <div className="flex items-center justify-between rounded-md border px-3 py-2.5 h-[42px] mt-auto">
                    <div><Label className="text-xs">Active</Label></div>
                    <Switch checked={form.isActive} onCheckedChange={(c) => u({ isActive: c })} />
                  </div>
                </div>
              </div>
              <Separator />
              <Field label="Skills (separate table)">
                <TagInput value={form.skills} onChange={(v) => u({ skills: v })} placeholder="Type a skill and press Enter..."
                  suggestions={['React', 'TypeScript', 'Figma', 'Node.js', 'Python', 'SQL', 'AWS', 'Docker', 'UI Design', 'Management', 'Agile', 'Scrum']} />
              </Field>
            </div>
          </Section>

          {/* Work Experience */}
          <Section id="experience" icon={Clock} title="Work Experience" desc="Previous and current positions">
            <div className="space-y-4">
              {form.experiences.map((exp, i) => (
                <div key={exp.id} className="rounded-lg border p-4 space-y-3 relative group">
                  <div className="flex items-center justify-between">
                    <p className="text-xs font-semibold text-muted-foreground">Position {i + 1}</p>
                    {form.experiences.length > 1 && <Button variant="ghost" size="icon-sm" className="opacity-0 group-hover:opacity-100 h-6 w-6" onClick={() => u({ experiences: form.experiences.filter((_, j) => j !== i) })}><AlertCircle className="h-3 w-3 text-destructive" /></Button>}
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <Field label="Job Title"><Input value={exp.title} onChange={(e) => { const n = [...form.experiences]; n[i] = { ...exp, title: e.target.value }; u({ experiences: n }) }} placeholder="e.g., Senior Designer" /></Field>
                    <Field label="Company"><Input value={exp.company} onChange={(e) => { const n = [...form.experiences]; n[i] = { ...exp, company: e.target.value }; u({ experiences: n }) }} placeholder="Company name" /></Field>
                  </div>
                  <div className="grid grid-cols-3 gap-3">
                    <Field label="From"><DatePicker value={exp.from ? new Date(exp.from + 'T00:00:00') : undefined} onValueChange={(d) => { const n = [...form.experiences]; n[i] = { ...exp, from: d ? `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}` : '' }; u({ experiences: n }) }} placeholder="Start date" /></Field>
                    <Field label="To"><DatePicker value={exp.to ? new Date(exp.to + 'T00:00:00') : undefined} onValueChange={(d) => { const n = [...form.experiences]; n[i] = { ...exp, to: d ? `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}` : '' }; u({ experiences: n }) }} placeholder="End date" disabled={exp.current} minDate={exp.from ? new Date(exp.from + 'T00:00:00') : undefined} /></Field>
                    <div className="flex items-end pb-1"><label className="flex items-center gap-1.5 text-xs"><input type="checkbox" checked={exp.current} onChange={(e) => { const n = [...form.experiences]; n[i] = { ...exp, current: e.target.checked, to: '' }; u({ experiences: n }) }} className="rounded" />Current</label></div>
                  </div>
                  <Field label="Description"><Textarea value={exp.description} onChange={(e) => { const n = [...form.experiences]; n[i] = { ...exp, description: e.target.value }; u({ experiences: n }) }} placeholder="Key responsibilities..." rows={2} /></Field>
                </div>
              ))}
              <Button variant="outline" size="sm" className="w-full" onClick={() => u({ experiences: [...form.experiences, { id: `e${Date.now()}`, title: '', company: '', from: '', to: '', current: false, description: '' }] })}>
                <Plus className="mr-2 h-3.5 w-3.5" />Add Experience
              </Button>
            </div>
          </Section>

          {/* Education */}
          <Section id="education" icon={GraduationCap} title="Education" desc="Academic qualifications">
            <div className="space-y-4">
              {form.educations.map((edu, i) => (
                <div key={edu.id} className="rounded-lg border p-4 space-y-3 relative group">
                  <div className="flex items-center justify-between">
                    <p className="text-xs font-semibold text-muted-foreground">Education {i + 1}</p>
                    {form.educations.length > 1 && <Button variant="ghost" size="icon-sm" className="opacity-0 group-hover:opacity-100 h-6 w-6" onClick={() => u({ educations: form.educations.filter((_, j) => j !== i) })}><AlertCircle className="h-3 w-3 text-destructive" /></Button>}
                  </div>
                  <Field label="Degree">
                    <Select value={edu.degree} onValueChange={(v) => { const n = [...form.educations]; n[i] = { ...edu, degree: v }; u({ educations: n }) }}><SelectTrigger><SelectValue placeholder="Select" /></SelectTrigger><SelectContent><SelectItem value="high-school">High School</SelectItem><SelectItem value="diploma">Diploma</SelectItem><SelectItem value="bachelor">Bachelor's</SelectItem><SelectItem value="master">Master's</SelectItem><SelectItem value="phd">PhD</SelectItem></SelectContent></Select>
                  </Field>
                  <div className="grid grid-cols-2 gap-3">
                    <Field label="Field of Study"><Input value={edu.field} onChange={(e) => { const n = [...form.educations]; n[i] = { ...edu, field: e.target.value }; u({ educations: n }) }} placeholder="e.g., Computer Science" /></Field>
                    <Field label="Institution"><Input value={edu.institution} onChange={(e) => { const n = [...form.educations]; n[i] = { ...edu, institution: e.target.value }; u({ educations: n }) }} placeholder="University name" /></Field>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <Field label="From"><DatePicker value={edu.from ? new Date(edu.from + 'T00:00:00') : undefined} onValueChange={(d) => { const n = [...form.educations]; n[i] = { ...edu, from: d ? `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}` : '' }; u({ educations: n }) }} placeholder="Select start date" /></Field>
                    <Field label="To"><DatePicker value={edu.to ? new Date(edu.to + 'T00:00:00') : undefined} onValueChange={(d) => { const n = [...form.educations]; n[i] = { ...edu, to: d ? `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}` : '' }; u({ educations: n }) }} placeholder="Select end date" minDate={edu.from ? new Date(edu.from + 'T00:00:00') : undefined} /></Field>
                  </div>
                </div>
              ))}
              <Button variant="outline" size="sm" className="w-full" onClick={() => u({ educations: [...form.educations, { id: `ed${Date.now()}`, degree: '', field: '', institution: '', from: '', to: '' }] })}>
                <Plus className="mr-2 h-3.5 w-3.5" />Add Education
              </Button>
            </div>
          </Section>

          {/* Documents */}
          <Section id="documents" icon={Shield} title="Documents" desc="Upload identity and work documents">
            <div className="space-y-4">
              <Field label="Profile Photo">
                {form.existingProfilePhoto && (
                  <div className="mb-3">
                    <p className="text-xs font-medium text-muted-foreground mb-2">Existing Profile Photo:</p>
                    <a href={`${import.meta.env.VITE_RECRUITMENT_API_URL}/EmployeeProfile/${form.existingProfilePhoto}`} target="_blank" rel="noreferrer" className="inline-flex items-center gap-3 rounded-md border border-border bg-muted/30 px-3 py-2 text-sm transition-colors hover:border-primary/50">
                      <div className="shrink-0">
                        <img src={`${import.meta.env.VITE_RECRUITMENT_API_URL}/EmployeeProfile/${form.existingProfilePhoto}`} alt="Profile" className="h-10 w-10 rounded-full object-cover ring-1 ring-border" />
                      </div>
                      <div className="min-w-0 pr-2">
                        <p className="truncate font-medium leading-tight text-foreground">{form.existingProfilePhoto}</p>
                        <p className="mt-0.5 text-xs text-muted-foreground">Click to view full size</p>
                      </div>
                    </a>
                  </div>
                )}
                <FileUpload variant="dropzone" accept="image/*" maxSize={5 * 1024 * 1024} placeholder="Upload photo (JPG, PNG up to 5MB)" onChange={(f) => u({ profilePhotoFile: f[0] || null })} />
              </Field>
              <Field label="ID Proof (Multiple)">
                {form.existingDocuments.filter((d: any) => d.documentType === 'IDProof' || d.documentType === 'ID Proof').length > 0 && (() => {
                  const idProofs = form.existingDocuments.filter((d: any) => d.documentType === 'IDProof' || d.documentType === 'ID Proof');
                  return (
                    <div className="mb-3 space-y-2">
                      <p className="text-xs font-medium text-muted-foreground">Existing ID Proofs:</p>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        {idProofs.map((d: any, i: number) => (
                          <a key={i} href={`${import.meta.env.VITE_RECRUITMENT_API_URL}/EmployeeDocuments/${d.documentUrl}`} target="_blank" rel="noreferrer" className="flex items-center gap-3 rounded-md border border-border bg-muted/30 px-3 py-2 text-sm transition-colors hover:border-primary/50">
                            <div className="shrink-0">
                              {d.documentUrl.match(/\.(jpeg|jpg|gif|png)$/i) ? (
                                <img src={`${import.meta.env.VITE_RECRUITMENT_API_URL}/EmployeeDocuments/${d.documentUrl}`} alt="" className="h-9 w-9 rounded object-cover ring-1 ring-border" />
                              ) : (
                                <div className="flex h-9 w-9 items-center justify-center rounded border bg-background"><FileText className="h-4 w-4 text-muted-foreground" /></div>
                              )}
                            </div>
                            <div className="min-w-0 flex-1">
                              <p className="truncate font-medium leading-tight text-foreground">{d.documentUrl}</p>
                              <p className="mt-0.5 text-xs text-muted-foreground">Previously Uploaded</p>
                            </div>
                          </a>
                        ))}
                      </div>
                    </div>
                  );
                })()}
                <FileUpload variant="multiple" accept=".pdf,.jpg,.png" maxSize={5 * 1024 * 1024} maxFiles={5} placeholder="Upload ID documents (PDF, JPG up to 5MB each, max 5 files)" onChange={(f) => u({ idProofsFiles: f })} />
              </Field>
              <Field label="Resume / CV">
                {form.existingDocuments.filter((d: any) => d.documentType === 'Resume').length > 0 && (
                  <div className="mb-2 flex items-center gap-2 text-sm text-muted-foreground">
                    <FileText className="h-4 w-4" />
                    <a href={`${import.meta.env.VITE_RECRUITMENT_API_URL}/EmployeeDocuments/${form.existingDocuments.find((d: any) => d.documentType === 'Resume')?.documentUrl}`} target="_blank" rel="noreferrer" className="text-primary hover:underline">View Current Resume</a>
                  </div>
                )}
                <FileUpload variant="dropzone" accept=".pdf,.doc,.docx" maxSize={5 * 1024 * 1024} placeholder="Upload resume (PDF, DOC up to 5MB)" onChange={(f) => u({ resumeFile: f[0] || null })} />
              </Field>
            </div>
          </Section>

          {/* Bank & Payroll */}
          <Section id="bank" icon={CreditCard} title="Bank & Payroll" desc="Salary and banking information">
            <div className="space-y-4">
              <div className="grid grid-cols-3 gap-4">
                <Field label="Bank Name"><Input value={form.bankName} onChange={(e) => u({ bankName: e.target.value })} placeholder="Bank name" /></Field>
                <Field label="Account Holder Name"><Input value={form.accountHolderName} onChange={(e) => u({ accountHolderName: e.target.value })} placeholder="Account holder name" /></Field>
                <Field label="Account Number"><Input value={form.accountNumber} onChange={(e) => u({ accountNumber: e.target.value })} placeholder="Account number" /></Field>
              </div>
              <div className="grid grid-cols-3 gap-4">
                <Field label="IFSC Code"><Input value={form.ifsc} onChange={(e) => u({ ifsc: e.target.value })} placeholder="IFSC" /></Field>
                <Field label="PAN Number" error={errors.pan}><Input value={form.pan} onChange={(e) => {
                  const original = e.target.value.toUpperCase();
                  const v = original.replace(/[^A-Z0-9]/g, '');
                  u({ pan: v });
                  if (v && !/^[A-Z]{5}[0-9]{4}[A-Z]{1}$/.test(v)) {
                    setErrors(prev => ({ ...prev, pan: 'Invalid PAN format (e.g. ABCDE1234F)' }));
                  } else {
                    setErrors(prev => ({ ...prev, pan: undefined }));
                  }
                }} maxLength={10} placeholder="ABCDE1234F" className={cn(errors.pan && 'border-destructive')} /></Field>
                <Field label="PF Number"><Input value={form.pfNumber} onChange={(e) => u({ pfNumber: e.target.value })} placeholder="PF Number" /></Field>
              </div>
            </div>
          </Section>

          {/* Bottom actions */}
          <div className="flex items-center justify-between pt-2 pb-8">
            <Button variant="outline" asChild><Link to="/recruitment/employees">Cancel</Link></Button>
            <div className="flex gap-2">
              <Button variant="outline" onClick={() => { toast.info('Saved as draft'); navigate('/recruitment/employees') }}>Save as Draft</Button>
              <Button onClick={handleSave}>
                {isEdit ? <><CheckCircle2 className="mr-2 h-4 w-4" />Update Employee</> : <><Save className="mr-2 h-4 w-4" />Save Employee</>}
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
