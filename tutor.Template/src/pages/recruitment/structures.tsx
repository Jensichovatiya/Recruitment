import { useState } from 'react'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Input } from '@/components/ui/input'
import { Separator } from '@/components/ui/separator'
import { ScrollArea } from '@/components/ui/scroll-area'
import {
  Plus, Minus, RotateCcw, Share2, LayoutGrid, List, Search,
  ChevronDown, ChevronRight, Users, Mail, Building2,
  Briefcase, ZoomIn, ZoomOut,
} from 'lucide-react'
import { cn } from '@/lib/utils'

/* ══════════════════════════════════════════════════════════════════════════
   ORG DATA
   ══════════════════════════════════════════════════════════════════════════ */

interface OrgNode {
  id: string
  title: string
  name?: string
  email?: string
  color: string
  employeeCount?: number
  children?: OrgNode[]
}

const ORG_DATA: OrgNode = {
  id: '1', title: 'Chief Executive Officer', name: 'Rajesh Kumar', email: 'rajesh@tracket.io', color: '#f59e0b',
  children: [
    {
      id: '2', title: 'Project Manager', color: '#10b981', employeeCount: 4,
      children: [
        { id: '5', title: 'Illustrator', color: '#3b82f6', employeeCount: 2 },
        { id: '6', title: 'UI Designer', color: '#8b5cf6', employeeCount: 2 },
      ],
    },
    {
      id: '3', title: 'Finance', name: 'Diana Anne', email: 'diana@tracket.io', color: '#f97316',
      children: [
        { id: '7', title: 'Accountant', color: '#6366f1', employeeCount: 1 },
        { id: '8', title: 'Payroll', color: '#ec4899', employeeCount: 1 },
      ],
    },
    {
      id: '4', title: 'Engineering', name: 'Rahul Mehta', email: 'rahul@tracket.io', color: '#06b6d4',
      children: [
        { id: '9', title: 'Frontend', color: '#3b82f6', employeeCount: 3 },
        { id: '10', title: 'Backend', color: '#10b981', employeeCount: 4 },
        { id: '11', title: 'DevOps', color: '#f59e0b', employeeCount: 2 },
      ],
    },
  ],
}

/* ══════════════════════════════════════════════════════════════════════════
   ORG CHART NODE (visual tree)
   ══════════════════════════════════════════════════════════════════════════ */

