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
        const response = await fetch(`${import.meta.env.VITE_TUTOR_API_URL}/api/Promotion/GetAll`)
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
        const response = await fetch(`${import.meta.env.VITE_TUTOR_API_URL}/api/Course/GetActiveCourses`)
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
      const response = await fetch(`${import.meta.env.VITE_TUTOR_API_URL}/api/Promotion/GetById/${promoId}`)
      const data = await response.json()
      if (data.success) {
        const p = data.data
        let type: PromoType = 'flash'
        const dbType = p.promotionType?.toLowerCase() || ''
        if (dbType.includes('flash')) type = 'flash'
        else if (dbType.includes('bundle')) type = 'bundle'
        else if (dbType.includes('seasonal')) type = 'seasonal'
        else if (dbType.includes('student')) type = 'new-student'

        const mapped: Promotion = {
          id: `pr${p.promotionID}`,
          name: p.promotionName,
          description: p.description || '',
          type: type,
          discountType: p.discountType === 'Percentage' ? 'percent' : 'flat',
          discountValue: p.discountValue,
          courseIds: p.courseIDs ? p.courseIDs.split(',') : [],
          startsAt: p.startDate ? p.startDate.slice(0, 10) : '',
          endsAt: p.endDate ? p.endDate.slice(0, 10) : '',
          bannerColor: p.bannerColor || '#3b82f6',
          status: p.status?.toLowerCase() || 'live',
          views: p.views,
          conversions: p.conversions
        }
        setEditing(mapped)
      } else {
        toast.error(data.message || 'Failed to fetch promotion details')
      }
    } catch (error) {
      console.error('Error fetching promotion:', error)
      toast.error('Error fetching promotion details')
    }
  }

  const handleDelete = async (id: string) => {
    const promoId = parseInt(id.replace('pr', ''))
    try {
      const response = await fetch(`${import.meta.env.VITE_TUTOR_API_URL}/api/Promotion/Delete/${promoId}`, {
        method: 'DELETE'
      })
      const data = await response.json()
      if (data.success) {
        setPromos(prev => prev.filter(p => p.id !== id))
        toast.success('Promotion deleted')
      } else {
        toast.error(data.message || 'Failed to delete promotion')
      }
    } catch (error) {
      console.error('Error deleting promotion:', error)
      toast.error('Error deleting promotion')
    }
  }

  const handleToggle = async (id: string) => {
    const promo = promos.find(p => p.id === id)
    if (!promo) return

    const newStatus = promo.status === 'live' ? 'paused' : 'live'
    const promoId = parseInt(id.replace('pr', ''))

    const request = {
      promotionID: promoId,
      promotionName: promo.name,
      description: promo.description,
      promotionType: promo.type,
      discountType: promo.discountType === 'percent' ? 'Percentage' : 'Fixed',
      discountValue: promo.discountValue,
      courseIDs: promo.courseIds.length > 0 ? promo.courseIds.join(',') : null,
      startDate: promo.startsAt,
      endDate: promo.endsAt,
      bannerColor: promo.bannerColor,
      isActive: newStatus === 'live',
      user: 'System'
    }

    try {
      const response = await fetch(`${import.meta.env.VITE_TUTOR_API_URL}/api/Promotion/AddEdit`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(request)
      })
      const data = await response.json()
      if (data.success) {
        setPromos(prev => prev.map(p => p.id === id ? { ...p, status: newStatus as PromoStatus } : p))
        toast.success(`Promotion ${newStatus === 'live' ? 'resumed' : 'paused'}`)
      } else {
        toast.error(data.message || 'Failed to update promotion')
      }
    } catch (error) {
      console.error('Error updating promotion:', error)
      toast.error('Error updating promotion')
    }
  }

  return (
    <TutorPortalLayout
      title="Promotions"
      subtitle="Banner campaigns, flash sales, and bundle offers"
      actions={
        <Button size="sm" onClick={() => setCreating(true)}>
          <Plus className="mr-1.5 h-3.5 w-3.5" />New promotion
        </Button>
      }
    >
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-5">
        <StatCard label="Live now" value={stats.live} icon={<Megaphone className="h-4 w-4" />} />
        <StatCard label="Conversions" value={stats.totalConversions.toLocaleString()} icon={<TrendingUp className="h-4 w-4" />} />
        <StatCard label="Conv. rate" value={`${stats.conversionRate}%`} icon={<Users className="h-4 w-4" />} />
      </div>

      <Tabs value={tab} onValueChange={setTab} className="mb-4">
        <TabsList>
          <TabsTrigger value="all" className="text-xs">All ({promos.length})</TabsTrigger>
          <TabsTrigger value="live" className="text-xs">Live ({promos.filter(p => p.status === 'live').length})</TabsTrigger>
          <TabsTrigger value="scheduled" className="text-xs">Scheduled ({promos.filter(p => p.status === 'scheduled').length})</TabsTrigger>
          <TabsTrigger value="paused" className="text-xs">Paused ({promos.filter(p => p.status === 'paused').length})</TabsTrigger>
          <TabsTrigger value="ended" className="text-xs">Ended ({promos.filter(p => p.status === 'ended').length})</TabsTrigger>
        </TabsList>
      </Tabs>

      <Card className="mb-4">
        <CardContent className="p-3">
          <div className="relative">
            <Search className="h-3.5 w-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 text-muted-foreground" />
            <Input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search by name or description…" className="h-9 pl-8 text-xs" />
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
        {filtered.map(p => {
          const TypeIcon = TYPE_META[p.type].icon
          const convRate = p.views > 0 ? ((p.conversions / p.views) * 100).toFixed(1) : '0.0'
          return (
            <Card key={p.id} className="overflow-hidden hover:border-primary/40 transition-colors">
              <div
                className="h-20 flex items-center justify-between px-5 text-white relative"
                style={{ background: `linear-gradient(135deg, ${p.bannerColor}, ${p.bannerColor}cc)` }}
              >
                <div className="flex items-center gap-3">
                  <TypeIcon className="h-7 w-7 opacity-90" />
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider opacity-90">{TYPE_META[p.type].label}</p>
                    <p className="text-lg font-bold leading-tight">
                      {p.discountType === 'percent' ? `${p.discountValue}% OFF` : `₹${p.discountValue} OFF`}
                    </p>
                  </div>
                </div>
                <Badge variant="outline" className={cn('text-[10px] bg-white/95 border-transparent', STATUS_STYLE[p.status].split(' ').filter(s => !s.startsWith('bg-')).join(' '))}>
                  {p.status}
                </Badge>
              </div>
              <CardContent className="p-4">
                <div className="flex items-start justify-between gap-2 mb-2">
                  <div className="flex-1 min-w-0">
                    <h3 className="text-sm font-semibold truncate">{p.name}</h3>
                    <p className="text-xs text-muted-foreground line-clamp-2 mt-0.5">{p.description}</p>
                  </div>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button size="icon-sm" variant="ghost"><MoreVertical className="h-4 w-4" /></Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem className="text-xs" onClick={() => handleEdit(p.id)}>
                        <Pencil className="h-3.5 w-3.5 mr-2" />Edit
                      </DropdownMenuItem>
                      {p.status === 'live' || p.status === 'paused' ? (
                        <DropdownMenuItem className="text-xs" onClick={() => handleToggle(p.id)}>
                          {p.status === 'live'
                            ? <><Pause className="h-3.5 w-3.5 mr-2" />Pause</>
                            : <><Play className="h-3.5 w-3.5 mr-2" />Resume</>}
                        </DropdownMenuItem>
                      ) : null}
                      <DropdownMenuItem className="text-xs text-destructive" onClick={() => handleDelete(p.id)}>
                        <Trash2 className="h-3.5 w-3.5 mr-2" />Delete
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
                <div className="flex items-center gap-4 text-[10px] text-muted-foreground mb-3">
                  <span className="flex items-center gap-1"><Calendar className="h-3 w-3" />{p.startsAt} → {p.endsAt}</span>
                  <span>{p.courseIds.length === 0 ? 'All courses' : `${p.courseIds.length} course${p.courseIds.length === 1 ? '' : 's'}`}</span>
                </div>
                <Separator className="mb-3" />
                <div className="grid grid-cols-3 gap-2 text-center">
                  <div>
                    <p className="text-[10px] text-muted-foreground flex items-center justify-center gap-1"><Eye className="h-3 w-3" />Views</p>
                    <p className="text-sm font-semibold">{p.views.toLocaleString()}</p>
                  </div>
                  <div>
                    <p className="text-[10px] text-muted-foreground flex items-center justify-center gap-1"><Users className="h-3 w-3" />Conv.</p>
                    <p className="text-sm font-semibold">{p.conversions.toLocaleString()}</p>
                  </div>
                  <div>
                    <p className="text-[10px] text-muted-foreground flex items-center justify-center gap-1"><TrendingUp className="h-3 w-3" />Rate</p>
                    <p className="text-sm font-semibold">{convRate}%</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          )
        })}
      </div>
      {filtered.length === 0 && (
        <div className="text-center py-12">
          <Filter className="h-12 w-12 text-muted-foreground/30 mx-auto mb-3" />
          <p className="text-sm text-muted-foreground">No promotions match this filter</p>
          <Button size="sm" variant="outline" className="mt-3" onClick={() => setCreating(true)}>
            <Plus className="h-3.5 w-3.5 mr-1" />Launch your first campaign
          </Button>
        </div>
      )}

      <PromotionSheet
        key={editing?.id || 'new'}
        open={!!editing || creating}
        initial={editing || undefined}
        courseOptions={courseOptions}
        onClose={() => { setEditing(null); setCreating(false) }}
        onSave={handleSave}
      />
    </TutorPortalLayout>
  )
}

