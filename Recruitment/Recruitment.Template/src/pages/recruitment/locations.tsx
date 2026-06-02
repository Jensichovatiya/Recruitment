import { useState, useEffect } from 'react'
import locationService from '@/Recruitment.API/master/locationService'
import { LocationRequest, LocationResponse, LocationLookupsDto } from '@/Recruitment.API/master/locationTypes'
import { useLocationValidationStore } from '@/lib/location-validation-store'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Separator } from '@/components/ui/separator'
import { Switch } from '@/components/ui/switch'
import { Sheet, SheetContent } from '@/components/ui/sheet'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import {
  Plus, Pencil, Trash2, MapPin, Users, Building2, Phone, Mail,
  Globe, Search, Clock,
} from 'lucide-react'
import { toast } from 'sonner'

const TYPE_COLORS = { headquarters: '#f59e0b', branch: '#3b82f6', remote: '#10b981' }

export default function LocationsPage() {
  const [locations, setLocations] = useState<LocationResponse[]>([])
  const [summary, setSummary] = useState<any>(null)
  const [editing, setEditing] = useState<LocationResponse | null>(null)
  const [creating, setCreating] = useState(false)
  const [search, setSearch] = useState('')

  useEffect(() => {
    fetchLocations()
  }, [])

  const fetchLocations = async () => {
    try {
      const res = await locationService.getAll()
      if (res.success) {
        setLocations(res.data)
      }
      
      const dirRes = await locationService.getDirectory()
      if (dirRes.success) {
        setSummary(dirRes.data.summary)
      }
    } catch (error) {
      toast.error('Failed to fetch locations')
    }
  }

  const filtered = locations.filter((l) => !search || l.locationName.toLowerCase().includes(search.toLowerCase()) || l.city.toLowerCase().includes(search.toLowerCase()))
  
  const handleSave = async (loc: any) => {
    try {
      const request: LocationRequest = {
        locationId: loc.locationId || 0,
        locationCode: loc.locationCode,
        locationName: loc.locationName,
        type: loc.type,
        streetAddress: loc.streetAddress,
        zipCode: loc.zipCode,
        city: loc.city,
        state: loc.state,
        country: loc.country,
        phone: loc.phone,
        email: loc.email,
        timeZone: loc.timeZone,
        employeeCount: loc.employeeCount,
        isActive: loc.isActive,
        userActionBy: 'System',
        sourceFrom: 'Web'
      }
      const res = await locationService.save(request)
      if (res.success) {
        toast.success('Location saved')
        fetchLocations()
        setEditing(null)
        setCreating(false)
      }
    } catch (error) {
      toast.error('Error saving location')
    }
  }

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div><h1 className="text-2xl font-bold tracking-tight">Locations</h1><p className="text-sm text-muted-foreground">Manage company branches and offices</p></div>
        <div className="flex items-center gap-2">
          <div className="relative"><Search className="absolute left-2.5 top-2 h-3.5 w-3.5 text-muted-foreground" /><Input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search..." className="h-8 text-xs pl-8 w-[160px]" /></div>
          <Button size="sm" onClick={() => setCreating(true)}><Plus className="mr-2 h-3.5 w-3.5" />Add Location</Button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-4 gap-4">
        {[
          { label: 'Total Locations', value: summary?.totalLocations || 0, icon: MapPin, color: '#3b82f6' },
          { label: 'Active', value: summary?.activeLocations || 0, icon: Building2, color: '#10b981' },
          { label: 'Branches', value: summary?.branches || 0, icon: Globe, color: '#8b5cf6' },
          { label: 'Total Employees', value: summary?.totalEmployees || 0, icon: Users, color: '#f59e0b' },
        ].map((s) => (
          <Card key={s.label}><CardContent className="p-4 flex items-center gap-3">
            <div className="h-10 w-10 rounded-lg flex items-center justify-center" style={{ backgroundColor: `${s.color}15` }}><s.icon className="h-5 w-5" style={{ color: s.color }} /></div>
            <div><p className="text-2xl font-bold">{s.value}</p><p className="text-[10px] text-muted-foreground">{s.label}</p></div>
          </CardContent></Card>
        ))}
      </div>

      {/* Location cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {filtered.map((loc) => (
          <Card key={loc.locationId} className={`hover:shadow-md transition-shadow ${!loc.isActive && 'opacity-60'}`}>
            <CardContent className="p-5 space-y-3">
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-2">
                  <div className="h-3 w-3 rounded-full" style={{ backgroundColor: TYPE_COLORS[loc.type as keyof typeof TYPE_COLORS] || '#3b82f6' }} />
                  <h3 className="text-sm font-semibold">{loc.locationName}</h3>
                </div>
                <Badge variant="outline" className="text-[9px] capitalize">{loc.type}</Badge>
              </div>

              <div className="space-y-1.5 text-xs text-muted-foreground">
                <p className="flex items-center gap-1.5"><MapPin className="h-3 w-3 shrink-0" />{loc.streetAddress}, {loc.city}, {loc.country}</p>
                {loc.phone && <p className="flex items-center gap-1.5"><Phone className="h-3 w-3 shrink-0" />{loc.phone}</p>}
                <p className="flex items-center gap-1.5"><Mail className="h-3 w-3 shrink-0" />{loc.email}</p>
                <p className="flex items-center gap-1.5"><Clock className="h-3 w-3 shrink-0" />{loc.timeZone}</p>
              </div>

              <Separator />

              <div className="flex items-center justify-between">
                <Badge variant={loc.isActive ? 'success' : 'secondary'} className="text-[9px]">{loc.isActive ? 'Active' : 'Inactive'}</Badge>
                <span className="text-xs font-medium flex items-center gap-1"><Users className="h-3 w-3" />{loc.employeeCount} employees</span>
              </div>

              <div className="flex gap-1 pt-1">
                <Button variant="outline" size="sm" className="flex-1 text-xs" onClick={() => setEditing(loc)}><Pencil className="mr-1 h-3 w-3" />Edit</Button>
                <Button variant="ghost" size="icon-sm" onClick={() => {
                  if (window.confirm('Are you sure you want to delete this location?')) {
                    locationService.delete(loc.locationId).then(res => {
                      if (res.success) {
                        toast.success('Location removed');
                        fetchLocations();
                      }
                    });
                  }
                }}><Trash2 className="h-3.5 w-3.5 text-muted-foreground" /></Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Add/Edit Dialog */}
      <Sheet open={!!editing || creating} onOpenChange={(o) => { if (!o) { setEditing(null); setCreating(false) } }}>
        <SheetContent side="right" className="w-[420px] sm:max-w-[420px] p-0 flex flex-col">
          <div className="px-5 py-4 border-b shrink-0">
            <h2 className="text-base font-semibold">{editing ? 'Edit Location' : 'Add Location'}</h2>
            <p className="text-xs text-muted-foreground mt-0.5">Manage company branch details</p>
          </div>
          <ScrollArea className="flex-1">
            <LocationForm initial={editing || {} as any} onSave={handleSave} onClose={() => { setEditing(null); setCreating(false) }} />
          </ScrollArea>
        </SheetContent>
      </Sheet>
    </div>
  )
}

