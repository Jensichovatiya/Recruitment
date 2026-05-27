import { ColumnDef } from '@tanstack/react-table'
import { DataTable } from '@/components/ui/data-table'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu'
import { Plus, MoreHorizontal, Eye, Pencil, Send, FileText, Download } from 'lucide-react'

type Offer = {
  id: string
  candidate: string
  position: string
  department: string
  salary: string
  joiningDate: string
  status: 'draft' | 'sent' | 'accepted' | 'declined' | 'negotiating' | 'withdrawn'
  expiresOn: string
  client?: string
  sentDate?: string
}

const statusVariant: Record<string, 'default' | 'success' | 'warning' | 'secondary' | 'destructive'> = {
  draft: 'secondary', sent: 'default', accepted: 'success', declined: 'destructive', negotiating: 'warning', withdrawn: 'secondary',
}

const offers: Offer[] = [
  { id: 'OFR-001', candidate: 'Sarah Chen', position: 'Senior React Developer', department: 'Engineering', salary: '$145,000', joiningDate: '2026-04-15', status: 'sent', expiresOn: '2026-03-31', sentDate: '2026-03-22' },
  { id: 'OFR-002', candidate: 'James Park', position: 'Financial Analyst', department: 'Finance', salary: '$88,000', joiningDate: '2026-04-01', status: 'accepted', expiresOn: '2026-03-25', sentDate: '2026-03-15' },
  { id: 'OFR-003', candidate: 'Priya Sharma', position: 'DevOps Engineer', department: 'Engineering', salary: '$135,000', joiningDate: '2026-05-01', status: 'negotiating', expiresOn: '2026-04-05', sentDate: '2026-03-20' },
  { id: 'OFR-004', candidate: 'Maria Gonzalez', position: 'Sales Director', department: 'Sales', salary: '$120,000 + 20% Commission', joiningDate: '2026-04-15', status: 'draft', expiresOn: '' },
  { id: 'OFR-005', candidate: 'Lisa Brown', position: 'Registered Nurse', department: 'Healthcare', salary: '$78,000', joiningDate: '2026-04-10', status: 'sent', expiresOn: '2026-03-30', sentDate: '2026-03-23', client: 'MediCare Plus' },
  { id: 'OFR-006', candidate: 'Kevin Brown', position: 'Senior React Developer', department: 'Engineering', salary: '$130,000', joiningDate: '2026-04-15', status: 'declined', expiresOn: '2026-03-20', sentDate: '2026-03-10' },
  { id: 'OFR-007', candidate: 'Diana Ross', position: 'Registered Nurse (ICU)', department: 'Healthcare', salary: '$82,000', joiningDate: '2026-04-20', status: 'withdrawn', expiresOn: '2026-03-28', client: 'MediCare Plus' },
]

const columns: ColumnDef<Offer>[] = [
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
  { accessorKey: 'department', header: 'Department' },
  { accessorKey: 'salary', header: 'Package', cell: ({ row }) => <span className="font-medium text-xs">{row.original.salary}</span> },
  { accessorKey: 'joiningDate', header: 'Joining Date', cell: ({ row }) => <span className="font-mono text-xs">{row.original.joiningDate}</span> },
  { accessorKey: 'client', header: 'Client', cell: ({ row }) => row.original.client ? <Badge variant="outline" className="text-xs">{row.original.client}</Badge> : <span className="text-xs text-muted-foreground">Internal</span> },
  { accessorKey: 'expiresOn', header: 'Expires', cell: ({ row }) => <span className="font-mono text-xs">{row.original.expiresOn || '—'}</span> },
  { accessorKey: 'status', header: 'Status', cell: ({ row }) => <Badge variant={statusVariant[row.original.status]}>{row.original.status}</Badge> },
  {
    id: 'actions', header: '', cell: () => (
      <DropdownMenu>
        <DropdownMenuTrigger asChild><Button variant="ghost" size="icon" className="h-8 w-8"><MoreHorizontal className="h-4 w-4" /></Button></DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          <DropdownMenuItem><Eye className="mr-2 h-4 w-4" />View</DropdownMenuItem>
          <DropdownMenuItem><Pencil className="mr-2 h-4 w-4" />Edit</DropdownMenuItem>
          <DropdownMenuItem><Send className="mr-2 h-4 w-4" />Send to Candidate</DropdownMenuItem>
          <DropdownMenuItem><FileText className="mr-2 h-4 w-4" />Generate Letter</DropdownMenuItem>
          <DropdownMenuItem><Download className="mr-2 h-4 w-4" />Download PDF</DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    ),
  },
]

export default function OffersPage() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div><h1 className="text-2xl font-bold tracking-tight">Offers</h1><p className="text-muted-foreground">Create, send, and track offer letters across all positions and clients.</p></div>
        <Button><Plus className="mr-2 h-4 w-4" />Create Offer</Button>
      </div>
      <DataTable columns={columns} data={offers} filterColumn="candidate" filterPlaceholder="Search offers..." />
    </div>
  )
}
