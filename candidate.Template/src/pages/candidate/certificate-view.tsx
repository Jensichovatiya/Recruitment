import { Link, useParams } from 'react-router-dom'
import {
  Award, Download, Share2, Linkedin, ArrowLeft, CheckCircle2,
  Copy, Globe, ExternalLink,
} from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import { CandidatePortalLayout } from '@/components/layout/candidate-portal-layout'
import { useState, useEffect } from 'react'
import { toast } from 'sonner'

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

export default function CertificateViewPage() {
  const candidateId = getDynamicCandidateId()
  const { id } = useParams()
  const [cert, setCert] = useState<Certificate | null>(null)
  const [loading, setLoading] = useState(true)
  const [candidateName, setCandidateName] = useState('Jane Doe')

  useEffect(() => {
    if (!candidateId) return
    fetch(`${import.meta.env.VITE_CANDIDATE_API_URL}/api/Candidate/GetProfile?candidateId=${candidateId}`)
      .then(r => r.json())
      .then(res => {
        if (res.success && res.data) {
          setCandidateName(`${res.data.firstName} ${res.data.lastName}`)
        }
      })

    fetch(`${import.meta.env.VITE_TUTOR_API_URL}/api/Certificates/GetByNumber/${id}`)
      .then(r => r.json())
      .then(res => {
        if (res.success && res.data) {
          const c = res.data
          setCert({
            id: c.certificateNumber,
            name: c.certificateName,
            issuer: c.issuer,
            issuedOn: new Date(c.issuedOn).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
            category: c.category,
            courseId: c.courseID,
            tutor: c.tutorName,
            score: c.score,
            color: c.color || '#3b82f6'
          })
        }
      })
      .catch(e => console.error(e))
  }, [id])

  if (!cert) {
    return (
      <CandidatePortalLayout title="Certificate" subtitle="Loading...">
        <div className="text-center py-12">Loading certificate...</div>
      </CandidatePortalLayout>
    )
  }

  const verifyUrl = `${window.location.origin}/verify/${cert.id}`

  return (
    <CandidatePortalLayout
      title="Certificate"
      subtitle={cert.id}
      actions={
        <Button variant="outline" size="sm" asChild>
          <Link to="/candidate/certificates"><ArrowLeft className="h-3.5 w-3.5 mr-1" />Back</Link>
        </Button>
      }
    >
      <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
        {/* Certificate */}
        <div>
          <Card className="overflow-hidden border-2" style={{ borderColor: cert.color }}>
            <div className="relative bg-card text-foreground" style={{ background: `linear-gradient(135deg, ${cert.color}10, transparent)` }}>
              <div className="p-10 text-center">
                <div className="flex items-center justify-center gap-2 mb-4">
                  <div className="h-10 w-10 rounded-md flex items-center justify-center" style={{ backgroundColor: cert.color, color: '#fff' }}>
                    <Award className="h-5 w-5" />
                  </div>
                  <span className="text-lg font-bold">Tracket Learning</span>
                </div>
                <p className="text-[10px] uppercase tracking-[0.3em] text-muted-foreground">Certificate of Achievement</p>
                <p className="text-xs text-muted-foreground mt-6">This is to certify that</p>
                <p className="text-3xl font-bold mt-1">{candidateName}</p>
                <p className="text-xs text-muted-foreground mt-4">has successfully completed the program</p>
                <p className="text-xl font-semibold mt-2" style={{ color: cert.color }}>{cert.name}</p>
                {cert.tutor && <p className="text-xs text-muted-foreground mt-1">taught by {cert.tutor}</p>}
                {cert.score !== undefined && (
                  <Badge className="mt-4" style={{ backgroundColor: cert.color, color: '#fff' }}>
                    Score {cert.score}%
                  </Badge>
                )}
                <Separator className="my-6" />
                <div className="grid grid-cols-3 gap-4 text-left max-w-md mx-auto">
                  <div>
                    <p className="text-[9px] uppercase tracking-wider text-muted-foreground">Issued</p>
                    <p className="text-xs font-medium mt-0.5">{cert.issuedOn}</p>
                  </div>
                  <div>
                    <p className="text-[9px] uppercase tracking-wider text-muted-foreground">Certificate ID</p>
                    <p className="text-xs font-mono mt-0.5">{cert.id}</p>
                  </div>
                  <div>
                    <p className="text-[9px] uppercase tracking-wider text-muted-foreground">Verify</p>
                    <p className="text-xs font-medium mt-0.5 truncate">verify.tracket.com</p>
                  </div>
                </div>
              </div>
              <div className="absolute top-3 right-3 opacity-10">
                <Award className="h-32 w-32" style={{ color: cert.color }} />
              </div>
            </div>
          </Card>
          <p className="text-[10px] text-muted-foreground mt-3 text-center flex items-center justify-center gap-1">
            <CheckCircle2 className="h-3 w-3 text-green-500" />Verified by Tracket · Cannot be forged
          </p>
        </div>

        {/* Actions */}
        <div className="space-y-4">
          <Card>
            <CardContent className="p-4 space-y-2">
              <p className="text-xs font-semibold mb-2">Share & download</p>
              <Button className="w-full" size="sm" onClick={() => window.print()}><Download className="mr-1.5 h-3.5 w-3.5" />Download PDF</Button>
              <Button variant="outline" className="w-full" size="sm" onClick={() => window.open(`https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(verifyUrl)}`, '_blank')}><Linkedin className="mr-1.5 h-3.5 w-3.5" />Add to LinkedIn</Button>
              <Button variant="outline" className="w-full" size="sm" onClick={() => { navigator.clipboard.writeText(verifyUrl); toast.success('Share link copied!') }}><Share2 className="mr-1.5 h-3.5 w-3.5" />Copy share link</Button>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-4 space-y-2 text-xs">
              <p className="font-semibold">Verification link</p>
              <div className="flex items-center gap-2 p-2 bg-muted/40 rounded font-mono text-[10px]">
                <Globe className="h-3 w-3 text-muted-foreground shrink-0" />
                <span className="truncate flex-1">{verifyUrl}</span>
                <button onClick={() => { navigator.clipboard.writeText(verifyUrl); toast.success('Copied') }} className="text-muted-foreground hover:text-foreground"><Copy className="h-3 w-3" /></button>
              </div>
              <p className="text-[10px] text-muted-foreground">Anyone can verify this credential at the link above.</p>
            </CardContent>
          </Card>

          <Card className="border-primary/30 bg-primary/5">
            <CardContent className="p-4 text-xs space-y-2">
              <p className="font-semibold flex items-center gap-1.5"><CheckCircle2 className="h-4 w-4 text-primary" />Auto-added</p>
              <p className="text-muted-foreground">This certificate now appears on your <Link to="/candidate/profile" className="text-primary font-medium">profile</Link> and <Link to="/candidate/resume" className="text-primary font-medium">resume</Link>.</p>
            </CardContent>
          </Card>

          {cert.courseId && (
            <Card>
              <CardContent className="p-4 text-xs">
                <p className="font-semibold mb-2">From course</p>
                <Link to={`/candidate/courses/${cert.courseId}`} className="text-primary hover:underline flex items-center gap-1">
                  {cert.name} <ExternalLink className="h-3 w-3" />
                </Link>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </CandidatePortalLayout>
  )
}