function OrgChartNode({ node, zoom }: { node: OrgNode; zoom: number }) {
  const [expanded, setExpanded] = useState(true)
  const hasChildren = node.children && node.children.length > 0
  const fontSize = Math.max(10, 12 * zoom)

  return (
    <div className="flex flex-col items-center">
      {/* Node card */}
      <div className="relative group" style={{ transform: `scale(${zoom})`, transformOrigin: 'top center' }}>
        <div className="rounded-lg border-2 bg-background shadow-sm px-4 py-3 min-w-[160px] max-w-[200px] cursor-pointer hover:shadow-md transition-shadow"
          style={{ borderColor: node.color }}>
          {/* Top color bar */}
          <div className="absolute top-0 left-0 right-0 h-1 rounded-t-md" style={{ backgroundColor: node.color }} />

          <p className="text-xs font-bold mt-1" style={{ fontSize }}>{node.title}</p>

          {node.name ? (
            <div className="flex items-center gap-2 mt-2">
              <Avatar className="h-8 w-8 border" style={{ borderColor: node.color }}>
                <AvatarFallback className="text-[10px] font-bold" style={{ backgroundColor: `${node.color}20`, color: node.color }}>
                  {node.name.split(' ').map((n) => n[0]).join('')}
                </AvatarFallback>
              </Avatar>
              <div>
                <p className="text-xs font-semibold">{node.name}</p>
                <p className="text-[9px] text-muted-foreground">{node.email}</p>
              </div>
            </div>
          ) : node.employeeCount !== undefined ? (
            <div className="flex items-center gap-2 mt-2">
              <div className="h-8 w-8 rounded-full flex items-center justify-center" style={{ backgroundColor: `${node.color}20` }}>
                <Briefcase className="h-4 w-4" style={{ color: node.color }} />
              </div>
              <span className="text-xs font-medium">{node.employeeCount} Employees</span>
            </div>
          ) : null}
        </div>

        {/* Expand/collapse toggle */}
        {hasChildren && (
          <button onClick={() => setExpanded(!expanded)}
            className="absolute -bottom-3 left-1/2 -translate-x-1/2 h-6 w-6 rounded-full border-2 bg-background flex items-center justify-center z-10 hover:bg-muted transition-colors"
            style={{ borderColor: node.color }}>
            {expanded ? <Minus className="h-3 w-3" style={{ color: node.color }} /> : <Plus className="h-3 w-3" style={{ color: node.color }} />}
          </button>
        )}
      </div>

      {/* Connector lines + children */}
      {hasChildren && expanded && (
        <div className="flex flex-col items-center">
          {/* Vertical line down */}
          <div className="w-px h-8" style={{ backgroundColor: `${node.color}40` }} />

          {/* Horizontal line + children */}
          <div className="relative flex items-start">
            {/* Horizontal connector bar */}
            {node.children!.length > 1 && (
              <div className="absolute top-0 h-px" style={{
                backgroundColor: `${node.color}40`,
                left: '50%',
                right: '50%',
                transform: `translateX(-${(node.children!.length - 1) * 50}%)`,
                width: `${(node.children!.length - 1) * 100}%`,
                marginLeft: `-${(node.children!.length - 1) * 50}%`,
              }} />
            )}

            <div className="flex gap-8 items-start">
              {node.children!.map((child) => (
                <div key={child.id} className="flex flex-col items-center">
                  {/* Vertical line to child */}
                  <div className="w-px h-6" style={{ backgroundColor: `${node.color}40` }} />
                  <OrgChartNode node={child} zoom={zoom} />
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

/* ══════════════════════════════════════════════════════════════════════════
   LIST VIEW NODE
   ══════════════════════════════════════════════════════════════════════════ */

function ListNode({ node, depth }: { node: OrgNode; depth: number }) {
  const [expanded, setExpanded] = useState(true)
  const hasChildren = node.children && node.children.length > 0

  return (
    <div>
      <div className={cn('flex items-center gap-3 py-2.5 px-3 rounded-md hover:bg-muted/50 transition-colors cursor-pointer group')}
        style={{ paddingLeft: `${depth * 24 + 12}px` }}
        onClick={() => hasChildren && setExpanded(!expanded)}>
        {/* Expand toggle */}
        {hasChildren ? (
          <button className="shrink-0">
            {expanded ? <ChevronDown className="h-4 w-4 text-muted-foreground" /> : <ChevronRight className="h-4 w-4 text-muted-foreground" />}
          </button>
        ) : <span className="w-4" />}

        {/* Color dot */}
        <div className="h-2.5 w-2.5 rounded-full shrink-0" style={{ backgroundColor: node.color }} />

        {/* Avatar or icon */}
        {node.name ? (
          <Avatar size="sm" className="border" style={{ borderColor: node.color }}>
            <AvatarFallback className="text-[9px] font-bold" style={{ backgroundColor: `${node.color}15`, color: node.color }}>
              {node.name.split(' ').map((n) => n[0]).join('')}
            </AvatarFallback>
          </Avatar>
        ) : (
          <div className="h-8 w-8 rounded-full flex items-center justify-center shrink-0" style={{ backgroundColor: `${node.color}15` }}>
            <Briefcase className="h-3.5 w-3.5" style={{ color: node.color }} />
          </div>
        )}

        {/* Info */}
        <div className="flex-1 min-w-0">
          <p className="text-sm font-medium">{node.title}</p>
          {node.name && <p className="text-[10px] text-muted-foreground">{node.name} · {node.email}</p>}
          {node.employeeCount !== undefined && <p className="text-[10px] text-muted-foreground">{node.employeeCount} Employees</p>}
        </div>

        {/* Badges */}
        {hasChildren && (
          <Badge variant="outline" className="text-[9px] shrink-0">{node.children!.length} sub-units</Badge>
        )}
        {node.employeeCount !== undefined && (
          <Badge className="text-[9px] shrink-0" style={{ backgroundColor: `${node.color}20`, color: node.color }}>{node.employeeCount}</Badge>
        )}
      </div>

      {/* Children */}
      {hasChildren && expanded && (
        <div>
          {node.children!.map((child) => <ListNode key={child.id} node={child} depth={depth + 1} />)}
        </div>
      )}
    </div>
  )
}

/* ══════════════════════════════════════════════════════════════════════════
   MAIN PAGE
   ══════════════════════════════════════════════════════════════════════════ */

export default function StructuresPage() {
  const [view, setView] = useState<'chart' | 'list'>('chart')
  const [zoom, setZoom] = useState(1)
  const [search, setSearch] = useState('')

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Organization Structure</h1>
          <p className="text-sm text-muted-foreground">View and manage your company hierarchy</p>
        </div>
        <div className="flex items-center gap-2">
          <div className="relative">
            <Search className="absolute left-2.5 top-2 h-3.5 w-3.5 text-muted-foreground" />
            <Input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search..." className="h-8 text-xs pl-8 w-[160px]" />
          </div>
          <Button variant="outline" size="sm"><Plus className="mr-2 h-3.5 w-3.5" />Add Unit</Button>
        </div>
      </div>

      {/* Toolbar */}
      <div className="flex items-center justify-between border rounded-lg px-4 py-2.5 bg-card">
        <div className="flex items-center gap-2">
          <Button variant="ghost" size="icon-sm" onClick={() => setZoom(1)} title="Reset"><RotateCcw className="h-4 w-4" /></Button>
          <Button variant="ghost" size="icon-sm" title="Share"><Share2 className="h-4 w-4" /></Button>
          <Separator orientation="vertical" className="h-5 mx-1" />
          <span className="text-xs text-muted-foreground">Reset Change</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-xs font-medium text-muted-foreground">{Math.round(zoom * 100)}%</span>
          <Button variant="outline" size="icon-sm" onClick={() => setZoom((z) => Math.max(0.5, z - 0.1))}><ZoomOut className="h-4 w-4" /></Button>
          <Button variant="outline" size="icon-sm" onClick={() => setZoom((z) => Math.min(1.5, z + 0.1))}><ZoomIn className="h-4 w-4" /></Button>
          <Separator orientation="vertical" className="h-5 mx-1" />
          <div className="flex rounded-md border">
            <button onClick={() => setView('chart')} className={cn('p-1.5 transition-colors', view === 'chart' ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:bg-muted')}><LayoutGrid className="h-4 w-4" /></button>
            <button onClick={() => setView('list')} className={cn('p-1.5 transition-colors', view === 'list' ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:bg-muted')}><List className="h-4 w-4" /></button>
          </div>
        </div>
      </div>

      {/* Content */}
      {view === 'chart' ? (
        /* ── Chart View ── */
        <Card>
          <CardContent className="p-0">
            <ScrollArea className="w-full">
              <div className="min-w-[900px] p-8 flex justify-center" style={{ minHeight: '500px', background: 'radial-gradient(circle, hsl(var(--muted)/0.3) 1px, transparent 1px)', backgroundSize: '20px 20px' }}>
                <OrgChartNode node={ORG_DATA} zoom={zoom} />
              </div>
            </ScrollArea>
          </CardContent>
        </Card>
      ) : (
        /* ── List View ── */
        <Card>
          <CardContent className="p-2">
            <ListNode node={ORG_DATA} depth={0} />
          </CardContent>
        </Card>
      )}
    </div>
  )
}
