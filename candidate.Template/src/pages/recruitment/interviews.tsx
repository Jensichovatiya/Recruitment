import { ColumnDef } from '@tanstack/react-table'
import { DataTable } from '@/components/ui/data-table'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu'
import { Plus, MoreHorizontal, Eye, Pencil, Video, FileText, Star } from 'lucide-react'
import { Link } from 'react-router-dom'

type Interview = {
  id: string
  candidate: string
  position: string
  interviewer: string
  type: 'phone-screen' | 'technical' | 'behavioral' | 'panel' | 'hr-round' | 'case-study'
  mode: 'in-person' | 'video' | 'phone'
  date: string
  time: string
  duration: string
  status: 'scheduled' | 'in-progress' | 'completed' | 'cancelled' | 'no-show'
  rating?: number
  feedback?: string
}

const statusVariant: Record<string, 'default' | 'success' | 'warning' | 'secondary' | 'destructive'> = {
  scheduled: 'default', 'in-progress': 'warning', completed: 'success', cancelled: 'secondary', 'no-show': 'destructive',
}
const typeVariant: Record<string, 'default' | 'secondary' | 'outline'> = {
  'phone-screen': 'secondary', technical: 'default', behavioral: 'outline', panel: 'default', 'hr-round': 'secondary', 'case-study': 'outline',
}

const interviews: Interview[] = [
  { id: 'INT-001', candidate: 'Chris Anderson', position: 'Senior React Developer', interviewer: 'Sarah Chen', type: 'technical', mode: 'video', date: '2026-03-24', time: '10:00', duration: '60 min', status: 'scheduled' },
  { id: 'INT-002', candidate: 'Priya Sharma', position: 'DevOps Engineer', interviewer: 'Mike Thompson', type: 'technical', mode: 'video', date: '2026-03-24', time: '14:00', duration: '60 min', status: 'scheduled' },
  { id: 'INT-003', candidate: 'Alex Rodriguez', position: 'Marketing Manager', interviewer: 'Emily Torres', type: 'behavioral', mode: 'in-person', date: '2026-03-24', time: '11:00', duration: '45 min', status: 'in-progress' },
  { id: 'INT-004', candidate: 'David Kim', position: 'QA Automation Engineer', interviewer: 'Sarah Chen', type: 'technical', mode: 'video', date: '2026-03-25', time: '09:00', duration: '90 min', status: 'scheduled' },
  { id: 'INT-005', candidate: 'Sarah Chen', position: 'Senior React Developer', interviewer: 'CTO Panel', type: 'panel', mode: 'in-person', date: '2026-03-25', time: '14:00', duration: '60 min', status: 'scheduled' },
  { id: 'INT-006', candidate: 'Marcus Johnson', position: 'Sales Executive', interviewer: 'Mark Johnson', type: 'phone-screen', mode: 'phone', date: '2026-03-23', time: '15:00', duration: '30 min', status: 'completed', rating: 4 },
  { id: 'INT-007', candidate: 'Lisa Brown', position: 'Registered Nurse', interviewer: 'Dr. Kim', type: 'behavioral', mode: 'video', date: '2026-03-23', time: '10:00', duration: '45 min', status: 'completed', rating: 4 },
  { id: 'INT-008', candidate: 'Emma Wilson', position: 'Warehouse Supervisor', interviewer: 'Tom Wilson', type: 'hr-round', mode: 'in-person', date: '2026-03-22', time: '11:00', duration: '30 min', status: 'completed', rating: 3 },
  { id: 'INT-009', candidate: 'Tom Garcia', position: 'Data Entry Operator', interviewer: 'Lisa Adams', type: 'phone-screen', mode: 'phone', date: '2026-03-22', time: '09:00', duration: '20 min', status: 'no-show' },
  { id: 'INT-010', candidate: 'Nina Patel', position: 'Forklift Operator', interviewer: 'Tom Wilson', type: 'hr-round', mode: 'in-person', date: '2026-03-26', time: '10:00', duration: '30 min', status: 'scheduled' },
]

const columns: ColumnDef<Interview>[] = [
  { accessorKey: 'id', header: 'ID', cell: ({ row }) => <span className="font-mono text-xs">{row.original.id}</span> },
  {
    accessorKey: 'candidate', header: 'Candidate',
    cell: ({ row }) => (
      <div className="flex items-center gap-2">
        <Avatar className="h-7 w-7"><AvatarFallback className="text-xs">{row.original.candidate.split(' ').map(n => n[0]).join('')}</AvatarFallback></Avatar>
        <div><span className="font-medium">{row.original.candidate}</span><p className="text-xs text-muted-foreground">{row.original.position}</p></div>
      </div>
    ),
  },
  { accessorKey: 'interviewer', header: 'Interviewer', cell: ({ row }) => <span className="text-muted-foreground">{row.original.interviewer}</span> },
  { accessorKey: 'type', header: 'Type', cell: ({ row }) => <Badge variant={typeVariant[row.original.type]}>{row.original.type.replace('-', ' ')}</Badge> },
  { accessorKey: 'mode', header: 'Mode', cell: ({ row }) => <Badge variant="outline">{row.original.mode}</Badge> },
  { accessorKey: 'date', header: 'Date', cell: ({ row }) => <span className="font-mono text-xs">{row.original.date}</span> },
  { accessorKey: 'time', header: 'Time', cell: ({ row }) => <span className="font-mono text-xs">{row.original.time} ({row.original.duration})</span> },
  {
    accessorKey: 'rating', header: 'Rating',
    cell: ({ row }) => row.original.rating ? (
      <div className="flex items-center gap-0.5">{Array.from({ length: 5 }).map((_, i) => <Star key={i} className={`h-3 w-3 ${i < row.original.rating! ? 'fill-yellow-500 text-yellow-500' : 'text-muted-foreground'}`} />)}</div>
    ) : <span className="text-xs text-muted-foreground">—</span>,
  },
  { accessorKey: 'status', header: 'Status', cell: ({ row }) => <Badge variant={statusVariant[row.original.status]}>{row.original.status}</Badge> },
  {
    id: 'actions', header: '', cell: () => (
      <DropdownMenu>
        <DropdownMenuTrigger asChild><Button variant="ghost" size="icon" className="h-8 w-8"><MoreHorizontal className="h-4 w-4" /></Button></DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          <DropdownMenuItem><Eye className="mr-2 h-4 w-4" />View Details</DropdownMenuItem>
          <DropdownMenuItem><Pencil className="mr-2 h-4 w-4" />Reschedule</DropdownMenuItem>
          <DropdownMenuItem><Video className="mr-2 h-4 w-4" />Join Meeting</DropdownMenuItem>
          <DropdownMenuItem><FileText className="mr-2 h-4 w-4" />Add Feedback</DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    ),
  },
]

export default function InterviewsPage() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div><h1 className="text-2xl font-bold tracking-tight">Interviews</h1><p className="text-muted-foreground">Schedule and track all interview rounds with feedback and scorecards.</p></div>
        <Button asChild><Link to="/recruitment/interviews/schedule"><Plus className="mr-2 h-4 w-4" />Schedule Interview</Link></Button>
      </div>
      <DataTable columns={columns} data={interviews} filterColumn="candidate" filterPlaceholder="Search interviews..." />
    </div>
  )
}
