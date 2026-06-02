import { useState, useEffect } from 'react'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Input } from '@/components/ui/input'
import { Separator } from '@/components/ui/separator'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Sheet, SheetContent } from '@/components/ui/sheet'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import {
  Plus, Search, LayoutGrid, List, Mail, Phone, MapPin,
  Building2, Calendar, User, Briefcase, GraduationCap,
  Heart, Globe, Clock, ChevronLeft, ChevronRight, Star,
} from 'lucide-react'
import { Link } from 'react-router-dom'
import { cn } from '@/lib/utils'

/* ── Data ──────────────────────────────────────────────────────────────── */
interface Employee {
  id: number; name: string; email: string; phone: string; avatar: string
  department: string; designation: string; team: string; joinDate: string
  status: 'Active' | 'Probation' | 'Not Activated' | 'Inactive'
  // Detail fields
  gender: string; language: string; education: string; maritalStatus: string
  emergencyContact: string; address: string
  employeeId: string; jobTitle: string; employmentType: string; dateJoined: string
}

const STATUS_COLORS: Record<string, string> = {
  Active: '#10b981', Probation: '#f59e0b', 'Not Activated': '#ef4444', Inactive: '#6b7280',
}

// Static data removed in favor of API

/* ── Detail info row ──────────────────────────────────────────────────── */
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

/* ══════════════════════════════════════════════════════════════════════════
   DETAIL PANEL — Professional UI matching candidate panel style
   ══════════════════════════════════════════════════════════════════════════ */

