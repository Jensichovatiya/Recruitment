import { useState, useMemo, useEffect } from 'react'
import { useDynamicCandidateId } from '@/hooks/use-dynamic-candidate'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import {
  Briefcase, MapPin, Search,
  Users, Globe, Mail,
} from 'lucide-react'
import { Link } from 'react-router-dom'
import { loadCareerConfig, CareerSiteConfig } from '@/lib/career-site-config'
import { cn } from '@/lib/utils'

function mapSettings(raw: any): CareerSiteConfig {
  return {
    companyName: 'Tracket',
    tagline: 'Building the future of HR technology',
    about: 'We are a fast-growing HR tech company building innovative recruitment solutions.',
    email: 'hr@tracket.io',
    phone: '+91 98765-43210',
    website: 'www.tracket.io',
    address: 'Purwokerto, Indonesia',
    primaryColor: '#0f766e',
    accentColor: '#10b981',
    bgColor: '#ffffff',
    textColor: '#1f2937',
    logoUrl: '/tracket-logo.svg',
    coverUrl: '',
    headerLayout: 'left-aligned',
    showHero: true,
    jobListLayout: 'table',
    showSalary: true,
    showApplicants: false,
    showDeptFilter: true,
    showLocationFilter: true,
    showSearch: true,
    applyBtnText: 'Apply Now',
    applyBtnStyle: 'filled',
    footerLayout: 'simple',
    footerText: '© 2026 Tracket. All rights reserved.',
    showPoweredBy: true,
    showPrivacyLink: true,
    showTermsLink: true,
  }
}

