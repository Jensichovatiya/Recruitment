import { useState, useEffect } from 'react'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Input } from '@/components/ui/input'
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription } from '@/components/ui/sheet'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu'
import {
  Plus, Search, MoreHorizontal, Eye, Pencil, Mail, Phone, Trash2, 
  Star, Loader2, ChevronLeft, ChevronRight
} from 'lucide-react'
import { Link } from 'react-router-dom'
import { toast } from 'sonner'
import { cn } from '@/lib/utils'
import candidateService from '@/Recruitment.API/master/candidateService'
import { CandidateDirectoryDto } from '@/Recruitment.API/master/candidateTypes'
import { CandidateDetails } from './candidateDetails'

const STAGE_COLORS: Record<string, string> = {
  applied: '#3b82f6', 
  screening: '#f59e0b', 
  'phone interview': '#10b981',
  'technical round': '#8b5cf6', 
  'hr round': '#6366f1',
  offer: '#f97316', 
  hired: '#10b981', 
  rejected: '#ef4444',
}

/* Stars */
function Stars({ count, max = 5 }: { count: number; max?: number }) {
  return <div className="flex gap-0.5">{Array.from({ length: max }, (_, i) => <Star key={i} className={cn('h-3 w-3', i < count ? 'fill-amber-400 text-amber-400' : 'text-muted-foreground/30')} />)}</div>
}

