import { useState, useEffect } from 'react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Separator } from '@/components/ui/separator'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import {
  Mail, Phone, MapPin, Building2, Calendar, User, 
  Briefcase, GraduationCap, Heart, Globe, Clock, Star,
  Loader2, FileText, CheckCircle2, Send, CalendarDays, ExternalLink
} from 'lucide-react'
import { Link } from 'react-router-dom'
import { cn } from '@/lib/utils'
import { toast } from 'sonner'
import employeeService from '../../Recruitment.API/master/employeeService'
import { EmployeeDetailResponse } from '../../Recruitment.API/master/employeeTypes'

const STATUS_COLORS: Record<string, string> = {
  Active: '#10b981', 
  Probation: '#f59e0b', 
  'Not Activated': '#ef4444', 
  Inactive: '#6b7280',
}

/* ── Detail field with icon ────────────────────────────────────────────── */
function DetailField({ icon: Icon, label, value, isPrimary }: {
  icon: React.ComponentType<{ className?: string }>; label: string; value: string; isPrimary?: boolean
}) {
  return (
    <div className="flex items-start gap-3">
      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-muted">
        <Icon className="h-4 w-4 text-muted-foreground" />
      </div>
      <div className="min-w-0">
        <p className="text-[10px] text-muted-foreground uppercase tracking-wide font-medium">{label}</p>
        <p className={cn('text-sm font-medium mt-0.5', isPrimary && 'text-primary')}>{value || '—'}</p>
      </div>
    </div>
  )
}

