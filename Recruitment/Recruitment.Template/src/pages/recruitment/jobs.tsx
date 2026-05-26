import { useState, useMemo, useEffect } from 'react'
import { ColumnDef } from '@tanstack/react-table'
import { DataTable } from '@/components/ui/data-table'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Progress } from '@/components/ui/progress'
import { Input } from '@/components/ui/input'
import { Separator } from '@/components/ui/separator'
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from '@/components/ui/select'
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import {
  Plus, MoreHorizontal, Eye, Pencil, Trash2, Copy, Share2,
  LayoutGrid, List, Search, Briefcase, Loader2, Sparkles, Zap
} from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import jobService, { JobListItem } from '@/operation/api/jobService'
import { toast } from 'sonner'
import { BoostJobDialog } from '@/components/recruitment/BoostJobDialog'
import { cn } from '@/lib/utils'

/* ── Variant maps ──────────────────────────────────────────────────────── */
const statusVariant: Record<string, 'success' | 'secondary' | 'warning' | 'destructive' | 'default'> = {
  published: 'success',
  Published: 'success',
  closed: 'secondary',
  Closed: 'secondary',
  draft: 'warning',
  Draft: 'warning',
  'on-hold': 'default',
  'On Hold': 'default',
  filled: 'secondary',
}

/* ── Table columns moved inside JobsPage ── */

