import { useState, useMemo } from 'react'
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
  LayoutGrid, List, Search, Users, Briefcase,
} from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'

/* ── Types ──────────────────────────────────────────────────────────────── */
type Job = {
  id: string
  title: string
  department: string
  location: string
  type: 'full-time' | 'part-time' | 'contract' | 'internship' | 'freelance' | 'temporary'
  experience: string
  salary: string
  status: 'published' | 'draft' | 'closed' | 'on-hold' | 'filled'
  applicants: number
  newApplicants: number
  shortlisted: number
  postedDate: string
  closingDate: string
  hiringManager: string
  client?: string
  priority: 'low' | 'medium' | 'high' | 'urgent'
}

/* ── Variant maps ──────────────────────────────────────────────────────── */
const statusVariant: Record<string, 'success' | 'secondary' | 'warning' | 'destructive' | 'default'> = {
  published: 'success', closed: 'secondary', draft: 'warning', 'on-hold': 'default', filled: 'secondary',
}
const priorityVariant: Record<string, 'default' | 'secondary' | 'warning' | 'destructive'> = {
  low: 'secondary', medium: 'default', high: 'warning', urgent: 'destructive',
}
const typeVariant: Record<string, 'default' | 'secondary' | 'outline'> = {
  'full-time': 'default', 'part-time': 'secondary', contract: 'outline', internship: 'secondary', freelance: 'outline', temporary: 'outline',
}

/* ── Data ───────────────────────────────────────────────────────────────── */
const jobs: Job[] = [
  { id: 'JOB-001', title: 'Senior Product Designer', department: 'Design', location: 'Pune, India', type: 'full-time', experience: '5+ years', salary: '₹18L - ₹25L', status: 'draft', applicants: 57, newApplicants: 3, shortlisted: 12, postedDate: '2026-03-01', closingDate: '2026-04-15', hiringManager: 'Sneha Patel', priority: 'high' },
  { id: 'JOB-002', title: 'UI/UX Designer', department: 'Design', location: 'Remote', type: 'freelance', experience: '3+ years', salary: '₹12L - ₹18L', status: 'published', applicants: 10, newApplicants: 6, shortlisted: 4, postedDate: '2026-03-05', closingDate: '2026-04-05', hiringManager: 'Amit Patel', priority: 'medium' },
  { id: 'JOB-003', title: 'Head of UX', department: 'Design', location: 'Mumbai, India', type: 'full-time', experience: '8+ years', salary: '₹30L - ₹45L', status: 'published', applicants: 2, newApplicants: 0, shortlisted: 1, postedDate: '2026-03-08', closingDate: '2026-04-20', hiringManager: 'Rahul Mehta', priority: 'high' },
  { id: 'JOB-004', title: 'Copywriter', department: 'Marketing', location: 'Bangalore, India', type: 'full-time', experience: '2+ years', salary: '₹8L - ₹12L', status: 'draft', applicants: 0, newApplicants: 0, shortlisted: 0, postedDate: '2026-03-10', closingDate: '2026-04-10', hiringManager: 'Emily Torres', priority: 'medium' },
  { id: 'JOB-005', title: 'Senior Designer', department: 'Design', location: 'Pune, India', type: 'full-time', experience: '4+ years', salary: '₹15L - ₹22L', status: 'published', applicants: 0, newApplicants: 0, shortlisted: 0, postedDate: '2026-03-12', closingDate: '2026-04-12', hiringManager: 'Sneha Patel', priority: 'low' },
  { id: 'JOB-006', title: 'Junior Designer', department: 'Design', location: 'Hyderabad, India', type: 'full-time', experience: '0-2 years', salary: '₹4L - ₹7L', status: 'published', applicants: 78, newApplicants: 5, shortlisted: 15, postedDate: '2026-02-15', closingDate: '2026-04-01', hiringManager: 'Amit Patel', priority: 'low' },
  { id: 'JOB-007', title: 'Wordpress Developer', department: 'Development', location: 'Remote', type: 'full-time', experience: '2+ years', salary: '₹6L - ₹10L', status: 'published', applicants: 10, newApplicants: 3, shortlisted: 2, postedDate: '2026-03-15', closingDate: '2026-04-30', hiringManager: 'Rahul Mehta', priority: 'medium' },
  { id: 'JOB-008', title: 'Senior React Developer', department: 'Engineering', location: 'New York, NY (Hybrid)', type: 'full-time', experience: '5+ years', salary: '$120k - $160k', status: 'published', applicants: 68, newApplicants: 8, shortlisted: 12, postedDate: '2026-03-01', closingDate: '2026-04-15', hiringManager: 'Sarah Chen', priority: 'high' },
  { id: 'JOB-009', title: 'DevOps Engineer', department: 'Engineering', location: 'Remote', type: 'full-time', experience: '4+ years', salary: '$110k - $145k', status: 'published', applicants: 55, newApplicants: 4, shortlisted: 10, postedDate: '2026-03-08', closingDate: '2026-04-20', hiringManager: 'Sarah Chen', priority: 'high' },
  { id: 'JOB-010', title: 'Financial Analyst', department: 'Finance', location: 'New York, NY', type: 'full-time', experience: '2+ years', salary: '$75k - $95k', status: 'filled', applicants: 48, newApplicants: 0, shortlisted: 9, postedDate: '2026-02-15', closingDate: '2026-03-15', hiringManager: 'Nina Patel', priority: 'medium' },
  { id: 'JOB-011', title: 'HR Coordinator', department: 'HR', location: 'Austin, TX', type: 'full-time', experience: '1+ years', salary: '$50k - $65k', status: 'closed', applicants: 62, newApplicants: 0, shortlisted: 14, postedDate: '2026-02-01', closingDate: '2026-03-01', hiringManager: 'Lisa Adams', priority: 'low' },
  { id: 'JOB-012', title: 'Graphic Design Intern', department: 'Marketing', location: 'Los Angeles, CA', type: 'internship', experience: '0 years', salary: '$20/hr', status: 'draft', applicants: 0, newApplicants: 0, shortlisted: 0, postedDate: '2026-03-22', closingDate: '2026-05-01', hiringManager: 'Emily Torres', priority: 'low' },
]