function EmployeeDetailPanel({ emp }: { emp: Employee }) {
  return (
    <>
      {/* ── Gradient profile header ── */}
      <div className="shrink-0 bg-gradient-to-br from-primary/5 to-primary/10 px-6 pt-6 pb-5 border-b">
        <div className="flex items-start gap-4">
          <Avatar className="h-16 w-16 border-2 border-background shadow-md">
            <AvatarFallback className="text-xl bg-primary/20 text-primary font-bold">{emp.name.split(' ').map((n) => n[0]).join('')}</AvatarFallback>
          </Avatar>
          <div className="flex-1 min-w-0 pt-1">
            <h3 className="text-lg font-bold">{emp.name}</h3>
            <div className="flex items-center gap-2 mt-0.5">
              <Badge variant="outline" className="text-[10px]">{emp.department}</Badge>
              <span className="text-xs text-muted-foreground">Hired {emp.joinDate}</span>
            </div>
            <div className="flex items-center gap-4 mt-2">
              <div className="flex items-center gap-1.5 text-xs text-muted-foreground"><Mail className="h-3 w-3" />{emp.email}</div>
              <div className="flex items-center gap-1.5 text-xs text-muted-foreground"><Phone className="h-3 w-3" />{emp.phone}</div>
            </div>
          </div>
        </div>
        {/* Action bar */}
        <div className="flex items-center gap-2 mt-4">
          <Button size="sm" className="text-xs"><Mail className="mr-1.5 h-3.5 w-3.5" />Send Email</Button>
          <Button variant="outline" size="sm" className="text-xs"><Phone className="mr-1.5 h-3.5 w-3.5" />Call</Button>
          <Button variant="outline" size="sm" className="text-xs" asChild><Link to={`/recruitment/employees/${emp.id}/edit`}>Edit Profile</Link></Button>
          <div className="flex-1" />
          <Badge className="text-[10px] px-2.5 py-1" style={{ backgroundColor: STATUS_COLORS[emp.status], color: '#fff' }}>{emp.status}</Badge>
        </div>
      </div>

      {/* ── Info strip ── */}
      <div className="shrink-0 flex items-center gap-4 px-6 py-2.5 border-b bg-muted/30">
        <div className="flex items-center gap-1.5 text-xs text-muted-foreground"><Briefcase className="h-3 w-3" />{emp.designation}</div>
        <Separator orientation="vertical" className="h-4" />
        <div className="flex items-center gap-1.5 text-xs text-muted-foreground"><Building2 className="h-3 w-3" />{emp.team}</div>
        <Separator orientation="vertical" className="h-4" />
        <div className="flex items-center gap-1.5 text-xs text-muted-foreground"><Calendar className="h-3 w-3" />{emp.dateJoined}</div>
        <div className="flex-1" />
        <Badge variant="outline" className="text-[9px] font-mono">{emp.employeeId}</Badge>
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
            <div>
              <div className="flex items-center gap-2.5 mb-4">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary/10"><User className="h-4 w-4 text-primary" /></div>
                <h4 className="text-sm font-semibold">Personal Information</h4>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <DetailField icon={User} label="Full Name" value={emp.name} />
                <DetailField icon={Globe} label="Languages" value={emp.language} />
                <DetailField icon={User} label="Gender" value={emp.gender} />
                <DetailField icon={GraduationCap} label="Education" value={emp.education} />
                <DetailField icon={Heart} label="Marital Status" value={emp.maritalStatus} />
                <DetailField icon={Phone} label="Emergency Contact" value={emp.emergencyContact} />
              </div>
              <div className="mt-4">
                <DetailField icon={MapPin} label="Address" value={emp.address} />
              </div>
            </div>

            <Separator />

            {/* Professional Information */}
            <div>
              <div className="flex items-center gap-2.5 mb-4">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary/10"><Briefcase className="h-4 w-4 text-primary" /></div>
                <h4 className="text-sm font-semibold">Professional Information</h4>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <DetailField icon={User} label="Employment ID" value={emp.employeeId} isPrimary />
                <DetailField icon={Briefcase} label="Job Title" value={emp.jobTitle} />
                <DetailField icon={Clock} label="Employment Type" value={emp.employmentType} />
                <DetailField icon={Building2} label="Department" value={emp.department} />
                <DetailField icon={Calendar} label="Date Joined" value={emp.dateJoined} />
                <DetailField icon={User} label="Status" value={emp.status} />
              </div>
            </div>

            <Separator />

            {/* Quick Actions */}
            <div>
              <h4 className="text-sm font-semibold mb-3">Quick Actions</h4>
              <div className="grid grid-cols-2 gap-2">
                <Button variant="outline" size="sm" className="text-xs justify-start"><Mail className="mr-2 h-3.5 w-3.5" />Send Email</Button>
                <Button variant="outline" size="sm" className="text-xs justify-start"><Phone className="mr-2 h-3.5 w-3.5" />Schedule Call</Button>
                <Button variant="outline" size="sm" className="text-xs justify-start"><Calendar className="mr-2 h-3.5 w-3.5" />View Calendar</Button>
                <Button variant="outline" size="sm" className="text-xs justify-start"><GraduationCap className="mr-2 h-3.5 w-3.5" />View Documents</Button>
              </div>
            </div>
          </TabsContent>

          {/* Payroll tab */}
          <TabsContent value="payroll" className="mt-0 p-5 space-y-6">
            <div>
              <div className="flex items-center gap-2.5 mb-4">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary/10"><Star className="h-4 w-4 text-primary" /></div>
                <h4 className="text-sm font-semibold">Salary & Compensation</h4>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <DetailField icon={Star} label="Basic Salary" value="—" />
                <DetailField icon={Clock} label="Pay Frequency" value="Monthly" />
                <DetailField icon={Star} label="HRA" value="—" />
                <DetailField icon={Star} label="Bonus" value="—" />
              </div>
            </div>
            <Separator />
            <div>
              <div className="flex items-center gap-2.5 mb-4">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary/10"><Building2 className="h-4 w-4 text-primary" /></div>
                <h4 className="text-sm font-semibold">Bank Details</h4>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <DetailField icon={Building2} label="Bank Name" value="—" />
                <DetailField icon={User} label="Account Number" value="—" />
                <DetailField icon={User} label="IFSC Code" value="—" />
                <DetailField icon={User} label="PAN Number" value="—" />
              </div>
            </div>
            <Separator />
            <div>
              <div className="flex items-center gap-2.5 mb-4">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary/10"><GraduationCap className="h-4 w-4 text-primary" /></div>
                <h4 className="text-sm font-semibold">Statutory</h4>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <DetailField icon={User} label="PF Number" value="—" />
                <DetailField icon={User} label="UAN" value="—" />
                <DetailField icon={User} label="ESI Number" value="—" />
                <DetailField icon={User} label="Tax ID" value="—" />
              </div>
            </div>
            <p className="text-xs text-muted-foreground text-center pt-2">Payroll details will be available once configured by HR.</p>
          </TabsContent>
        </ScrollArea>
      </Tabs>
    </>
  )
}

/* ══════════════════════════════════════════════════════════════════════════
   MAIN PAGE
   ══════════════════════════════════════════════════════════════════════════ */

