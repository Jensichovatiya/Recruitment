import { useState, useMemo, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import {
  Briefcase, MapPin, Search,
  Users, Globe, Mail,
  Sparkles, CheckCircle2, Info
} from 'lucide-react'
import { Link } from 'react-router-dom'
import { Badge } from '@/components/ui/badge'
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip'
import { loadCareerConfig, CareerSiteConfig } from '@/lib/career-site-config'
import { cn } from '@/lib/utils'

function mapSettings(raw: any): CareerSiteConfig {
  return {
    companyName: raw.companyName || raw.CompanyName || '',
    tagline: raw.tagline || raw.companyTagline || raw.CompanyTagline || '',
    about: raw.about || raw.companyDescription || raw.CompanyDescription || '',
    email: raw.email || raw.companyEmail || raw.CompanyEmail || '',
    phone: raw.phone || raw.companyPhone || raw.CompanyPhone || '',
    website: raw.website || '',
    address: raw.address || raw.companyAddress || raw.CompanyAddress || '',
    primaryColor: raw.primaryColor || raw.PrimaryColor || '#0f766e',
    accentColor: raw.accentColor || raw.AccentColor || '#10b981',
    bgColor: raw.bgColor || raw.backgroundColor || raw.BackgroundColor || '#ffffff',
    textColor: raw.textColor || raw.TextColor || '#1f2937',
    logoUrl: (raw.logoUrl || raw.LogoUrl || '').includes('cdn.tracket.com') || (raw.logoUrl || '').startsWith('blob:') || !(raw.logoUrl || raw.LogoUrl)
      ? '/tracket-logo.svg'
      : (raw.logoUrl || raw.LogoUrl),
    coverUrl: (raw.coverUrl || raw.coverImageUrl || raw.CoverImageUrl || '').includes('cdn.tracket.com')
      ? ''
      : (raw.coverUrl || raw.coverImageUrl || raw.CoverImageUrl || ''),
    headerLayout: (raw.headerLayout === 'centered' ? 'centered' : 'left-aligned') as 'centered' | 'left-aligned',
    showHero: raw.showHero ?? raw.showHeroSection ?? raw.ShowHeroSection ?? true,
    jobListLayout: (raw.jobListLayout === 'table' ? 'table'
      : raw.jobListLayout === 'compact' ? 'compact'
      : raw.jobLayoutStyle === 'Table' ? 'table'
      : raw.jobLayoutStyle === 'Compact' ? 'compact'
      : 'table') as 'table' | 'cards' | 'compact',
    showSalary: raw.showSalary ?? raw.ShowSalary ?? false,
    showApplicants: raw.showApplicants ?? raw.ShowApplicants ?? false,
    showDeptFilter: raw.showFilters ?? raw.ShowFilters ?? true,
    showLocationFilter: raw.showFilters ?? raw.ShowFilters ?? true,
    showSearch: raw.showSearch ?? raw.allowJobSearch ?? raw.AllowJobSearch ?? true,
    applyBtnText: raw.applyBtnText || raw.applyButtonText || raw.ApplyButtonText || 'Apply Now',
    applyBtnStyle: (raw.applyBtnStyle === 'outline' ? 'outline' : 'filled') as 'filled' | 'outline',
    footerLayout: (raw.footerLayout === 'detailed' ? 'detailed' : 'simple') as 'simple' | 'detailed',
    footerText: raw.footerText || raw.footerTitle || raw.FooterTitle || '',
    showPoweredBy: raw.showPoweredBy ?? raw.showPoweredByTracket ?? raw.ShowPoweredByTracket ?? true,
    showPrivacyLink: raw.showPrivacyLink ?? raw.showPrivacyPolicy ?? raw.ShowPrivacyPolicy ?? true,
    showTermsLink: raw.showTermsLink ?? raw.showTermsCondition ?? raw.ShowTermsCondition ?? true,
  }
}

export default function CareersPage() {
  const [config, setConfig] = useState(loadCareerConfig())
  const [jobs, setJobs] = useState<any[]>([])
  const [search, setSearch] = useState('')
  const [deptFilter, setDeptFilter] = useState('all')
  const [locFilter, setLocFilter] = useState('all')

  useEffect(() => {
    const isPreview = new URLSearchParams(window.location.search).get('preview') === 'true';
    fetch(`${import.meta.env.VITE_RECRUITMENT_API_URL}/api/CareerSite/get-data${isPreview ? '?preview=true' : ''}`)
      .then(res => res.json())
      .then(res => {
        if (res.success && res.data) {
          if (res.data.settings) {
            setConfig(mapSettings(res.data.settings))
          }
          if (res.data.jobs) {
            // Mock Candidate Preferences for matching logic
            const myRoles = ['developer', 'engineer', 'manager', 'designer', 'analyst', 'react', 'node']
            const myLocation = 'remote'

            const mappedJobs = res.data.jobs.map((j: any, i: number) => {
              let score = 40;
              let reasons = [];
              const titleLower = (j.position || '').toLowerCase();
              const locLower = (j.location || '').toLowerCase();
              
              if (myRoles.some(r => titleLower.includes(r))) {
                score += 35;
                reasons.push('✓ Preferred Role Match');
              }
              if (locLower.includes(myLocation) || locLower.includes('any')) {
                score += 15;
                reasons.push('✓ Remote Preference Match');
              }
              if (i % 2 === 0) {
                score += 10;
                reasons.push('✓ Experience Match');
              }
              
              const finalScore = Math.min(score, 100);

              return {
                id: j.id,
                title: j.position || 'No Title',
                dept: j.department || 'General',
                location: j.location || 'Remote',
                type: j.type || 'Full Time',
                salary: j.salaryRange || 'Not Disclosed',
                posted: 'Recently',
                applicants: 0,
                isBoosted: i % 3 === 0, // Mock boosted
                matchScore: finalScore,
                matchReasons: reasons
              }
            })
            setJobs(mappedJobs)
          }
        }
      })
      .catch(err => console.error('Error fetching jobs:', err))

    // Listen for live preview changes from the career-site editor
    let bc: BroadcastChannel | null = null
    try {
      bc = new BroadcastChannel('career-site-preview')
      bc.onmessage = (event) => {
        if (event.data?.type === 'UPDATE_CONFIG' && isPreview) {
          setConfig(event.data.config)
        }
      }
    } catch (e) {
      console.error('BroadcastChannel failed:', e)
    }

    return () => {
      if (bc) bc.close()
    }
  }, [])

  const primary = config.primaryColor

  const departments = useMemo(() => [...new Set(jobs.map((j) => j.dept))], [jobs])
  const locations = useMemo(() => [...new Set(jobs.map((j) => j.location))], [jobs])

  const filtered = useMemo(() => {
    let list = jobs.filter((j) => {
      if (search && !j.title.toLowerCase().includes(search.toLowerCase())) return false
      if (deptFilter !== 'all' && j.dept !== deptFilter) return false
      if (locFilter !== 'all' && j.location !== locFilter) return false
      return true
    })

    // Sort: Boosted + Match >= 60 first, then Normal Match >= 60, then the rest
    list.sort((a, b) => {
      const aBoostMatch = a.isBoosted && a.matchScore >= 60 ? 1 : 0
      const bBoostMatch = b.isBoosted && b.matchScore >= 60 ? 1 : 0
      if (aBoostMatch !== bBoostMatch) return bBoostMatch - aBoostMatch
      
      const aMatch = a.matchScore >= 60 ? 1 : 0
      const bMatch = b.matchScore >= 60 ? 1 : 0
      if (aMatch !== bMatch) return bMatch - aMatch

      return b.matchScore - a.matchScore
    })

    return list
  }, [search, deptFilter, locFilter, jobs])


  return (
    <div className="min-h-screen" style={{ backgroundColor: config.bgColor, color: config.textColor }}>
      {/* ── Header ── */}
      <header className="border-b" style={{ borderColor: `${config.textColor}10` }}>
        <div className={cn('max-w-5xl mx-auto px-6 py-4 flex items-center justify-between', config.headerLayout === 'centered' && 'justify-center')}>
          <div className="flex items-center gap-2.5">
            {config.logoUrl ? <img src={config.logoUrl} alt="" className="h-9 w-9 rounded-lg object-cover" /> : <div className="h-9 w-9 rounded-lg flex items-center justify-center" style={{ backgroundColor: primary }}><Briefcase className="h-5 w-5 text-white" /></div>}
            <span className="text-lg font-bold">{config.companyName}</span>
          </div>
          {config.headerLayout !== 'centered' && (
            <div className="flex items-center gap-4 text-sm" style={{ color: `${config.textColor}80` }}>
              <Link to="/candidate/courses" className="hover:opacity-80 transition-opacity hidden sm:inline">Courses</Link>
              <Link to="/candidate/dashboard" className="hover:opacity-80 transition-opacity">Candidate Portal</Link>
              <Link to="/careers/my-applications" className="hover:opacity-80 transition-opacity">My Applications</Link>
              <Link to="/auth/portal"><Button size="sm" variant="outline" style={{ borderColor: `${config.textColor}20`, color: config.textColor }}>Sign In</Button></Link>
            </div>
          )}
        </div>
      </header>

      {/* ── Hero ── */}
      {config.showHero && (
        <div className="relative">
          {config.coverUrl
            ? <img src={config.coverUrl} alt="" className="h-48 w-full object-cover" />
            : <div className="h-48" style={{ background: `linear-gradient(135deg, ${primary}15, ${config.accentColor}15)` }} />
          }
          <div className="absolute inset-0 flex items-end">
            <div className="max-w-5xl mx-auto px-6 pb-6 w-full">
              <div className="rounded-lg p-5 shadow-lg border" style={{ backgroundColor: `${config.bgColor}f5`, borderColor: `${config.textColor}10` }}>
                <div className="flex items-center gap-4">
                  {config.logoUrl ? <img src={config.logoUrl} alt="" className="h-14 w-14 rounded-xl shadow object-cover" /> : <div className="h-14 w-14 rounded-xl shadow flex items-center justify-center" style={{ backgroundColor: primary }}><Briefcase className="h-7 w-7 text-white" /></div>}
                  <div>
                    <h2 className="text-lg font-bold">{config.companyName}</h2>
                    <p className="text-xs mt-0.5" style={{ color: `${config.textColor}80` }}>{config.tagline}</p>
                    <div className="flex gap-3 mt-1.5 text-[10px]" style={{ color: `${config.textColor}70` }}>
                      <span className="flex items-center gap-1"><Mail className="h-3 w-3" />{config.email}</span>
                      <span className="flex items-center gap-1"><Globe className="h-3 w-3" />{config.website}</span>
                      <span className="flex items-center gap-1"><MapPin className="h-3 w-3" />{config.address}</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ── Filters + Job list ── */}
      <div className="max-w-5xl mx-auto px-6 py-6 space-y-5">
        <div className="flex items-center justify-between gap-3 flex-wrap">
          <div>
            <h3 className="text-lg font-bold">{filtered.length} Job Opportunity</h3>
            <p className="text-xs text-muted-foreground mt-1 flex items-center gap-1"><Sparkles className="h-3 w-3 text-amber-500"/> Recommended jobs are boosted and matched to your profile.</p>
          </div>
          <div className="flex items-center gap-2 flex-wrap">
            {config.showDeptFilter && (
              <Select value={deptFilter} onValueChange={setDeptFilter}>
                <SelectTrigger className="w-[160px]"><SelectValue placeholder="All Departments" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Departments</SelectItem>
                  {departments.map((d) => <SelectItem key={d} value={d}>{d}</SelectItem>)}
                </SelectContent>
              </Select>
            )}
            {config.showLocationFilter && (
              <Select value={locFilter} onValueChange={setLocFilter}>
                <SelectTrigger className="w-[150px]"><SelectValue placeholder="All Locations" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Locations</SelectItem>
                  {locations.map((l) => <SelectItem key={l} value={l}>{l}</SelectItem>)}
                </SelectContent>
              </Select>
            )}
            {config.showSearch && (
              <div className="relative"><Search className="absolute left-3 top-2.5 h-4 w-4" style={{ color: `${config.textColor}50` }} /><Input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search jobs..." className="pl-9 w-[180px]" style={{ borderColor: `${config.textColor}20` }} /></div>
            )}
          </div>
        </div>

        {/* ── Table layout ── */}
        {config.jobListLayout === 'table' && (
          <div className="rounded-lg border overflow-hidden" style={{ borderColor: `${config.textColor}15` }}>
            <table className="w-full">
              <thead><tr style={{ backgroundColor: `${config.textColor}05` }} className="border-b text-left">
                <th className="px-4 py-2.5 text-xs font-medium" style={{ color: `${config.textColor}60` }}>Position</th>
                <th className="px-4 py-2.5 text-xs font-medium" style={{ color: `${config.textColor}60` }}>Department</th>
                <th className="px-4 py-2.5 text-xs font-medium" style={{ color: `${config.textColor}60` }}>Location</th>
                <th className="px-4 py-2.5 text-xs font-medium" style={{ color: `${config.textColor}60` }}>Type</th>
                {config.showApplicants && <th className="px-4 py-2.5 text-xs font-medium" style={{ color: `${config.textColor}60` }}>Applicants</th>}
                <th className="px-4 py-2.5 text-xs font-medium"></th>
              </tr></thead>
              <tbody>
                {filtered.map((j) => (
                  <tr key={j.id} className={cn("border-b last:border-0", j.isBoosted && j.matchScore >= 60 ? "bg-amber-50/30" : "")} style={{ borderColor: `${config.textColor}10` }}>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2 mb-0.5">
                        <Link to={`/careers/jobs/${j.id}`} className="text-sm font-medium hover:underline">{j.title}</Link>
                        {j.isBoosted && j.matchScore >= 60 && (
                          <Badge className="bg-amber-500 hover:bg-amber-600 text-[10px] h-4 px-1 flex items-center gap-1 shadow-none rounded-sm border-0 text-white"><Sparkles className="h-2.5 w-2.5"/> Boosted</Badge>
                        )}
                        {j.matchScore >= 60 && (
                          <TooltipProvider>
                            <Tooltip>
                              <TooltipTrigger asChild>
                                <Badge variant="outline" className="text-[10px] h-4 px-1 text-green-600 border-green-200 bg-green-50 flex items-center gap-1 cursor-help rounded-sm"><CheckCircle2 className="h-2.5 w-2.5"/> {j.matchScore}% Match</Badge>
                              </TooltipTrigger>
                              <TooltipContent side="right" className="p-2.5 max-w-xs">
                                <p className="font-semibold text-xs mb-1.5">Why this matches?</p>
                                <div className="text-[10px] space-y-1">
                                  {j.matchReasons.map((r: string, idx: number) => <p key={idx} className="text-green-700 font-medium">{r}</p>)}
                                </div>
                              </TooltipContent>
                            </Tooltip>
                          </TooltipProvider>
                        )}
                      </div>
                      {config.showSalary && <p className="text-[10px]" style={{ color: `${config.textColor}60` }}>{j.salary}</p>}
                    </td>
                    <td className="px-4 py-3"><span className="text-xs px-2 py-0.5 rounded" style={{ backgroundColor: `${primary}15`, color: primary }}>{j.dept}</span></td>
                    <td className="px-4 py-3 text-xs" style={{ color: `${config.textColor}70` }}>{j.location}</td>
                    <td className="px-4 py-3"><span className="text-xs px-2 py-0.5 rounded" style={{ backgroundColor: `${config.textColor}08` }}>{j.type}</span></td>
                    {config.showApplicants && <td className="px-4 py-3 text-xs"><span className="flex items-center gap-1"><Users className="h-3 w-3" />{j.applicants}</span></td>}
                    <td className="px-4 py-3">
                      <Link to={`/careers/jobs/${j.id}`}><button className="text-xs font-medium px-3 py-1.5 rounded-md transition-colors" style={config.applyBtnStyle === 'filled' ? { backgroundColor: primary, color: '#fff' } : { border: `1px solid ${primary}`, color: primary }}>{config.applyBtnText}</button></Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* ── Cards layout ── */}
        {config.jobListLayout === 'cards' && (
          <div className="grid gap-3 sm:grid-cols-2">
            {filtered.map((j) => (
              <div key={j.id} className={cn("rounded-lg border p-4", j.isBoosted && j.matchScore >= 60 ? "bg-amber-50/20 border-amber-200" : "")} style={!(j.isBoosted && j.matchScore >= 60) ? { borderColor: `${config.textColor}15` } : undefined}>
                <div className="flex items-start justify-between gap-2">
                  <Link to={`/careers/jobs/${j.id}`} className="text-sm font-semibold hover:underline flex-1">{j.title}</Link>
                  {j.isBoosted && j.matchScore >= 60 && (
                    <Badge className="bg-amber-500 hover:bg-amber-600 text-[10px] h-4 px-1 shadow-none rounded-sm border-0 text-white"><Sparkles className="h-2.5 w-2.5 mr-1"/> Boosted</Badge>
                  )}
                </div>
                {j.matchScore >= 60 && (
                  <div className="mt-1.5">
                    <TooltipProvider>
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <Badge variant="outline" className="text-[10px] h-4 px-1 text-green-600 border-green-200 bg-green-50 flex items-center w-fit cursor-help rounded-sm"><CheckCircle2 className="h-2.5 w-2.5 mr-1"/> {j.matchScore}% Match</Badge>
                        </TooltipTrigger>
                        <TooltipContent side="bottom" className="p-2.5 max-w-xs">
                          <p className="font-semibold text-xs mb-1.5">Why this matches?</p>
                          <div className="text-[10px] space-y-1">
                            {j.matchReasons.map((r: string, idx: number) => <p key={idx} className="text-green-700 font-medium">{r}</p>)}
                          </div>
                        </TooltipContent>
                      </Tooltip>
                    </TooltipProvider>
                  </div>
                )}
                <div className="flex items-center gap-2 mt-1">
                  <span className="text-[10px] px-1.5 py-0.5 rounded" style={{ backgroundColor: `${primary}15`, color: primary }}>{j.dept}</span>
                  <span className="text-[10px]" style={{ color: `${config.textColor}60` }}>{j.location}</span>
                </div>
                {config.showSalary && <p className="text-xs mt-1.5" style={{ color: `${config.textColor}60` }}>{j.salary}</p>}
                <div className="flex items-center justify-between mt-3">
                  <span className="text-[10px] px-1.5 py-0.5 rounded" style={{ backgroundColor: `${config.textColor}08` }}>{j.type}</span>
                  <Link to={`/careers/jobs/${j.id}`}><button className="text-xs font-medium px-3 py-1.5 rounded-md" style={config.applyBtnStyle === 'filled' ? { backgroundColor: primary, color: '#fff' } : { border: `1px solid ${primary}`, color: primary }}>{config.applyBtnText}</button></Link>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* ── Compact layout ── */}
        {config.jobListLayout === 'compact' && (
          <div className="space-y-2">
            {filtered.map((j) => (
              <div key={j.id} className={cn("flex items-center gap-4 rounded-lg border px-4 py-3", j.isBoosted && j.matchScore >= 60 ? "bg-amber-50/20 border-amber-200" : "")} style={!(j.isBoosted && j.matchScore >= 60) ? { borderColor: `${config.textColor}15` } : undefined}>
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <Link to={`/careers/jobs/${j.id}`} className="text-sm font-medium hover:underline">{j.title}</Link>
                    {j.isBoosted && j.matchScore >= 60 && (
                      <Badge className="bg-amber-500 hover:bg-amber-600 text-[10px] h-4 px-1 shadow-none rounded-sm border-0 text-white"><Sparkles className="h-2.5 w-2.5 mr-1"/> Boosted</Badge>
                    )}
                    {j.matchScore >= 60 && (
                      <TooltipProvider>
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <Badge variant="outline" className="text-[10px] h-4 px-1 text-green-600 border-green-200 bg-green-50 cursor-help rounded-sm"><CheckCircle2 className="h-2.5 w-2.5 mr-1"/> {j.matchScore}% Match</Badge>
                          </TooltipTrigger>
                          <TooltipContent side="right" className="p-2.5 max-w-xs">
                            <p className="font-semibold text-xs mb-1.5">Why this matches?</p>
                            <div className="text-[10px] space-y-1">
                              {j.matchReasons.map((r: string, idx: number) => <p key={idx} className="text-green-700 font-medium">{r}</p>)}
                            </div>
                          </TooltipContent>
                        </Tooltip>
                      </TooltipProvider>
                    )}
                  </div>
                  <p className="text-[10px]" style={{ color: `${config.textColor}60` }}>{j.dept} · {j.location} · {j.type}{config.showSalary ? ` · ${j.salary}` : ''}</p>
                </div>
                <Link to={`/careers/jobs/${j.id}`}><button className="text-xs font-medium px-3 py-1.5 rounded-md shrink-0" style={config.applyBtnStyle === 'filled' ? { backgroundColor: primary, color: '#fff' } : { border: `1px solid ${primary}`, color: primary }}>{config.applyBtnText}</button></Link>
              </div>
            ))}
          </div>
        )}

        {filtered.length === 0 && (
          <div className="text-center py-16"><Briefcase className="h-12 w-12 mx-auto mb-3" style={{ color: `${config.textColor}20` }} /><p className="text-sm" style={{ color: `${config.textColor}60` }}>No positions match your filters</p></div>
        )}
      </div>

      {/* ── Footer ── */}
      <footer className="border-t" style={{ borderColor: `${config.textColor}10`, backgroundColor: `${config.textColor}03` }}>
        {config.footerLayout === 'detailed' ? (
          <div className="max-w-5xl mx-auto px-6 py-6 grid gap-4 sm:grid-cols-3">
            <div>
              <div className="flex items-center gap-2 mb-2">{config.logoUrl ? <img src={config.logoUrl} alt="" className="h-6 w-6 rounded object-cover" /> : <div className="h-6 w-6 rounded flex items-center justify-center" style={{ backgroundColor: primary }}><Briefcase className="h-3 w-3 text-white" /></div>}<span className="text-xs font-bold">{config.companyName}</span></div>
              <p className="text-[10px]" style={{ color: `${config.textColor}60` }}>{config.about.slice(0, 120)}...</p>
            </div>
            <div><p className="text-xs font-semibold mb-2">Contact</p><div className="space-y-1 text-[10px]" style={{ color: `${config.textColor}70` }}><p>{config.email}</p><p>{config.phone}</p><p>{config.address}</p></div></div>
            <div><p className="text-xs font-semibold mb-2">Links</p><div className="space-y-1 text-[10px]" style={{ color: primary }}>{config.showPrivacyLink && <p className="cursor-pointer">Privacy Policy</p>}{config.showTermsLink && <p className="cursor-pointer">Terms of Service</p>}<p className="cursor-pointer">Contact Us</p></div></div>
          </div>
        ) : (
          <div className="max-w-5xl mx-auto px-6 py-4 flex items-center justify-between">
            <div className="flex items-center gap-2">{config.logoUrl ? <img src={config.logoUrl} alt="" className="h-6 w-6 rounded object-cover" /> : <div className="h-6 w-6 rounded flex items-center justify-center" style={{ backgroundColor: primary }}><Briefcase className="h-3 w-3 text-white" /></div>}<span className="text-xs font-medium">{config.companyName}</span></div>
            <div className="flex items-center gap-3 text-[10px]" style={{ color: `${config.textColor}60` }}>
              <span>{config.footerText}</span>
              {config.showPoweredBy && <span>Powered by Tracket</span>}
              {config.showPrivacyLink && <span className="cursor-pointer" style={{ color: primary }}>Privacy</span>}
              {config.showTermsLink && <span className="cursor-pointer" style={{ color: primary }}>Terms</span>}
            </div>
          </div>
        )}
      </footer>
    </div>
  )
}

