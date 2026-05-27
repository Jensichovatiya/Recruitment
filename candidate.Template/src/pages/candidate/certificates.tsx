import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import {
  Award, Download, Eye, Share2, Search, Filter, Calendar,
  CheckCircle2,
} from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { CandidatePortalLayout } from '@/components/layout/candidate-portal-layout'

export interface Certificate {
  id: string; name: string; issuer: string; issuedOn: string;
  category: string; courseId?: string; tutor?: string; score?: number;
  color: string;
}

const getDynamicCandidateId = (): string => {
  if (typeof window === 'undefined') return ''
  const params = new URLSearchParams(window.location.search)
  const queryId = params.get('candidateId')
  if (queryId) {
    window.localStorage.setItem('candidateId', queryId)
    return queryId
  }
  const savedId = window.localStorage.getItem('candidateId')
  if (savedId) return savedId

  const authRaw = window.localStorage.getItem('auth')
  if (authRaw) {
    try {
      const parsed = JSON.parse(authRaw)
      if (parsed?.userId) {
        return parsed.userId.toString()
      }
    } catch {}
  }
  return ''
}

export default function CertificatesPage() {
  const candidateId = getDynamicCandidateId()
  const [certificates, setCertificates] = useState<Certificate[]>([])
  const [search, setSearch] = useState('')

  useEffect(() => {
    if (!candidateId) return
    fetch(`${import.meta.env.VITE_MENTORING_API_URL}/api/Certificates/GetAll/${candidateId}`)
      .then(r => r.json())
      .then(res => {
        if (res.success && res.data) {
          const fetched = res.data.map((c: any) => ({
            id: c.certificateNumber,
            name: c.certificateName,
            issuer: c.issuer,
            issuedOn: new Date(c.issuedOn).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
            category: c.category,
            courseId: c.courseID,
            tutor: c.tutorName,
            score: c.score,
            color: c.color || '#3b82f6'
          }))
          setCertificates(fetched)
        }
      })
      .catch(e => console.error(e))
  }, [candidateId])

  const filtered = certificates.filter(c => !search || c.name.toLowerCase().includes(search.toLowerCase()))

  const latestCert = certificates.sort((a, b) => new Date(b.issuedOn).getTime() - new Date(a.issuedOn).getTime())[0]
  const latestValue = latestCert ? new Date(latestCert.issuedOn).toLocaleDateString('en-US', { month: 'short', year: '2-digit' }) : 'None'
  const latestHint = latestCert ? latestCert.name : 'Start a mock test to earn'

  return (
    <CandidatePortalLayout
      title="My Certificates"
      subtitle="Verifiable, shareable, and auto-added to your profile & resume"
    >
      {/* Stats */}
      <div className="grid gap-3 sm:grid-cols-3 mb-6">
        <StatCard icon={Award} label="Total certificates" value={certificates.length} hint="Verified achievements" />
        <StatCard icon={CheckCircle2} label="Avg score" value={`${certificates.length > 0 ? Math.round(certificates.reduce((s, c) => s + (c.score || 0), 0) / certificates.length) : 0}%`} hint="Across all exams" />
        <StatCard icon={Calendar} label="Latest" value={latestValue} hint={latestHint} />
      </div>

      <Card className="mb-4">
        <CardContent className="p-4">
          <div className="relative">
            <Search className="h-3.5 w-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 text-muted-foreground" />
            <Input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search certificates…" className="h-9 pl-8 text-xs" />
          </div>
        </CardContent>
      </Card>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {filtered.map((c) => (
          <Card key={c.id} className="overflow-hidden hover:border-primary/40 transition-colors group">
            <Link to={`/candidate/certificates/${c.id}`}>
              <div
                className="aspect-[3/2] flex items-center justify-center text-white relative p-5"
                style={{ background: `linear-gradient(135deg, ${c.color}, ${c.color}aa)` }}
              >
                <Award className="absolute top-3 right-3 h-5 w-5 opacity-50" />
                <div className="text-center">
                  <p className="text-[9px] uppercase tracking-widest opacity-90">Certificate of Achievement</p>
                  <p className="text-base font-bold mt-1.5 leading-tight">{c.name}</p>
                  <p className="text-[10px] opacity-90 mt-2">Issued {c.issuedOn}</p>
                </div>
              </div>
            </Link>
            <CardContent className="p-3 space-y-2">
              <div className="flex items-center justify-between">
                <Badge variant="outline" className="text-[10px]">{c.category}</Badge>
                {c.score && <span className="text-[10px] font-medium text-muted-foreground">Score {c.score}%</span>}
              </div>
              <p className="text-[10px] text-muted-foreground">{c.issuer}{c.tutor ? ` · ${c.tutor}` : ''}</p>
              <div className="flex gap-1.5">
                <Button asChild size="sm" variant="outline" className="flex-1 h-7 text-xs">
                  <Link to={`/candidate/certificates/${c.id}`}><Eye className="h-3 w-3 mr-1" />View</Link>
                </Button>
                <Button size="icon-sm" variant="outline"><Download className="h-3.5 w-3.5" /></Button>
                <Button size="icon-sm" variant="outline"><Share2 className="h-3.5 w-3.5" /></Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {filtered.length === 0 && (
        <div className="text-center py-12">
          <Filter className="h-12 w-12 text-muted-foreground/30 mx-auto mb-3" />
          <p className="text-sm text-muted-foreground">No certificates found</p>
          <Button asChild className="mt-3" size="sm"><Link to="/candidate/courses">Browse courses</Link></Button>
        </div>
      )}
    </CandidatePortalLayout>
  )
}

function StatCard({ icon: Icon, label, value, hint }: { icon: any; label: string; value: any; hint: string }) {
  return (
    <Card><CardContent className="p-4 flex items-center gap-3">
      <div className="h-9 w-9 rounded-md bg-primary/10 text-primary flex items-center justify-center"><Icon className="h-4 w-4" /></div>
      <div><p className="text-xs text-muted-foreground">{label}</p><p className="text-lg font-bold leading-tight">{value}</p><p className="text-[10px] text-muted-foreground">{hint}</p></div>
    </CardContent></Card>
  )
}


export const CERTIFICATES: any[] = [];