export function EmployeeDetailPanel({ id }: { id: string }) {
  const [emp, setEmp] = useState<EmployeeDetailResponse | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (id) fetchEmployee()
  }, [id])

  const fetchEmployee = async () => {
    setLoading(true)
    try {
      const res = await employeeService.getById(id)
      if (res.success) {
        setEmp(res.data)
      }
    } catch (error) {
      console.error('Error fetching employee details:', error)
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center p-10 space-y-4">
        <Loader2 className="h-8 w-8 animate-spin text-primary opacity-20" />
        <p className="text-xs text-muted-foreground animate-pulse">Loading employee details...</p>
      </div>
    )
  }

  if (!emp || !emp.basicInfo) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center p-10 text-center">
        <User className="h-10 w-10 text-muted-foreground opacity-20 mb-3" />
        <p className="text-sm font-medium text-muted-foreground">Employee not found</p>
      </div>
    )
  }

  const basic = emp.basicInfo
  const personal = emp.personalDetails
  const professional = emp.professionalDetails
  const payroll = emp.payroll

  return (
    <>
      {/* ── Gradient profile header ── */}
      <div className="shrink-0 bg-gradient-to-br from-primary/5 to-primary/10 px-6 pt-6 pb-5 border-b">
        <div className="flex items-start gap-4">
          <Avatar className="h-16 w-16 border-2 border-background shadow-md">
            <AvatarFallback className="text-xl bg-primary/20 text-primary font-bold">
              {basic.firstName?.[0]}{basic.lastName?.[0]}
            </AvatarFallback>
          </Avatar>
          <div className="flex-1 min-w-0 pt-1">
            <div className="flex items-center gap-2 mb-0.5">
              <h3 className="text-lg font-bold">{basic.firstName} {basic.lastName}</h3>
              <Badge variant="secondary" className="text-[10px] bg-primary/10 text-primary border-0 px-2 h-4.5">
                {basic.departmentName}
              </Badge>
              <Badge variant="outline" className="text-[9px] font-mono h-4.5 px-1.5 opacity-60">
                #{basic.employeeCode}
              </Badge>
            </div>
            <p className="text-sm text-muted-foreground">{basic.designationName || 'Team Member'}</p>
            <div className="flex items-center gap-4 mt-2">
              <div className="flex items-center gap-1.5 text-xs text-muted-foreground"><Mail className="h-3 w-3" />{basic.email}</div>
              <div className="flex items-center gap-1.5 text-xs text-muted-foreground"><Phone className="h-3 w-3" />{basic.phone}</div>
            </div>
          </div>
        </div>
        {/* Action bar */}
        <div className="flex items-center gap-2 mt-4">
          <Button size="sm" className="text-xs" onClick={() => { window.open(`mailto:${basic.email}`); toast.success('Opening email') }}>
            <Send className="mr-1.5 h-3.5 w-3.5" />Send Email
          </Button>
          <Button variant="outline" size="sm" className="text-xs" onClick={() => { window.open(`tel:${basic.phone}`); toast.success('Calling...') }}>
            <Phone className="mr-1.5 h-3.5 w-3.5" />Call
          </Button>
          <Button variant="outline" size="sm" className="text-xs" asChild><Link to={`/recruitment/employees/${basic.id}/edit`}>Edit Profile</Link></Button>
          <div className="flex-1" />
          <Badge className="text-[10px] px-2.5 py-1 transition-colors" 
            style={{ 
              backgroundColor: basic.isActive ? STATUS_COLORS['Active'] : STATUS_COLORS['Inactive'], 
              color: '#fff' 
            }}
          >
            {basic.isActive ? 'Active' : 'Inactive'}
          </Badge>
        </div>
      </div>

      {/* ── Info strip ── */}
      <div className="shrink-0 flex items-center gap-4 px-6 py-2.5 border-b bg-muted/30">
        <div className="flex items-center gap-1.5 text-xs text-muted-foreground"><Briefcase className="h-3 w-3" />{basic.designationName}</div>
        <Separator orientation="vertical" className="h-4" />
        <div className="flex items-center gap-1.5 text-xs text-muted-foreground"><Building2 className="h-3 w-3" />{basic.departmentName}</div>
        <Separator orientation="vertical" className="h-4" />
        <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
          <Calendar className="h-3 w-3" />
          Joined {basic.joiningDate ? new Date(basic.joiningDate).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' }) : '—'}
        </div>
        <div className="flex-1" />
        <Badge variant="outline" className="text-[9px] font-mono">{basic.employeeCode}</Badge>
      </div>

      {/* ── Tabs ── */}
      <Tabs defaultValue="details" className="flex-1 flex flex-col overflow-hidden">
        <div className="px-6 pt-3 shrink-0">
          <TabsList className="w-auto inline-flex">
            <TabsTrigger value="details" className="text-xs">Details</TabsTrigger>
            <TabsTrigger value="payroll" className="text-xs">Payroll</TabsTrigger>
          </TabsList>
        </div>
        <ScrollArea className="flex-1">
          {/* Details tab */}
          <TabsContent value="details" className="mt-0 p-5 space-y-6">
            {/* Personal Information */}
            {personal && (
              <div>
                <div className="flex items-center gap-2.5 mb-4">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary/10"><User className="h-4 w-4 text-primary" /></div>
                  <h4 className="text-sm font-semibold">Personal Information</h4>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <DetailField icon={User} label="Gender" value={personal.gender} />
                  <DetailField icon={Heart} label="Marital Status" value={personal.maritalStatus || 'Single'} />
                  <DetailField icon={Globe} label="Languages" value={personal.languages?.join(', ') || 'English, Hindi'} />
                  <DetailField icon={GraduationCap} label="Highest Qualification" value={personal.education?.[0]?.degree || 'Bachelors Degree'} />
                  <DetailField icon={Phone} label="Emergency Contact" value={`${personal.emergencyContactNumber} (${personal.emergencyContactRelation})`} />
                  <DetailField icon={Calendar} label="Date of Birth" value={basic.dateOfBirth ? new Date(basic.dateOfBirth).toLocaleDateString() : '—'} />
                </div>
                <div className="mt-4">
                  <DetailField icon={MapPin} label="Address" value={personal.address || `${basic.addressLine1}, ${basic.city}, ${basic.state}`} />
                </div>
              </div>
            )}

            <Separator />

            {/* Professional Information */}
            {professional && (
              <div>
                <div className="flex items-center gap-2.5 mb-4">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary/10"><Briefcase className="h-4 w-4 text-primary" /></div>
                  <h4 className="text-sm font-semibold">Professional Information</h4>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <DetailField icon={User} label="Employment ID" value={professional.employeeCode} isPrimary />
                  <DetailField icon={Clock} label="Employment Type" value={professional.employmentType || (basic.employeeType === '27' ? 'Fulltime' : 'Part-time')} />
                  <DetailField icon={User} label="Reporting To" value={professional.reportingTo || basic.managerName || '—'} />
                  <DetailField icon={CheckCircle2} label="Status" value={professional.status || (basic.isActive ? 'Active' : 'Inactive')} />
                </div>
              </div>
            )}

            <Separator />

            {/* Quick Actions */}
            <div>
              <div className="flex items-center gap-2.5 mb-4">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary/10"><Star className="h-4 w-4 text-primary" /></div>
                <h4 className="text-sm font-semibold">Quick Actions</h4>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <Button variant="outline" size="sm" className="text-xs justify-start" onClick={() => { window.open(`mailto:${basic.email}`); toast.success('Opening email') }}>
                  <Mail className="mr-2 h-3.5 w-3.5" />Send Email
                </Button>
                <Button variant="outline" size="sm" className="text-xs justify-start">
                  <CalendarDays className="mr-2 h-3.5 w-3.5" />View Calendar
                </Button>
                <Button variant="outline" size="sm" className="text-xs justify-start">
                  <FileText className="mr-2 h-3.5 w-3.5" />Documents
                </Button>
                <Button variant="outline" size="sm" className="text-xs justify-start" asChild>
                  <Link to={`/recruitment/employees/${basic.id}`}><ExternalLink className="mr-2 h-3.5 w-3.5" />Full Profile</Link>
                </Button>
              </div>
            </div>
          </TabsContent>

          {/* Payroll tab */}
          <TabsContent value="payroll" className="mt-0 p-5 space-y-6">
            {payroll ? (
              <>
                {/* Salary & Compensation Section */}
                <div>
                  <div className="flex items-center gap-2.5 mb-4">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary/10"><Briefcase className="h-4 w-4 text-primary" /></div>
                    <h4 className="text-sm font-semibold">Salary & Compensation</h4>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <DetailField icon={Star} label="Basic Salary" value={payroll.basicSalary ? `₹ ${payroll.basicSalary.toLocaleString()}` : '—'} />
                    <DetailField icon={Clock} label="Pay Frequency" value={payroll.payFrequency || 'Monthly'} />
                    <DetailField icon={Star} label="HRA" value={payroll.hra ? `₹ ${payroll.hra.toLocaleString()}` : '—'} />
                    <DetailField icon={Star} label="Bonus" value={payroll.bonus ? `₹ ${payroll.bonus.toLocaleString()}` : '—'} />
                  </div>
                </div>
                
                <Separator />

                <div>
                  <div className="flex items-center gap-2.5 mb-4">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary/10"><Star className="h-4 w-4 text-primary" /></div>
                    <h4 className="text-sm font-semibold">Bank Details</h4>
                  </div>
                  {payroll.bankDetails && (
                    <div className="grid grid-cols-2 gap-4">
                      <DetailField icon={Building2} label="Bank Name" value={payroll.bankDetails.bankName || basic.bankName} />
                      <DetailField icon={User} label="Account Number" value={payroll.bankDetails.accountNumber || basic.accountNumber} />
                      <DetailField icon={Building2} label="IFSC Code" value={payroll.bankDetails.ifsc || basic.ifscCode} />
                      <DetailField icon={FileText} label="PAN Number" value={payroll.bankDetails.pan || basic.panNumber} />
                    </div>
                  )}
                </div>
                <Separator />
                <div>
                  <div className="flex items-center gap-2.5 mb-4">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary/10"><FileText className="h-4 w-4 text-primary" /></div>
                    <h4 className="text-sm font-semibold">Statutory Info</h4>
                  </div>
                  {payroll.statutoryInfo && (
                    <div className="grid grid-cols-2 gap-4">
                      <DetailField icon={FileText} label="PF Number" value={payroll.statutoryInfo.pf || basic.pfNumber || '—'} />
                      <DetailField icon={FileText} label="UAN" value={payroll.statutoryInfo.uan || '—'} />
                      <DetailField icon={FileText} label="ESI Number" value={payroll.statutoryInfo.esi || '—'} />
                      <DetailField icon={FileText} label="Tax ID" value={payroll.statutoryInfo.taxId || '—'} />
                    </div>
                  )}
                </div>
              </>
            ) : (
              <div className="flex flex-col items-center justify-center py-10 text-center opacity-50">
                <Clock className="h-10 w-10 mb-3 text-muted-foreground" />
                <p className="text-xs text-muted-foreground italic">Payroll details will be available once configured by HR</p>
              </div>
            )}
          </TabsContent>
        </ScrollArea>
      </Tabs>
    </>
  )
}
