import { useState, useEffect } from 'react'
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
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu'
import { TutorPortalLayout } from '@/components/layout/tutor-portal-layout'
import { toast } from 'sonner'

interface TutorCourse {
  id: string; title: string; status: 'published'|'draft'|'review'; students: number;
  rating?: number; revenue: number; lessons: number; price: number; thumb: string; updated: string;
}

const STATUS = {
  published: { label: 'Published', cls: 'bg-green-500/15 text-green-700 dark:text-green-400 border-green-500/30' },
  draft: { label: 'Draft', cls: 'bg-amber-500/15 text-amber-700 dark:text-amber-400 border-amber-500/30' },
  review: { label: 'In review', cls: 'bg-blue-500/15 text-blue-700 dark:text-blue-400 border-blue-500/30' },
}

export default function TutorCoursesPage() {
  const [search, setSearch] = useState('')
  const [tab, setTab] = useState('all')
  const [courses, setCourses] = useState<TutorCourse[]>([])

  useEffect(() => {
    const fetchCourses = async () => {
      try {
        const response = await fetch(`${import.meta.env.VITE_TUTOR_API_URL})
        const data = await response.json()
        if (data.success) {
          const mapped = data.data.map((c: any) => ({
            id: c.courseID.toString(),
            title: c.courseTitle,
            status: c.isActive ? 'published' : 'draft',
            students: 0,
            revenue: 0,
            lessons: 0,
            price: c.price || 0,
            thumb: '#3b82f6',
            updated: 'Just now'
          }))
          setCourses(mapped)
        }
      } catch (error) {
        console.error('Error fetching courses:', error)
      }
    }
    fetchCourses()
  }, [])

  const duplicateCourse = async (id: string) => {
    try {
      const response = await fetch(`${import.meta.env.VITE_TUTOR_API_URL}