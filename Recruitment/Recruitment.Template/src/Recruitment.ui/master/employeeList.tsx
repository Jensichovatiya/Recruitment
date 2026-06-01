import { useState, useEffect } from 'react'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Input } from '@/components/ui/input'
import { Separator } from '@/components/ui/separator'
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription } from '@/components/ui/sheet'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import {
  Plus, Search, LayoutGrid, List, Mail, Phone,
  Building2, Loader2, Filter, X, ChevronLeft, ChevronRight
} from 'lucide-react'
import { Link } from 'react-router-dom'
import { cn } from '@/lib/utils'
import employeeService from '@/Recruitment.API/master/employeeService'
import { EmployeeDirectoryDto, EmploymentLookupsDto } from '@/Recruitment.API/master/employeeTypes'
import { EmployeeDetailPanel } from './employeeDetails'

const STATUS_COLORS: Record<string, string> = {
  Active: '#10b981', 
  Probation: '#f59e0b', 
  'Not Activated': '#ef4444', 
  Inactive: '#6b7280',
}

export default function EmployeeList() {
  const [view, setView] = useState<'table' | 'card'>('table')
  const [search, setSearch] = useState('')
  const [employees, setEmployees] = useState<EmployeeDirectoryDto[]>([])
  const [loading, setLoading] = useState(true)
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [page, setPage] = useState(1)
  const [totalRecords, setTotalRecords] = useState(0)
  const perPage = 8

  // Filters
  const [showFilters, setShowFilters] = useState(false)
  const [lookups, setLookups] = useState<EmploymentLookupsDto | null>(null)
  const [filters, setFilters] = useState({
    team: 'all',
    department: 'all',
    designation: 'all'
  })

  useEffect(() => {
    fetchLookups()
  }, [])

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchEmployees()
    }, 300)
    return () => clearTimeout(timer)
  }, [page, search, filters])

  const fetchLookups = async () => {
    try {
      const res = await employeeService.getLookups()
      if (res.success) setLookups(res.data)
    } catch (error) {
      console.error('Error fetching lookups:', error)
    }
  }

  const fetchEmployees = async () => {
    setLoading(true)
    try {
      const res = await employeeService.getDirectory({
        search,
        team: filters.team === 'all' ? undefined : filters.team,
        department: filters.department === 'all' ? undefined : filters.department,
        designation: filters.designation === 'all' ? undefined : filters.designation,
        pageNumber: page,
        pageSize: perPage
      })
      if (res.success) {
        setEmployees(res.data)
        setTotalRecords(res.totalRecords || 0)
      }
    } catch (error) {
      console.error('Error fetching employees:', error)
    } finally {
      setLoading(false)
    }
  }

  const resetFilters = () => {
    setFilters({ team: 'all', department: 'all', designation: 'all' })
    setSearch('')
  }

  const totalPages = Math.ceil(totalRecords / perPage)

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <h1 className="text-2xl font-bold tracking-tight">{totalRecords} Employees</h1>
          <Badge variant="outline" className="text-[10px]">Directory</Badge>
          {loading && <Loader2 className="h-4 w-4 animate-spin text-primary ml-2" />}
        </div>
        <div className="flex items-center gap-2">
          {/* Filter Toggle */}
          <Button variant={showFilters ? 'secondary' : 'outline'} size="sm" className="text-xs gap-1.5" onClick={() => setShowFilters(!showFilters)}>
            <Filter className="h-3.5 w-3.5" />
            Filter
            {(filters.team !== 'all' || filters.department !== 'all' || filters.designation !== 'all') && (
              <Badge variant="default" className="h-4 w-4 p-0 flex items-center justify-center text-[10px] bg-primary">!</Badge>
            )}
          </Button>

          {/* Search */}
          <div className="relative">
            <Search className="absolute left-2.5 top-2 h-3.5 w-3.5 text-muted-foreground" />
            <Input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search employees..." className="h-8 text-xs pl-8 w-[160px]" />
          </div>
          {/* View toggle */}
          <div className="flex rounded-md border">
            <button onClick={() => setView('table')} className={cn('p-1.5 transition-colors first:rounded-l last:rounded-r', view === 'table' ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:bg-muted')}><List className="h-4 w-4" /></button>
            <button onClick={() => setView('card')} className={cn('p-1.5 transition-colors first:rounded-l last:rounded-r', view === 'card' ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:bg-muted')}><LayoutGrid className="h-4 w-4" /></button>
          </div>
          {/* Add */}
          <Button size="sm" asChild><Link to="/recruitment/employees/new"><Plus className="mr-2 h-3.5 w-3.5" />Add Employee</Link></Button>
        </div>
      </div>

      {/* ── Filters Bar ── */}
      {showFilters && (
        <Card className="bg-muted/30 border-dashed">
          <CardContent className="p-4 flex flex-wrap items-end gap-4">
            <div className="space-y-1.5">
              <label className="text-[10px] font-semibold text-muted-foreground uppercase px-1">Department</label>
              <Select value={filters.department} onValueChange={(v) => setFilters(f => ({ ...f, department: v }))}>
                <SelectTrigger className="h-8 text-xs w-[160px] bg-background"><SelectValue placeholder="All Departments" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Departments</SelectItem>
                  {lookups?.departments?.map(d => <SelectItem key={d.id} value={d.name}>{d.name}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1.5">
              <label className="text-[10px] font-semibold text-muted-foreground uppercase px-1">Team</label>
              <Select value={filters.team} onValueChange={(v) => setFilters(f => ({ ...f, team: v }))}>
                <SelectTrigger className="h-8 text-xs w-[160px] bg-background"><SelectValue placeholder="All Teams" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Teams</SelectItem>
                  {lookups?.teams?.map(t => <SelectItem key={t.id} value={t.name}>{t.name}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1.5">
              <label className="text-[10px] font-semibold text-muted-foreground uppercase px-1">Designation</label>
              <Select value={filters.designation} onValueChange={(v) => setFilters(f => ({ ...f, designation: v }))}>
                <SelectTrigger className="h-8 text-xs w-[160px] bg-background"><SelectValue placeholder="All Designations" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Designations</SelectItem>
                  {lookups?.designations?.map(d => <SelectItem key={d.id} value={d.name}>{d.name}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>

            <div className="flex-1" />

            <Button variant="ghost" size="sm" className="h-8 text-xs text-muted-foreground hover:text-foreground" onClick={resetFilters}>
              <X className="h-3.5 w-3.5 mr-1.5" /> Reset Filters
            </Button>
          </CardContent>
        </Card>
      )}

      {/* ── Table View ── */}
      {view === 'table' && (
        <Card>
          <CardContent className="p-0">
            <div className="overflow-x-auto">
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
                <tbody className={cn(loading && 'opacity-50')}>
                  {employees.map((emp) => (
                    <tr key={emp.id} onClick={() => setSelectedId(emp.id)}
                      className={cn('border-b last:border-0 cursor-pointer transition-colors', selectedId === emp.id ? 'bg-primary/5' : 'hover:bg-muted/50')}>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          <Avatar className="h-8 w-8"><AvatarFallback className="text-[10px]">{emp.name.split(' ').map((n) => n[0]).join('')}</AvatarFallback></Avatar>
                          <div>
                            <p className="text-sm font-medium">{emp.name}</p>
                            <p className="text-[10px] text-muted-foreground">{emp.position}</p>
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
                        <Badge className="text-[10px]" style={{ backgroundColor: STATUS_COLORS[emp.status] || '#6b7280', color: '#fff' }}>{emp.status}</Badge>
                      </td>
                    </tr>
                  ))}
                  {employees.length === 0 && !loading && (
                    <tr>
                      <td colSpan={5} className="px-4 py-12 text-center text-sm text-muted-foreground">
                        <Building2 className="h-8 w-8 mx-auto mb-2 opacity-20" />
                        No employees found in the directory.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      )}

      {/* ── Card View ── */}
      {view === 'card' && (
        <div className={cn('grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4', loading && 'opacity-50')}>
          {employees.map((emp) => (
            <Card key={emp.id} className={cn('cursor-pointer transition-shadow hover:shadow-md', selectedId === emp.id && 'ring-2 ring-primary')}
              onClick={() => setSelectedId(emp.id)}>
              <CardContent className="p-5 flex flex-col items-center text-center">
                <Avatar className="h-16 w-16 mb-3 border-2 border-background shadow">
                  <AvatarFallback className="text-xl bg-primary/10 text-primary font-bold">{emp.name.split(' ').map((n) => n[0]).join('')}</AvatarFallback>
                </Avatar>
                <h3 className="text-sm font-semibold">{emp.name}</h3>

                <div className="grid grid-cols-2 gap-x-4 gap-y-1 mt-3 w-full text-left">
                  <div><p className="text-[9px] text-muted-foreground">Team</p><p className="text-[10px] font-medium truncate">{emp.team}</p></div>
                  <div><p className="text-[9px] text-muted-foreground">Join Date</p><p className="text-[10px] font-medium truncate">{emp.joinDate}</p></div>
                  <div><p className="text-[9px] text-muted-foreground">Position</p><p className="text-[10px] font-medium truncate">{emp.position}</p></div>
                  <div className="flex items-end">
                    <Badge className="text-[9px]" style={{ backgroundColor: STATUS_COLORS[emp.status] || '#6b7280', color: '#fff' }}>{emp.status}</Badge>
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
          <p className="text-xs text-muted-foreground">Employees per page: {perPage}</p>
          <div className="flex items-center gap-1">
            <Button variant="ghost" size="icon" className="h-8 w-8" disabled={page <= 1} onClick={() => setPage(page - 1)}><ChevronLeft className="h-4 w-4" /></Button>
            {Array.from({ length: totalPages }, (_, i) => (
              <Button key={i} variant={page === i + 1 ? 'default' : 'ghost'} size="icon" className="h-8 w-8 text-xs" onClick={() => setPage(i + 1)}>{i + 1}</Button>
            ))}
            <Button variant="ghost" size="icon" className="h-8 w-8" disabled={page >= totalPages} onClick={() => setPage(page + 1)}><ChevronRight className="h-4 w-4" /></Button>
          </div>
        </div>
      )}

      {/* ── Detail Overlay ── */}
      <Sheet open={!!selectedId} onOpenChange={(open) => { if (!open) setSelectedId(null) }}>
        <SheetContent side="right" className="w-[460px] sm:max-w-[460px] p-0 flex flex-col">
          <SheetHeader className="sr-only">
            <SheetTitle>Employee Details</SheetTitle>
            <SheetDescription>View detailed profile of the selected employee.</SheetDescription>
          </SheetHeader>
          {selectedId && <EmployeeDetailPanel id={selectedId} />}
        </SheetContent>
      </Sheet>
    </div>
  )
}
