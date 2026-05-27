import { useMemo, useRef, useState, useEffect } from 'react'
import {
  Plus, Search, Tag, Pencil, Trash2, Copy, MoreVertical,
  Percent, IndianRupee, Users, Calendar, Pause, Play, Filter,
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
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription } from '@/components/ui/sheet'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu'
import { DatePicker } from '@/components/ui/date-picker'
import { TutorPortalLayout } from '@/components/layout/tutor-portal-layout'
import { toast } from 'sonner'
import { cn } from '@/lib/utils'

export interface Coupon {
  id: string
  code: string
  description: string
  discountType: 'percent' | 'flat'
  discountValue: number
  scope: 'all' | 'specific'
  courseIds: string[]
  maxUses: number | null
  maxUsesPerUser: number | null
  minOrderValue: number
  startsAt: string
  expiresAt: string
  status: 'active' | 'paused' | 'expired'
  uses: number
}



const STATUS_STYLE = {
  active: 'bg-green-500/15 text-green-700 dark:text-green-400 border-green-500/30',
  paused: 'bg-amber-500/15 text-amber-700 dark:text-amber-400 border-amber-500/30',
  expired: 'bg-muted text-muted-foreground border-border',
}

export default function TutorCouponsPage() {
  const [coupons, setCoupons] = useState<Coupon[]>([])
  const [tab, setTab] = useState('all')
  const [search, setSearch] = useState('')
  const [editing, setEditing] = useState<Coupon | null>(null)
  const [creating, setCreating] = useState(false)
  const [courseOptions, setCourseOptions] = useState<{ id: string; title: string }[]>([])

  useEffect(() => {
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
    fetchCourses()
  }, [])

  useEffect(() => {
    const fetchCoupons = async () => {
      try {
        const response = await fetch(`${import.meta.env.VITE_TUTOR_API_URL}/api/Coupon/GetAll`)
        const data = await response.json()
        if (data.success) {
          const mapped = data.data.map((c: any) => ({
            id: `cp${c.couponID}`,
            code: c.couponCode,
            description: c.description || '',
            discountType: c.discountType === 'Percentage' ? 'percent' : 'flat',
            discountValue: c.discountValue,
            scope: c.courseID ? 'specific' : 'all',
            courseIds: c.courseID ? [c.courseID.toString()] : [],
            maxUses: c.maxTotalUses,
            maxUsesPerUser: c.maxUsesPerUser,
            minOrderValue: c.minOrderValue || 0,
            startsAt: c.startDate ? c.startDate.slice(0, 10) : '',
            expiresAt: c.expiryDate ? c.expiryDate.slice(0, 10) : '',
            status: c.isActive ? 'active' : 'paused',
            uses: 0
          }))
          setCoupons(mapped)
        }
      } catch (error) {
        console.error('Error fetching coupons:', error)
      }
    }
    fetchCoupons()
  }, [])

  const filtered = useMemo(() => coupons.filter(c => {
    if (tab !== 'all' && c.status !== tab) return false
    if (search && !c.code.toLowerCase().includes(search.toLowerCase()) && !c.description.toLowerCase().includes(search.toLowerCase())) return false
    return true
  }), [coupons, tab, search])

  const stats = useMemo(() => ({
    active: coupons.filter(c => c.status === 'active').length,
    totalRedemptions: coupons.reduce((s, c) => s + c.uses, 0),
    avgDiscount: Math.round(coupons.reduce((s, c) => s + (c.discountType === 'percent' ? c.discountValue : 0), 0) / Math.max(1, coupons.filter(c => c.discountType === 'percent').length)),
  }), [coupons])

  const handleSave = (c: Coupon) => {
    setCoupons(prev => {
      const exists = prev.some(p => p.id === c.id)
      return exists ? prev.map(p => p.id === c.id ? c : p) : [c, ...prev]
    })
    toast.success(editing ? `Coupon ${c.code} updated` : `Coupon ${c.code} created`)
    setEditing(null)
    setCreating(false)
  }

  const handleDelete = async (id: string) => {
    try {
      const response = await fetch(`${import.meta.env.VITE_TUTOR_API_URL}/api/Coupon/Action`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ couponID: parseInt(id.replace('cp', '')), actionType: 'Delete' })
      })
      const data = await response.json()
      if (data.success) {
        setCoupons(prev => prev.filter(c => c.id !== id))
        toast.success('Coupon deleted')
      } else {
        toast.error(data.message || 'Failed to delete coupon')
      }
    } catch (error) {
      console.error('Error deleting coupon:', error)
      toast.error('Error deleting coupon')
    }
  }

  const handleEditClick = async (id: string) => {
    try {
      const response = await fetch(`${import.meta.env.VITE_TUTOR_API_URL}/api/Coupon/GetById/${id.replace('cp', '')}`)
      const data = await response.json()
      if (data.success) {
        const c = data.data
        const mapped: Coupon = {
          id: `cp${c.couponID}`,
          code: c.couponCode,
          description: c.description || '',
          discountType: c.discountType === 'Percentage' ? 'percent' : 'flat',
          discountValue: c.discountValue,
          scope: c.courseID ? 'specific' : 'all',
          courseIds: c.courseID ? [c.courseID.toString()] : [],
          maxUses: c.maxTotalUses,
          maxUsesPerUser: c.maxUsesPerUser,
          minOrderValue: c.minOrderValue || 0,
          startsAt: c.startDate ? c.startDate.slice(0, 10) : '',
          expiresAt: c.expiryDate ? c.expiryDate.slice(0, 10) : '',
          status: c.isActive ? 'active' : 'paused',
          uses: 0
        }
        setEditing(mapped)
      } else {
        toast.error(data.message || 'Failed to fetch coupon details')
      }
    } catch (error) {
      console.error('Error fetching coupon details:', error)
      toast.error('Error fetching coupon details')
    }
  }

  const handleToggle = async (id: string) => {
    try {
      const response = await fetch(`${import.meta.env.VITE_TUTOR_API_URL}/api/Coupon/Action`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ couponID: parseInt(id.replace('cp', '')), actionType: 'ToggleStatus' })
      })
      const data = await response.json()
      if (data.success) {
        setCoupons(prev => prev.map(c => c.id === id
          ? { ...c, status: c.status === 'active' ? 'paused' : 'active' }
          : c))
        toast.success('Status updated')
      } else {
        toast.error(data.message || 'Failed to update status')
      }
    } catch (error) {
      console.error('Error updating status:', error)
      toast.error('Error updating status')
    }
  }

  const handleDuplicate = async (c: Coupon) => {
    try {
      const response = await fetch(`${import.meta.env.VITE_TUTOR_API_URL}/api/Coupon/Action`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ couponID: parseInt(c.id.replace('cp', '')), actionType: 'Duplicate' })
      })
      const data = await response.json()
      if (data.success) {
        const copy: Coupon = { ...c, id: `cp${data.data}`, code: `${c.code}_COPY`, uses: 0, status: 'paused' }
        setCoupons(prev => [copy, ...prev])
        toast.success(`Duplicated as ${copy.code}`)
      } else {
        toast.error(data.message || 'Failed to duplicate coupon')
      }
    } catch (error) {
      console.error('Error duplicating coupon:', error)
      toast.error('Error duplicating coupon')
    }
  }

  return (
    <TutorPortalLayout
      title="Coupons"
      subtitle="Promo codes students apply at checkout"
      actions={
        <Button size="sm" onClick={() => setCreating(true)}>
          <Plus className="mr-1.5 h-3.5 w-3.5" />New coupon
        </Button>
      }
    >
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-5">
        <StatCard label="Active coupons" value={stats.active} icon={<Tag className="h-4 w-4" />} />
        <StatCard label="Total redemptions" value={stats.totalRedemptions} icon={<Users className="h-4 w-4" />} />
        <StatCard label="Avg discount" value={`${stats.avgDiscount}%`} icon={<Percent className="h-4 w-4" />} />
      </div>

      <Tabs value={tab} onValueChange={setTab} className="mb-4">
        <TabsList>
          <TabsTrigger value="all" className="text-xs">All ({coupons.length})</TabsTrigger>
          <TabsTrigger value="active" className="text-xs">Active ({coupons.filter(c => c.status === 'active').length})</TabsTrigger>
          <TabsTrigger value="paused" className="text-xs">Paused ({coupons.filter(c => c.status === 'paused').length})</TabsTrigger>
          <TabsTrigger value="expired" className="text-xs">Expired ({coupons.filter(c => c.status === 'expired').length})</TabsTrigger>
        </TabsList>
      </Tabs>

      <Card className="mb-4">
        <CardContent className="p-3">
          <div className="relative">
            <Search className="h-3.5 w-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 text-muted-foreground" />
            <Input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search by code or description…" className="h-9 pl-8 text-xs" />
          </div>
        </CardContent>
      </Card>

      <div className="space-y-3">
        {filtered.map(c => (
          <Card key={c.id} className="hover:border-primary/40 transition-colors">
            <CardContent className="p-4 flex items-center gap-4">
              <div className="h-12 w-12 rounded-md bg-primary/10 flex items-center justify-center shrink-0">
                <Tag className="h-5 w-5 text-primary" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <code className="text-sm font-mono font-bold tracking-wider">{c.code}</code>
                  <Badge variant="outline" className={cn('text-[10px]', STATUS_STYLE[c.status])}>{c.status}</Badge>
                  <span className="text-xs font-semibold text-primary">
                    {c.discountType === 'percent' ? `${c.discountValue}% off` : `₹${c.discountValue} off`}
                  </span>
                </div>
                <p className="text-xs text-muted-foreground mt-0.5">{c.description}</p>
                <div className="flex items-center gap-4 mt-1.5 text-[10px] text-muted-foreground flex-wrap">
                  <span className="flex items-center gap-1"><Users className="h-3 w-3" />{c.uses}{c.maxUses ? ` / ${c.maxUses}` : ''} used</span>
                  <span className="flex items-center gap-1"><Calendar className="h-3 w-3" />{c.startsAt} → {c.expiresAt}</span>
                  <span>{c.scope === 'all' ? 'All courses' : `${c.courseIds.length} course${c.courseIds.length === 1 ? '' : 's'}`}</span>
                </div>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <Button variant="outline" size="sm" className="h-7 text-xs" onClick={() => handleEditClick(c.id)}>
                  <Pencil className="h-3 w-3 mr-1" />Edit
                </Button>
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button size="icon-sm" variant="ghost"><MoreVertical className="h-4 w-4" /></Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <DropdownMenuItem className="text-xs" onClick={() => navigator.clipboard.writeText(c.code).then(() => toast.success('Code copied'))}>
                      <Copy className="h-3.5 w-3.5 mr-2" />Copy code
                    </DropdownMenuItem>
                    <DropdownMenuItem className="text-xs" onClick={() => handleDuplicate(c)}>
                      <Copy className="h-3.5 w-3.5 mr-2" />Duplicate
                    </DropdownMenuItem>
                    {c.status !== 'expired' && (
                      <DropdownMenuItem className="text-xs" onClick={() => handleToggle(c.id)}>
                        {c.status === 'active'
                          ? <><Pause className="h-3.5 w-3.5 mr-2" />Pause</>
                          : <><Play className="h-3.5 w-3.5 mr-2" />Activate</>}
                      </DropdownMenuItem>
                    )}
                    <DropdownMenuItem className="text-xs text-destructive" onClick={() => handleDelete(c.id)}>
                      <Trash2 className="h-3.5 w-3.5 mr-2" />Delete
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
            </CardContent>
          </Card>
        ))}
        {filtered.length === 0 && (
          <div className="text-center py-12">
            <Filter className="h-12 w-12 text-muted-foreground/30 mx-auto mb-3" />
            <p className="text-sm text-muted-foreground">No coupons match this filter</p>
            <Button size="sm" variant="outline" className="mt-3" onClick={() => setCreating(true)}>
              <Plus className="h-3.5 w-3.5 mr-1" />Create your first coupon
            </Button>
          </div>
        )}
      </div>

      <CouponSheet
        key={editing?.id || 'new'}
        open={!!editing || creating}
        initial={editing || undefined}
        courseOptions={courseOptions}
        onClose={() => { setEditing(null); setCreating(false) }}
        onSave={handleSave}
        existingCodes={coupons.filter(c => c.id !== editing?.id).map(c => c.code)}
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

export function CouponSheet({
  open, initial, courseOptions, lockedCourseId, onClose, onSave, existingCodes = [],
}: {
  open: boolean
  initial?: Coupon
  courseOptions: { id: string; title: string }[]
  lockedCourseId?: string
  onClose: () => void
  onSave: (c: Coupon) => void
  existingCodes?: string[]
}) {
  const today = new Date().toISOString().slice(0, 10)
  const blank: Coupon = {
    id: `cp${Date.now()}`,
    code: '',
    description: '',
    discountType: 'percent',
    discountValue: 10,
    scope: lockedCourseId ? 'specific' : 'all',
    courseIds: lockedCourseId ? [lockedCourseId] : [],
    maxUses: null,
    maxUsesPerUser: 1,
    minOrderValue: 0,
    startsAt: today,
    expiresAt: '',
    status: 'active',
    uses: 0,
  }
  const [form, setForm] = useState<Coupon>(initial || blank)

  // Reset form whenever the sheet opens for a different coupon (or a fresh "new")
  const lastKeyRef = useRef<string>('')
  const currentKey = open ? (initial?.id || 'new') : 'closed'
  if (lastKeyRef.current !== currentKey) {
    lastKeyRef.current = currentKey
    if (open) setForm(initial || blank)
  }

  if (!open) return null

  const isEdit = !!initial
  const u = (p: Partial<Coupon>) => setForm(prev => ({ ...prev, ...p }))

  const validate = (): string | null => {
    const code = form.code.trim().toUpperCase()
    if (!code) return 'Coupon code is required'
    if (!/^[A-Z0-9_-]{3,24}$/.test(code)) return 'Code: 3–24 chars, A–Z, 0–9, _ or -'
    if (existingCodes.map(c => c.toUpperCase()).includes(code)) return `Code "${code}" already exists`
    if (form.discountValue <= 0) return 'Discount must be greater than 0'
    if (form.discountType === 'percent' && form.discountValue > 100) return 'Percentage cannot exceed 100'
    if (form.scope === 'specific' && form.courseIds.length === 0) return 'Pick at least one course'
    if (!form.expiresAt) return 'Expiry date is required'
    if (form.expiresAt < form.startsAt) return 'Expiry must be after start date'
    if (form.maxUses !== null && form.maxUses < 0) return 'Max uses cannot be negative'
    if (form.maxUsesPerUser !== null && form.maxUsesPerUser < 0) return 'Per-user limit cannot be negative'
    if (form.minOrderValue < 0) return 'Min order cannot be negative'
    return null
  }

  const handleSubmit = async () => {
    const err = validate()
    if (err) { toast.error(err); return }
    
    // Map to API model
    const request = {
      couponID: initial?.id ? parseInt(initial.id.replace('cp', '')) : 0,
      couponCode: form.code.trim().toUpperCase(),
      description: form.description,
      discountType: form.discountType === 'percent' ? 'Percentage' : 'Fixed',
      discountValue: form.discountValue,
      courseIDs: form.courseIds.length > 0 ? form.courseIds.join(',') : null,
      startDate: form.startsAt,
      expiryDate: form.expiresAt || null,
      maxTotalUses: form.maxUses,
      maxUsesPerUser: form.maxUsesPerUser,
      minOrderValue: form.minOrderValue,
      isActive: form.status === 'active',
      user: 'System'
    }

    try {
      const response = await fetch(`${import.meta.env.VITE_TUTOR_API_URL}/api/Coupon/AddEdit`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(request)
      })
      const data = await response.json()
      if (data.success) {
        onSave({ ...form, id: `cp${data.data}`, code: form.code.trim().toUpperCase() })
      } else {
        toast.error(data.message || 'Failed to save coupon')
      }
    } catch (error) {
      console.error('Error saving coupon:', error)
      toast.error('Error saving coupon')
    }
  }

  const toggleCourse = (id: string) => {
    if (lockedCourseId) return
    u({ courseIds: form.courseIds.includes(id) ? form.courseIds.filter(x => x !== id) : [...form.courseIds, id] })
  }

  const generateCode = () => {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
    let code = ''
    for (let i = 0; i < 8; i++) code += chars[Math.floor(Math.random() * chars.length)]
    u({ code })
  }

  return (
    <Sheet open={open} onOpenChange={(o) => !o && onClose()}>
      <SheetContent side="right" className="w-[460px] sm:max-w-[460px] p-0 flex flex-col">
        <SheetHeader className="px-5 py-4 border-b shrink-0">
          <SheetTitle className="text-base">{isEdit ? 'Edit coupon' : 'New coupon'}</SheetTitle>
          <SheetDescription className="text-xs">
            {lockedCourseId ? 'Scoped to this course' : 'Set up a promo code for your courses'}
          </SheetDescription>
        </SheetHeader>

        <div className="flex-1 overflow-y-auto px-5 py-5 space-y-5">
          <div className="space-y-1.5">
            <Label className="text-xs">Coupon code *</Label>
            <div className="flex gap-2">
              <Input
                value={form.code}
                onChange={(e) => u({ code: e.target.value.toUpperCase() })}
                placeholder="e.g. LAUNCH50"
                className="h-9 text-xs font-mono tracking-wider"
                maxLength={24}
              />
              <Button type="button" variant="outline" size="sm" className="h-9 text-xs" onClick={generateCode}>Generate</Button>
            </div>
            <p className="text-[10px] text-muted-foreground">3–24 chars. Students enter this at checkout.</p>
          </div>

          <div className="space-y-1.5">
            <Label className="text-xs">Description</Label>
            <Input
              value={form.description}
              onChange={(e) => u({ description: e.target.value })}
              placeholder="Internal note — only you see this"
              className="h-9 text-xs"
              maxLength={120}
            />
          </div>

          <Separator />

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label className="text-xs">Discount type *</Label>
              <Select value={form.discountType} onValueChange={(v) => u({ discountType: v as 'percent' | 'flat' })}>
                <SelectTrigger className="h-9 text-xs"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="percent" className="text-xs"><Percent className="h-3 w-3 inline mr-1" />Percentage off</SelectItem>
                  <SelectItem value="flat" className="text-xs"><IndianRupee className="h-3 w-3 inline mr-1" />Flat ₹ off</SelectItem>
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
            <Label className="text-xs">Applies to *</Label>
            {lockedCourseId ? (
              <p className="text-xs text-muted-foreground bg-muted px-3 py-2 rounded-md">
                This coupon is scoped to the current course only.
              </p>
            ) : (
              <>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => u({ scope: 'all', courseIds: [] })}
                    className={cn('text-left p-3 rounded-md border text-xs transition-colors',
                      form.scope === 'all' ? 'border-primary bg-primary/5' : 'hover:border-foreground/30')}
                  >
                    <p className="font-medium">All courses</p>
                    <p className="text-[10px] text-muted-foreground">Works across your catalog</p>
                  </button>
                  <button
                    type="button"
                    onClick={() => u({ scope: 'specific' })}
                    className={cn('text-left p-3 rounded-md border text-xs transition-colors',
                      form.scope === 'specific' ? 'border-primary bg-primary/5' : 'hover:border-foreground/30')}
                  >
                    <p className="font-medium">Specific courses</p>
                    <p className="text-[10px] text-muted-foreground">Pick which courses qualify</p>
                  </button>
                </div>
                {form.scope === 'specific' && (
                  <div className="space-y-1 mt-2 border rounded-md p-2 max-h-44 overflow-y-auto">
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
                )}
              </>
            )}
          </div>

          <Separator />

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label className="text-xs">Start date *</Label>
              <DatePicker
                value={form.startsAt ? new Date(form.startsAt) : undefined}
                onValueChange={(d) => u({ startsAt: d ? d.toISOString().slice(0, 10) : '' })}
                placeholder="Pick a start date"
                className="h-9 text-xs"
              />
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs">Expiry date *</Label>
              <DatePicker
                value={form.expiresAt ? new Date(form.expiresAt) : undefined}
                onValueChange={(d) => u({ expiresAt: d ? d.toISOString().slice(0, 10) : '' })}
                placeholder="Pick an expiry"
                minDate={form.startsAt ? new Date(form.startsAt) : undefined}
                className="h-9 text-xs"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label className="text-xs">Max total uses</Label>
              <Input
                type="number"
                min={0}
                value={form.maxUses ?? ''}
                onChange={(e) => u({ maxUses: e.target.value === '' ? null : Number(e.target.value) })}
                placeholder="Unlimited"
                className="h-9 text-xs"
              />
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs">Max uses per user</Label>
              <Input
                type="number"
                min={0}
                value={form.maxUsesPerUser ?? ''}
                onChange={(e) => u({ maxUsesPerUser: e.target.value === '' ? null : Number(e.target.value) })}
                placeholder="Unlimited"
                className="h-9 text-xs"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <Label className="text-xs">Minimum order value (₹)</Label>
            <Input
              type="number"
              min={0}
              value={form.minOrderValue}
              onChange={(e) => u({ minOrderValue: Number(e.target.value) })}
              className="h-9 text-xs"
            />
            <p className="text-[10px] text-muted-foreground">Cart subtotal must reach this for the code to apply.</p>
          </div>

          <Separator />

          <div className="flex items-center justify-between">
            <div>
              <Label className="text-xs">Active</Label>
              <p className="text-[10px] text-muted-foreground">Inactive coupons cannot be redeemed.</p>
            </div>
            <Switch
              checked={form.status === 'active'}
              onCheckedChange={(v) => u({ status: v ? 'active' : 'paused' })}
              disabled={form.status === 'expired'}
            />
          </div>
        </div>

        <div className="border-t px-5 py-3 flex gap-2 shrink-0">
          <Button variant="outline" className="flex-1" onClick={onClose}>Cancel</Button>
          <Button className="flex-1" onClick={handleSubmit}>{isEdit ? 'Save changes' : 'Create coupon'}</Button>
        </div>
      </SheetContent>
    </Sheet>
  )
}
