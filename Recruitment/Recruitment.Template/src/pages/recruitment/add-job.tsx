import { useState, useEffect } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Switch } from '@/components/ui/switch'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { RichEditor } from '@/components/ui/rich-editor'
import { TagInput } from '@/components/ui/tag-input'
import { DatePicker } from '@/components/ui/date-picker'
import {
  ArrowLeft, ArrowRight, Check, CheckCircle2, Plus, Trash2,
  ExternalLink, Share2, Eye, FileText, RefreshCw,
  Users, Search, Loader2
} from 'lucide-react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { toast } from 'sonner'
import { cn } from '@/lib/utils'
import jobService from '@/operation/api/jobService'
import employeeService from '@/Recruitment.API/master/employeeService'
import formBuilderService from '@/Recruitment.API/master/formBuilderService'

/* â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•
   STEPPER COMPONENT (arrow-style like screenshot)
   â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â• */

const STEPS = [
  { label: 'Job Details' },
  { label: 'Application Form' },
  { label: 'Hiring Team' },
  { label: 'Hiring Pipeline' },
]

function StepperHeader({ current, onStepClick }: { current: number; onStepClick: (i: number) => void }) {
  return (
    <div className="w-full">
      {/* Step indicators */}
      <div className="flex items-center justify-between">
        {STEPS.map((step, i) => {
          const isCompleted = i < current
          const isActive = i === current
          const isLast = i === STEPS.length - 1
          const isClickable = i <= current

          return (
            <div key={i} className={cn('flex items-center', !isLast && 'flex-1')}>
              {/* Step circle + label */}
              <button
                onClick={() => isClickable && onStepClick(i)}
                className={cn('flex flex-col items-center gap-2 group', isClickable ? 'cursor-pointer' : 'cursor-default')}
              >
                <div className={cn(
                  'flex h-10 w-10 items-center justify-center rounded-full border-2 text-sm font-bold transition-all',
                  isCompleted && 'border-primary bg-primary text-primary-foreground shadow-sm',
                  isActive && 'border-primary bg-background text-primary ring-4 ring-primary/15 shadow-sm',
                  !isCompleted && !isActive && 'border-muted-foreground/25 bg-muted/50 text-muted-foreground/60',
                  isClickable && !isActive && 'group-hover:border-primary/50',
                )}>
                  {isCompleted ? <Check className="h-4 w-4" /> : i + 1}
                </div>
                <span className={cn(
                  'text-xs font-medium whitespace-nowrap transition-colors',
                  isActive && 'text-primary',
                  isCompleted && 'text-foreground',
                  !isCompleted && !isActive && 'text-muted-foreground/60',
                )}>
                  {step.label}
                </span>
              </button>

              {/* Connector line */}
              {!isLast && (
                <div className="flex-1 mx-3 mb-6">
                  <div className={cn(
                    'h-0.5 w-full rounded-full transition-colors',
                    i < current ? 'bg-primary' : 'bg-muted-foreground/20',
                  )} />
                </div>
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}

/* â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•
   STEP 1: JOB DETAILS
   â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â• */

function Step1JobDetails({ data, onChange, lookups }: { data: any; onChange: (d: any) => void; lookups: any }) {
  const [salaryErrors, setSalaryErrors] = useState<{ min?: string; max?: string }>({});

  const handleSalaryChange = (field: 'salaryMin' | 'salaryMax', value: string) => {
    // Allow empty value (optional field)
    if (value === '') {
      onChange({ ...data, [field]: '' });
      setSalaryErrors(prev => ({ ...prev, [field === 'salaryMin' ? 'min' : 'max']: undefined }));
      return;
    }

    const numVal = parseFloat(value);

    // Check for valid number
    if (isNaN(numVal)) {
      setSalaryErrors(prev => ({ ...prev, [field === 'salaryMin' ? 'min' : 'max']: 'Please enter a valid number' }));
      return;
    }

    // Check for negative values
    if (numVal < 0) {
      setSalaryErrors(prev => ({ ...prev, [field === 'salaryMin' ? 'min' : 'max']: 'Salary cannot be negative' }));
      onChange({ ...data, [field]: value });
      return;
    }

    // Update data
    onChange({ ...data, [field]: value });

    // Cross-field validation
    const errors: { min?: string; max?: string } = {};
    const minVal = field === 'salaryMin' ? numVal : parseFloat(data.salaryMin);
    const maxVal = field === 'salaryMax' ? numVal : parseFloat(data.salaryMax);

    if (!isNaN(minVal) && !isNaN(maxVal) && maxVal < minVal) {
      if (field === 'salaryMax') {
        errors.max = 'Max salary cannot be less than min salary';
      } else {
        errors.min = 'Min salary cannot be greater than max salary';
      }
    }

    setSalaryErrors(errors);
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader><CardTitle className="text-base">Basic Information</CardTitle></CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2"><Label>Job Title *</Label><Input value={data.title} onChange={(e) => onChange({ ...data, title: e.target.value })} placeholder="e.g., Senior Product Designer" /></div>
            <div className="space-y-2"><Label>Location *</Label>
              <Select value={data.location} onValueChange={(v) => onChange({ ...data, location: v })}>
                <SelectTrigger><SelectValue placeholder="Select location" /></SelectTrigger>
                <SelectContent>
                  {lookups.locations?.map((l: any) => (
                    <SelectItem key={l.id} value={l.name}>{l.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2"><Label>Department *</Label>
              <Select value={data.department} onValueChange={(v) => onChange({ ...data, department: v })}>
                <SelectTrigger><SelectValue placeholder="Select department" /></SelectTrigger>
                <SelectContent>
                  {lookups.departments?.map((d: any) => (
                    <SelectItem key={d.id} value={d.name.toLowerCase()}>{d.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2"><Label>Designation *</Label>
              <Select value={data.designation} onValueChange={(v) => onChange({ ...data, designation: v })}>
                <SelectTrigger><SelectValue placeholder="Select designation" /></SelectTrigger>
                <SelectContent>
                  {lookups.designations?.map((d: any) => (
                    <SelectItem key={d.id} value={d.name.toLowerCase()}>{d.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2"><Label>Employment Type *</Label>
              <Select value={data.type} onValueChange={(v) => onChange({ ...data, type: v })}>
                <SelectTrigger><SelectValue placeholder="Select type" /></SelectTrigger>
                <SelectContent><SelectItem value="full-time">Full-time</SelectItem><SelectItem value="part-time">Part-time</SelectItem><SelectItem value="contract">Contract</SelectItem><SelectItem value="freelance">Freelancer</SelectItem><SelectItem value="internship">Internship</SelectItem></SelectContent>
              </Select>
            </div>
            <div className="space-y-2"><Label>Experience</Label><Input value={data.experience} onChange={(e) => onChange({ ...data, experience: e.target.value })} placeholder="e.g., 5+ years" /></div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="space-y-2">
              <Label>Min Salary</Label>
              <Input type="number" min="0" step="0.01" value={data.salaryMin} onChange={(e) => handleSalaryChange('salaryMin', e.target.value)} placeholder="e.g., 18000" />
              {salaryErrors.min && <p className="text-xs text-destructive mt-1">{salaryErrors.min}</p>}
            </div>
            <div className="space-y-2">
              <Label>Max Salary</Label>
              <Input type="number" min="0" step="0.01" value={data.salaryMax} onChange={(e) => handleSalaryChange('salaryMax', e.target.value)} placeholder="e.g., 25000" />
              {salaryErrors.max && <p className="text-xs text-destructive mt-1">{salaryErrors.max}</p>}
            </div>
            <div className="space-y-2"><Label>Openings</Label><Input type="number" value={data.openings} onChange={(e) => onChange({ ...data, openings: e.target.value })} /></div>
          </div>
          <div className="space-y-2"><Label>Education</Label>
            <Select value={data.education} onValueChange={(v) => onChange({ ...data, education: v })}>
              <SelectTrigger><SelectValue placeholder="Select" /></SelectTrigger>
              <SelectContent><SelectItem value="none">No requirement</SelectItem><SelectItem value="high-school">High School</SelectItem><SelectItem value="diploma">Diploma</SelectItem><SelectItem value="bachelor">Bachelor's</SelectItem><SelectItem value="master">Master's</SelectItem><SelectItem value="phd">PhD</SelectItem></SelectContent>
            </Select>
          </div>
          <div className="space-y-2"><Label>Tags</Label>
            <TagInput value={data.tags || []} onChange={(v) => onChange({ ...data, tags: v })} placeholder="Add tags (e.g., urgent, remote, senior)..."
              suggestions={['urgent', 'remote', 'senior', 'junior', 'leadership', 'entry-level', 'contract', 'featured', 'internal', 'confidential']} />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle className="text-base">Job Description</CardTitle></CardHeader>
        <CardContent>
          <RichEditor variant="rich" value={data.description} onChange={(v) => onChange({ ...data, description: v })} placeholder="Describe the role, responsibilities, requirements..." />
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle className="text-base">Skills</CardTitle></CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2"><Label>Required Skills</Label><TagInput value={data.skills} onChange={(v) => onChange({ ...data, skills: v })} placeholder="Type a skill and press Enter..." suggestions={['Figma', 'React', 'TypeScript', 'Node.js', 'Python', 'SQL', 'AWS', 'Docker']} /></div>
          <div className="space-y-2"><Label>Nice to Have</Label><TagInput value={data.niceToHave} onChange={(v) => onChange({ ...data, niceToHave: v })} variant="outline" placeholder="Type a skill and press Enter..." /></div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle className="text-base">Publishing</CardTitle></CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2"><Label>Post Date</Label><DatePicker value={data.postDate ? new Date(data.postDate) : undefined} onValueChange={(d) => onChange({ ...data, postDate: d ? `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}` : '' })} placeholder="Select date" /></div>
            <div className="space-y-2"><Label>Closing Date</Label><DatePicker value={data.closeDate ? new Date(data.closeDate) : undefined} onValueChange={(d) => onChange({ ...data, closeDate: d ? `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}` : '' })} placeholder="Select date" /></div>
          </div>
          <div className="space-y-3">
            <div className="flex items-center justify-between"><Label className="text-sm">Publish to career page</Label><Switch defaultChecked /></div>
            <div className="flex items-center justify-between"><Label className="text-sm">Post to job boards</Label><Switch defaultChecked /></div>
            <div className="flex items-center justify-between"><Label className="text-sm">Accept referrals</Label><Switch /></div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

/* â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•
   STEP 2: APPLICATION FORM
   â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â• */

function Step2ApplicationForm({ data, onChange, savedForms, loading }: { data: any; onChange: (d: any) => void; savedForms: any[]; loading: boolean }) {
  const selectedForm = savedForms.find((f) => f.id === data.selectedFormId)

  return (
    <div className="space-y-6">
      {/* Select existing form or create new */}
      <Card>
        <CardContent className="p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold">Select Application Form</h3>
            <div className="flex gap-2">
              <Button variant="outline" size="sm" onClick={() => toast.success('Form list refreshed')}><RefreshCw className="mr-2 h-3.5 w-3.5" />Refresh</Button>
              <Button size="sm" asChild>
                <Link to="/recruitment/formbuilder" target="_blank"><Plus className="mr-2 h-3.5 w-3.5" />Create New Form</Link>
              </Button>
            </div>
          </div>

          <div className="space-y-2">
            {loading ? (
              <div className="flex items-center justify-center py-8">
                <Loader2 className="h-6 w-6 animate-spin text-primary" />
              </div>
            ) : (
              savedForms.map((form) => (
                <div key={form.id} onClick={() => onChange({ ...data, selectedFormId: form.id })}
                  className={cn('flex items-center gap-4 rounded-lg border-2 p-4 cursor-pointer transition-all',
                    data.selectedFormId === form.id ? 'border-primary bg-primary/5' : 'border-muted hover:border-muted-foreground/30')}>
                  <div className="h-10 w-10 rounded-lg flex items-center justify-center shrink-0 bg-primary/10">
                    <FileText className="h-5 w-5 text-primary" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <p className="text-sm font-semibold">{form.name}</p>
                      {data.selectedFormId === form.id && <CheckCircle2 className="h-4 w-4 text-primary shrink-0" />}
                    </div>
                    <p className="text-xs text-muted-foreground mt-0.5 truncate">{form.description}</p>
                    <div className="flex items-center gap-3 mt-1 text-[10px] text-muted-foreground">
                      <span>{form.fields} fields</span>
                      <span>Updated {form.lastUpdated}</span>
                    </div>
                  </div>
                  {data.selectedFormId === form.id && (
                    <Button variant="outline" size="sm" className="text-xs shrink-0" asChild onClick={(e: any) => e.stopPropagation()}>
                      <Link to="/recruitment/formbuilder" target="_blank"><Eye className="mr-1.5 h-3.5 w-3.5" />Edit</Link>
                    </Button>
                  )}
                </div>
              ))
            )}
          </div>

          {selectedForm && (
            <div className="rounded-lg border bg-muted/30 p-3">
              <p className="text-xs font-semibold mb-1">Selected: {selectedForm.name}</p>
              <p className="text-[10px] text-muted-foreground">{selectedForm.description}</p>
            </div>
          )}

          {!data.selectedFormId && (
            <div className="rounded-lg border border-dashed p-6 text-center">
              <FileText className="h-8 w-8 text-muted-foreground/30 mx-auto mb-2" />
              <p className="text-sm text-muted-foreground">No form selected</p>
              <p className="text-xs text-muted-foreground mt-0.5 mb-3">Select a form above or create a new one in the Form Builder</p>
              <Button variant="outline" size="sm" asChild>
                <Link to="/recruitment/formbuilder" target="_blank"><ExternalLink className="mr-2 h-3.5 w-3.5" />Open Form Builder</Link>
              </Button>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Screening Questions */}
      <Card>
        <CardContent className="p-5 space-y-3">
          <h3 className="text-sm font-semibold">Screening Questions</h3>
          {(data.screeningQuestions || ['Why are you interested in this role?', 'What is your expected salary?']).map((q: string, i: number) => (
            <div key={i} className="flex items-center gap-2">
              <span className="text-xs text-muted-foreground w-6 shrink-0">{i + 1}.</span>
              <Input value={q} onChange={(e) => { const u = [...(data.screeningQuestions || [])]; u[i] = e.target.value; onChange({ ...data, screeningQuestions: u }) }} className="h-8 text-sm" />
              <Button variant="ghost" size="icon-sm" onClick={() => { const u = (data.screeningQuestions || []).filter((_: any, j: number) => j !== i); onChange({ ...data, screeningQuestions: u }) }}><Trash2 className="h-3.5 w-3.5 text-muted-foreground" /></Button>
            </div>
          ))}
          <Button variant="outline" size="sm" onClick={() => onChange({ ...data, screeningQuestions: [...(data.screeningQuestions || []), ''] })}><Plus className="mr-2 h-3.5 w-3.5" />Add Question</Button>
        </CardContent>
      </Card>
    </div>
  )
}

/* â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•
   STEP 3: SCORE CARD
   â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â• */

function Step3HiringTeam({ data, onChange, lookups }: { data: any; onChange: (d: any) => void; lookups: any }) {
  const team: { employeeId: string; role: string }[] = data.hiringTeam || []
  const [searchEmp, setSearchEmp] = useState('')
  const [employees, setEmployees] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchEmployees()
  }, [])

  const fetchEmployees = async () => {
    try {
      const res = await employeeService.getAll()
      if (res.success && res.data) {
        const mapped = res.data.map((e: any) => ({
          id: e.employeeId.toString(),
          name: `${e.firstName} ${e.lastName}`,
          designation: e.designationName || 'Employee',
          department: e.department || 'N/A',
          initials: `${e.firstName?.[0] || ''}${e.lastName?.[0] || ''}`.toUpperCase(),
          profilePictureUrl: e.profilePictureUrl
        }))
        setEmployees(mapped)
      }
    } catch (error) {
      console.error('Error fetching employees:', error)
      toast.error('Failed to load employees')
    } finally {
      setLoading(false)
    }
  }

  const addMember = (empId: string) => {
    if (team.some((t: any) => t.employeeId === empId)) return
    const defaultRole = lookups.designations?.[0]?.id || ''
    onChange({ ...data, hiringTeam: [...team, { employeeId: empId, role: defaultRole }] })
  }

  const removeMember = (empId: string) => {
    onChange({ ...data, hiringTeam: team.filter((t: any) => t.employeeId !== empId) })
  }

  const updateRole = (empId: string, role: string) => {
    onChange({ ...data, hiringTeam: team.map((t: any) => t.employeeId === empId ? { ...t, role } : t) })
  }

  const availableToAdd = employees.filter((e) =>
    !team.some((t: any) => t.employeeId === e.id) &&
    (!searchEmp || e.name.toLowerCase().includes(searchEmp.toLowerCase()) || e.department.toLowerCase().includes(searchEmp.toLowerCase()))
  )

  return (
    <div className="space-y-6">
      {/* Selected team members */}
      <Card>
        <CardContent className="p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold">Hiring Team ({team.length} members)</h3>
          </div>

          {team.length > 0 ? (
            <div className="space-y-2">
              {team.map((member: any) => {
                const emp = employees.find((e) => e.id === member.employeeId)
                if (!emp) return null
                return (
                  <div key={member.employeeId} className="flex items-center gap-3 rounded-lg border p-3 group">
                    <Avatar size="sm">
                      {emp.profilePictureUrl ? (
                        <img src={emp.profilePictureUrl} alt={emp.name} className="h-full w-full object-cover" />
                      ) : (
                        <AvatarFallback className="text-[10px] bg-primary/10 text-primary font-bold">{emp.initials}</AvatarFallback>
                      )}
                    </Avatar>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium">{emp.name}</p>
                      <p className="text-[10px] text-muted-foreground">{emp.designation} Â· {emp.department}</p>
                    </div>
                    <Select value={member.role} onValueChange={(v) => updateRole(member.employeeId, v)}>
                      <SelectTrigger className="w-[160px] h-8 text-xs"><SelectValue placeholder="Select Role" /></SelectTrigger>
                      <SelectContent>
                        {lookups.designations?.map((d: any) => (
                          <SelectItem key={d.id} value={d.id}>{d.name}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <Button variant="ghost" size="icon-sm" onClick={() => removeMember(member.employeeId)} className="opacity-0 group-hover:opacity-100">
                      <Trash2 className="h-3.5 w-3.5 text-muted-foreground" />
                    </Button>
                  </div>
                )
              })}
            </div>
          ) : (
            <div className="rounded-lg border border-dashed p-6 text-center">
              <Users className="h-8 w-8 text-muted-foreground/30 mx-auto mb-2" />
              <p className="text-sm text-muted-foreground">No team members added yet</p>
              <p className="text-xs text-muted-foreground mt-0.5">Search and add employees from below</p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Add members */}
      <Card>
        <CardContent className="p-5 space-y-4">
          <h3 className="text-sm font-semibold">Add Team Members</h3>
          <div className="relative">
            <Search className="absolute left-2.5 top-2.5 h-3.5 w-3.5 text-muted-foreground" />
            <Input value={searchEmp} onChange={(e) => setSearchEmp(e.target.value)} placeholder="Search employees by name or department..." className="pl-8" />
          </div>

          <div className="space-y-1.5 max-h-[300px] overflow-y-auto">
            {loading ? (
              <div className="flex flex-col items-center justify-center py-8 text-center">
                <Loader2 className="h-8 w-8 animate-spin text-primary/40 mb-2" />
                <p className="text-xs text-muted-foreground">Loading employees...</p>
              </div>
            ) : (
              <>
                {availableToAdd.map((emp) => (
                  <div key={emp.id} onClick={() => addMember(emp.id)}
                    className="flex items-center gap-3 rounded-lg border p-3 cursor-pointer hover:bg-muted/50 transition-colors">
                    <Avatar size="sm">
                      {emp.profilePictureUrl ? (
                        <img src={emp.profilePictureUrl} alt={emp.name} className="h-full w-full object-cover" />
                      ) : (
                        <AvatarFallback className="text-[10px]">{emp.initials}</AvatarFallback>
                      )}
                    </Avatar>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium">{emp.name}</p>
                      <p className="text-[10px] text-muted-foreground">{emp.designation} Â· {emp.department}</p>
                    </div>
                    <Button variant="outline" size="sm" className="text-xs h-7 shrink-0"><Plus className="mr-1 h-3 w-3" />Add</Button>
                  </div>
                ))}
                {availableToAdd.length === 0 && (
                  <p className="text-xs text-muted-foreground text-center py-4">{searchEmp ? 'No matching employees found' : 'All employees have been added'}</p>
                )}
              </>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}


const getStageColor = (name: string) => {
  if (!name) return '#6b7280';

  const saved = localStorage.getItem(`stage_color_${name.toLowerCase().trim()}`);
  if (saved) return saved;

  const map: Record<string, string> = {
    'applied': '#3b82f6',
    'appiled': '#3b82f6',
    'screening': '#f59e0b',
    'phone interview': '#8b5cf6',
    'technical round': '#06b6d4',
    'hr round': '#ec4899',
    'offer': '#f97316',
    'hired': '#10b981',
    'hire': '#10b981',
    'rejected': '#ef4444',
    'shortlisted': '#10b981',
  };
  return map[name.toLowerCase().trim()] || '#6b7280';
};

function Step4HiringPipeline({ data, onChange }: { data: any; onChange: (d: any) => void }) {
  const [pipelines, setPipelines] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchPipelines()
  }, [])

  const fetchPipelines = async () => {
    try {
      const res = await jobService.getAllPipelines()
      if (res.success && res.data) {
        const pipelineNames: Record<string, string> = {
          '1': 'Standard Hiring Flow',
          '5': 'Pipeline 5',
          '6': 'Software Engineer Pipeline',
          '40': 'Pipeline 40'
        };

        const mapped = res.data.map((p: any) => {
          const idStr = p.pipelineId.toString();
          const stages = p.stages && p.stages.length > 0 ? p.stages : [
            { stageName: 'Applied' },
            { stageName: 'Screening' },
            { stageName: 'Phone Interview' },
            { stageName: 'Offer' },
            { stageName: 'Hired' },
          ];
          return {
            id: idStr,
            name: p.pipelineName || pipelineNames[idStr] || `Pipeline ${idStr}`,
            stages: stages.map((s: any) => ({
              name: s.stageName || s.name,
              color: getStageColor(s.stageName || s.name)
            })),
            jobs: 0, // Fallback
            isDefault: p.isDefault || idStr === '1' // Force ID 1 to be default
          };
        })
        setPipelines(mapped)
      }
    } catch (error) {
      console.error('Error fetching pipelines:', error)
      toast.error('Failed to load pipelines')
    } finally {
      setLoading(false)
    }
  }

  const selectedPipeline = pipelines.find((p) => p.id === data.selectedPipelineId)

  return (
    <div className="space-y-6">
      {/* Select pipeline */}
      <Card>
        <CardContent className="p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold">Select Hiring Pipeline</h3>
            <div className="flex gap-2">
              <Button variant="outline" size="sm" onClick={() => fetchPipelines()}><RefreshCw className="mr-2 h-3.5 w-3.5" />Refresh</Button>
              <Button size="sm" asChild>
                <Link to="/recruitment/hiring-pipeline" target="_blank"><Plus className="mr-2 h-3.5 w-3.5" />Create New Pipeline</Link>
              </Button>
            </div>
          </div>

          <div className="space-y-3">
            {loading ? (
              <div className="flex flex-col items-center justify-center py-12 text-center">
                <Loader2 className="h-8 w-8 animate-spin text-primary/40 mb-2" />
                <p className="text-xs text-muted-foreground">Loading pipelines...</p>
              </div>
            ) : (
              pipelines.map((pipeline) => (
                <div key={pipeline.id} onClick={() => onChange({ ...data, selectedPipelineId: pipeline.id })}
                  className={cn('rounded-lg border-2 p-4 cursor-pointer transition-all',
                    data.selectedPipelineId === pipeline.id ? 'border-primary bg-primary/5' : 'border-muted hover:border-muted-foreground/30')}>
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-2">
                      <p className="text-sm font-semibold">{pipeline.name}</p>
                      {pipeline.isDefault && <Badge variant="secondary" className="text-[9px]">Default</Badge>}
                      {data.selectedPipelineId === pipeline.id && <CheckCircle2 className="h-4 w-4 text-primary" />}
                    </div>
                    <div className="flex items-center gap-2 text-[10px] text-muted-foreground">
                      <span>{pipeline.stages.length} stages</span>
                      <span>Â·</span>
                      <span>{pipeline.jobs} jobs using</span>
                    </div>
                  </div>
                  {/* Stage flow preview */}
                  <div className="flex items-center gap-1 overflow-x-auto">
                    {pipeline.stages.map((s: any, i: number) => (
                      <div key={i} className="flex items-center gap-1">
                        <div className="rounded px-2.5 py-1 text-[10px] font-medium text-white whitespace-nowrap" style={{ backgroundColor: s.color }}>{s.name}</div>
                        {i < pipeline.stages.length - 1 && <ArrowRight className="h-3 w-3 text-muted-foreground shrink-0" />}
                      </div>
                    ))}
                  </div>
                </div>
              ))
            )}
          </div>

          {/* Selected summary */}
          {selectedPipeline && (
            <div className="rounded-lg border bg-muted/30 p-3">
              <p className="text-xs font-semibold mb-1">Selected: {selectedPipeline.name}</p>
              <p className="text-[10px] text-muted-foreground">{selectedPipeline.stages.length} stages â€” {selectedPipeline.stages.map((s: any) => s.name).join(' â†’ ')}</p>
            </div>
          )}

          {/* Empty state */}
          {!data.selectedPipelineId && !loading && (
            <div className="rounded-lg border border-dashed p-6 text-center">
              <ArrowRight className="h-8 w-8 text-muted-foreground/30 mx-auto mb-2" />
              <p className="text-sm text-muted-foreground">No pipeline selected</p>
              <p className="text-xs text-muted-foreground mt-0.5 mb-3">Select a pipeline above or create a new one</p>
              <Button variant="outline" size="sm" asChild>
                <Link to="/recruitment/hiring-pipeline" target="_blank"><ExternalLink className="mr-2 h-3.5 w-3.5" />Go to Pipeline Manager</Link>
              </Button>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}

/* â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•
   SUCCESS SCREEN
   â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â• */

function SuccessScreen({ data }: { data: any }) {
  return (
    <div className="flex flex-col items-center justify-center py-12 text-center">
      {/* Job icon */}
      <div className="relative mb-6">
        <div className="h-24 w-20 rounded-lg bg-primary/10 border-2 border-primary/30 flex flex-col items-center justify-center gap-1 p-3">
          <div className="text-[10px] font-bold text-primary bg-primary/20 rounded px-2 py-0.5">JOB</div>
          {[1, 2, 3].map((i) => (
            <div key={i} className="flex items-center gap-1 w-full">
              <CheckCircle2 className="h-2.5 w-2.5 text-primary" />
              <div className="h-1 flex-1 rounded bg-primary/30" />
            </div>
          ))}
        </div>
        <div className="absolute -right-1 top-1/2 -translate-y-1/2 h-8 w-1.5 rounded-r bg-primary/40" />
      </div>

      <h2 className="text-2xl font-bold mb-2">Job Successfully Created!</h2>
      <p className="text-muted-foreground max-w-md mb-6">
        <span className="font-semibold text-primary">{data.title || 'Your job'}</span> is successfully created.
        You can view it on your career site and don't forget to share it!
      </p>

      {/* Job card preview */}
      <Card className="max-w-sm w-full mb-6">
        <CardContent className="p-0">
          <div className="h-20 bg-gradient-to-br from-muted to-muted-foreground/10 rounded-t-lg" />
          <div className="p-4">
            <h3 className="font-semibold">{data.title || 'Senior Product Designer'}</h3>
            <p className="text-xs text-muted-foreground mt-0.5">
              {(data.department || 'DESIGN').toUpperCase()} Â· {data.location || 'Purwokerto'} Â· {data.type === 'freelance' ? 'Freelancer' : data.type || 'Full-time'}
            </p>
          </div>
        </CardContent>
      </Card>

      <div className="flex gap-3">
        <Button variant="outline" asChild><Link to="/recruitment/jobs"><Eye className="mr-2 h-4 w-4" />View on Career Site</Link></Button>
        <Button asChild><Link to="/recruitment/jobs"><Share2 className="mr-2 h-4 w-4" />Share & Promote</Link></Button>
      </div>
    </div>
  )
}

/* â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•
   MAIN PAGE
   â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â• */

export default function AddJobPage() {
  const { id } = useParams()
  const isEdit = Boolean(id)
  const [step, setStep] = useState(0)
  const [completed, setCompleted] = useState(false)
  const [loading, setLoading] = useState(isEdit)
  const navigate = useNavigate()

  const [savedForms, setSavedForms] = useState<any[]>([])
  const [loadingForms, setLoadingForms] = useState(true)

  useEffect(() => {
    formBuilderService.getTemplates()
      .then((res) => {
        if (res.success && res.data) {
          const mapped = res.data.map((t: any) => {
            let schema: any = {}
            const schemaJson = t.SchemaJSON ?? t.schemaJSON ?? t.schemaJson ?? '{}'
            let fieldsCount = 0
            let fieldsList = 'No fields'
            try { 
              const parsed = JSON.parse(schemaJson) 
              if (Array.isArray(parsed)) {
                schema = { fields: parsed }
              } else {
                schema = parsed
              }
              fieldsCount = schema.fields?.length || 0
              fieldsList = schema.fields?.map((f: any) => f.label).join(', ') || 'No fields'
            } catch (e) { }
            return {
              id: (t.Id ?? t.id)?.toString() || '',
              name: t.Name ?? t.name,
              fields: fieldsCount,
              lastUpdated: t.UpdatedAt || t.updatedAt ? new Date(t.UpdatedAt ?? t.updatedAt).toLocaleDateString() : 'N/A',
              description: fieldsList,
              schema: schemaJson
            }
          })
          setSavedForms(mapped)
          
          if (id) {
            formBuilderService.loadForm(parseInt(id)).then(fRes => {
              if (fRes.success && fRes.data) {
                const matched = mapped.find((m: any) => m.schema === fRes.data)
                if (matched) {
                  setData(prev => ({ ...prev, selectedFormId: matched.id }))
                }
              }
            }).catch(console.error)
          }
        }
      })
      .catch((err: any) => {
        console.error('Error fetching templates:', err)
      })
      .finally(() => {
        setLoadingForms(false)
      })
  }, [])

  const [data, setData] = useState({
    title: '', department: '', location: '', type: '', experience: '',
    salaryMin: '', salaryMax: '', education: '', openings: '1',
    description: '', skills: [] as string[], niceToHave: [] as string[],
    postDate: '', closeDate: '',
    selectedFormId: '',
    screeningQuestions: ['Why are you interested in this role?', 'What is your expected salary?'],
    selectedPipelineId: '',
    scoreCardCategories: [] as any[],
    hiringTeam: [] as { employeeId: string; role: string }[],
    errors: {} as any
  })

  const [lookups, setLookups] = useState<any>({
    locations: [],
    departments: [],
    designations: [],
    employmentTypes: []
  })

  useEffect(() => {
    fetchLookups()
    if (isEdit) {
      fetchJobDetails()
    }
  }, [id])

  const fetchLookups = async () => {
    try {
      const res = await jobService.getLookups()
      if (res.success && res.data) {
        setLookups(res.data)
      }
    } catch (error) {
      console.error('Error fetching lookups:', error)
    }
  }

  const fetchJobDetails = async () => {
    try {
      const res = await jobService.getById(id!)
      if (res.success && res.data) {
        const j = res.data as any
        setData(prev => ({
          ...prev,
          title: j.jobTitle || '',
          department: j.department?.toLowerCase() || '',
          location: j.location || '',
          type: j.employmentType?.toLowerCase() || '',
          experience: j.experience || '',
          salaryMin: j.minSalary?.toString() || '',
          salaryMax: j.maxSalary?.toString() || '',
          education: j.education || '',
          openings: j.openings?.toString() || '1',
          description: j.jobDescription || '',
          skills: j.requiredSkills ? j.requiredSkills.split(',') : [],
          niceToHave: j.niceToHaveSkills ? j.niceToHaveSkills.split(',') : [],
          postDate: j.postDate ? j.postDate.split('T')[0] : '',
          closeDate: j.closingDate ? j.closingDate.split('T')[0] : '',
          selectedFormId: 'sf1', // Fallback default
          screeningQuestions: [], // Will be loaded below
          selectedPipelineId: 'pl1', // Fallback default
        }))

        // Fetch hiring team
        try {
          const teamRes = await jobService.getHiringTeam(id!)
          if (teamRes.success && teamRes.data && teamRes.data.length > 0) {
            setData((prev: any) => ({
              ...prev,
              hiringTeam: teamRes.data.map((m: any) => ({ employeeId: (m.employeeId || m.id)?.toString(), role: m.designation }))
            }))
          }
        } catch (err) {
          console.error('Error fetching hiring team:', err)
        }
        
        // Fetch screening questions
        try {
          const sqRes = await jobService.getScreeningQuestions(id!)
          if (sqRes.success && sqRes.data && sqRes.data.length > 0) {
            setData((prev: any) => ({ ...prev, screeningQuestions: sqRes.data }))
          } else {
            // Fallback to defaults if none found
            setData((prev: any) => ({ ...prev, screeningQuestions: ['Why are you interested in this role?', 'What is your expected salary?'] }))
          }
        } catch (err) {
          console.error('Error fetching screening questions:', err)
        }
      } else {
        toast.error('Failed to load job details')
      }
    } catch (error) {
      console.error('Error fetching job:', error)
      toast.error('Failed to load job details')
    } finally {
      setLoading(false)
    }
  }

  const next = async () => {
    if (step === 2) {
      console.log('Selected Hiring Team:', (data as any).hiringTeam || [])
    }

    if (step < STEPS.length - 1) {
      // Validate salary on Step 1 before moving forward
      if (step === 0) {
        const minVal = parseFloat(data.salaryMin);
        const maxVal = parseFloat(data.salaryMax);
        if (!isNaN(minVal) && minVal < 0) {
          toast.error('Minimum salary cannot be negative');
          return;
        }
        if (!isNaN(maxVal) && maxVal < 0) {
          toast.error('Maximum salary cannot be negative');
          return;
        }
        if (!isNaN(minVal) && !isNaN(maxVal) && maxVal < minVal) {
          toast.error('Maximum salary cannot be less than minimum salary');
          return;
        }
      }
      setStep(step + 1)
    } else {
      setLoading(true)
      try {
        const payload = {
          jobId: isEdit ? parseInt(id!) : 0,
          jobTitle: data.title,
          location: data.location,
          department: data.department,
          employmentType: data.type,
          experience: data.experience,
          minSalary: parseFloat(data.salaryMin) || 0,
          maxSalary: parseFloat(data.salaryMax) || 0,
          openings: parseInt(data.openings) || 1,
          education: data.education,
          tags: '', // Fallback
          jobDescription: data.description,
          requiredSkills: data.skills.join(','),
          niceToHaveSkills: data.niceToHave.join(','),
          postDate: data.postDate ? new Date(data.postDate).toISOString() : null,
          closingDate: data.closeDate ? new Date(data.closeDate).toISOString() : null,
          publishToCareerPage: true,
          postToJobBoards: true,
          acceptReferrals: false,
          userActionBy: 'System',
          sourceFrom: 'Web',
          hiringTeam: (data as any).hiringTeam || [],
          pipelineId: data.selectedPipelineId
        }

        const res = await jobService.save(payload)
        if (res.success) {
          const selectedForm = savedForms.find((f) => String(f.id) === String(data.selectedFormId))
          
          let savedJobId: any = isEdit ? parseInt(id!) : 0;
          if (!isEdit && res && (res as any).data) {
             const rData = (res as any).data;
             savedJobId = rData.jobId || rData.JobId || rData.id;
             if (!savedJobId && rData.data) {
               savedJobId = rData.data.jobId || rData.data.JobId || rData.data.id;
             }
          }
          if (typeof savedJobId === 'string' && savedJobId.length < 15) savedJobId = parseInt(savedJobId); // Don't parse GUIDs
          
          if (selectedForm && savedJobId) {
            try {
              await formBuilderService.saveForm(savedJobId, selectedForm.schema)
              console.log('Form linked successfully to Job', savedJobId)
            } catch (err) {
              console.error('Error linking form:', err)
            }
          } else {
             console.log('Skipped linking form. selectedForm:', !!selectedForm, 'savedJobId:', savedJobId, 'selectedFormId:', data.selectedFormId);
          }

          // Save Screening Questions
          if ((data as any).screeningQuestions && (data as any).screeningQuestions.length > 0 && savedJobId) {
            try {
              await jobService.saveScreeningQuestions(savedJobId, (data as any).screeningQuestions)
            } catch (err) {
              console.error('Error saving screening questions:', err)
            }
          }

          // Save Hiring Team
          if ((data as any).hiringTeam && (data as any).hiringTeam.length > 0 && savedJobId) {
            try {
              const employeeIds = (data as any).hiringTeam.map((t: any) => parseInt(t.employeeId));
              await jobService.saveHiringTeam(savedJobId, employeeIds);
            } catch (err) {
              console.error('Error saving hiring team:', err);
            }
          }

          setCompleted(true)
          toast.success(isEdit ? 'Job updated successfully!' : 'Job created successfully!')
        } else {
          toast.error(res.message || 'Failed to save job')
        }
      } catch (error) {
        console.error('Error saving job:', error)
        toast.error('An error occurred while saving the job')
      } finally {
        setLoading(false)
      }
    }
  }

  const prev = () => {
    if (step > 0) setStep(step - 1)
  }

  if (completed) {
    return (
      <div className="space-y-6">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon-sm" asChild><Link to="/recruitment/jobs"><ArrowLeft className="h-4 w-4" /></Link></Button>
          <h1 className="text-2xl font-bold tracking-tight">Add New Jobs</h1>
        </div>
        <StepperHeader current={STEPS.length} onStepClick={() => { }} />
        <Card><CardContent className="p-0"><SuccessScreen data={data} /></CardContent></Card>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon-sm" asChild><Link to="/recruitment/jobs"><ArrowLeft className="h-4 w-4" /></Link></Button>
        <h1 className="text-2xl font-bold tracking-tight">{isEdit ? 'Edit Job' : 'Add New Jobs'}</h1>
      </div>

      {/* Stepper */}
      <StepperHeader current={step} onStepClick={setStep} />

      {/* Step content */}
      <Card>
        <CardContent className="p-6">
          {loading ? (
            <div className="flex flex-col items-center justify-center py-20 text-center">
              <Loader2 className="h-12 w-12 animate-spin text-primary/40 mb-4" />
              <p className="text-sm font-medium text-muted-foreground">Loading job details...</p>
            </div>
          ) : (
            <>
              {step === 0 && <Step1JobDetails data={data} onChange={setData} lookups={lookups} />}
              {step === 1 && (
                <Step2ApplicationForm 
                  data={data} 
                  onChange={(newData) => {
                    const oldQuestions = data.screeningQuestions || [];
                    const newQuestions = newData.screeningQuestions || [];
                    
                    setData(newData);
                    
                    // If in edit mode and questions changed, autosave
                    if (isEdit && id && JSON.stringify(oldQuestions) !== JSON.stringify(newQuestions)) {
                      jobService.saveScreeningQuestions(parseInt(id), newQuestions)
                        .catch(err => console.error('Error autosaving screening questions:', err));
                    }
                  }} 
                  savedForms={savedForms} 
                  loading={loadingForms} 
                />
              )}
              {step === 2 && <Step3HiringTeam data={data} onChange={setData} lookups={lookups} />}
              {step === 3 && <Step4HiringPipeline data={data} onChange={setData} />}
            </>
          )}
        </CardContent>
      </Card>

      {/* Navigation */}
      <div className="flex items-center justify-between">
        <Button variant="outline" onClick={prev} disabled={step === 0 || loading}><ArrowLeft className="mr-2 h-4 w-4" />Previous</Button>
        <div className="flex gap-2">
          <Button variant="outline" onClick={() => { toast.info('Saved as draft'); navigate('/recruitment/jobs') }} disabled={loading}>Save as Draft</Button>
          <Button onClick={next} disabled={loading}>
            {loading ? (
              <><Loader2 className="mr-2 h-4 w-4 animate-spin" />Processing...</>
            ) : step === STEPS.length - 1 ? (
              <><CheckCircle2 className="mr-2 h-4 w-4" />{isEdit ? 'Save Job' : 'Create Job'}</>
            ) : (
              <>Next<ArrowRight className="ml-2 h-4 w-4" /></>
            )}
          </Button>
        </div>
      </div>
    </div>
  )
}