/* ── Job Card (grid view) ──────────────────────────────────────────────── */
function JobCard({ job, onBoost }: { job: JobListItem, onBoost: () => void }) {
  const navigate = useNavigate()

  return (
    <Card
      className={cn("cursor-pointer hover:shadow-md transition-shadow relative overflow-hidden", job.isBoosted ? "border-amber-400 ring-1 ring-amber-400/50" : "")}
      onClick={() => navigate(`/recruitment/jobs/${job.id || job.jobId}`)}
    >
      {job.isBoosted && (
        <div className="absolute top-0 right-0 bg-amber-500 text-white text-[9px] font-bold px-2 py-0.5 rounded-bl-md flex items-center gap-1">
          <Sparkles className="h-2.5 w-2.5"/> BOOSTED
        </div>
      )}
      <CardContent className="p-5 space-y-4">
        {/* Department tag */}
        <div>
          <Badge variant="outline" className="text-[10px] uppercase tracking-wide font-semibold">
            {job.department}
          </Badge>
        </div>

        {/* Title */}
        <h3 className="text-sm font-semibold leading-snug">{job.jobTitle}</h3>

        {/* Candidates label */}
        <p className="text-xs text-muted-foreground">Candidates</p>

        {/* Stats: TOTAL | NEW */}
        <div className="flex items-stretch gap-0">
          <div className="flex-1 text-center border rounded-l-md py-2 px-3 bg-muted/30">
            <p className="text-[10px] uppercase tracking-wide text-muted-foreground font-medium">Total</p>
            <p className="text-2xl font-bold mt-0.5">{job.applicants}</p>
          </div>
          <div className="flex-1 text-center border border-l-0 rounded-r-md py-2 px-3 bg-muted/30">
            <p className="text-[10px] uppercase tracking-wide text-muted-foreground font-medium">New</p>
            <p className="text-2xl font-bold mt-0.5">{job.newApplicants}</p>
          </div>
        </div>

        {/* Footer: location · type */}
        <div className="flex items-center justify-between text-xs text-muted-foreground">
          <span className="truncate">{job.location}</span>
          <span className="capitalize">{job.type}</span>
        </div>

        <Separator />

        {/* Status + See Details */}
        <div className="flex items-center justify-between">
          <Badge variant={statusVariant[job.status] || 'default'} className="text-[10px] capitalize">
            {job.status}
          </Badge>
          <div className="flex items-center gap-2">
            {!job.isBoosted && (
              <Button size="sm" variant="outline" className="h-6 text-[10px] px-2 text-amber-600 border-amber-200 hover:bg-amber-50" onClick={(e) => { e.stopPropagation(); onBoost(); }}>
                <Zap className="h-3 w-3 mr-1"/> Boost
              </Button>
            )}
            <Link
              to={`/recruitment/jobs/${job.id || job.jobId}`}
              className="text-xs text-primary font-medium hover:underline"
              onClick={(e) => e.stopPropagation()}
            >
              See Details
            </Link>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}

/* ── Page ───────────────────────────────────────────────────────────────── */
export default function JobsPage() {
  const [viewMode, setViewMode] = useState<'card' | 'table'>('card')
  const [tab, setTab] = useState<'active' | 'inactive'>('active')
  const [sortBy, setSortBy] = useState('creation-date')
  const [statusFilter, setStatusFilter] = useState('all')
  const [search, setSearch] = useState('')
  const [jobs, setJobs] = useState<JobListItem[]>([])
  const [loading, setLoading] = useState(true)
  const [boostJob, setBoostJob] = useState<JobListItem | null>(null)

  const columns: ColumnDef<JobListItem>[] = useMemo(() => [
    {
      accessorKey: 'id', header: 'ID',
      cell: ({ row }) => <Link to={`/recruitment/jobs/${row.original.id || row.original.jobId}`} className="font-mono text-xs text-primary hover:underline">{(row.original.id || String(row.original.jobId)).substring(0, 8)}</Link>,
    },
    {
      accessorKey: 'jobTitle', header: 'Position',
      cell: ({ row }) => (
        <div className="flex items-start gap-2">
          <div>
            <span className="font-medium">{row.original.jobTitle}</span>
            <p className="text-xs text-muted-foreground">{row.original.department} · {row.original.location}</p>
          </div>
          {row.original.isBoosted && <Badge className="bg-amber-500 hover:bg-amber-600 text-[9px] h-4 px-1 rounded-sm border-0 shadow-none text-white"><Sparkles className="h-2.5 w-2.5 mr-1"/> Boosted</Badge>}
        </div>
      ),
    },
    { accessorKey: 'type', header: 'Type', cell: ({ row }) => <Badge variant="outline" className="capitalize">{row.original.type}</Badge> },
    {
      accessorKey: 'applicants', header: 'Pipeline',
      cell: ({ row }) => (
        <div className="flex items-center gap-2">
          <Progress value={(row.original.shortlisted / Math.max(row.original.applicants, 1)) * 100} className="h-1.5 w-12" />
          <span className="text-xs">{row.original.shortlisted}/{row.original.applicants}</span>
        </div>
      ),
    },
    { accessorKey: 'status', header: 'Status', cell: ({ row }) => <Badge variant={statusVariant[row.original.status] || 'default'} className="capitalize">{row.original.status}</Badge> },
    {
      id: 'actions', header: '',
      cell: ({ row }) => (
        <DropdownMenu>
          <DropdownMenuTrigger asChild><Button variant="ghost" size="icon" className="h-8 w-8"><MoreHorizontal className="h-4 w-4" /></Button></DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem asChild><Link to={`/recruitment/jobs/${row.original.id || row.original.jobId}`}><Eye className="mr-2 h-4 w-4" />View</Link></DropdownMenuItem>
            {!row.original.isBoosted && (
              <DropdownMenuItem onClick={() => setBoostJob(row.original)} className="text-amber-600"><Zap className="mr-2 h-4 w-4" />Boost Job</DropdownMenuItem>
            )}
            <DropdownMenuItem><Pencil className="mr-2 h-4 w-4" />Edit</DropdownMenuItem>
            <DropdownMenuItem><Copy className="mr-2 h-4 w-4" />Duplicate</DropdownMenuItem>
            <DropdownMenuItem><Share2 className="mr-2 h-4 w-4" />Share</DropdownMenuItem>
            <DropdownMenuItem className="text-destructive"><Trash2 className="mr-2 h-4 w-4" />Delete</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      ),
    },
  ], [])

  useEffect(() => {
    fetchJobs()
  }, [])

  const fetchJobs = async () => {
    setLoading(true)
    try {
      const res = await jobService.getAll()
      if (res.success) {
        let fetchedJobs = res.data || []
        // Read boosted jobs from localStorage since backend doesn't persist this mock logic
        try {
          const storedBoosted = JSON.parse(localStorage.getItem('boosted_jobs') || '[]')
          fetchedJobs = fetchedJobs.map(j => ({
            ...j,
            isBoosted: j.isBoosted || storedBoosted.includes(j.id || j.jobId)
          }))
        } catch(e) {}
        setJobs(fetchedJobs)
      } else {
        toast.error(res.message || 'Failed to fetch jobs')
      }
    } catch (error) {
      console.error('Failed to fetch jobs:', error)
      toast.error('An error occurred while fetching jobs')
    } finally {
      setLoading(false)
    }
  }

  const filteredJobs = useMemo(() => {
    let list = jobs

    if (tab === 'active') {
      list = list.filter((j) => {
        const s = j.status ? j.status.toLowerCase() : '';
        return s === 'published' || s === 'draft' || s === 'on-hold' || s === 'active';
      })
    } else {
      list = list.filter((j) => {
        const s = j.status ? j.status.toLowerCase() : '';
        return s === 'closed' || s === 'filled' || s === 'inactive';
      })
    }

    if (statusFilter !== 'all') {
      list = list.filter((j) => j.status.toLowerCase() === statusFilter.toLowerCase())
    }

    if (search.trim()) {
      const q = search.toLowerCase()
      list = list.filter(
        (j) =>
          j.jobTitle.toLowerCase().includes(q) ||
          j.department.toLowerCase().includes(q) ||
          j.location.toLowerCase().includes(q),
      )
    }

    if (sortBy === 'creation-date') {
      list = [...list].sort((a, b) => new Date(b.postedDate).getTime() - new Date(a.postedDate).getTime())
    } else if (sortBy === 'title') {
      list = [...list].sort((a, b) => a.jobTitle.localeCompare(b.jobTitle))
    } else if (sortBy === 'applicants') {
      list = [...list].sort((a, b) => b.applicants - a.applicants)
    }

    return list
  }, [jobs, tab, statusFilter, sortBy, search])

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-center">
        <Loader2 className="h-12 w-12 animate-spin text-primary/40 mb-4" />
        <p className="text-sm font-medium text-muted-foreground">Loading jobs...</p>
      </div>
    )
  }

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Jobs</h1>
          <p className="text-muted-foreground text-sm">Manage open positions across departments</p>
        </div>
        <Button asChild>
          <Link to="/recruitment/jobs/new"><Plus className="mr-2 h-4 w-4" />Post Job</Link>
        </Button>
      </div>

      <div className="flex items-center gap-6 border-b">
        <button
          onClick={() => setTab('active')}
          className={`pb-2.5 text-sm font-semibold uppercase tracking-wide transition-colors border-b-2 ${tab === 'active'
              ? 'border-primary text-foreground'
              : 'border-transparent text-muted-foreground hover:text-foreground'
            }`}
        >
          Active Jobs
        </button>
        <button
          onClick={() => setTab('inactive')}
          className={`pb-2.5 text-sm font-semibold uppercase tracking-wide transition-colors border-b-2 ${tab === 'inactive'
              ? 'border-primary text-foreground'
              : 'border-transparent text-muted-foreground hover:text-foreground'
            }`}
        >
          Inactive Jobs
        </button>
      </div>

      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div className="flex items-center gap-4">
          <p className="text-sm font-semibold">
            {filteredJobs.length} {tab === 'active' ? 'Active' : 'Inactive'} Job{filteredJobs.length !== 1 ? 's' : ''}
          </p>

          <div className="flex items-center gap-1.5">
            <span className="text-xs text-muted-foreground">Sort by:</span>
            <Select value={sortBy} onValueChange={setSortBy}>
              <SelectTrigger className="h-8 w-[140px] text-xs">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="creation-date">Creation date</SelectItem>
                <SelectItem value="title">Title</SelectItem>
                <SelectItem value="applicants">Applicants</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="flex items-center gap-1.5">
            <span className="text-xs text-muted-foreground">Status:</span>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="h-8 w-[120px] text-xs">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="published">Published</SelectItem>
                <SelectItem value="draft">Draft</SelectItem>
                <SelectItem value="on-hold">On Hold</SelectItem>
                <SelectItem value="closed">Closed</SelectItem>
                <SelectItem value="filled">Filled</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {/* Search */}
          <div className="relative">
            <Search className="absolute left-2.5 top-2 h-3.5 w-3.5 text-muted-foreground" />
            <Input
              placeholder="Search jobs..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="h-8 w-[180px] pl-8 text-xs"
            />
          </div>

          {/* View toggle */}
          <div className="flex rounded-md border">
            <button
              onClick={() => setViewMode('card')}
              className={`p-1.5 transition-colors first:rounded-l last:rounded-r ${viewMode === 'card' ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:bg-muted'
                }`}
              aria-label="Card view"
            >
              <LayoutGrid className="h-4 w-4" />
            </button>
            <button
              onClick={() => setViewMode('table')}
              className={`p-1.5 transition-colors first:rounded-l last:rounded-r ${viewMode === 'table' ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:bg-muted'
                }`}
              aria-label="Table view"
            >
              <List className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Content */}
      {loading ? (
        <div className="flex flex-col items-center justify-center py-20 text-center">
          <Loader2 className="h-12 w-12 animate-spin text-primary/40 mb-4" />
          <p className="text-sm font-medium text-muted-foreground">Loading jobs...</p>
        </div>
      ) : filteredJobs.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 text-center">
          <Briefcase className="h-12 w-12 text-muted-foreground/40 mb-4" />
          <p className="text-sm font-medium text-muted-foreground">No jobs found</p>
          <p className="text-xs text-muted-foreground mt-1">Try adjusting your filters or create a new job</p>
        </div>
      ) : viewMode === 'card' ? (
        /* ── Card Grid ── */
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5">
          {filteredJobs.map((job, idx) => (
            <JobCard key={job.id || job.jobId || idx} job={job} onBoost={() => setBoostJob(job)} />
          ))}
        </div>
      ) : (
        /* ── Table View ── */
        <DataTable
          columns={columns}
          data={filteredJobs}
          filterColumn="jobTitle"
          filterPlaceholder="Search positions..."
        />
      )}

      {boostJob && (
        <BoostJobDialog
          open={!!boostJob}
          onOpenChange={(open) => {
            if (!open) setBoostJob(null)
          }}
          jobId={boostJob.id || boostJob.jobId}
          jobOpenings={(boostJob as any).openings || 8}
          onBoostSuccess={() => {
            setJobs(jobs.map(j => (j.id || j.jobId) === (boostJob.id || boostJob.jobId) ? { ...j, isBoosted: true } : j))
          }}
        />
      )}
    </div>
  )
}
