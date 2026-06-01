import { useMemo, useState, useEffect } from 'react'
import {
  Plus, Search, BookOpen, Pencil, Trash2, MoreVertical,
  Clock, BarChart3, Filter, X, Award,
} from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription } from '@/components/ui/sheet'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import { TutorPortalLayout } from '@/components/layout/tutor-portal-layout'
import { toast } from 'sonner'
import { cn } from '@/lib/utils'

export interface MockTest {
  testID: number
  title: string
  category: string
  difficulty: string
  questionsCount: number
  durationMinutes: number
  questionsData: string
  isActive: boolean
}

interface Question {
  id: string
  text: string
  type: 'MCQ' | 'True/False'
  options: string[]
  correct: number
}

const DIFF_COLOR: { [key: string]: string } = {
  Easy: 'bg-green-500/15 text-green-700 dark:text-green-400 border-green-500/30',
  Medium: 'bg-amber-500/15 text-amber-700 dark:text-amber-400 border-amber-500/30',
  Hard: 'bg-red-500/15 text-red-700 dark:text-red-400 border-red-500/30',
}

export default function TutorMockTestsPage() {
  const [tests, setTests] = useState<MockTest[]>([])
  const [tab, setTab] = useState('all')
  const [search, setSearch] = useState('')
  const [editing, setEditing] = useState<MockTest | null>(null)
  const [creating, setCreating] = useState(false)

  useEffect(() => {
    fetchTests()
  }, [])

  const fetchTests = async () => {
    try {
      const response = await fetch(`${import.meta.env.VITE_TUTOR_API_URL})
      const data = await response.json()
      if (data.success) {
        setTests(data.data)
      }
    } catch (error) {
      console.error('Error fetching tests:', error)
      toast.error('Failed to fetch tests')
    }
  }

  const filtered = useMemo(() => tests.filter(t => {
    if (tab !== 'all' && t.difficulty !== tab) return false
    if (search && !t.title.toLowerCase().includes(search.toLowerCase())) return false
    return true
  }), [tests, tab, search])

  const handleDelete = async (id: number) => {
    try {
      const response = await fetch(`${import.meta.env.VITE_TUTOR_API_URL}