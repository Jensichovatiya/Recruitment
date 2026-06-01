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
  Shield, CreditCard, Plus, AlertCircle, CheckCircle2, Camera, X,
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
  { id: 'compliance', label: 'Salary & Compliance', icon: CreditCard },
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

  const [profileImage, setProfileImage] = useState<string | null>(null)
  const [profileImageFile, setProfileImageFile] = useState<File | null>(null)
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
    setProfileImageFile(file)
    const reader = new FileReader()
    reader.onload = () => setProfileImage(reader.result as string)
    reader.readAsDataURL(file)
  }

  const handleRemoveImage = () => {
    setProfileImage(null)
    setProfileImageFile(null)
    setImageError(null)
    setHasImageError(false)
  }

  const [form, setForm] = useState({
    // People table fields
    peopleCode: '', firstName: '', lastName: '',
    email: '', mobile: '',
    gender: '', dob: '',
    address1: '', city: '', state: '',
    country: '', zipcode: '',
    locationId: '', departmentId: '',
    teamId: '', designationId: '', designation: '',
    employmentType: '',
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
    basicSalary: '', hra: '', bonus: '',
    uan: '', esiNumber: '', taxId: '',
  })

  useEffect(() => {
    fetchLookups()
    if (id) {
      setIsEdit(true)
      fetchEmployee(id)
    }
  }, [id])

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
      const res = await employeeService.getById(employeeId)
      if (res.success && res.data) {
        const data = res.data as any
        const basic = data.basicInfo || {}
        const personal = data.personalDetails || {}
        const payroll = data.payroll || {}

        setForm({
          peopleCode: basic.employeeCode || '',
          firstName: basic.firstName || '',
          lastName: basic.lastName || '',
          email: basic.email || '',
          mobile: basic.phone || '',
          gender: basic.gender || '',
          dob: basic.dateOfBirth ? basic.dateOfBirth.split('T')[0] : '',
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
          joiningDate: basic.joiningDate ? basic.joiningDate.split('T')[0] : '',
          relievingDate: basic.relievingDate ? basic.relievingDate.split('T')[0] : '',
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
            from: e.fromDate ? e.fromDate.substring(0, 7) : '',
            to: e.toDate ? e.toDate.substring(0, 7) : '',
            current: e.isCurrent ?? false,
            description: e.description
          })) || [],
          educations: basic.education?.map((e: any) => ({
            id: String(e.educationId),
            degree: e.degree,
            field: e.fieldOfStudy,
            institution: e.institutionName,
            from: e.startDate ? e.startDate.substring(0, 4) : '',
            to: e.endDate ? e.endDate.substring(0, 4) : ''
          })) || [],
          bankName: payroll.bankDetails?.bankName || '',
          accountHolderName: basic.accountHolderName || '',
          accountNumber: payroll.bankDetails?.accountNumber || '',
          ifsc: payroll.bankDetails?.ifsc || '',
          pan: payroll.bankDetails?.pan || '',
          pfNumber: payroll.statutoryInfo?.pf || '',
          basicSalary: basic.basicSalary ?? payroll.basicSalary ?? '',
          hra: basic.hra ?? payroll.hra ?? '',
          bonus: basic.bonus ?? payroll.bonus ?? '',
          uan: basic.uan ?? payroll.statutoryInfo?.uan ?? '',
          esiNumber: basic.esiNumber ?? payroll.statutoryInfo?.esi ?? '',
          taxId: basic.taxId ?? payroll.statutoryInfo?.taxId ?? '',
        })
        if (basic.profilePictureUrl) {
          const apiBaseUrl = import.meta.env.VITE_RECRUITMENT_API_URL || 'http://localhost:55462';
          const fullUrl = basic.profilePictureUrl.startsWith('/') 
            ? `${apiBaseUrl}${basic.profilePictureUrl}`
            : basic.profilePictureUrl;
          setProfileImage(fullUrl);
          setHasImageError(false);
        }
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
      Object.keys(patch).forEach((key) => {
        delete next[key];
      });
      return next;
    });
  }

  const handleBlur = (field: keyof typeof form, value: any) => {
    let err = '';
    if (field === 'basicSalary') {
      if (value !== undefined && value !== '' && Number(value) < 0) {
        err = "Basic salary cannot be negative";
      }
    } else if (field === 'hra') {
      if (value !== undefined && value !== '' && Number(value) < 0) {
        err = "HRA cannot be negative";
      }
    } else if (field === 'bonus') {
      if (value !== undefined && value !== '' && Number(value) < 0) {
        err = "Bonus cannot be negative";
      }
    } else if (field === 'uan') {
      if (value && !/^\d{12}$/.test(value)) {
        err = "UAN must be exactly 12 digits";
      }
    } else if (field === 'esiNumber') {
      if (value && value.length < 5) {
        err = "ESI Number must be at least 5 characters";
      }
    } else if (field === 'taxId') {
      if (value && (value.length < 5 || value.length > 20)) {
        err = "Tax ID must be between 5 and 20 characters";
      }
    }

    setErrors((prev) => {
      const next = { ...prev };
      if (err) {
        next[field] = err;
      } else {
        delete next[field];
      }
      return next;
    });
  };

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
    if (form.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) e.email = 'Invalid email format'
    if (form.mobile && !/^[\d+\-\s()]{10,15}$/.test(form.mobile)) e.mobile = 'Invalid mobile (10-15 digits)'
    if (form.zipcode && !/^[a-zA-Z0-9\s-]{4,10}$/.test(form.zipcode)) e.zipcode = 'Invalid zipcode (4-10 chars)'
    if (!form.departmentId) e.departmentId = 'Department is required'
    if (!form.designationId) e.designationId = 'Designation is required'
    if (form.joiningDate && form.relievingDate && new Date(form.relievingDate) < new Date(form.joiningDate)) e.relievingDate = 'Relieving date must be after joining date'
    if (form.basicSalary !== undefined && form.basicSalary !== '' && Number(form.basicSalary) < 0) {
      e.basicSalary = "Basic salary cannot be negative"
    }
    if (form.hra !== undefined && form.hra !== '' && Number(form.hra) < 0) {
      e.hra = "HRA cannot be negative"
    }
    if (form.bonus !== undefined && form.bonus !== '' && Number(form.bonus) < 0) {
      e.bonus = "Bonus cannot be negative"
    }
    if (form.uan && !/^\d{12}$/.test(form.uan)) {
      e.uan = "UAN must be exactly 12 digits"
    }
    if (form.esiNumber && form.esiNumber.length < 5) {
      e.esiNumber = "ESI Number must be at least 5 characters"
    }
    if (form.taxId && (form.taxId.length < 5 || form.taxId.length > 20)) {
      e.taxId = "Tax ID must be between 5 and 20 characters"
    }
    setErrors(e)
    return Object.keys(e).length === 0
  }

  const handleSave = async () => {
    if (!validate()) { toast.error('Please fix errors'); return }
    
    try {
      const request: EmployeeRequest = {
        id: id,
        employeeId: isEdit ? (parseInt(id!) || 0) : 0,
        employeeCode: form.peopleCode,
        firstName: form.firstName,
        lastName: form.lastName,
        email: form.email,
        phone: form.mobile,
        gender: form.gender,
        dateOfBirth: form.dob || null,
        addressLine1: form.address1,
        city: form.city,
        state: form.state,
        zipCode: form.zipcode,
        country: form.country,
        departmentId: parseInt(form.departmentId) || null,
        designationId: parseInt(form.designationId) || null,
        employeeType: form.employmentType,
        joiningDate: form.joiningDate || null,
        managerId: parseInt(form.managerId) || null,
        locationId: parseInt(form.locationId) || null,
        teamId: parseInt(form.teamId) || null,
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
        basicSalary: form.basicSalary ? parseFloat(form.basicSalary.toString()) : null,
        hra: form.hra ? parseFloat(form.hra.toString()) : null,
        bonus: form.bonus ? parseFloat(form.bonus.toString()) : null,
        uan: form.uan || null,
        esiNumber: form.esiNumber || null,
        taxId: form.taxId || null,
        userActionBy: 'System',
        sourceFrom: 'Web',
        profilePictureUrl: profileImageFile ? undefined : (profileImage ? (profileImage.includes('/uploads/') ? '/uploads/' + profileImage.split('/uploads/')[1] : profileImage) : "")
      }
      
      const formData = new FormData();
      formData.append("requestData", JSON.stringify(request));
      if (profileImageFile) {
        formData.append("profileImage", profileImageFile);
      } else if (profileImage) {
        const relativeUrl = profileImage.includes('/uploads/') ? '/uploads/' + profileImage.split('/uploads/')[1] : profileImage;
        formData.append("profileImageUrl", relativeUrl);
      } else {
        formData.append("profileImageUrl", "");
      }
      
      const res = await employeeService.save(formData)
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

      <div className="flex gap-6 items-start">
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
          {/* Profile Image Circular Uploader */}
          <div className="flex flex-col items-center justify-center p-4 rounded-lg border bg-card text-card-foreground shadow-sm">
            <div style={{ position: "relative", width: 80, height: 80 }} className="group">
              {profileImage && !hasImageError ? (
                <img
                  src={profileImage}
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
              {profileImage && (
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

          {/* Personal Information */}
          <Section id="personal" icon={User} title="Personal Information" desc="Maps to People table — core identity and contact">
            <div className="space-y-4">
              <div className="grid grid-cols-3 gap-4">
                <Field label="Employee Code" required error={errors.peopleCode}><Input value={form.peopleCode} onChange={(e) => u({ peopleCode: e.target.value })} placeholder="e.g., EMP-001" className={cn(errors.peopleCode && 'border-destructive')} /></Field>
                <Field label="First Name" required error={errors.firstName}><Input value={form.firstName} onChange={(e) => u({ firstName: e.target.value })} placeholder="First name" className={cn(errors.firstName && 'border-destructive')} /></Field>
                <Field label="Last Name"><Input value={form.lastName} onChange={(e) => u({ lastName: e.target.value })} placeholder="Last name" /></Field>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <Field label="Email" required error={errors.email}><Input type="email" value={form.email} onChange={(e) => u({ email: e.target.value })} placeholder="email@company.com" className={cn(errors.email && 'border-destructive')} /></Field>
                <Field label="Mobile" error={errors.mobile}><Input type="tel" value={form.mobile} onChange={(e) => { const v = e.target.value.replace(/[^0-9+\-\s()]/g, ''); u({ mobile: v }) }} placeholder="+91-XXXXX-XXXXX" maxLength={15} className={cn(errors.mobile && 'border-destructive')} /></Field>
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
                <Field label="Zipcode" error={errors.zipcode}><Input value={form.zipcode} onChange={(e) => { const v = e.target.value.replace(/[^a-zA-Z0-9\s-]/g, ''); u({ zipcode: v }) }} placeholder="Zipcode" maxLength={10} className={cn(errors.zipcode && 'border-destructive')} /></Field>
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
                <Field label="Phone Number"><Input value={form.emergencyPhone} onChange={(e) => u({ emergencyPhone: e.target.value })} placeholder="+1-202-555-0167" /></Field>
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
                <Field label="Manager (ManagerId)">
                  <Select value={form.managerId} onValueChange={(v) => u({ managerId: v })}>
                    <SelectTrigger><SelectValue placeholder="Select manager" /></SelectTrigger>
                    <SelectContent>{lookups?.managers?.filter((e) => e.id !== id).map((e) => <SelectItem key={e.id} value={String(e.id)}>{e.name}</SelectItem>)}</SelectContent>
                  </Select>
                </Field>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <Field label="Joining Date"><DatePicker value={form.joiningDate ? new Date(form.joiningDate) : undefined} onValueChange={(d) => u({ joiningDate: d ? `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}` : '' })} placeholder="Select date" /></Field>
                <Field label="Relieving Date" error={errors.relievingDate}><DatePicker value={form.relievingDate ? new Date(form.relievingDate) : undefined} onValueChange={(d) => u({ relievingDate: d ? `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}` : '' })} placeholder="Select date (if applicable)" minDate={form.joiningDate ? new Date(form.joiningDate) : undefined} /></Field>
              </div>
              <div className="flex items-center justify-between rounded-md border px-3 py-2.5">
                <div><Label className="text-xs">Active (IsActive)</Label><p className="text-[10px] text-muted-foreground">Inactive employees are hidden from active lists</p></div>
                <Switch checked={form.isActive} onCheckedChange={(c) => u({ isActive: c })} />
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
                    <Field label="From"><DatePicker value={exp.from ? new Date(exp.from) : undefined} onValueChange={(d) => { const n = [...form.experiences]; n[i] = { ...exp, from: d ? `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}` : '' }; u({ experiences: n }) }} placeholder="Start date" formatStr="MMM yyyy" /></Field>
                    <Field label="To"><DatePicker value={exp.to ? new Date(exp.to) : undefined} onValueChange={(d) => { const n = [...form.experiences]; n[i] = { ...exp, to: d ? `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}` : '' }; u({ experiences: n }) }} placeholder="End date" formatStr="MMM yyyy" disabled={exp.current} /></Field>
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
                    <Field label="From"><DatePicker value={edu.from ? new Date(`${edu.from}-01-01`) : undefined} onValueChange={(d) => { const n = [...form.educations]; n[i] = { ...edu, from: d ? d.getFullYear().toString() : '' }; u({ educations: n }) }} placeholder="Start year" formatStr="yyyy" /></Field>
                    <Field label="To"><DatePicker value={edu.to ? new Date(`${edu.to}-01-01`) : undefined} onValueChange={(d) => { const n = [...form.educations]; n[i] = { ...edu, to: d ? d.getFullYear().toString() : '' }; u({ educations: n }) }} placeholder="End year" formatStr="yyyy" minDate={edu.from ? new Date(`${edu.from}-01-01`) : undefined} /></Field>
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
              <Field label="ID Proof (Multiple)"><FileUpload variant="multiple" accept=".pdf,.jpg,.png" maxSize={1 * 1024 * 1024} maxFiles={5} placeholder="Upload ID documents (PDF, JPG up to 1MB each, max 5 files)" /></Field>
              <Field label="Resume / CV"><FileUpload variant="dropzone" accept=".pdf,.doc,.docx,.html,.htm,.txt,.rtf,.png,.jpg,.jpeg,text/html,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document" maxSize={5 * 1024 * 1024} placeholder="Upload resume (PDF, DOC, HTML up to 5MB)" /></Field>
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
                <Field label="PAN Number"><Input value={form.pan} onChange={(e) => u({ pan: e.target.value })} placeholder="PAN" /></Field>
                <Field label="PF Number"><Input value={form.pfNumber} onChange={(e) => u({ pfNumber: e.target.value })} placeholder="PF Number" /></Field>
              </div>
            </div>
          </Section>

          {/* Salary & Compliance Section */}
          <Section id="compliance" icon={CreditCard} title="Salary & Compliance" desc="Detailed salary structure, UAN, ESI and Statutory parameters">
            <div className="space-y-4">
              <div className="grid grid-cols-3 gap-4">
                <Field label="Basic Salary (₹)" error={errors.basicSalary}>
                  <div className="relative">
                    <span className="absolute left-3 top-2.5 text-xs text-muted-foreground font-semibold">₹</span>
                    <Input 
                      type="number" 
                      value={form.basicSalary} 
                      onChange={(e) => u({ basicSalary: e.target.value })} 
                      onBlur={(e) => handleBlur('basicSalary', e.target.value)}
                      placeholder="e.g. 50000" 
                      className={cn("pl-7", errors.basicSalary ? "border-red-500" : "")} 
                    />
                  </div>
                </Field>
                <Field label="HRA (₹)" error={errors.hra}>
                  <div className="relative">
                    <span className="absolute left-3 top-2.5 text-xs text-muted-foreground font-semibold">₹</span>
                    <Input 
                      type="number" 
                      value={form.hra} 
                      onChange={(e) => u({ hra: e.target.value })} 
                      onBlur={(e) => handleBlur('hra', e.target.value)}
                      placeholder="e.g. 20000" 
                      className={cn("pl-7", errors.hra ? "border-red-500" : "")} 
                    />
                  </div>
                </Field>
                <Field label="Bonus (₹)" error={errors.bonus}>
                  <div className="relative">
                    <span className="absolute left-3 top-2.5 text-xs text-muted-foreground font-semibold">₹</span>
                    <Input 
                      type="number" 
                      value={form.bonus} 
                      onChange={(e) => u({ bonus: e.target.value })} 
                      onBlur={(e) => handleBlur('bonus', e.target.value)}
                      placeholder="e.g. 5000" 
                      className={cn("pl-7", errors.bonus ? "border-red-500" : "")} 
                    />
                  </div>
                </Field>
              </div>
              <div className="grid grid-cols-3 gap-4">
                <Field label="UAN" error={errors.uan}>
                  <Input 
                    value={form.uan} 
                    onChange={(e) => u({ uan: e.target.value.substring(0, 12).replace(/\D/g, '') })} 
                    onBlur={(e) => handleBlur('uan', e.target.value)}
                    placeholder="12-digit UAN" 
                    maxLength={12} 
                    className={errors.uan ? "border-red-500" : ""}
                  />
                </Field>
                <Field label="ESI Number" error={errors.esiNumber}>
                  <Input 
                    value={form.esiNumber} 
                    onChange={(e) => u({ esiNumber: e.target.value })} 
                    onBlur={(e) => handleBlur('esiNumber', e.target.value)}
                    placeholder="ESI number" 
                    className={errors.esiNumber ? "border-red-500" : ""}
                  />
                </Field>
                <Field label="Tax ID" error={errors.taxId}>
                  <Input 
                    value={form.taxId} 
                    onChange={(e) => u({ taxId: e.target.value })} 
                    onBlur={(e) => handleBlur('taxId', e.target.value)}
                    placeholder="Tax ID" 
                    className={errors.taxId ? "border-red-500" : ""}
                  />
                </Field>
              </div>
            </div>
          </Section>

          {/* Bottom actions */}
          <div className="flex items-center justify-between pt-2 pb-4">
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
