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

export interface Course {
  id: string; title: string; tutor: string; tutorAvatar?: string;
  category: string; level: 'Beginner' | 'Intermediate' | 'Advanced';
  rating: number; students: number; lessons: number; hours: number;
  price: number; isPaid?: boolean; thumbColor: string; cover?: string; tags: string[];
  enrolled?: boolean; progress?: number; certificateAvailable?: boolean;
  curriculumData?: string;
  language?: string;
  description?: string;
  shortDescription?: string;
  coverImage?: string;
  whatYoullLearn?: string[];
  requirements?: string[];
  tutorBio?: string;
  reviews?: { name: string; rating: number; text: string; date: string }[];
  qa?: { question: string; answer: string; user: string; date: string }[];
}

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
  const [courses, setCourses] = useState<Course[]>([])

  useEffect(() => {
    fetch(`${import.meta.env.VITE_CANDIDATE_API_URL}/api/Course/GetActiveCourses`)
      .then(res => res.json())
      .then(resData => {
        if (resData.success) {
          setCourses(resData.data)
        }
      })
      .catch(err => console.error("Error fetching courses:", err))
  }, [])

  const categories = useMemo(() => {
    const cats = courses.map(c => c.category || 'General').map(c => c.trim()).filter(Boolean)
    return ['all', ...new Set(cats)]
  }, [courses])

  const filtered = useMemo(() => courses.filter(c => {
    if (search && !c.title.toLowerCase().includes(search.toLowerCase()) && !c.tutor.toLowerCase().includes(search.toLowerCase())) return false
    if (cat !== 'all' && c.category !== cat) return false
    if (level !== 'all' && c.level !== level) return false
    if (tab === 'enrolled' && !c.enrolled) return false
    if (tab === 'free' && c.isPaid) return false
    return true
  }), [search, cat, level, tab, courses])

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
                className="aspect-video relative flex items-center justify-center overflow-hidden bg-muted"
                style={{ background: !c.coverImage ? `linear-gradient(135deg, ${c.thumbColor || '#3b82f6'}, ${(c.thumbColor || '#3b82f6')}aa)` : 'none' }}
              >
                {c.coverImage ? (
                  <img 
                    src={c.coverImage.startsWith('http') ? c.coverImage : `${import.meta.env.VITE_TUTOR_API_URL}${c.coverImage}`} 
                    alt={c.title}
                    className="absolute inset-0 w-full h-full object-cover transition-transform group-hover:scale-105"
                  />
                ) : (
                  <PlayCircle className="h-12 w-12 text-white/90 group-hover:scale-110 transition-transform" />
                )}
                {c.coverImage && <div className="absolute inset-0 bg-black/20 group-hover:bg-black/10 transition-colors" />}
                {c.coverImage && <PlayCircle className="h-12 w-12 text-white/90 absolute group-hover:scale-110 transition-transform z-10" />}
                {c.certificateAvailable && (
                  <Badge className="absolute top-2 right-2 bg-white/95 text-zinc-900 text-[9px] hover:bg-white z-10"><Award className="h-2.5 w-2.5 mr-1" />Certificate</Badge>
                )}
                {(!c.isPaid || !c.price || c.price == 0) && <Badge className="absolute top-2 left-2 bg-green-500 text-[9px] hover:bg-green-500 z-10">FREE</Badge>}
              </div>
            </Link>
            <CardContent className="p-3 space-y-2">
              <Badge variant="outline" className={`text-[9px] ${LEVEL_COLOR[c.level] || ''}`}>{c.level}</Badge>
              <Link to={`/candidate/courses/${c.id}`}>
                <p className="text-sm font-semibold leading-tight line-clamp-2 hover:text-primary">{c.title}</p>
              </Link>
              {c.shortDescription && (
                <p className="text-[10px] text-muted-foreground line-clamp-2">{c.shortDescription}</p>
              )}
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
                  <span className="text-sm font-bold">
                    {(!c.isPaid || !c.price || c.price == 0) 
                      ? "Free" 
                      : `₹${Number(c.price).toLocaleString('en-IN')}`}
                  </span>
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

