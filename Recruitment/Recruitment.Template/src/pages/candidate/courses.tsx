import { useState, useMemo } from 'react'
import { Link } from 'react-router-dom'
import {
  GraduationCap, Search, Star, Users, Clock, PlayCircle,
  Award, BookOpen, Filter, BarChart3,
} from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Progress } from '@/components/ui/progress'
import { CandidatePortalLayout } from '@/components/layout/candidate-portal-layout'

export interface Course {
  id: string; title: string; tutor: string; tutorAvatar?: string;
  category: string; level: 'Beginner'|'Intermediate'|'Advanced';
  rating: number; students: number; lessons: number; hours: number;
  price: number; thumbColor: string; cover?: string; tags: string[];
  enrolled?: boolean; progress?: number; certificateAvailable?: boolean;
}

export const COURSES: Course[] = [
  { id: 'c1', title: 'React.js — From Zero to Pro', tutor: 'Aman Sharma', category: 'Web Dev', level: 'Beginner', rating: 4.8, students: 12480, lessons: 86, hours: 28, price: 0, thumbColor: '#3b82f6', tags: ['React', 'JS', 'Hooks'], enrolled: true, progress: 64, certificateAvailable: true },
  { id: 'c2', title: 'Data Structures in Java', tutor: 'Pooja Rao', category: 'Programming', level: 'Intermediate', rating: 4.7, students: 8210, lessons: 72, hours: 35, price: 1499, thumbColor: '#8b5cf6', tags: ['DSA', 'Java'], enrolled: true, progress: 32, certificateAvailable: true },
  { id: 'c3', title: 'UI/UX Design Masterclass', tutor: 'Nisha Patel', category: 'Design', level: 'Beginner', rating: 4.9, students: 14750, lessons: 54, hours: 22, price: 999, thumbColor: '#ec4899', tags: ['Figma', 'UX'], certificateAvailable: true },
  { id: 'c4', title: 'System Design Foundations', tutor: 'Karthik V.', category: 'System Design', level: 'Advanced', rating: 4.8, students: 5440, lessons: 48, hours: 30, price: 2499, thumbColor: '#0ea5e9', tags: ['Scaling', 'Cache'], enrolled: true, progress: 12, certificateAvailable: true },
  { id: 'c5', title: 'Python for Data Science', tutor: 'Priya Iyer', category: 'Data', level: 'Beginner', rating: 4.6, students: 9920, lessons: 64, hours: 26, price: 1299, thumbColor: '#10b981', tags: ['Python', 'Pandas'], certificateAvailable: true },
  { id: 'c6', title: 'AWS Certified Practitioner', tutor: 'Rajesh M.', category: 'Cloud', level: 'Intermediate', rating: 4.7, students: 7330, lessons: 70, hours: 32, price: 1999, thumbColor: '#f59e0b', tags: ['AWS', 'Cloud'], certificateAvailable: true },
  { id: 'c7', title: 'Mastering SQL', tutor: 'Anil Kapoor', category: 'Data', level: 'Beginner', rating: 4.5, students: 11200, lessons: 40, hours: 18, price: 0, thumbColor: '#6366f1', tags: ['SQL', 'DB'], certificateAvailable: true },
  { id: 'c8', title: 'TypeScript Deep Dive', tutor: 'Sneha Nair', category: 'Web Dev', level: 'Intermediate', rating: 4.8, students: 6480, lessons: 52, hours: 24, price: 1499, thumbColor: '#14b8a6', tags: ['TS', 'JS'], certificateAvailable: true },
]

const LEVEL_COLOR = {
  Beginner: 'bg-green-500/15 text-green-700 dark:text-green-400 border-green-500/30',
  Intermediate: 'bg-amber-500/15 text-amber-700 dark:text-amber-400 border-amber-500/30',
  Advanced: 'bg-red-500/15 text-red-700 dark:text-red-400 border-red-500/30',
}