export default function CareersPage() {
  const [config, setConfig] = useState(loadCareerConfig())
  const [jobs, setJobs] = useState<any[]>([])
  const [search, setSearch] = useState('')
  const [deptFilter, setDeptFilter] = useState('all')
  const [locFilter, setLocFilter] = useState('all')
  const [preferredRoles, setPreferredRoles] = useState<string[]>([])
  const candidateId = useDynamicCandidateId()

  useEffect(() => {
    // 1. Fetch settings and jobs from career API
    fetch(`${import.meta.env.VITE_RECRUITMENT_API_URL}/api/CareerSite/get-data`)
      .then(res => res.json())
      .then(res => {
        if (res.success && res.data) {
          if (res.data.settings) {
            setConfig(mapSettings(res.data.settings))
          }
          if (res.data.jobs) {
            const mappedJobs = res.data.jobs.map((j: any) => {
              let salary = j.salaryRange || 'Not Disclosed'
              if (typeof salary === 'string') {
                salary = salary.replace(/â\x82\xb9/g, '₹').replace(/â‚¹/g, '₹')
              }
              return {
                id: j.id,
                title: j.position || 'No Title',
                dept: j.department || 'General',
                location: j.location || 'Remote',
                type: j.type || 'Full Time',
                salary: salary,
                posted: 'Recently',
                applicants: 0
              }
            })
            setJobs(mappedJobs)
          }
        }
      })
      .catch(err => console.error('Error fetching jobs:', err))
  }, [])

  useEffect(() => {
    if (!candidateId) return

    fetch(`${import.meta.env.VITE_CANDIDATE_API_URL}/api/Candidate/GetInterestsByCandidateId?candidateId=${candidateId}`)
      .then(res => res.json())
      .then(resData => {
        if (resData.success && resData.data && resData.data.roles) {
          setPreferredRoles(resData.data.roles)
        }
      })
      .catch(err => console.error('Error fetching preferred roles:', err))
  }, [candidateId])

  const primary = config.primaryColor

  const departments = useMemo(() => [...new Set(jobs.map((j) => j.dept))], [jobs])
  const locations = useMemo(() => [...new Set(jobs.map((j) => j.location))], [jobs])

  const filtered = useMemo(() => jobs.filter((j) => {
    if (search && !j.title.toLowerCase().includes(search.toLowerCase())) return false
    if (deptFilter !== 'all' && j.dept !== deptFilter) return false
    if (locFilter !== 'all' && j.location !== locFilter) return false

    if (preferredRoles && preferredRoles.length > 0) {
      const matchFound = preferredRoles.some(role => {
        const r = role.toLowerCase().trim();
        const title = j.title.toLowerCase().trim();
        
        // 1. Direct equal or substring match
        if (title.includes(r) || r.includes(title)) return true;
        
        // 2. Skill/Keyword mappings
        // HTML / CSS / JS / Frontend skills
        if (r.includes('html') || r.includes('css') || r.includes('javascript') || r.includes('js') || r.includes('typescript') || r.includes('ts') || r.includes('frontend') || r.includes('front-end')) {
          return title.includes('frontend') || title.includes('front-end') || title.includes('react') || title.includes('angular') || title.includes('vue') || title.includes('ui') || title.includes('web') || title.includes('mern') || title.includes('developer');
        }
        
        // React / MERN stack
        if (r.includes('react') || r.includes('mern') || r.includes('next.js') || r.includes('nextjs')) {
          return title.includes('react') || title.includes('mern') || title.includes('frontend') || title.includes('front-end') || title.includes('web') || title.includes('developer');
        }

        // Node / Backend skills
        if (r.includes('node') || r.includes('backend') || r.includes('back-end') || r.includes('express') || r.includes('mongodb') || r.includes('sql') || r.includes('c#') || r.includes('net') || r.includes('.net') || r.includes('java') || r.includes('python')) {
          return title.includes('backend') || title.includes('back-end') || title.includes('node') || title.includes('express') || title.includes('sql') || title.includes('java') || title.includes('python') || title.includes('net') || title.includes('c#') || title.includes('developer') || title.includes('mern');
        }

        // Full-Stack
        if (r.includes('full-stack') || r.includes('fullstack') || r.includes('mern') || r.includes('web developer')) {
          return title.includes('fullstack') || title.includes('full-stack') || title.includes('react') || title.includes('node') || title.includes('web') || title.includes('developer') || title.includes('mern');
        }

        // Designer / UI/UX
        if (r.includes('designer') || r.includes('ui/ux') || r.includes('figma') || r.includes('ui') || r.includes('ux') || r.includes('graphics')) {
          return title.includes('design') || title.includes('designer') || title.includes('ui') || title.includes('ux') || title.includes('web');
        }

        // Mobile
        if (r.includes('mobile') || r.includes('ios') || r.includes('android') || r.includes('flutter') || r.includes('react native')) {
          return title.includes('mobile') || title.includes('android') || title.includes('ios') || title.includes('flutter') || title.includes('react native') || title.includes('developer');
        }

        // DevOps
        if (r.includes('devops') || r.includes('cloud') || r.includes('aws') || r.includes('azure') || r.includes('docker') || r.includes('kubernetes')) {
          return title.includes('devops') || title.includes('aws') || title.includes('azure') || title.includes('cloud') || title.includes('docker') || title.includes('kubernetes');
        }

        return false;
      });
      
      if (!matchFound) return false;
    }
    return true;
  }), [search, deptFilter, locFilter, jobs, preferredRoles])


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
          <h3 className="text-lg font-bold">{filtered.length} Job Opportunity</h3>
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
                  <tr key={j.id} className="border-b last:border-0" style={{ borderColor: `${config.textColor}10` }}>
                    <td className="px-4 py-3"><Link to={`/careers/jobs/${j.id}`} className="text-sm font-medium hover:underline">{j.title}</Link>{config.showSalary && <p className="text-[10px]" style={{ color: `${config.textColor}60` }}>{j.salary}</p>}</td>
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
              <div key={j.id} className="rounded-lg border p-4" style={{ borderColor: `${config.textColor}15` }}>
                <Link to={`/careers/jobs/${j.id}`} className="text-sm font-semibold hover:underline">{j.title}</Link>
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
              <div key={j.id} className="flex items-center gap-4 rounded-lg border px-4 py-3" style={{ borderColor: `${config.textColor}15` }}>
                <div className="flex-1">
                  <Link to={`/careers/jobs/${j.id}`} className="text-sm font-medium hover:underline">{j.title}</Link>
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