function StatCard({ label, value, icon }: { label: string; value: number | string; icon: React.ReactNode }) {
  return (
    <Card>
      <CardContent className="p-4 flex items-center gap-3">
        <div className="h-9 w-9 rounded-md bg-primary/10 text-primary flex items-center justify-center">{icon}</div>
        <div>
          <p className="text-[10px] text-muted-foreground uppercase tracking-wider">{label}</p>
          <p className="text-lg font-bold">{value}</p>
        </div>
      </CardContent>
    </Card>
  )
}

function PromotionSheet({ open, initial, courseOptions, onClose, onSave }: {
  open: boolean
  initial?: Promotion
  courseOptions: { id: string; title: string }[]
  onClose: () => void
  onSave: (p: Promotion) => void
}) {
  const today = new Date().toISOString().slice(0, 10)
  const blank: Promotion = {
    id: `pr${Date.now()}`,
    name: '',
    description: '',
    type: 'flash',
    discountType: 'percent',
    discountValue: 20,
    courseIds: [],
    startsAt: today,
    endsAt: '',
    bannerColor: '#3b82f6',
    status: 'scheduled',
    views: 0,
    conversions: 0,
  }
  const [form, setForm] = useState<Promotion>(initial || blank)

  const lastKeyRef = useRef<string>('')
  const currentKey = open ? (initial?.id || 'new') : 'closed'
  if (lastKeyRef.current !== currentKey) {
    lastKeyRef.current = currentKey
    if (open) setForm(initial || blank)
  }

  if (!open) return null

  const isEdit = !!initial
  const u = (p: Partial<Promotion>) => setForm(prev => ({ ...prev, ...p }))

  const validate = (): string | null => {
    if (!form.name.trim()) return 'Promotion name is required'
    if (form.name.length > 60) return 'Name must be 60 chars or less'
    if (form.discountValue <= 0) return 'Discount must be greater than 0'
    if (form.discountType === 'percent' && form.discountValue > 100) return 'Percentage cannot exceed 100'
    if (form.type === 'bundle' && form.courseIds.length < 2) return 'Bundle deals need at least 2 courses'
    if (!form.startsAt) return 'Start date is required'
    if (!form.endsAt) return 'End date is required'
    if (form.endsAt < form.startsAt) return 'End date must be after start date'
    return null
  }

  const handleSubmit = async () => {
    const err = validate()
    if (err) { toast.error(err); return }
    
    // Map to API model
    const request = {
      promotionID: initial?.id ? parseInt(initial.id.replace('pr', '')) : 0,
      promotionName: form.name.trim(),
      description: form.description,
      promotionType: form.type === 'flash' ? 'FlashSale' : 
                     form.type === 'bundle' ? 'BundleDeal' : 
                     form.type === 'seasonal' ? 'Seasonal' : 'NewStudent',
      discountType: form.discountType === 'percent' ? 'Percentage' : 'Flat',
      discountValue: form.discountValue,
      courseIDs: form.courseIds.length > 0 ? form.courseIds.join(',') : null,
      startDate: form.startsAt,
      endDate: form.endsAt,
      bannerColor: form.bannerColor,
      isActive: form.status !== 'paused',
      user: 'System'
    }

    try {
      const response = await fetch(`${import.meta.env.VITE_TUTOR_API_URL}/api/Promotion/AddEdit`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(request)
      })
      const data = await response.json()
      if (data.success) {
        onSave({ ...form, id: `pr${data.data}`, name: form.name.trim() })
      } else {
        toast.error(data.message || 'Failed to save promotion')
      }
    } catch (error) {
      console.error('Error saving promotion:', error)
      toast.error('Error saving promotion')
    }
  }

  const toggleCourse = (id: string) => {
    u({ courseIds: form.courseIds.includes(id) ? form.courseIds.filter(x => x !== id) : [...form.courseIds, id] })
  }

  const BANNER_COLORS = ['#ef4444', '#f59e0b', '#10b981', '#0ea5e9', '#3b82f6', '#8b5cf6', '#ec4899', '#14b8a6']
  const TypeIcon = TYPE_META[form.type].icon

  return (
    <Sheet open={open} onOpenChange={(o) => !o && onClose()}>
      <SheetContent side="right" className="w-[480px] sm:max-w-[480px] p-0 flex flex-col">
        <SheetHeader className="px-5 py-4 border-b shrink-0">
          <SheetTitle className="text-base">{isEdit ? 'Edit promotion' : 'New promotion'}</SheetTitle>
          <SheetDescription className="text-xs">
            Promotions show as banners on the course catalog and detail pages.
          </SheetDescription>
        </SheetHeader>

        <div className="flex-1 overflow-y-auto px-5 py-5 space-y-5">
          {/* Live preview banner */}
          <div className="space-y-1.5">
            <Label className="text-xs">Preview</Label>
            <div
              className="h-20 rounded-md flex items-center justify-between px-5 text-white"
              style={{ background: `linear-gradient(135deg, ${form.bannerColor}, ${form.bannerColor}cc)` }}
            >
              <div className="flex items-center gap-3">
                <TypeIcon className="h-7 w-7 opacity-90" />
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider opacity-90">{TYPE_META[form.type].label}</p>
                  <p className="text-lg font-bold leading-tight">
                    {form.discountType === 'percent' ? `${form.discountValue}% OFF` : `₹${form.discountValue} OFF`}
                  </p>
                </div>
              </div>
              <p className="text-xs font-medium text-right max-w-[140px] line-clamp-2 opacity-90">
                {form.name || 'Your promo name'}
              </p>
            </div>
          </div>

          <Separator />

          <div className="space-y-1.5">
            <Label className="text-xs">Name *</Label>
            <Input
              value={form.name}
              onChange={(e) => u({ name: e.target.value })}
              placeholder="e.g. May Flash Sale"
              className="h-9 text-xs"
              maxLength={60}
            />
          </div>

          <div className="space-y-1.5">
            <Label className="text-xs">Description</Label>
            <Textarea
              value={form.description}
              onChange={(e) => u({ description: e.target.value })}
              placeholder="What students will see in the banner subtitle"
              className="text-xs min-h-[60px]"
              maxLength={200}
            />
          </div>

          <div className="space-y-1.5">
            <Label className="text-xs">Type *</Label>
            <div className="grid grid-cols-2 gap-2">
              {(Object.keys(TYPE_META) as PromoType[]).map(t => {
                const Icon = TYPE_META[t].icon
                return (
                  <button
                    key={t}
                    type="button"
                    onClick={() => u({ type: t })}
                    className={cn('text-left p-3 rounded-md border text-xs transition-colors flex items-start gap-2',
                      form.type === t ? 'border-primary bg-primary/5' : 'hover:border-foreground/30')}
                  >
                    <Icon className="h-4 w-4 mt-0.5 shrink-0 text-muted-foreground" />
                    <div>
                      <p className="font-medium">{TYPE_META[t].label}</p>
                      <p className="text-[10px] text-muted-foreground">{TYPE_META[t].desc}</p>
                    </div>
                  </button>
                )
              })}
            </div>
          </div>

          <Separator />

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label className="text-xs">Discount type *</Label>
              <Select value={form.discountType} onValueChange={(v) => u({ discountType: v as 'percent' | 'flat' })}>
                <SelectTrigger className="h-9 text-xs"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="percent" className="text-xs">Percentage off</SelectItem>
                  <SelectItem value="flat" className="text-xs">Flat ₹ off</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs">Value *</Label>
              <div className="relative">
                <Input
                  type="number"
                  min={0}
                  max={form.discountType === 'percent' ? 100 : undefined}
                  value={form.discountValue}
                  onChange={(e) => u({ discountValue: Number(e.target.value) })}
                  className="h-9 text-xs pr-8"
                />
                <span className="absolute right-2.5 top-1/2 -translate-y-1/2 text-xs text-muted-foreground">
                  {form.discountType === 'percent' ? '%' : '₹'}
                </span>
              </div>
            </div>
          </div>

          <Separator />

          <div className="space-y-2">
            <Label className="text-xs">Courses</Label>
            <p className="text-[10px] text-muted-foreground">
              {form.type === 'bundle'
                ? 'Pick the courses included in the bundle (at least 2).'
                : 'Leave empty to apply to all your courses.'}
            </p>
            <div className="space-y-1 border rounded-md p-2 max-h-44 overflow-y-auto">
              {courseOptions.map(c => (
                <label key={c.id} className="flex items-center gap-2 px-2 py-1.5 rounded hover:bg-muted cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.courseIds.includes(c.id)}
                    onChange={() => toggleCourse(c.id)}
                    className="rounded"
                  />
                  <span className="text-xs">{c.title}</span>
                </label>
              ))}
            </div>
          </div>

          <Separator />

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label className="text-xs">Starts *</Label>
              <DatePicker
                value={form.startsAt ? new Date(form.startsAt) : undefined}
                onValueChange={(d) => u({ startsAt: d ? d.toISOString().slice(0, 10) : '' })}
                placeholder="Start date"
                className="h-9 text-xs"
              />
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs">Ends *</Label>
              <DatePicker
                value={form.endsAt ? new Date(form.endsAt) : undefined}
                onValueChange={(d) => u({ endsAt: d ? d.toISOString().slice(0, 10) : '' })}
                placeholder="End date"
                minDate={form.startsAt ? new Date(form.startsAt) : undefined}
                className="h-9 text-xs"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <Label className="text-xs">Banner color</Label>
            <div className="flex gap-2 flex-wrap">
              {BANNER_COLORS.map(c => (
                <button
                  key={c}
                  type="button"
                  onClick={() => u({ bannerColor: c })}
                  className={cn('h-8 w-8 rounded-md border-2 transition-all', form.bannerColor === c ? 'border-foreground scale-110' : 'border-transparent')}
                  style={{ backgroundColor: c }}
                  aria-label={`Banner color ${c}`}
                />
              ))}
            </div>
          </div>

          {isEdit && (
            <>
              <Separator />
              <div className="flex items-center justify-between">
                <div>
                  <Label className="text-xs">Live</Label>
                  <p className="text-[10px] text-muted-foreground">Pause to temporarily stop showing the banner.</p>
                </div>
                <Switch
                  checked={form.status === 'live'}
                  onCheckedChange={(v) => u({ status: v ? 'live' : 'paused' })}
                  disabled={form.status === 'ended' || form.status === 'scheduled'}
                />
              </div>
            </>
          )}
        </div>

        <div className="border-t px-5 py-3 flex gap-2 shrink-0">
          <Button variant="outline" className="flex-1" onClick={onClose}>Cancel</Button>
          <Button className="flex-1" onClick={handleSubmit}>{isEdit ? 'Save changes' : 'Launch promotion'}</Button>
        </div>
      </SheetContent>
    </Sheet>
  )
}
