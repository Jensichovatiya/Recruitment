import { useEffect, useMemo, useRef, useState } from 'react'
import {
  Plus, Search, Megaphone, Pencil, Trash2, MoreVertical,
  Calendar, Pause, Play, Filter, Zap, Package, Sun, Sparkles,
  TrendingUp, Users, Eye,
} from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Switch } from '@/components/ui/switch'
import { Separator } from '@/components/ui/separator'
import { Textarea } from '@/components/ui/textarea'
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription } from '@/components/ui/sheet'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu'
import { DatePicker } from '@/components/ui/date-picker'
import { TutorPortalLayout } from '@/components/layout/tutor-portal-layout'
import { toast } from 'sonner'
import { cn } from '@/lib/utils'

type PromoType = 'flash' | 'bundle' | 'seasonal' | 'new-student'
type PromoStatus = 'scheduled' | 'live' | 'paused' | 'ended'

interface Promotion {
  id: string
  name: string
  description: string
  type: PromoType
  discountType: 'percent' | 'flat'
  discountValue: number
  courseIds: string[]
  startsAt: string
  endsAt: string
  bannerColor: string
  status: PromoStatus
  views: number
  conversions: number
}




const TYPE_META: Record<PromoType, { label: string; icon: React.ComponentType<{ className?: string }>; desc: string }> = {
  flash: { label: 'Flash sale', icon: Zap, desc: 'Short-window deep discount' },
  bundle: { label: 'Bundle deal', icon: Package, desc: 'Buy multiple courses together' },
  seasonal: { label: 'Seasonal', icon: Sun, desc: 'Holiday or season-themed offer' },
  'new-student': { label: 'New student', icon: Sparkles, desc: 'First-time learner discount' },
}

const STATUS_STYLE: Record<PromoStatus, string> = {
  live: 'bg-green-500/15 text-green-700 dark:text-green-400 border-green-500/30',
  scheduled: 'bg-blue-500/15 text-blue-700 dark:text-blue-400 border-blue-500/30',
  paused: 'bg-amber-500/15 text-amber-700 dark:text-amber-400 border-amber-500/30',
  ended: 'bg-muted text-muted-foreground border-border',
}

export default function TutorPromotionsPage() {
  const [promos, setPromos] = useState<Promotion[]>([])
  const [courseOptions, setCourseOptions] = useState<{ id: string; title: string }[]>([])
  const [tab, setTab] = useState('all')
  const [search, setSearch] = useState('')
  const [editing, setEditing] = useState<Promotion | null>(null)
  const [creating, setCreating] = useState(false)

  useEffect(() => {
    const fetchPromos = async () => {
      try {
        const response = await fetch(`${import.meta.env.VITE_TUTOR_API_URL})
        const data = await response.json()
        if (data.success && data.data) {
          const mapped = data.data.map((p: any) => {
            let type: PromoType = 'flash'
            const dbType = (p.promotionType || '').toLowerCase()
            if (dbType.includes('flash')) type = 'flash'
            else if (dbType.includes('bundle')) type = 'bundle'
            else if (dbType.includes('seasonal')) type = 'seasonal'
            else if (dbType.includes('student')) type = 'new-student'

            return {
              id: `pr${p.promotionID}`,
              name: p.promotionName || 'Untitled Promotion',
              description: p.description || '',
              type: type,
              discountType: p.discountType === 'Percentage' ? 'percent' : 'flat',
              discountValue: p.discountValue || 0,
              courseIds: p.courseIDs ? p.courseIDs.split(',') : [],
              startsAt: p.startDate ? p.startDate.slice(0, 10) : '',
              endsAt: p.endDate ? p.endDate.slice(0, 10) : '',
              bannerColor: p.bannerColor || '#3b82f6',
              status: (p.isActive ? 'live' : 'paused') as PromoStatus,
              views: p.views || p.Views || 0,
              conversions: p.conversions || p.Conversions || 0
            }
          })
          setPromos(mapped)
        }
      } catch (error) {
        console.error('Error fetching promos:', error)
      }
    }

    const fetchCourses = async () => {
      try {
        const response = await fetch(`${import.meta.env.VITE_TUTOR_API_URL})
        const data = await response.json()
        if (data.success) {
          const mapped = data.data.map((c: any) => ({
            id: c.courseID.toString(),
            title: c.courseTitle
          }))
          setCourseOptions(mapped)
        }
      } catch (error) {
        console.error('Error fetching courses:', error)
      }
    }

    fetchPromos()
    fetchCourses()
  }, [])

  const filtered = useMemo(() => promos.filter(p => {
    if (tab !== 'all' && p.status !== tab) return false
    if (search && !p.name.toLowerCase().includes(search.toLowerCase()) && !p.description.toLowerCase().includes(search.toLowerCase())) return false
    return true
  }), [promos, tab, search])

  const stats = useMemo(() => {
    const live = promos.filter(p => p.status === 'live')
    const totalViews = promos.reduce((s, p) => s + p.views, 0)
    const totalConversions = promos.reduce((s, p) => s + p.conversions, 0)
    const conversionRate = totalViews > 0 ? ((totalConversions / totalViews) * 100).toFixed(1) : '0.0'
    return { live: live.length, totalConversions, conversionRate }
  }, [promos])

  const handleSave = (p: Promotion) => {
    setPromos(prev => {
      const exists = prev.some(x => x.id === p.id)
      return exists ? prev.map(x => x.id === p.id ? p : x) : [p, ...prev]
    })
    toast.success(editing ? `Promotion "${p.name}" updated` : `Promotion "${p.name}" created`)
    setEditing(null)
    setCreating(false)
  }

  const handleEdit = async (id: string) => {
    const promoId = parseInt(id.replace('pr', ''))
    try {
      const response = await fetch(`${import.meta.env.VITE_TUTOR_API_URL}