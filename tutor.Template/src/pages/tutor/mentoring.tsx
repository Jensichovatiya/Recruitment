import { useMemo, useState, useEffect } from 'react'
import {
  Plus, Search, Calendar, Pencil, Trash2, MoreVertical,
  Clock, Filter, Video,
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
import { TutorPortalLayout } from '@/components/layout/tutor-portal-layout'
import { toast } from 'sonner'

export interface MentoringSession {
  sessionID: number
  tutorID: number
  topic: string
  expertise: string
  rate: number
  when: string
  duration: string
  type: string
  isActive: boolean
}

export default function TutorMentoringPage() {
  const [sessions, setSessions] = useState<MentoringSession[]>([])
  const [tab, setTab] = useState('all')
  const [search, setSearch] = useState('')
  const [editing, setEditing] = useState<MentoringSession | null>(null)
  const [creating, setCreating] = useState(false)

  useEffect(() => {
    fetchSessions()
  }, [])

  const fetchSessions = async () => {
    try {
      const response = await fetch(`${import.meta.env.VITE_TUTOR_API_URL})
      const data = await response.json()
      if (data.success) {
        setSessions(data.data)
      }
    } catch (error) {
      console.error('Error fetching sessions:', error)
      toast.error('Failed to fetch sessions')
    }
  }

  const filtered = useMemo(() => sessions.filter(s => {
    if (tab !== 'all' && s.type !== tab) return false
    if (search && !s.topic.toLowerCase().includes(search.toLowerCase())) return false
    return true
  }), [sessions, tab, search])

  const handleDelete = async (id: number) => {
    try {
      const response = await fetch(`${import.meta.env.VITE_TUTOR_API_URL}