export default function CandidateCoursesPage() {
  const [search, setSearch] = useState('')
  const [cat, setCat] = useState('all')
  const [level, setLevel] = useState('all')
  const [tab, setTab] = useState('all')

  const categories = useMemo(() => ['all', ...new Set(COURSES.map(c => c.category))], [])

  const filtered = useMemo(() => COURSES.filter(c => {
    if (search && !c.title.toLowerCase().includes(search.toLowerCase()) && !c.tutor.toLowerCase().includes(search.toLowerCase())) return false
    if (cat !== 'all' && c.category !== cat) return false
    if (level !== 'all' && c.level !== level) return false
    if (tab === 'enrolled' && !c.enrolled) return false
    if (tab === 'free' && c.price !== 0) return false
    return true
  }), [search, cat, level, tab])

  return (
    <CandidatePortalLayout title="Courses" subtitle="Learn from top tutors. Earn verifiable certificates.">
      {/* Filters */}
      <Card className="mb-4">
        <CardContent className="p-4 flex flex-col md:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="h-3.5 w-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 text-muted-foreground" />
            <Input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search courses, tutors…" className="h-9 pl-8 text-xs" />
          </div>
          <Select value={cat} onValueChange={setCat}>
            <SelectTrigger className="w-[160px] h-9 text-xs"><SelectValue /></SelectTrigger>
            <SelectContent>
              {categories.map(c => <SelectItem key={c} value={c}>{c === 'all' ? 'All categories' : c}</SelectItem>)}
            </SelectContent>
          </Select>
          <Select value={level} onValueChange={setLevel}>
            <SelectTrigger className="w-[140px] h-9 text-xs"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All levels</SelectItem>
              <SelectItem value="Beginner">Beginner</SelectItem>
              <SelectItem value="Intermediate">Intermediate</SelectItem>
              <SelectItem value="Advanced">Advanced</SelectItem>
            </SelectContent>
          </Select>
        </CardContent>
      </Card>

      <Tabs value={tab} onValueChange={setTab} className="mb-4">
        <TabsList>
          <TabsTrigger value="all" className="text-xs">All</TabsTrigger>
          <TabsTrigger value="enrolled" className="text-xs">My courses</TabsTrigger>
          <TabsTrigger value="free" className="text-xs">Free</TabsTrigger>
        </TabsList>
      </Tabs>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {filtered.map((c) => (
          <Card key={c.id} className="overflow-hidden hover:border-primary/40 transition-colors group">
            <Link to={`/candidate/courses/${c.id}`}>
              <div
                className="aspect-video relative flex items-center justify-center"
                style={{ background: `linear-gradient(135deg, ${c.thumbColor}, ${c.thumbColor}aa)` }}
              >
                <PlayCircle className="h-12 w-12 text-white/90 group-hover:scale-110 transition-transform" />
                {c.certificateAvailable && (
                  <Badge className="absolute top-2 right-2 bg-white/95 text-zinc-900 text-[9px] hover:bg-white"><Award className="h-2.5 w-2.5 mr-1" />Certificate</Badge>
                )}
                {c.price === 0 && <Badge className="absolute top-2 left-2 bg-green-500 text-[9px] hover:bg-green-500">FREE</Badge>}
              </div>
            </Link>
            <CardContent className="p-3 space-y-2">
              <Badge variant="outline" className={`text-[9px] ${LEVEL_COLOR[c.level]}`}>{c.level}</Badge>
              <Link to={`/candidate/courses/${c.id}`}>
                <p className="text-sm font-semibold leading-tight line-clamp-2 hover:text-primary">{c.title}</p>
              </Link>
              <p className="text-[10px] text-muted-foreground">by {c.tutor}</p>
              <div className="flex items-center gap-2 text-[10px] text-muted-foreground">
                <span className="flex items-center gap-0.5"><Star className="h-3 w-3 fill-amber-400 text-amber-400" />{c.rating}</span>
                <span className="flex items-center gap-0.5"><Users className="h-3 w-3" />{c.students.toLocaleString()}</span>
                <span className="flex items-center gap-0.5"><Clock className="h-3 w-3" />{c.hours}h</span>
              </div>
              {c.enrolled && c.progress !== undefined ? (
                <div className="space-y-1">
                  <Progress value={c.progress} className="h-1" />
                  <Button size="sm" variant="outline" className="w-full h-7 text-xs" asChild>
                    <Link to={`/candidate/courses/${c.id}/learn`}>Continue ({c.progress}%)</Link>
                  </Button>
                </div>
              ) : (
                <div className="flex items-center justify-between pt-1">
                  <span className="text-sm font-bold">{c.price === 0 ? 'Free' : `₹${c.price}`}</span>
                  <Button size="sm" className="h-7 text-xs" asChild>
                    <Link to={`/candidate/courses/${c.id}`}>View</Link>
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>
        ))}
      </div>

      {filtered.length === 0 && (
        <div className="text-center py-12">
          <Filter className="h-12 w-12 text-muted-foreground/30 mx-auto mb-3" />
          <p className="text-sm text-muted-foreground">No courses match your filters</p>
        </div>
      )}
    </CandidatePortalLayout>
  )
}
