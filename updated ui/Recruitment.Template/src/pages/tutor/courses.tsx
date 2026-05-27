import { useState } from 'react'
import { Link } from 'react-router-dom'
import {
  Plus, Search, MoreVertical, Eye, Pencil, Trash2, Copy,
  Users, Star, DollarSign, PlayCircle, Filter, Clock,
} from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu'
import { TutorPortalLayout } from '@/components/layout/tutor-portal-layout'

interface TutorCourse {
  id: string; title: string; status: 'published'|'draft'|'review'; students: number;
  rating?: number; revenue: number; lessons: number; price: number; thumb: string; updated: string;
}

const COURSES: TutorCourse[] = [
  { id: 'c1', title: 'React.js — From Zero to Pro', status: 'published', students: 1248, rating: 4.8, revenue: 218400, lessons: 86, price: 0, thumb: '#3b82f6', updated: '2d ago' },
  { id: 'c8', title: 'TypeScript Deep Dive', status: 'published', students: 648, rating: 4.8, revenue: 97200, lessons: 52, price: 1499, thumb: '#14b8a6', updated: '1w ago' },
  { id: 'c4', title: 'System Design Foundations', status: 'published', students: 252, rating: 4.7, revenue: 62500, lessons: 48, price: 2499, thumb: '#0ea5e9', updated: '2w ago' },
  { id: 'd1', title: 'Next.js Server Components Masterclass', status: 'draft', students: 0, revenue: 0, lessons: 12, price: 1799, thumb: '#8b5cf6', updated: '3h ago' },
  { id: 'r1', title: 'Advanced TypeScript Patterns', status: 'review', students: 0, revenue: 0, lessons: 28, price: 1999, thumb: '#ec4899', updated: '1d ago' },
]

const STATUS = {
  published: { label: 'Published', cls: 'bg-green-500/15 text-green-700 dark:text-green-400 border-green-500/30' },
  draft: { label: 'Draft', cls: 'bg-amber-500/15 text-amber-700 dark:text-amber-400 border-amber-500/30' },
  review: { label: 'In review', cls: 'bg-blue-500/15 text-blue-700 dark:text-blue-400 border-blue-500/30' },
}

export default function TutorCoursesPage() {
  const [search, setSearch] = useState('')
  const [tab, setTab] = useState('all')

  const filtered = COURSES.filter(c => {
    if (search && !c.title.toLowerCase().includes(search.toLowerCase())) return false
    if (tab !== 'all' && c.status !== tab) return false
    return true
  })

  return (
    <TutorPortalLayout
      title="My Courses"
      subtitle={`${COURSES.length} courses · ${COURSES.reduce((s, c) => s + c.students, 0).toLocaleString()} students`}
      actions={<Button asChild size="sm"><Link to="/tutor/courses/new"><Plus className="mr-1.5 h-3.5 w-3.5" />New course</Link></Button>}
    >
      <Tabs value={tab} onValueChange={setTab} className="mb-4">
        <TabsList>
          <TabsTrigger value="all" className="text-xs">All ({COURSES.length})</TabsTrigger>
          <TabsTrigger value="published" className="text-xs">Published ({COURSES.filter(c => c.status === 'published').length})</TabsTrigger>
          <TabsTrigger value="draft" className="text-xs">Draft ({COURSES.filter(c => c.status === 'draft').length})</TabsTrigger>
          <TabsTrigger value="review" className="text-xs">In review ({COURSES.filter(c => c.status === 'review').length})</TabsTrigger>
        </TabsList>
      </Tabs>

      <Card className="mb-4">
        <CardContent className="p-3">
          <div className="relative">
            <Search className="h-3.5 w-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 text-muted-foreground" />
            <Input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search courses…" className="h-9 pl-8 text-xs" />
          </div>
        </CardContent>
      </Card>

      <div className="space-y-3">
        {filtered.map((c) => (
          <Card key={c.id} className="hover:border-primary/40 transition-colors">
            <CardContent className="p-4 flex items-center gap-4">
              <div
                className="h-16 w-24 rounded-md flex items-center justify-center text-white shrink-0"
                style={{ background: `linear-gradient(135deg, ${c.thumb}, ${c.thumb}aa)` }}
              >
                <PlayCircle className="h-6 w-6" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <Link to={`/tutor/courses/${c.id}/edit`} className="text-sm font-semibold hover:text-primary">{c.title}</Link>
                  <Badge variant="outline" className={`text-[10px] ${STATUS[c.status].cls}`}>{STATUS[c.status].label}</Badge>
                </div>
                <div className="flex items-center gap-4 mt-1.5 text-[10px] text-muted-foreground">
                  <span className="flex items-center gap-1"><Users className="h-3 w-3" />{c.students} students</span>
                  {c.rating && <span className="flex items-center gap-1"><Star className="h-3 w-3 fill-amber-400 text-amber-400" />{c.rating}</span>}
                  <span className="flex items-center gap-1"><DollarSign className="h-3 w-3" />₹{c.revenue.toLocaleString()}</span>
                  <span>{c.lessons} lessons</span>
                  <span className="flex items-center gap-1"><Clock className="h-3 w-3" />Updated {c.updated}</span>
                </div>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <Button asChild variant="outline" size="sm" className="h-7 text-xs">
                  <Link to={`/tutor/courses/${c.id}/edit`}><Pencil className="h-3 w-3 mr-1" />Edit</Link>
                </Button>
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button size="icon-sm" variant="ghost"><MoreVertical className="h-4 w-4" /></Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <DropdownMenuItem asChild className="text-xs">
                      <Link to={`/candidate/courses/${c.id}`} target="_blank" rel="noopener noreferrer">
                        <Eye className="h-3.5 w-3.5 mr-2" />Preview
                      </Link>
                    </DropdownMenuItem>
                    <DropdownMenuItem className="text-xs"><Copy className="h-3.5 w-3.5 mr-2" />Duplicate</DropdownMenuItem>
                    <DropdownMenuItem className="text-xs text-destructive"><Trash2 className="h-3.5 w-3.5 mr-2" />Delete</DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
            </CardContent>
          </Card>
        ))}
        {filtered.length === 0 && (
          <div className="text-center py-12">
            <Filter className="h-12 w-12 text-muted-foreground/30 mx-auto mb-3" />
            <p className="text-sm text-muted-foreground">No courses match</p>
          </div>
        )}
      </div>
    </TutorPortalLayout>
  )
}