export default function EmployeesPage() {
  const [employees, setEmployees] = useState<Employee[]>([])
  const [view, setView] = useState<'table' | 'card'>('table')
  const [search, setSearch] = useState('')
  const [selectedId, setSelectedId] = useState<number | null>(null)
  const [page, setPage] = useState(1)
  const perPage = 8

  useEffect(() => {
    fetch(`${import.meta.env.VITE_RECRUITMENT_API_URL}/api/Employee/directory?pageNumber=${page}&pageSize=${perPage}&search=${search}`)
      .then(res => res.json())
      .then(data => {
        if (data.success && data.data) {
          const mapped = data.data.map((e: any) => ({
            id: e.employeeId || e.id,
            name: e.name || '',
            email: e.email || '',
            phone: e.phone || '',
            avatar: e.avatar || '',
            department: e.department || e.team || '',
            designation: e.jobTitle || e.position || '',
            team: e.team || '',
            joinDate: e.joinDate || '',
            status: e.status || '',
            gender: e.gender || '',
            language: e.language || '',
            education: e.education || '',
            maritalStatus: e.maritalStatus || '',
            emergencyContact: e.emergencyContact || '',
            address: e.address || '',
            employeeId: e.employeeId || '',
            jobTitle: e.jobTitle || e.position || '',
            employmentType: e.employmentType || '',
            dateJoined: e.dateJoined || e.joinDate || '',
          }))
          setEmployees(mapped)
        }
      })
      .catch(err => console.error('Error fetching employees:', err))
  }, [page, search, perPage])

  const selected = selectedId ? employees.find((e) => e.id === selectedId) : null

  const filtered = employees.filter((e: Employee) =>
    !search || e.name.toLowerCase().includes(search.toLowerCase()) || e.department.toLowerCase().includes(search.toLowerCase()),
  )

  const totalPages = Math.ceil(filtered.length / perPage)
  const paged = filtered.slice((page - 1) * perPage, page * perPage)

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <h1 className="text-2xl font-bold tracking-tight">{filtered.length} Employees</h1>
          <Badge variant="outline" className="text-[10px]">Directory</Badge>
        </div>
        <div className="flex items-center gap-2">
          {/* Filter */}
          <Button variant="outline" size="sm" className="text-xs">Filter</Button>
          {/* Search */}
          <div className="relative">
            <Search className="absolute left-2.5 top-2 h-3.5 w-3.5 text-muted-foreground" />
            <Input value={search} onChange={(e: any) => setSearch(e.target.value)} placeholder="Search employees..." className="h-8 text-xs pl-8 w-[180px]" />
          </div>
          {/* View toggle */}
          <div className="flex rounded-md border">
            <button onClick={() => setView('table')} className={cn('p-1.5 transition-colors first:rounded-l last:rounded-r', view === 'table' ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:bg-muted')}><List className="h-4 w-4" /></button>
            <button onClick={() => setView('card')} className={cn('p-1.5 transition-colors first:rounded-l last:rounded-r', view === 'card' ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:bg-muted')}><LayoutGrid className="h-4 w-4" /></button>
          </div>
          {/* Selected count */}
          {selectedId && <Badge variant="secondary" className="text-[10px]">1 Selected</Badge>}
          {/* Add */}
          <Button size="sm" asChild><Link to="/recruitment/employees/new"><Plus className="mr-2 h-3.5 w-3.5" />Add Employee</Link></Button>
        </div>
      </div>

      {/* ── Table View ── */}
      {view === 'table' && (
        <Card>
          <CardContent className="p-0">
            <table className="w-full">
              <thead>
                <tr className="border-b text-left bg-muted/30">
                  <th className="px-4 py-3 text-xs font-medium text-muted-foreground">Employee Name</th>
                  <th className="px-4 py-3 text-xs font-medium text-muted-foreground">Contact</th>
                  <th className="px-4 py-3 text-xs font-medium text-muted-foreground">Team</th>
                  <th className="px-4 py-3 text-xs font-medium text-muted-foreground">Join Date</th>
                  <th className="px-4 py-3 text-xs font-medium text-muted-foreground">Status</th>
                </tr>
              </thead>
              <tbody>
                {paged.map((emp) => (
                  <tr key={emp.id} onClick={() => setSelectedId(emp.id)}
                    className={cn('border-b last:border-0 cursor-pointer transition-colors', selectedId === emp.id ? 'bg-primary/5' : 'hover:bg-muted/50')}>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <Avatar size="sm"><AvatarFallback className="text-[10px]">{emp.name.split(' ').map((n) => n[0]).join('')}</AvatarFallback></Avatar>
                        <div>
                          <p className="text-sm font-medium">{emp.name}</p>
                          <p className="text-[10px] text-muted-foreground">{emp.designation}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <div className="space-y-0.5">
                        <p className="text-xs text-muted-foreground flex items-center gap-1"><Mail className="h-3 w-3" />{emp.email}</p>
                        <p className="text-xs text-muted-foreground flex items-center gap-1"><Phone className="h-3 w-3" />{emp.phone}</p>
                      </div>
                    </td>
                    <td className="px-4 py-3"><Badge variant="outline" className="text-[10px]">{emp.team}</Badge></td>
                    <td className="px-4 py-3 text-xs text-muted-foreground">{emp.joinDate}</td>
                    <td className="px-4 py-3">
                      <Badge className="text-[10px]" style={{ backgroundColor: STATUS_COLORS[emp.status], color: '#fff' }}>{emp.status}</Badge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </CardContent>
        </Card>
      )}

      {/* ── Card View ── */}
      {view === 'card' && (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {paged.map((emp) => (
            <Card key={emp.id} className={cn('cursor-pointer transition-shadow hover:shadow-md', selectedId === emp.id && 'ring-2 ring-primary')}
              onClick={() => setSelectedId(emp.id)}>
              <CardContent className="p-5 flex flex-col items-center text-center">
                <Avatar className="h-16 w-16 mb-3 border-2 border-background shadow">
                  <AvatarFallback className="text-xl bg-primary/10 text-primary font-bold">{emp.name.split(' ').map((n) => n[0]).join('')}</AvatarFallback>
                </Avatar>
                <h3 className="text-sm font-semibold">{emp.name}</h3>

                <div className="grid grid-cols-2 gap-x-4 gap-y-1 mt-3 w-full text-left">
                  <div><p className="text-[9px] text-muted-foreground">Department</p><p className="text-[10px] font-medium">{emp.department}</p></div>
                  <div><p className="text-[9px] text-muted-foreground">Date Hired</p><p className="text-[10px] font-medium">{emp.joinDate}</p></div>
                  <div><p className="text-[9px] text-muted-foreground">Designation</p><p className="text-[10px] font-medium">{emp.designation}</p></div>
                  <div className="flex items-end">
                    <Badge className="text-[9px]" style={{ backgroundColor: STATUS_COLORS[emp.status], color: '#fff' }}>{emp.status}</Badge>
                  </div>
                </div>

                <Separator className="my-3" />

                <div className="w-full space-y-1.5">
                  <p className="text-[10px] text-muted-foreground flex items-center gap-1.5"><Mail className="h-3 w-3 shrink-0" /><span className="truncate">{emp.email}</span></p>
                  <p className="text-[10px] text-muted-foreground flex items-center gap-1.5"><Phone className="h-3 w-3 shrink-0" />{emp.phone}</p>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between">
          <p className="text-xs text-muted-foreground">Candidate per page: {perPage}</p>
          <div className="flex items-center gap-1">
            <Button variant="ghost" size="icon-sm" disabled={page <= 1} onClick={() => setPage(page - 1)}><ChevronLeft className="h-4 w-4" /></Button>
            {Array.from({ length: totalPages }, (_, i) => (
              <Button key={i} variant={page === i + 1 ? 'default' : 'ghost'} size="icon-sm" className="h-7 w-7 text-xs" onClick={() => setPage(i + 1)}>{i + 1}</Button>
            ))}
            <Button variant="ghost" size="icon-sm" disabled={page >= totalPages} onClick={() => setPage(page + 1)}><ChevronRight className="h-4 w-4" /></Button>
          </div>
        </div>
      )}

      {/* ── Detail Overlay ── */}
      <Sheet open={!!selected} onOpenChange={(open: boolean) => { if (!open) setSelectedId(null) }}>
        <SheetContent side="right" className="w-[460px] sm:max-w-[460px] p-0 flex flex-col">
          {selected && <EmployeeDetailPanel emp={selected} />}
        </SheetContent>
      </Sheet>
    </div>
  )
}