/* ── Table columns ─────────────────────────────────────────────────────── */
const columns: ColumnDef<Job>[] = [
  {
    accessorKey: 'id', header: 'ID',
    cell: ({ row }) => <Link to={`/recruitment/jobs/${row.original.id}`} className="font-mono text-xs text-primary hover:underline">{row.original.id}</Link>,
  },
  {
    accessorKey: 'title', header: 'Position',
    cell: ({ row }) => (
      <div>
        <span className="font-medium">{row.original.title}</span>
        <p className="text-xs text-muted-foreground">{row.original.department} · {row.original.location}</p>
      </div>
    ),
  },
  { accessorKey: 'type', header: 'Type', cell: ({ row }) => <Badge variant={typeVariant[row.original.type]}>{row.original.type}</Badge> },
  { accessorKey: 'salary', header: 'Salary', cell: ({ row }) => <span className="text-xs">{row.original.salary}</span> },
  {
    accessorKey: 'applicants', header: 'Pipeline',
    cell: ({ row }) => (
      <div className="flex items-center gap-2">
        <Progress value={(row.original.shortlisted / Math.max(row.original.applicants, 1)) * 100} className="h-1.5 w-12" />
        <span className="text-xs">{row.original.shortlisted}/{row.original.applicants}</span>
      </div>
    ),
  },
  { accessorKey: 'hiringManager', header: 'Manager', cell: ({ row }) => <span className="text-muted-foreground text-xs">{row.original.hiringManager}</span> },
  { accessorKey: 'priority', header: 'Priority', cell: ({ row }) => <Badge variant={priorityVariant[row.original.priority]}>{row.original.priority}</Badge> },
  { accessorKey: 'status', header: 'Status', cell: ({ row }) => <Badge variant={statusVariant[row.original.status]}>{row.original.status}</Badge> },
  {
    id: 'actions', header: '',
    cell: ({ row }) => (
      <DropdownMenu>
        <DropdownMenuTrigger asChild><Button variant="ghost" size="icon" className="h-8 w-8"><MoreHorizontal className="h-4 w-4" /></Button></DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          <DropdownMenuItem asChild><Link to={`/recruitment/jobs/${row.original.id}`}><Eye className="mr-2 h-4 w-4" />View</Link></DropdownMenuItem>
          <DropdownMenuItem><Pencil className="mr-2 h-4 w-4" />Edit</DropdownMenuItem>
          <DropdownMenuItem><Copy className="mr-2 h-4 w-4" />Duplicate</DropdownMenuItem>
          <DropdownMenuItem><Share2 className="mr-2 h-4 w-4" />Share</DropdownMenuItem>
          <DropdownMenuItem className="text-destructive"><Trash2 className="mr-2 h-4 w-4" />Delete</DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    ),
  },
]