export default function CandidateList() {
  const [candidateList, setCandidateList] = useState<CandidateDirectoryDto[]>([])
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(true)
  const [page, setPage] = useState(1)
  const [totalRecords, setTotalRecords] = useState(0)
  const perPage = 10

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchCandidates()
    }, 300)
    return () => clearTimeout(timer)
  }, [page, search])

  const fetchCandidates = async () => {
    setLoading(true)
    try {
      const res = await candidateService.getDirectory({
        search,
        pageNumber: page,
        pageSize: perPage
      })
      if (res.success) {
        // Filter candidates to only show those who applied via portal, have an applied job, or were added by Admin
        // If sourceFrom is missing (old API running), we show them to avoid a blank screen
        const portalCandidates = res.data?.filter(c => c.appliedJobId > 0 || (c.sourceFrom ? c.sourceFrom.toLowerCase() !== 'sync' : true)) || [];
        setCandidateList(portalCandidates)
        setTotalRecords(portalCandidates.length)
      }
    } catch (error) {
      console.error('Error fetching candidates:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleDelete = async (e: React.MouseEvent, id: string) => {
    e.stopPropagation()
    if (!window.confirm("Are you sure you want to delete this candidate?")) return

    try {
      const res = await candidateService.delete(id)
      if (res.success) {
        toast.success("Candidate deleted successfully")
        // Hard refresh the page as requested
        window.location.reload()
      } else {
        toast.error(res.message || "Failed to delete candidate")
      }
    } catch (error) {
      toast.error("An error occurred while deleting")
    }
  }

  const totalPages = Math.ceil(totalRecords / perPage)

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <h1 className="text-2xl font-bold tracking-tight">{totalRecords} Candidates</h1>
          {loading && <Loader2 className="h-4 w-4 animate-spin text-primary" />}
        </div>
        <div className="flex gap-2">
          <div className="relative">
            <Search className="absolute left-2.5 top-2.5 h-3.5 w-3.5 text-muted-foreground" />
            <Input value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }} placeholder="Search candidates..." className="h-9 text-xs pl-8 w-[200px]" />
          </div>
          <Button size="sm" asChild><Link to="/recruitment/candidates/new"><Plus className="mr-2 h-3.5 w-3.5" />Add Candidate</Link></Button>
        </div>
      </div>

      {/* Table */}
      <Card>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b text-left bg-muted/30">
                  <th className="px-4 py-3 text-xs font-medium text-muted-foreground">Candidate</th>
                  <th className="px-4 py-3 text-xs font-medium text-muted-foreground">Stage</th>
                  <th className="px-4 py-3 text-xs font-medium text-muted-foreground">Rating</th>
                  <th className="px-4 py-3 text-xs font-medium text-muted-foreground">Applied</th>
                  <th className="px-4 py-3 text-xs font-medium text-muted-foreground">Email</th>
                  <th className="px-4 py-3 text-xs font-medium text-muted-foreground w-10"></th>
                </tr>
              </thead>
              <tbody className={cn(loading && 'opacity-50')}>
                {candidateList.map((c) => (
                  <tr key={c.id}
                    onClick={() => setSelectedId(c.id)}
                    className={cn('border-b last:border-0 cursor-pointer transition-colors', selectedId === c.id ? 'bg-primary/5' : 'hover:bg-muted/50')}>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <Avatar size="sm" className="h-8 w-8"><AvatarFallback className="text-[10px]">{c.initials || c.firstName[0]}</AvatarFallback></Avatar>
                        <span className="text-sm font-medium">{c.firstName} {c.lastName}</span>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <Badge variant="outline" className="text-[10px] gap-1.5 capitalize">
                        <div className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: STAGE_COLORS[c.currentStage.toLowerCase()] || '#3b82f6' }} />
                        {c.currentStage}
                      </Badge>
                    </td>
                    <td className="px-4 py-3"><Stars count={c.rating} /></td>
                    <td className="px-4 py-3 text-xs text-muted-foreground">{new Date(c.appliedDate).toLocaleDateString()}</td>
                    <td className="px-4 py-3 text-xs text-muted-foreground">{c.email}</td>
                    <td className="px-4 py-3">
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild><Button variant="ghost" size="icon-sm" onClick={(e) => e.stopPropagation()}><MoreHorizontal className="h-4 w-4" /></Button></DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem onClick={() => setSelectedId(c.id)}><Eye className="mr-2 h-4 w-4" />View Profile</DropdownMenuItem>
                          <DropdownMenuItem asChild><Link to={`/recruitment/candidates/${c.id}`} className="flex items-center w-full"><Pencil className="mr-2 h-4 w-4" />Edit</Link></DropdownMenuItem>
                          <DropdownMenuItem><Mail className="mr-2 h-4 w-4" />Send Email</DropdownMenuItem>
                          <DropdownMenuItem><Phone className="mr-2 h-4 w-4" />Call</DropdownMenuItem>
                          <DropdownMenuItem className="text-destructive" onClick={(e) => handleDelete(e, c.id)}><Trash2 className="mr-2 h-4 w-4" />Delete</DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </td>
                  </tr>
                ))}
                {candidateList.length === 0 && !loading && (
                  <tr>
                    <td colSpan={6} className="text-center py-12 text-sm text-muted-foreground italic">No candidates found</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between">
          <p className="text-xs text-muted-foreground font-medium">Page {page} of {totalPages}</p>
          <div className="flex items-center gap-1">
            <Button variant="ghost" size="icon" className="h-8 w-8" disabled={page <= 1} onClick={() => setPage(page - 1)}><ChevronLeft className="h-4 w-4" /></Button>
            {Array.from({ length: totalPages }, (_, i) => (
              <Button key={i} variant={page === i + 1 ? 'default' : 'ghost'} size="icon" className="h-8 w-8 text-xs" onClick={() => setPage(i + 1)}>{i + 1}</Button>
            ))}
            <Button variant="ghost" size="icon" className="h-8 w-8" disabled={page >= totalPages} onClick={() => setPage(page + 1)}><ChevronRight className="h-4 w-4" /></Button>
          </div>
        </div>
      )}

      {/* Right overlay panel (Sheet) */}
      <Sheet open={!!selectedId} onOpenChange={(open) => { if (!open) setSelectedId(null) }}>
        <SheetContent side="right" className="w-[520px] sm:max-w-[520px] p-0 flex flex-col gap-0">
          <SheetHeader className="sr-only">
            <SheetTitle>Candidate Details</SheetTitle>
            <SheetDescription>View detailed information about the selected candidate.</SheetDescription>
          </SheetHeader>
          {selectedId && <CandidateDetails id={selectedId} onStageChange={fetchCandidates} />}
        </SheetContent>
      </Sheet>
    </div>
  )
}
