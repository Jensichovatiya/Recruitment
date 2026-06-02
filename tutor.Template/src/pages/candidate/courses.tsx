import { useState, useMemo, useEffect } from 'react'
import { Link } from 'react-router-dom'
import {
  Search, Star, Users, Clock, PlayCircle,
  Award, Filter,
} from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Progress } from '@/components/ui/progress'
import { CandidatePortalLayout } from '@/components/layout/candidate-portal-layout'
import { API_BASE_URL } from '@/lib/config'

export const COURSES: any[] = [];

export interface Course {
  id: string;
  courseID?: number;
  title: string;
  tutor: string;
  tutorAvatar?: string;
  category: string;
  level: 'Beginner'|'Intermediate'|'Advanced';
  rating: number;
  students: number;
  lessons: number;
  hours: number;
  price: number;
  thumbColor: string;
  cover?: string;
  tags: string[];
  enrolled?: boolean;
  progress?: number;
  certificateAvailable?: boolean;
}

const LEVEL_COLOR = {
  Beginner: 'bg-green-500/15 text-green-700 dark:text-green-400 border-green-500/30',
  Intermediate: 'bg-amber-500/15 text-amber-700 dark:text-amber-400 border-amber-500/30',
  Advanced: 'bg-red-500/15 text-red-700 dark:text-red-400 border-red-500/30',
}

export default function CandidateCoursesPage() {
  const [courses, setCourses] = useState<Course[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [cat, setCat] = useState('all')
  const [level, setLevel] = useState('all')
  const [tab, setTab] = useState('all')

  useEffect(() => {
    fetch(`${API_BASE_URL}/api/Course/GetActiveCourses`)
      .then((res) => res.json())
      .then((res) => {
        if (res.success && res.data) {
          // Map DB Course structure to UI structure using REAL data only
          const mapped = res.data.map((c: any) => {
            // Calculate real rating
            let rating = 0;
            if (c.reviews && Array.isArray(c.reviews) && c.reviews.length > 0) {
              const sum = c.reviews.reduce((acc: number, r: any) => acc + (r.rating || 0), 0);
              rating = Number((sum / c.reviews.length).toFixed(1));
            }
            
            // Real price logic
            let finalPrice = 0;
            if (c.isPaid) {
              const basePrice = c.price || 0;
              const discount = c.discount || 0;
              finalPrice = basePrice - Math.round(basePrice * discount / 100);
            }

            return {
              id: String(c.courseID || c.id),
              title: c.title,
              tutor: c.createdBy || c.tutorName || c.tutor || 'System Tutor',
              category: c.category || 'General',
              level: c.level || 'Beginner',
              rating: rating,
              students: 0, // No real student enrollment data yet, so real count is 0
              lessons: c.curriculumData ? JSON.parse(c.curriculumData).reduce((acc: number, sec: any) => acc + (sec.lessons?.length || 0), 0) : 0,
              hours: c.curriculumData ? JSON.parse(c.curriculumData).length : 0, // Rough estimate based on sections if no hours
              price: finalPrice,
              thumbColor: c.color || '#3b82f6',
              tags: c.tags ? c.tags.split(',') : [],
              enrolled: false, // Since this is a public listing
              progress: 0,
              certificateAvailable: true // Assumed true if published, or could check c.settings
            }
          })
          setCourses(mapped)
        }
      })
      .catch((err) => console.error('Error fetching courses:', err))
      .finally(() => setLoading(false))
  }, [])

  const categories = useMemo(() => ['all', ...new Set(courses.map(c => c.category))], [courses])

  const filtered = useMemo(() => courses.filter(c => {
    if (search && !c.title.toLowerCase().includes(search.toLowerCase()) && !c.tutor.toLowerCase().includes(search.toLowerCase())) return false
    if (cat !== 'all' && c.category !== cat) return false
    if (level !== 'all' && c.level !== level) return false
    if (tab === 'enrolled' && !c.enrolled) return false
    if (tab === 'free' && c.price !== 0) return false
    return true
  }), [courses, search, cat, level, tab])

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

      {loading ? (
        <div className="text-center py-12 text-sm text-muted-foreground">Loading courses...</div>
      ) : (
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
                <Badge variant="outline" className={`text-[9px] ${LEVEL_COLOR[c.level] || LEVEL_COLOR.Beginner}`}>{c.level}</Badge>
                <Link to={`/candidate/courses/${c.id}`}>
                  <p className="text-sm font-semibold leading-tight line-clamp-2 hover:text-primary">{c.title}</p>
                </Link>
                <p className="text-[10px] text-muted-foreground">by {c.tutor}</p>
                <div className="flex items-center gap-2 text-[10px] text-muted-foreground">
                  <span className="flex items-center gap-0.5"><Star className="h-3 w-3 fill-amber-400 text-amber-400" />{c.rating}</span>
                  <span className="flex items-center gap-0.5"><Users className="h-3 w-3" />{c.students.toLocaleString()}</span>
                  <span className="flex items-center gap-0.5"><Clock className="h-3 w-3" />{c.hours}h</span>
                </div>
                {c.enrolled && c.progress !== undefined && c.progress > 0 ? (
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
      )}

      {!loading && filtered.length === 0 && (
        <div className="text-center py-12">
          <Filter className="h-12 w-12 text-muted-foreground/30 mx-auto mb-3" />
          <p className="text-sm text-muted-foreground">No courses match your filters</p>
        </div>
      )}
    </CandidatePortalLayout>
  )
}