function LocationForm({ initial, onSave, onClose }: { initial: LocationResponse; onSave: (l: any) => void; onClose: () => void }) {
  const [form, setForm] = useState(initial)
  const [lookups, setLookups] = useState<LocationLookupsDto | null>(null)
  const u = (p: Partial<LocationResponse>) => setForm((prev) => ({ ...prev, ...p }))
  const [errors, setErrors] = useState<Record<string, string>>({})

  const storePhone = useLocationValidationStore((state) => state.phone)
  const storeEmail = useLocationValidationStore((state) => state.email)
  const storeErrors = useLocationValidationStore((state) => state.errors)
  const setPhone = useLocationValidationStore((state) => state.setPhone)
  const setEmail = useLocationValidationStore((state) => state.setEmail)

  useEffect(() => {
    setForm(initial)
    useLocationValidationStore.setState({
      phone: initial.phone || '',
      email: initial.email || '',
      errors: {}
    })
  }, [initial])

  useEffect(() => {
    locationService.getLookups().then(res => {
      if (res.success) setLookups(res.data)
    })
  }, [])

  const handleSave = () => {
    const e: Record<string, string> = {}
    if (!form.locationName?.trim()) e.locationName = 'Location name is required'
    if (!form.city?.trim()) e.city = 'City is required'
    if (!form.country?.trim()) e.country = 'Country is required'

    // Validate using Zod & Zustand
    const isContactValid = useLocationValidationStore.getState().validate()
    const contactErrors = useLocationValidationStore.getState().errors

    if (contactErrors.phone) e.phone = contactErrors.phone
    if (contactErrors.email) e.email = contactErrors.email

    setErrors(e)
    if (Object.keys(e).length > 0 || !isContactValid) {
      toast.error('Please fix the validation errors before saving.')
      return
    }
    onSave({ ...form, phone: storePhone, email: storeEmail })
  }

  const handleZipBlur = async () => {
    const rawZip = form.zipCode?.trim()
    if (!rawZip || rawZip.length < 5) return
 
    try {
      toast.loading('Fetching location for zip code...')
      
      let locData: { city: string; state: string; country: string } | null = null
      const cleanZip = rawZip.replace(/\D/g, '')
      
      // 1. Try instant local mock database first (failsafe & lightning fast)
      const LOCAL_ZIP_DB: Record<string, { city: string; state: string; country: string }> = {
        '400001': { city: 'Mumbai', state: 'Maharashtra', country: 'India' },
        '560001': { city: 'Bengaluru', state: 'Karnataka', country: 'India' },
        '110001': { city: 'New Delhi', state: 'Delhi', country: 'India' },
        '600001': { city: 'Chennai', state: 'Tamil Nadu', country: 'India' },
        '700001': { city: 'Kolkata', state: 'West Bengal', country: 'India' },
        '500001': { city: 'Hyderabad', state: 'Telangana', country: 'India' },
        '395006': { city: 'Surat', state: 'Gujarat', country: 'India' },
        '90210': { city: 'Beverly Hills', state: 'California', country: 'United States' },
        '10001': { city: 'New York', state: 'New York', country: 'United States' },
        '60601': { city: 'Chicago', state: 'Illinois', country: 'United States' },
        '94105': { city: 'San Francisco', state: 'California', country: 'United States' },
        '30301': { city: 'Atlanta', state: 'Georgia', country: 'United States' },
        '33101': { city: 'Miami', state: 'Florida', country: 'United States' },
        '53100': { city: 'Purwokerto', state: 'Central Java', country: 'Indonesia' },
        '10210': { city: 'Jakarta', state: 'DKI Jakarta', country: 'Indonesia' },
      }

      const lookupKey = cleanZip.length === 9 ? cleanZip.substring(0, 5) : cleanZip
      if (LOCAL_ZIP_DB[lookupKey]) {
        locData = LOCAL_ZIP_DB[lookupKey]
      }

      // Helper for fetch with short timeout to prevent browser hanging on network block
      const fetchWithTimeout = async (url: string, ms = 2000) => {
        const controller = new AbortController()
        const id = setTimeout(() => controller.abort(), ms)
        try {
          const response = await fetch(url, { signal: controller.signal })
          clearTimeout(id)
          return response
        } catch (err) {
          clearTimeout(id)
          throw err
        }
      }

      // 2. Try local API if local DB didn't match
      if (!locData) {
        try {
          const res = await fetchWithTimeout(`/zip-api/api/location/byzipcode?zipCode=${rawZip}`)
          if (res.ok) {
            const contentType = res.headers.get('content-type')
            if (contentType && contentType.includes('application/json')) {
              const json = await res.json()
              if (json.success && json.data && json.data.length > 0) {
                const loc = json.data[0]
                locData = {
                  city: loc.city_name || '',
                  state: loc.state_name || '',
                  country: loc.country_name || ''
                }
              }
            }
          }
        } catch (localErr) {
          // Silent catch to prevent console cluttering
        }
      }

      // 3. Fallback if local API and local DB did not return data
      if (!locData) {
        try {
          if (cleanZip.length === 6) {
            // India Pincode - Try Zippopotamus India first (valid SSL & fast CORS)
            let resolved = false
            try {
              const fallbackRes = await fetchWithTimeout(`https://api.zippopotam.us/in/${cleanZip}`)
              if (fallbackRes.ok) {
                const json = await fallbackRes.json()
                if (json && json.places && json.places.length > 0) {
                  const place = json.places[0]
                  locData = {
                    city: place['place name'] || '',
                    state: place['state'] || '',
                    country: json.country || 'India'
                  }
                  resolved = true
                }
              }
            } catch (err) {
              console.warn('Zippopotamus India lookup failed:', err)
            }

            // Secondary backup to postalpincode if Zippopotamus fails
            if (!resolved) {
              const fallbackRes = await fetchWithTimeout(`https://api.postalpincode.in/pincode/${cleanZip}`)
              if (fallbackRes.ok) {
                const json = await fallbackRes.json()
                if (json && json[0] && json[0].Status === 'Success' && json[0].PostOffice?.length > 0) {
                  const po = json[0].PostOffice[0]
                  locData = {
                    city: po.District || po.Block || po.Name || '',
                    state: po.State || '',
                    country: po.Country || 'India'
                  }
                }
              }
            }
          } else if (cleanZip.length === 5 || cleanZip.length === 9) {
            // US Zip
            const searchZip = cleanZip.substring(0, 5)
            const fallbackRes = await fetchWithTimeout(`https://api.zippopotam.us/us/${searchZip}`)
            if (fallbackRes.ok) {
              const json = await fallbackRes.json()
              if (json && json.places && json.places.length > 0) {
                const place = json.places[0]
                locData = {
                  city: place['place name'] || '',
                  state: place['state'] || '',
                  country: json.country || 'United States'
                }
              }
            }
          }
        } catch (fallbackErr) {
          // Silent catch to prevent console cluttering
        }
      }

      toast.dismiss()

      if (locData && (locData.city || locData.state || locData.country)) {
        u({
          city: locData.city || form.city,
          state: locData.state || form.state,
          country: locData.country || form.country
        })
        setErrors((prev) => ({ ...prev, city: '', country: '' }))
        toast.success(`Location auto-filled: ${locData.city || ''}, ${locData.state || ''}`)
      }
    } catch (error: any) {
      toast.dismiss()
      console.error('Failed to fetch location by zip:', error)
    }
  }

  const handleRequiredBlur = (fieldName: string, value: string, target: HTMLInputElement, e: React.FocusEvent<HTMLInputElement>) => {
    const related = e.relatedTarget as HTMLElement | null;
    if (related) {
      const text = related.textContent?.toLowerCase() || '';
      if (text.includes('cancel') || related.getAttribute('aria-label')?.toLowerCase().includes('close') || related.closest('[data-radix-collection-item]') !== null) {
        return;
      }
    }

    if (!value?.trim()) {
      setErrors((prev) => ({ ...prev, [fieldName]: `${fieldName === 'locationName' ? 'Location name' : fieldName.charAt(0).toUpperCase() + fieldName.slice(1)} is required` }));
      setTimeout(() => target.focus(), 10);
    }
  };

  const handleContactBlur = (fieldName: 'phone' | 'email', target: HTMLInputElement, e: React.FocusEvent<HTMLInputElement>) => {
    const related = e.relatedTarget as HTMLElement | null;
    if (related) {
      const text = related.textContent?.toLowerCase() || '';
      if (text.includes('cancel') || related.getAttribute('aria-label')?.toLowerCase().includes('close') || related.closest('[data-radix-collection-item]') !== null) {
        return;
      }
    }

    useLocationValidationStore.getState().validate();
    const contactErrors = useLocationValidationStore.getState().errors;
    const err = contactErrors[fieldName];
    if (err) {
      setErrors((prev) => ({ ...prev, [fieldName]: err }));
      setTimeout(() => target.focus(), 10);
    }
  };

  return (
    <div className="flex flex-col flex-1 overflow-hidden">
      <ScrollArea className="flex-1">
      <div className="space-y-5 px-5 py-4">
        {/* Basic Info */}
        <div className="space-y-3">
          <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Basic Information</p>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label className="text-xs">Location Code *</Label>
              <Input
                value={form.locationId ? (form.locationCode || '') : ''}
                readOnly
                placeholder="[Auto-Generated]"
                className="bg-muted text-muted-foreground cursor-not-allowed"
              />
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs">Location Name *</Label>
              <Input
                value={form.locationName || ''}
                onChange={(e) => { u({ locationName: e.target.value }); setErrors((prev) => ({ ...prev, locationName: '' })) }}
                onBlur={(e) => handleRequiredBlur('locationName', e.target.value, e.target, e)}
                placeholder="e.g., Mumbai Office"
                className={errors.locationName ? 'border-destructive' : ''}
              />
              {errors.locationName && <p className="text-[10px] text-destructive">{errors.locationName}</p>}
            </div>
          </div>
            <div className="space-y-1.5">
              <Label className="text-xs">Type</Label>
              <Select 
                value={form.type !== null && form.type !== undefined ? form.type : ""} 
                onValueChange={(v) => u({ type: v })}
              >
                <SelectTrigger><SelectValue placeholder="Select type" /></SelectTrigger>
                <SelectContent>
                  {lookups?.locationTypes?.map((t) => (
                    <SelectItem key={t.id} value={t.id}>{t.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
        </div>

        <Separator />

        {/* Address */}
        <div className="space-y-3">
          <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Address</p>
          <div className="space-y-1.5">
            <Label className="text-xs">Street Address</Label>
            <Input value={form.streetAddress || ''} onChange={(e) => u({ streetAddress: e.target.value })} placeholder="Street address, Building, Floor" />
          </div>
          <div className="grid grid-cols-4 gap-3">
            <div className="space-y-1.5">
              <Label className="text-xs">Zipcode</Label>
              <Input
                value={form.zipCode || ''}
                onChange={(e) => u({ zipCode: e.target.value.replace(/[^a-zA-Z0-9\s-]/g, '') })}
                onBlur={handleZipBlur}
                placeholder="Zipcode"
                maxLength={10}
              />
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs">City *</Label>
              <Input
                value={form.city || ''}
                onChange={(e) => { u({ city: e.target.value }); setErrors((prev) => ({ ...prev, city: '' })) }}
                onBlur={(e) => handleRequiredBlur('city', e.target.value, e.target, e)}
                placeholder="City"
                className={errors.city ? 'border-destructive' : ''}
              />
              {errors.city && <p className="text-[10px] text-destructive">{errors.city}</p>}
            </div>
            <div className="space-y-1.5"><Label className="text-xs">State</Label><Input value={form.state || ''} onChange={(e) => u({ state: e.target.value })} placeholder="State" /></div>
            <div className="space-y-1.5">
              <Label className="text-xs">Country *</Label>
              <Input
                value={form.country || ''}
                onChange={(e) => { u({ country: e.target.value }); setErrors((prev) => ({ ...prev, country: '' })) }}
                onBlur={(e) => handleRequiredBlur('country', e.target.value, e.target, e)}
                placeholder="Country"
                className={errors.country ? 'border-destructive' : ''}
              />
              {errors.country && <p className="text-[10px] text-destructive">{errors.country}</p>}
            </div>
          </div>
        </div>

        <Separator />

        {/* Contact */}
        <div className="space-y-3">
          <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Contact</p>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label className="text-xs">Phone *</Label>
              <Input
                value={storePhone}
                onChange={(e) => {
                  const val = e.target.value.replace(/\D/g, '').slice(0, 15);
                  setPhone(val);
                  setErrors((prev) => ({ ...prev, phone: '' }));
                }}
                onBlur={(e) => handleContactBlur('phone', e.target, e)}
                placeholder="e.g., 912245678901"
                className={(storeErrors.phone || errors.phone) ? 'border-destructive' : ''}
              />
              {(storeErrors.phone || errors.phone) && <p className="text-[10px] text-destructive">{storeErrors.phone || errors.phone}</p>}
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs">Email *</Label>
              <Input
                type="email"
                value={storeEmail}
                onChange={(e) => {
                  const val = e.target.value.toLowerCase();
                  setEmail(val);
                  setErrors((prev) => ({ ...prev, email: '' }));
                }}
                onBlur={(e) => handleContactBlur('email', e.target, e)}
                placeholder="office@company.com"
                className={(storeErrors.email || errors.email) ? 'border-destructive' : ''}
              />
              {(storeErrors.email || errors.email) && <p className="text-[10px] text-destructive">{storeErrors.email || errors.email}</p>}
            </div>
          </div>
        </div>

        <Separator />

        {/* Operations */}
        <div className="space-y-3">
          <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Operations</p>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label className="text-xs">Timezone</Label>
              <Select 
                value={form.timeZone !== null && form.timeZone !== undefined ? form.timeZone : ""} 
                onValueChange={(v) => u({ timeZone: v })}
              >
                <SelectTrigger><SelectValue placeholder="Select timezone" /></SelectTrigger>
                <SelectContent>
                  {lookups?.timezones?.map((tz) => (
                    <SelectItem key={tz.id} value={tz.id}>{tz.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5"><Label className="text-xs">Employee Count</Label><Input type="number" value={form.employeeCount || 0} onChange={(e) => u({ employeeCount: parseInt(e.target.value) || 0 })} min={0} /></div>
          </div>
          <div className="flex items-center justify-between rounded-md border px-3 py-2.5">
            <div><Label className="text-xs">Active Location</Label><p className="text-[10px] text-muted-foreground">Inactive locations won't appear in dropdowns</p></div>
            <Switch checked={form.isActive || false} onCheckedChange={(c) => u({ isActive: c })} />
          </div>
        </div>

      </div>
      </ScrollArea>
      <div className="border-t px-5 py-3 flex gap-2 shrink-0">
        <Button variant="outline" className="flex-1" onClick={onClose}>Cancel</Button>
        <Button className="flex-1" onClick={handleSave}>Save Location</Button>
      </div>
    </div>
  )
}
