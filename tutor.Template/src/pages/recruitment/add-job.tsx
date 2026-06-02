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
import formBuilderService from '@/Recruitment.API/master/formBuilderService'
import designationService from '@/Recruitment.API/master/designationService'
import scoreCardService from '@/Recruitment.API/master/scoreCardService'
import employeeService from '@/Recruitment.API/master/employeeService'
import { Separator } from '@/components/ui/separator'

/* ══════════════════════════════════════════════════════════════════════════
   STEPPER COMPONENT (arrow-style like screenshot)
   ══════════════════════════════════════════════════════════════════════════ */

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

/* ══════════════════════════════════════════════════════════════════════════
   STEP 1: JOB DETAILS
   ══════════════════════════════════════════════════════════════════════════ */

function Step1JobDetails({ data, onChange, lookups, allDesignations = [] }: { data: any; onChange: (d: any) => void; lookups: any; allDesignations?: any[] }) {
  const filteredDesignations = allDesignations.length > 0 
    ? allDesignations.filter((d: any) => !data.department || d.departmentName?.toLowerCase() === data.department)
    : lookups.designations || [];

  const handleFieldChange = (field: string, val: any) => {
    const newErrors = { ...(data.errors || {}) };
    if (val) {
      delete newErrors[field];
    }
    onChange({ ...data, [field]: val, errors: newErrors });
  };

  const handleDepartmentChange = (val: string) => {
    const newErrors = { ...(data.errors || {}) };
    delete newErrors.department;
    onChange({ ...data, department: val, designation: '', errors: newErrors });
  };

  const handleRequiredBlur = (fieldName: string, label: string, value: any, event: React.FocusEvent<any>) => {
    if (!value) {
      const related = event.relatedTarget as HTMLElement | null;
      if (related) {
        const text = (related.textContent || '').toLowerCase();
        if (
          text.includes('previous') ||
          text.includes('draft') ||
          text.includes('cancel') ||
          related.closest('header') ||
          related.closest('.flex.items-center.gap-4')
        ) {
          const newErrors = { ...(data.errors || {}) };
          delete newErrors[fieldName];
          onChange({ ...data, errors: newErrors });
          return;
        }
      }
      
      const target = event.currentTarget as HTMLElement;
      if (target.getAttribute('aria-expanded') === 'true') {
        return;
      }
      if (related && (related.closest('[role="option"]') || related.closest('[role="listbox"]'))) {
        return;
      }

      const newErrors = { ...(data.errors || {}) };
      newErrors[fieldName] = `${label} is required`;
      onChange({ ...data, errors: newErrors });

      setTimeout(() => {
        if (target) {
          target.focus();
        }
      }, 10);
    } else {
      const newErrors = { ...(data.errors || {}) };
      delete newErrors[fieldName];
      onChange({ ...data, errors: newErrors });
    }
  };

  const handleSalaryMinChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    let val = e.target.value.replace(/[^0-9]/g, '');
    if (val && parseInt(val) <= 0) val = '';
    if (val && parseInt(val) > 9999) val = '9999';

    const min = val ? parseInt(val) : 0;
    const max = data.salaryMax ? parseInt(data.salaryMax) : 0;
    
    let error = '';
    if (max > 0 && min > max) {
       error = 'Min salary cannot be greater than max salary';
    }

    const newErrors = { ...(data.errors || {}) };
    newErrors.salaryMin = error;
    
    if (!error && max > 0 && max <= min) {
       newErrors.salaryMax = 'Max salary must be greater than min salary';
    } else if (max > min) {
       newErrors.salaryMax = '';
    }

    onChange({ ...data, salaryMin: val, errors: newErrors });
  }

  const handleSalaryMaxChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    let val = e.target.value.replace(/[^0-9]/g, '');
    if (val && parseInt(val) <= 0) val = '';
    if (val && parseInt(val) > 9999) val = '9999';

    const max = val ? parseInt(val) : 0;
    const min = data.salaryMin ? parseInt(data.salaryMin) : 0;

    let error = '';
    if (min > 0 && max <= min) {
      error = 'Max salary must be greater than min salary';
    }

    const newErrors = { ...(data.errors || {}) };
    newErrors.salaryMax = error;

    if (!error && min > max && max > 0) {
       newErrors.salaryMin = 'Min salary cannot be greater than max salary';
    } else if (max > min) {
       newErrors.salaryMin = '';
    }

    onChange({ ...data, salaryMax: val, errors: newErrors });
  }

  const handleOpeningsChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    let error = '';
    
    if (!val || val === '0') {
      error = 'Minimum 1 opening is required';
    } else if (val.includes('.') || val.includes(',')) {
      error = 'Openings must be a whole number';
    } else if (parseInt(val) < 0) {
      error = 'Openings cannot be negative';
    } else if (parseInt(val) > 999) {
      error = 'Openings cannot exceed 999';
    }

    onChange({ ...data, openings: val, errors: { ...(data.errors || {}), openings: error } });
  }

  const handlePostDateChange = (d: Date | undefined) => {
    let newDateStr = d ? `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}` : '';
    
    const newErrors = { ...(data.errors || {}) };
    if (!newDateStr) {
       newErrors.postDate = 'Post date is required';
    } else {
       const today = new Date(new Date().setHours(0,0,0,0));
       if (d! < today) {
          newErrors.postDate = 'Post date cannot be in the past';
       } else {
          newErrors.postDate = '';
       }
    }

    let nextCloseDate = data.closeDate;
    if (data.closeDate && newDateStr) {
       const pDate = new Date(newDateStr);
       const cDate = new Date(data.closeDate);
       if (cDate <= pDate) {
          newErrors.closeDate = 'Closing date must be after post date';
          nextCloseDate = '';
       } else {
          newErrors.closeDate = '';
       }
    }

    onChange({ ...data, postDate: newDateStr, closeDate: nextCloseDate, errors: newErrors });
  }

  const handleCloseDateChange = (d: Date | undefined) => {
    let newDateStr = d ? `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}` : '';
    
    const newErrors = { ...(data.errors || {}) };
    if (!newDateStr) {
       newErrors.closeDate = 'Closing date is required';
    } else {
       if (data.postDate) {
          const pDate = new Date(data.postDate);
          if (d! <= pDate) {
             newErrors.closeDate = 'Closing date must be after post date';
          } else {
             newErrors.closeDate = '';
          }
       } else {
          newErrors.closeDate = '';
       }
    }

    onChange({ ...data, closeDate: newDateStr, errors: newErrors });
  }

  const todayDate = new Date(new Date().setHours(0,0,0,0));
  const minCloseDate = data.postDate ? new Date(new Date(data.postDate).getTime() + 86400000) : todayDate;

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader><CardTitle className="text-base">Basic Information</CardTitle></CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Job Title *</Label>
              <Input
                value={data.title}
                onChange={(e) => handleFieldChange('title', e.target.value)}
                onBlur={(e) => handleRequiredBlur('title', 'Job Title', data.title, e)}
                placeholder="e.g., Senior Product Designer"
                className={data.errors?.title ? 'border-destructive' : ''}
              />
              {data.errors?.title && <p className="text-[10px] text-destructive">{data.errors.title}</p>}
            </div>
            <div className="space-y-2">
              <Label>Location *</Label>
              <Select value={data.location} onValueChange={(v) => handleFieldChange('location', v)}>
                <SelectTrigger className={data.errors?.location ? 'border-destructive' : ''} onBlur={(e) => handleRequiredBlur('location', 'Location', data.location, e)}>
                  <SelectValue placeholder="Select location" />
                </SelectTrigger>
                <SelectContent>
                  {lookups.locations?.map((l: any) => (
                    <SelectItem key={l.id} value={l.name}>{l.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {data.errors?.location && <p className="text-[10px] text-destructive">{data.errors.location}</p>}
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Department *</Label>
              <Select value={data.department} onValueChange={handleDepartmentChange}>
                <SelectTrigger className={data.errors?.department ? 'border-destructive' : ''} onBlur={(e) => handleRequiredBlur('department', 'Department', data.department, e)}>
                  <SelectValue placeholder="Select department" />
                </SelectTrigger>
                <SelectContent>
                  {lookups.departments?.map((d: any) => (
                    <SelectItem key={d.id} value={d.name.toLowerCase()}>{d.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {data.errors?.department && <p className="text-[10px] text-destructive">{data.errors.department}</p>}
            </div>
            <div className="space-y-2">
              <Label>Designation *</Label>
              <Select value={data.designation} onValueChange={(v) => handleFieldChange('designation', v)}>
                <SelectTrigger className={data.errors?.designation ? 'border-destructive' : ''} onBlur={(e) => handleRequiredBlur('designation', 'Designation', data.designation, e)}>
                  <SelectValue placeholder="Select designation" />
                </SelectTrigger>
                <SelectContent>
                  {filteredDesignations.map((d: any) => (
                    <SelectItem key={d.designationId || d.id} value={(d.designationName || d.name).toLowerCase()}>
                      {d.designationName || d.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {data.errors?.designation && <p className="text-[10px] text-destructive">{data.errors.designation}</p>}
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Employment Type *</Label>
              <Select value={data.type} onValueChange={(v) => handleFieldChange('type', v)}>
                <SelectTrigger className={data.errors?.type ? 'border-destructive' : ''} onBlur={(e) => handleRequiredBlur('type', 'Employment Type', data.type, e)}>
                  <SelectValue placeholder="Select type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="full-time">Full-time</SelectItem>
                  <SelectItem value="part-time">Part-time</SelectItem>
                  <SelectItem value="contract">Contract</SelectItem>
                  <SelectItem value="freelance">Freelancer</SelectItem>
                  <SelectItem value="internship">Internship</SelectItem>
                </SelectContent>
              </Select>
              {data.errors?.type && <p className="text-[10px] text-destructive">{data.errors.type}</p>}
            </div>
            <div className="space-y-2"><Label>Experience</Label><Input value={data.experience} onChange={(e) => onChange({ ...data, experience: e.target.value })} placeholder="e.g., 5+ years" /></div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="space-y-2">
              <Label>Min Salary (Lakhs)</Label>
              <Input value={data.salaryMin} onChange={handleSalaryMinChange} placeholder="e.g., 18" className={data.errors?.salaryMin ? 'border-destructive' : ''} />
              {data.errors?.salaryMin && <p className="text-[10px] text-destructive">{data.errors.salaryMin}</p>}
            </div>
            <div className="space-y-2">
              <Label>Max Salary (Lakhs)</Label>
              <Input value={data.salaryMax} onChange={handleSalaryMaxChange} placeholder="e.g., 25" className={data.errors?.salaryMax ? 'border-destructive' : ''} />
              {data.errors?.salaryMax && <p className="text-[10px] text-destructive">{data.errors.salaryMax}</p>}
            </div>
            <div className="space-y-2">
              <Label>Openings</Label>
              <Input type="number" min="1" max="999" value={data.openings} onChange={handleOpeningsChange} className={data.errors?.openings ? 'border-destructive' : ''} />
              {data.errors?.openings && <p className="text-[10px] text-destructive">{data.errors.openings}</p>}
            </div>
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
            <div className="space-y-2">
              <Label>Post Date *</Label>
              <DatePicker value={data.postDate ? new Date(data.postDate) : undefined} onValueChange={handlePostDateChange} minDate={todayDate} placeholder="Select date" className={data.errors?.postDate ? 'border-destructive' : ''} />
              {data.errors?.postDate && <p className="text-[10px] text-destructive">{data.errors.postDate}</p>}
            </div>
            <div className="space-y-2">
              <Label>Closing Date *</Label>
              <DatePicker value={data.closeDate ? new Date(data.closeDate) : undefined} onValueChange={handleCloseDateChange} minDate={minCloseDate} placeholder="Select date" className={data.errors?.closeDate ? 'border-destructive' : ''} />
              {data.errors?.closeDate && <p className="text-[10px] text-destructive">{data.errors.closeDate}</p>}
            </div>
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

/* ══════════════════════════════════════════════════════════════════════════
   STEP 2: APPLICATION FORM
   ══════════════════════════════════════════════════════════════════════════ */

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

      {/* Score Card */}
      <Card>
        <CardContent className="p-5 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-semibold">Score Card</h3>
              <p className="text-xs text-muted-foreground">Define evaluation criteria for candidates</p>
            </div>
            <Badge variant={(data.scoreCardCategories || []).reduce((s: number, c: any) => s + c.weight, 0) === 100 ? 'success' : 'destructive'} className="text-[10px]">
              Total Weight: {(data.scoreCardCategories || []).reduce((s: number, c: any) => s + c.weight, 0)}%
            </Badge>
          </div>

          <div className="space-y-4">
            {(data.scoreCardCategories || []).map((cat: any) => (
              <div key={cat.id} className="rounded-lg border p-4 space-y-3">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1">
                    <Input
                      value={cat.name}
                      onChange={(e) => onChange({ ...data, scoreCardCategories: data.scoreCardCategories.map((c: any) => c.id === cat.id ? { ...c, name: e.target.value } : c) })}
                      placeholder="Category Name"
                      className="text-sm font-semibold h-8 border-0 px-0 focus-visible:ring-0 shadow-none"
                    />
                    <Input
                      value={cat.description}
                      onChange={(e) => onChange({ ...data, scoreCardCategories: data.scoreCardCategories.map((c: any) => c.id === cat.id ? { ...c, description: e.target.value } : c) })}
                      placeholder="Category Description"
                      className="text-xs text-muted-foreground h-7 border-0 px-0 focus-visible:ring-0 shadow-none mt-0.5"
                    />
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <Label className="text-xs text-muted-foreground">Weight</Label>
                    <div className="flex items-center gap-1">
                      <Input
                        type="number"
                        value={cat.weight}
                        onChange={(e) => onChange({ ...data, scoreCardCategories: data.scoreCardCategories.map((c: any) => c.id === cat.id ? { ...c, weight: parseInt(e.target.value) || 0 } : c) })}
                        className="h-8 w-16 text-xs text-center"
                        min={0} max={100}
                      />
                      <span className="text-xs text-muted-foreground">%</span>
                    </div>
                    <Button variant="ghost" size="icon-sm" onClick={() => onChange({ ...data, scoreCardCategories: data.scoreCardCategories.filter((c: any) => c.id !== cat.id) })}>
                      <Trash2 className="h-3.5 w-3.5 text-muted-foreground" />
                    </Button>
                  </div>
                </div>

                <Separator />

                <div className="space-y-1.5">
                  {cat.criteria.map((cr: any) => (
                    <div key={cr.id} className="flex items-center gap-2 group">
                      <div className="h-1.5 w-1.5 rounded-full bg-primary shrink-0" />
                      <Input
                        value={cr.label}
                        onChange={(e) => onChange({ ...data, scoreCardCategories: data.scoreCardCategories.map((c: any) => c.id === cat.id ? { ...c, criteria: c.criteria.map((x: any) => x.id === cr.id ? { ...x, label: e.target.value } : x) } : c) })}
                        className="h-7 text-xs border-0 px-0 focus-visible:ring-0 shadow-none flex-1"
                      />
                      <button onClick={() => onChange({ ...data, scoreCardCategories: data.scoreCardCategories.map((c: any) => c.id === cat.id ? { ...c, criteria: c.criteria.filter((x: any) => x.id !== cr.id) } : c) })}
                        className="opacity-0 group-hover:opacity-100 transition-opacity text-muted-foreground hover:text-destructive">
                        <Trash2 className="h-3 w-3" />
                      </button>
                    </div>
                  ))}
                  <Button variant="ghost" size="sm" className="h-7 text-xs text-muted-foreground"
                    onClick={() => onChange({ ...data, scoreCardCategories: data.scoreCardCategories.map((c: any) => c.id === cat.id ? { ...c, criteria: [...c.criteria, { id: `cr${Date.now()}`, label: 'New criteria' }] } : c) })}>
                    <Plus className="mr-1 h-3 w-3" /> Add Criteria
                  </Button>
                </div>
              </div>
            ))}
            <Button variant="outline" size="sm" className="w-full border-dashed" onClick={() => onChange({ ...data, scoreCardCategories: [...(data.scoreCardCategories || []), { id: `cat${Date.now()}`, name: 'New Category', description: 'Description', weight: 10, criteria: [{ id: `cr${Date.now()}`, label: 'New criteria' }] }] })}>
              <Plus className="mr-2 h-3.5 w-3.5" />Add Score Category
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

/* ══════════════════════════════════════════════════════════════════════════
   STEP 3: SCORE CARD
   ══════════════════════════════════════════════════════════════════════════ */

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
                      <p className="text-[10px] text-muted-foreground">{emp.designation} · {emp.department}</p>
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
                      <p className="text-[10px] text-muted-foreground">{emp.designation} · {emp.department}</p>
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
                      <span>·</span>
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
              <p className="text-[10px] text-muted-foreground">{selectedPipeline.stages.length} stages — {selectedPipeline.stages.map((s: any) => s.name).join(' → ')}</p>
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

/* ══════════════════════════════════════════════════════════════════════════
   SUCCESS SCREEN
   ══════════════════════════════════════════════════════════════════════════ */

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
              {(data.department || 'DESIGN').toUpperCase()} · {data.location || 'Purwokerto'} · {data.type === 'freelance' ? 'Freelancer' : data.type || 'Full-time'}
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

/* ══════════════════════════════════════════════════════════════════════════
   MAIN PAGE
   ══════════════════════════════════════════════════════════════════════════ */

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
            const schemaJson = t.SchemaJSON ?? t.schemaJSON
            try { schema = JSON.parse(schemaJson) } catch (e) { }
            return {
              id: (t.Id ?? t.id)?.toString() || '',
              name: t.Name ?? t.name,
              fields: schema.fields?.length || 0,
              lastUpdated: new Date(t.UpdatedAt ?? t.updatedAt).toLocaleDateString(),
              description: schema.fields?.map((f: any) => f.label).join(', ') || 'No fields',
              schema: schemaJson
            }
          })
          setSavedForms(mapped)
        }
      })
      .catch((err) => {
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
    scoreCardCategories: [
      { id: 'cat1', name: 'Technical Skills', description: 'Programming and tools', weight: 50, criteria: [{ id: 'cr1', label: 'Framework Knowledge' }] },
      { id: 'cat2', name: 'Soft Skills', description: 'Communication and teamwork', weight: 50, criteria: [{ id: 'cr3', label: 'Communication' }] }
    ],
    hiringTeam: [] as { employeeId: string; role: string }[],
    selectedPipelineId: '',
    errors: {} as Record<string, string>
  })

  const [lookups, setLookups] = useState<any>({
    locations: [],
    departments: [],
    designations: [],
    employmentTypes: []
  })

  const [allDesignations, setAllDesignations] = useState<any[]>([])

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
      
      const desigRes = await designationService.getAll()
      if (desigRes.success && desigRes.data) {
        setAllDesignations(desigRes.data)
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
        setData((prev) => ({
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
          errors: {}
        }))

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

        // Fetch score card
        try {
          const scRes = await scoreCardService.loadScoreCard(parseInt(id!))
          if (scRes.success && scRes.data) {
            setData((prev: any) => ({ ...prev, scoreCardCategories: JSON.parse(scRes.data) }))
          }
        } catch (err) {
          console.error('Error fetching score card:', err)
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
    if (step === 0) {
      const newErrors = { ...(data.errors || {}) };
      let hasError = false;
      
      if (!data.title) { newErrors.title = 'Job Title is required'; hasError = true; }
      if (!data.location) { newErrors.location = 'Location is required'; hasError = true; }
      if (!data.department) { newErrors.department = 'Department is required'; hasError = true; }
      if (!data.designation) { newErrors.designation = 'Designation is required'; hasError = true; }
      if (!data.type) { newErrors.type = 'Employment Type is required'; hasError = true; }
      if (!data.postDate) { newErrors.postDate = 'Post date is required'; hasError = true; }
      if (!data.closeDate) { newErrors.closeDate = 'Closing date is required'; hasError = true; }
      if (!data.openings || data.openings === '0') { newErrors.openings = 'Minimum 1 opening is required'; hasError = true; }

      if (hasError || newErrors.salaryMin || newErrors.salaryMax || newErrors.openings || newErrors.postDate || newErrors.closeDate || newErrors.title || newErrors.location || newErrors.department || newErrors.designation || newErrors.type) {
         setData({ ...data, errors: newErrors });
         toast.error('Please fix the validation errors before proceeding');
         return;
      }
    }

    if (step === 2) {
      console.log('Selected Hiring Team:', (data as any).hiringTeam || [])
    }

    if (step < STEPS.length - 1) {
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
          const selectedForm = savedForms.find((f) => f.id === data.selectedFormId)
          const savedJobId = isEdit ? parseInt(id!) : (res.data as any)?.jobId
          if (selectedForm && savedJobId) {
            try {
              await formBuilderService.saveForm(savedJobId, selectedForm.schema)
              toast.success('Form linked to job successfully')
            } catch (err) {
              console.error('Error linking form:', err)
            }
          }

          // Save Screening Questions
          if (data.screeningQuestions && data.screeningQuestions.length > 0 && savedJobId) {
            try {
              await jobService.saveScreeningQuestions(savedJobId, data.screeningQuestions)
            } catch (err) {
              console.error('Error saving screening questions:', err)
            }
          }

          // Save Score Card
          if (data.scoreCardCategories && data.scoreCardCategories.length > 0 && savedJobId) {
            try {
              await scoreCardService.saveScoreCard(savedJobId, JSON.stringify(data.scoreCardCategories))
            } catch (err) {
              console.error('Error saving score card:', err)
            }
          }

          // Save Hiring Team
          if (data.hiringTeam && data.hiringTeam.length > 0 && savedJobId) {
            try {
              await jobService.saveHiringTeam({
                jobId: savedJobId,
                employeeIds: data.hiringTeam.map((t: any) => parseInt(t.employeeId)),
                userActionBy: 'Admin'
              })
            } catch (err: any) {
              console.error('Error saving hiring team:', err)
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
              {step === 0 && <Step1JobDetails data={data} onChange={setData} lookups={lookups} allDesignations={allDesignations} />}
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
                        .catch((err: any) => console.error('Error autosaving screening questions:', err));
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
