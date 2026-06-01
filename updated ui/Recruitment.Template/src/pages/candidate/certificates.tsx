import { useState } from 'react'
import { Link } from 'react-router-dom'
import {
  Award, Download, Eye, Share2, Search, Filter, Calendar,
  CheckCircle2, ExternalLink, Linkedin,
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

export const CERTIFICATES: Certificate[] = [
  { id: 'CRT-C1-1042', name: 'React.js — From Zero to Pro', issuer: 'Tracket Learning', tutor: 'Aman Sharma', issuedOn: 'Mar 24, 2026', category: 'Web Dev', courseId: 'c1', score: 92, color: '#3b82f6' },
  { id: 'CRT-T1-0827', name: 'JavaScript Fundamentals', issuer: 'Tracket Mock Tests', issuedOn: 'Feb 18, 2026', category: 'Programming', score: 88, color: '#f59e0b' },
  { id: 'CRT-C7-0654', name: 'Mastering SQL', issuer: 'Tracket Learning', tutor: 'Anil Kapoor', issuedOn: 'Jan 30, 2026', category: 'Data', courseId: 'c7', score: 84, color: '#6366f1' },
  { id: 'CRT-T7-0501', name: 'English Verbal Ability', issuer: 'Tracket Mock Tests', issuedOn: 'Jan 15, 2026', category: 'Verbal', score: 92, color: '#10b981' },
  { id: 'CRT-C2-0233', name: 'Data Structures in Java', issuer: 'Tracket Learning', tutor: 'Pooja Rao', issuedOn: 'Dec 12, 2025', category: 'Programming', courseId: 'c2', score: 78, color: '#8b5cf6' },
  { id: 'CRT-MI-0119', name: 'Mock Interview — Frontend', issuer: 'Tracket Mentoring', issuedOn: 'Nov 28, 2025', category: 'Mentoring', score: 86, color: '#ec4899' },
]

export default function CertificatesPage() {
  const [search, setSearch] = useState('')

  const filtered = CERTIFICATES.filter(c => !search || c.name.toLowerCase().includes(search.toLowerCase()))

  return (
    <CandidatePortalLayout
      title="My Certificates"
      subtitle="Verifiable, shareable, and auto-added to your profile & resume"
    >
      {/* Stats */}
      <div className="grid gap-3 sm:grid-cols-3 mb-6">
        <StatCard icon={Award} label="Total certificates" value={CERTIFICATES.length} hint="+2 this month" />
        <StatCard icon={CheckCircle2} label="Avg score" value={`${Math.round(CERTIFICATES.reduce((s, c) => s + (c.score || 0), 0) / CERTIFICATES.length)}%`} hint="Across all exams" />
        <StatCard icon={Calendar} label="Latest" value="Mar 24" hint="React.js Pro" />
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