/* ── Job Card (grid view) ──────────────────────────────────────────────── */
function JobCard({ job }: { job: Job }) {
  const navigate = useNavigate()

  return (
    <Card
      className="cursor-pointer hover:shadow-md transition-shadow"
      onClick={() => navigate(`/recruitment/jobs/${job.id}`)}
    >
      <CardContent className="p-5 space-y-4">
        {/* Department tag */}
        <div>
          <Badge variant="outline" className="text-[10px] uppercase tracking-wide font-semibold">
            {job.department}
          </Badge>
        </div>

        {/* Title */}
        <h3 className="text-sm font-semibold leading-snug">{job.title}</h3>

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
          <span className="truncate">{job.location.split(',')[0]}</span>
          <span>{job.type === 'full-time' ? 'Full time' : job.type === 'part-time' ? 'Part time' : job.type === 'freelance' ? 'Freelancer' : job.type}</span>
        </div>

        <Separator />

        {/* Status + See Details */}
        <div className="flex items-center justify-between">
          <Badge variant={statusVariant[job.status]} className="text-[10px]">
            {job.status === 'published' ? 'Published' : job.status === 'draft' ? 'Draft' : job.status}
          </Badge>
          <Link
            to={`/recruitment/jobs/${job.id}`}
            className="text-xs text-primary font-medium hover:underline"
            onClick={(e) => e.stopPropagation()}
          >
            See Details
          </Link>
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

  const filteredJobs = useMemo(() => {
    let list = jobs

    // Tab: active vs inactive
    if (tab === 'active') {
      list = list.filter((j) => j.status === 'published' || j.status === 'draft' || j.status === 'on-hold')
    } else {
      list = list.filter((j) => j.status === 'closed' || j.status === 'filled')
    }

    // Status filter
    if (statusFilter !== 'all') {
      list = list.filter((j) => j.status === statusFilter)
    }

    // Search
    if (search.trim()) {
      const q = search.toLowerCase()
      list = list.filter(
        (j) =>
          j.title.toLowerCase().includes(q) ||
          j.department.toLowerCase().includes(q) ||
          j.location.toLowerCase().includes(q),
      )
    }

    // Sort
    if (sortBy === 'creation-date') {
      list = [...list].sort((a, b) => new Date(b.postedDate).getTime() - new Date(a.postedDate).getTime())
    } else if (sortBy === 'title') {
      list = [...list].sort((a, b) => a.title.localeCompare(b.title))
    } else if (sortBy === 'applicants') {
      list = [...list].sort((a, b) => b.applicants - a.applicants)
    }

    return list
  }, [tab, statusFilter, sortBy, search])

  const activeCount = jobs.filter((j) => j.status === 'published' || j.status === 'draft' || j.status === 'on-hold').length
  const inactiveCount = jobs.filter((j) => j.status === 'closed' || j.status === 'filled').length

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Jobs</h1>
          <p className="text-muted-foreground text-sm">Manage open positions across departments</p>
        </div>
        <Button asChild>
          <Link to="/recruitment/jobs/new"><Plus className="mr-2 h-4 w-4" />Post Job</Link>
        </Button>
      </div>

      {/* Tabs: Active / Inactive */}
      <div className="flex items-center gap-6 border-b">
        <button
          onClick={() => setTab('active')}
          className={`pb-2.5 text-sm font-semibold uppercase tracking-wide transition-colors border-b-2 ${
            tab === 'active'
              ? 'border-primary text-foreground'
              : 'border-transparent text-muted-foreground hover:text-foreground'
          }`}
        >
          Active Jobs
        </button>
        <button
          onClick={() => setTab('inactive')}
          className={`pb-2.5 text-sm font-semibold uppercase tracking-wide transition-colors border-b-2 ${
            tab === 'inactive'
              ? 'border-primary text-foreground'
              : 'border-transparent text-muted-foreground hover:text-foreground'
          }`}
        >
          Inactive Jobs
        </button>
      </div>

      {/* Toolbar: count, sort, filter, view toggle */}
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div className="flex items-center gap-4">
          <p className="text-sm font-semibold">
            {filteredJobs.length} {tab === 'active' ? 'Active' : 'Inactive'} Job{filteredJobs.length !== 1 ? 's' : ''}
          </p>

          {/* Sort */}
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

          {/* Status filter */}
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
              className={`p-1.5 transition-colors first:rounded-l last:rounded-r ${
                viewMode === 'card' ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:bg-muted'
              }`}
              aria-label="Card view"
            >
              <LayoutGrid className="h-4 w-4" />
            </button>
            <button
              onClick={() => setViewMode('table')}
              className={`p-1.5 transition-colors first:rounded-l last:rounded-r ${
                viewMode === 'table' ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:bg-muted'
              }`}
              aria-label="Table view"
            >
              <List className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Content */}
      {filteredJobs.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 text-center">
          <Briefcase className="h-12 w-12 text-muted-foreground/40 mb-4" />
          <p className="text-sm font-medium text-muted-foreground">No jobs found</p>
          <p className="text-xs text-muted-foreground mt-1">Try adjusting your filters or create a new job</p>
        </div>
      ) : viewMode === 'card' ? (
        /* ── Card Grid ── */
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5">
          {filteredJobs.map((job) => (
            <JobCard key={job.id} job={job} />
          ))}
        </div>
      ) : (
        /* ── Table View ── */
        <DataTable
          columns={columns}
          data={filteredJobs}
          filterColumn="title"
          filterPlaceholder="Search positions..."
        />
      )}
    </div>
  )
}
