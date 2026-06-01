import { ColumnDef } from '@tanstack/react-table'
import { DataTable } from '@/components/ui/data-table'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu'
import { Plus, MoreHorizontal, Eye, Pencil, Trash2, Briefcase } from 'lucide-react'
import { Link } from 'react-router-dom'

type Client = {
  id: string
  name: string
  contactPerson: string
  email: string
  industry: string
  type: 'direct-client' | 'staffing-agency' | 'consultancy' | 'msp-vendor'
  activeJobs: number
  totalPlacements: number
  revenue: string
  contractType: 'retainer' | 'contingency' | 'rpo' | 'project-based'
  status: 'active' | 'inactive' | 'prospect'
  location: string
}

const statusVariant: Record<string, 'success' | 'secondary' | 'warning'> = { active: 'success', inactive: 'secondary', prospect: 'warning' }
const typeVariant: Record<string, 'default' | 'secondary' | 'outline'> = { 'direct-client': 'default', 'staffing-agency': 'secondary', consultancy: 'outline', 'msp-vendor': 'secondary' }

const clients: Client[] = [
  { id: 'CLI-001', name: 'TechVentures Inc', contactPerson: 'Emily Chen', email: 'emily@techventures.com', industry: 'Technology', type: 'direct-client', activeJobs: 5, totalPlacements: 42, revenue: '$126,000', contractType: 'retainer', status: 'active', location: 'San Francisco, CA' },
  { id: 'CLI-002', name: 'MediCare Plus', contactPerson: 'Dr. Robert Kim', email: 'robert@medicare.com', industry: 'Healthcare', type: 'direct-client', activeJobs: 3, totalPlacements: 28, revenue: '$84,000', contractType: 'contingency', status: 'active', location: 'Houston, TX' },
  { id: 'CLI-003', name: 'GlobalHealth Ltd', contactPerson: 'Anna Lee', email: 'anna@globalhealth.com', industry: 'Healthcare', type: 'direct-client', activeJobs: 2, totalPlacements: 15, revenue: '$45,000', contractType: 'project-based', status: 'active', location: 'New York, NY' },
  { id: 'CLI-004', name: 'LogiTrack', contactPerson: 'Frank Green', email: 'frank@logitrack.com', industry: 'Logistics', type: 'direct-client', activeJobs: 2, totalPlacements: 22, revenue: '$44,000', contractType: 'contingency', status: 'active', location: 'Memphis, TN' },
  { id: 'CLI-005', name: 'StaffPro Agency', contactPerson: 'Monica Lewis', email: 'monica@staffpro.com', industry: 'Staffing', type: 'staffing-agency', activeJobs: 8, totalPlacements: 65, revenue: '$195,000', contractType: 'contingency', status: 'active', location: 'Chicago, IL' },
  { id: 'CLI-006', name: 'PeakConsult', contactPerson: 'Daniel White', email: 'daniel@peakconsult.com', industry: 'Consulting', type: 'consultancy', activeJobs: 4, totalPlacements: 30, revenue: '$120,000', contractType: 'rpo', status: 'active', location: 'Dallas, TX' },
  { id: 'CLI-007', name: 'MSP Solutions', contactPerson: 'Karen Black', email: 'karen@mspsolutions.com', industry: 'MSP', type: 'msp-vendor', activeJobs: 12, totalPlacements: 88, revenue: '$352,000', contractType: 'retainer', status: 'active', location: 'Remote' },
  { id: 'CLI-008', name: 'BuildWell Co', contactPerson: 'Lisa Brown', email: 'lisa@buildwell.com', industry: 'Construction', type: 'direct-client', activeJobs: 0, totalPlacements: 8, revenue: '$24,000', contractType: 'contingency', status: 'inactive', location: 'Phoenix, AZ' },
  { id: 'CLI-009', name: 'EduFirst Academy', contactPerson: 'Maria Torres', email: 'maria@edufirst.edu', industry: 'Education', type: 'direct-client', activeJobs: 0, totalPlacements: 0, revenue: '$0', contractType: 'contingency', status: 'prospect', location: 'Austin, TX' },
  { id: 'CLI-010', name: 'AutoDrive Ltd', contactPerson: 'Jake Monroe', email: 'jake@autodrive.com', industry: 'Automotive', type: 'direct-client', activeJobs: 1, totalPlacements: 12, revenue: '$36,000', contractType: 'project-based', status: 'active', location: 'Detroit, MI' },
]

const columns: ColumnDef<Client>[] = [
  { accessorKey: 'id', header: 'ID', cell: ({ row }) => <span className="font-mono text-xs">{row.original.id}</span> },
  {
    accessorKey: 'name', header: 'Client',
    cell: ({ row }) => (
      <div className="flex items-center gap-2">
        <Avatar className="h-7 w-7"><AvatarFallback className="text-xs">{row.original.name.split(' ').map(n => n[0]).join('').slice(0, 2)}</AvatarFallback></Avatar>
        <div><span className="font-medium">{row.original.name}</span><p className="text-xs text-muted-foreground">{row.original.industry} · {row.original.location}</p></div>
      </div>
    ),
  },
  { accessorKey: 'type', header: 'Type', cell: ({ row }) => <Badge variant={typeVariant[row.original.type]}>{row.original.type.replace('-', ' ')}</Badge> },
  { accessorKey: 'contractType', header: 'Contract', cell: ({ row }) => <Badge variant="outline">{row.original.contractType}</Badge> },
  { accessorKey: 'activeJobs', header: 'Active Jobs' },
  { accessorKey: 'totalPlacements', header: 'Placements' },
  { accessorKey: 'revenue', header: 'Revenue', cell: ({ row }) => <span className="font-medium">{row.original.revenue}</span> },
  { accessorKey: 'status', header: 'Status', cell: ({ row }) => <Badge variant={statusVariant[row.original.status]}>{row.original.status}</Badge> },
  {
    id: 'actions', header: '', cell: ({ row }) => (
      <DropdownMenu>
        <DropdownMenuTrigger asChild><Button variant="ghost" size="icon" className="h-8 w-8"><MoreHorizontal className="h-4 w-4" /></Button></DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          <DropdownMenuItem asChild><Link to={`/recruitment/clients/${row.original.id}`}><Eye className="mr-2 h-4 w-4" />View</Link></DropdownMenuItem>
          <DropdownMenuItem><Pencil className="mr-2 h-4 w-4" />Edit</DropdownMenuItem>
          <DropdownMenuItem><Briefcase className="mr-2 h-4 w-4" />Create Job</DropdownMenuItem>
          <DropdownMenuItem className="text-destructive"><Trash2 className="mr-2 h-4 w-4" />Delete</DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    ),
  },
]

export default function ClientsPage() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div><h1 className="text-2xl font-bold tracking-tight">Clients & Agencies</h1><p className="text-muted-foreground">Manage hiring clients, staffing agencies, consultancies, and MSP vendors.</p></div>
        <Button asChild><Link to="/recruitment/clients/new"><Plus className="mr-2 h-4 w-4" />Add Client</Link></Button>
      </div>
      <DataTable columns={columns} data={clients} filterColumn="name" filterPlaceholder="Search clients..." />
    </div>
  )
}
