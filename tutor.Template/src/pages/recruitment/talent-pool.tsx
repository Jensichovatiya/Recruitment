import { ColumnDef } from '@tanstack/react-table'
import { DataTable } from '@/components/ui/data-table'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu'
import { Plus, MoreHorizontal, Eye, Mail, UserPlus, Briefcase } from 'lucide-react'
import { Link } from 'react-router-dom'

type TalentProfile = {
  id: string
  name: string
  email: string
  title: string
  skills: string[]
  experience: string
  location: string
  source: string
  pool: string
  lastContact: string
  status: 'active' | 'engaged' | 'passive' | 'unavailable'
}

const statusVariant: Record<string, 'success' | 'default' | 'secondary' | 'warning'> = {
  active: 'success', engaged: 'default', passive: 'secondary', unavailable: 'warning',
}

const talent: TalentProfile[] = [
  { id: 'TLP-001', name: 'Jordan Lee', email: 'jordan@email.com', title: 'Full Stack Developer', skills: ['React', 'Node.js', 'Python'], experience: '6 years', location: 'San Francisco, CA', source: 'LinkedIn', pool: 'Engineering', lastContact: '2026-03-15', status: 'active' },
  { id: 'TLP-002', name: 'Amy Chang', email: 'amy.c@email.com', title: 'Product Designer', skills: ['Figma', 'UX Research', 'Design Systems'], experience: '5 years', location: 'Remote', source: 'Portfolio', pool: 'Design', lastContact: '2026-03-10', status: 'engaged' },
  { id: 'TLP-003', name: 'Robert Taylor', email: 'rob.t@email.com', title: 'Warehouse Manager', skills: ['Logistics', 'SAP', 'Team Lead'], experience: '8 years', location: 'Dallas, TX', source: 'Referral', pool: 'Operations', lastContact: '2026-02-28', status: 'passive' },
  { id: 'TLP-004', name: 'Diana Ross', email: 'diana.r@email.com', title: 'Registered Nurse (ICU)', skills: ['Critical Care', 'ACLS', 'BLS'], experience: '10 years', location: 'Houston, TX', source: 'Agency', pool: 'Healthcare', lastContact: '2026-03-20', status: 'active' },
  { id: 'TLP-005', name: 'Sam Patel', email: 'sam.p@email.com', title: 'Accountant (CPA)', skills: ['Financial Reporting', 'Tax', 'QuickBooks'], experience: '4 years', location: 'New York, NY', source: 'Job Board', pool: 'Finance', lastContact: '2026-03-05', status: 'passive' },
  { id: 'TLP-006', name: 'Maria Gonzalez', email: 'maria.g@email.com', title: 'Sales Director', skills: ['B2B Sales', 'CRM', 'Team Management'], experience: '12 years', location: 'Chicago, IL', source: 'LinkedIn', pool: 'Sales', lastContact: '2026-03-18', status: 'engaged' },
  { id: 'TLP-007', name: 'Kevin O\'Brien', email: 'kevin.o@email.com', title: 'DevOps Engineer', skills: ['AWS', 'Kubernetes', 'Terraform'], experience: '5 years', location: 'Remote', source: 'Conference', pool: 'Engineering', lastContact: '2026-03-12', status: 'active' },
  { id: 'TLP-008', name: 'Linda Zhang', email: 'linda.z@email.com', title: 'Legal Counsel', skills: ['Corporate Law', 'Compliance', 'Contracts'], experience: '7 years', location: 'Los Angeles, CA', source: 'Referral', pool: 'Legal', lastContact: '2026-02-20', status: 'unavailable' },
]

const columns: ColumnDef<TalentProfile>[] = [
  {
    accessorKey: 'name', header: 'Talent',
    cell: ({ row }) => (
      <div className="flex items-center gap-2">
        <Avatar className="h-7 w-7"><AvatarFallback className="text-xs">{row.original.name.split(' ').map(n => n[0]).join('')}</AvatarFallback></Avatar>
        <div><span className="font-medium">{row.original.name}</span><p className="text-xs text-muted-foreground">{row.original.title}</p></div>
      </div>
    ),
  },
  { accessorKey: 'skills', header: 'Skills', cell: ({ row }) => <div className="flex gap-1 flex-wrap">{row.original.skills.slice(0, 2).map(s => <Badge key={s} variant="outline" className="text-[10px]">{s}</Badge>)}{row.original.skills.length > 2 && <Badge variant="secondary" className="text-[10px]">+{row.original.skills.length - 2}</Badge>}</div> },
  { accessorKey: 'experience', header: 'Experience' },
  { accessorKey: 'location', header: 'Location', cell: ({ row }) => <span className="text-muted-foreground text-xs">{row.original.location}</span> },
  { accessorKey: 'pool', header: 'Pool', cell: ({ row }) => <Badge variant="secondary">{row.original.pool}</Badge> },
  { accessorKey: 'source', header: 'Source' },
  { accessorKey: 'lastContact', header: 'Last Contact', cell: ({ row }) => <span className="font-mono text-xs">{row.original.lastContact}</span> },
  { accessorKey: 'status', header: 'Status', cell: ({ row }) => <Badge variant={statusVariant[row.original.status]}>{row.original.status}</Badge> },
  {
    id: 'actions', header: '', cell: () => (
      <DropdownMenu>
        <DropdownMenuTrigger asChild><Button variant="ghost" size="icon" className="h-8 w-8"><MoreHorizontal className="h-4 w-4" /></Button></DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          <DropdownMenuItem><Eye className="mr-2 h-4 w-4" />View Profile</DropdownMenuItem>
          <DropdownMenuItem><Mail className="mr-2 h-4 w-4" />Send Email</DropdownMenuItem>
          <DropdownMenuItem><Briefcase className="mr-2 h-4 w-4" />Match to Job</DropdownMenuItem>
          <DropdownMenuItem><UserPlus className="mr-2 h-4 w-4" />Convert to Candidate</DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    ),
  },
]

export default function TalentPoolPage() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div><h1 className="text-2xl font-bold tracking-tight">Talent Pool</h1><p className="text-muted-foreground">Nurture and track passive candidates across industry pools and sourcing channels.</p></div>
        <Button asChild><Link to="/recruitment/talent-pool/new"><Plus className="mr-2 h-4 w-4" />Add to Pool</Link></Button>
      </div>
      <DataTable columns={columns} data={talent} filterColumn="name" filterPlaceholder="Search talent..." />
    </div>
  )
}
