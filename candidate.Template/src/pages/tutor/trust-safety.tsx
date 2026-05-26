import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import {
  ShieldCheck, ShieldAlert, AlertCircle, CheckCircle2, XCircle, Flag,
  FileText, BookOpen, Users, MessageSquare, ExternalLink,
  Clock, Send, AlertTriangle, BadgeCheck, Lock, Loader2,
} from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Textarea } from '@/components/ui/textarea'
import { Separator } from '@/components/ui/separator'
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription } from '@/components/ui/sheet'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Progress } from '@/components/ui/progress'
import { TutorPortalLayout } from '@/components/layout/tutor-portal-layout'
import { toast } from 'sonner'
import { cn } from '@/lib/utils'

type AccountHealth = 'excellent' | 'good' | 'warning' | 'restricted'
type ReportStatus = 'open' | 'reviewing' | 'resolved' | 'dismissed'
type ReviewStatus = 'pending' | 'approved' | 'rejected' | 'changes-requested'

interface Report {
  id: string
  reportedAt: string
  reportedBy: string
  targetType: 'course' | 'message' | 'review'
  targetTitle: string
  reason: string
  details: string
  status: ReportStatus
  outcome?: string
}

interface Strike {
  id: string
  issuedAt: string
  policy: string
  severity: 'minor' | 'major'
  description: string
  expiresAt: string
  appealable: boolean
  isAppealed: boolean
}

interface ReviewQueueItem {
  id: string
  courseTitle: string
  submittedAt: string
  status: ReviewStatus
  reviewer?: string
  estimatedDecisionAt: string
  notes?: string
}

const HEALTH_META: Record<AccountHealth, { label: string; cls: string; score: number; icon: React.ComponentType<{ className?: string }> }> = {
  excellent: { label: 'Excellent', cls: 'text-green-600 dark:text-green-400', score: 95, icon: ShieldCheck },
  good: { label: 'Good', cls: 'text-blue-600 dark:text-blue-400', score: 78, icon: ShieldCheck },
  warning: { label: 'Needs attention', cls: 'text-amber-600 dark:text-amber-400', score: 55, icon: ShieldAlert },
  restricted: { label: 'Restricted', cls: 'text-destructive', score: 25, icon: XCircle },
}

const REPORT_STATUS_META: Record<ReportStatus, { label: string; cls: string }> = {
  open: { label: 'Open', cls: 'bg-amber-500/15 text-amber-700 dark:text-amber-400 border-amber-500/30' },
  reviewing: { label: 'Under review', cls: 'bg-blue-500/15 text-blue-700 dark:text-blue-400 border-blue-500/30' },
  resolved: { label: 'Resolved', cls: 'bg-green-500/15 text-green-700 dark:text-green-400 border-green-500/30' },
  dismissed: { label: 'Dismissed', cls: 'bg-muted text-muted-foreground border-border' },
}

const REVIEW_STATUS_META: Record<ReviewStatus, { label: string; cls: string; icon: React.ComponentType<{ className?: string }> }> = {
  pending: { label: 'Pending', cls: 'bg-blue-500/15 text-blue-700 dark:text-blue-400 border-blue-500/30', icon: Clock },
  approved: { label: 'Approved', cls: 'bg-green-500/15 text-green-700 dark:text-green-400 border-green-500/30', icon: CheckCircle2 },
  rejected: { label: 'Rejected', cls: 'bg-destructive/15 text-destructive border-destructive/30', icon: XCircle },
  'changes-requested': { label: 'Changes requested', cls: 'bg-amber-500/15 text-amber-700 dark:text-amber-400 border-amber-500/30', icon: AlertCircle },
}

const POLICIES = [
  { id: 'community', title: 'Community guidelines', desc: 'How students and tutors should treat each other', updated: '2026-04-01' },
  { id: 'content', title: 'Content standards', desc: 'What can and cannot be taught on Tracket', updated: '2026-03-15' },
  { id: 'refund', title: 'Refund policy', desc: '30-day refund window and dispute resolution', updated: '2026-02-10' },
  { id: 'antifraud', title: 'Anti-fraud & abuse', desc: 'Spam, fake reviews, off-platform solicitation', updated: '2026-01-22' },
  { id: 'copyright', title: 'Copyright & DMCA', desc: 'How to report or respond to copyright claims', updated: '2025-12-05' },
  { id: 'privacy', title: 'Privacy & data handling', desc: 'How student data is collected, used, and protected', updated: '2025-11-18' },
]

const getDynamicTutorId = (): string => {
  if (typeof window === 'undefined') return '1'
  const params = new URLSearchParams(window.location.search)
  const queryId = params.get('tutorId')
  if (queryId) {
    window.localStorage.setItem('tutorId', queryId)
    return queryId
  }
  const savedId = window.localStorage.getItem('tutorId')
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
  return '1'
}

export default function TutorTrustSafetyPage() {
  const tutorId = getDynamicTutorId()
  const [tab, setTab] = useState('overview')
  const [loading, setLoading] = useState(true)

  // Dynamic States from API
  const [healthScore, setHealthScore] = useState(100)
  const [healthStatus, setHealthStatus] = useState<AccountHealth>('excellent')
  const [reports, setReports] = useState<Report[]>([])
  const [strikes, setStrikes] = useState<Strike[]>([])
  const [reviews, setReviews] = useState<ReviewQueueItem[]>([])

  // Modal dialog states
  const [detailReport, setDetailReport] = useState<Report | null>(null)
  const [appealStrike, setAppealStrike] = useState<Strike | null>(null)
  const [reportOpen, setReportOpen] = useState(false)

  const loadData = () => {
    setLoading(true)
    fetch(`${import.meta.env.VITE_TUTOR_API_URL}/api/TrustSafety/Get/${tutorId}`)
      .then(res => res.json())
      .then(resData => {
        if (resData.success && resData.data) {
          const d = resData.data
          setHealthScore(d.healthScore)
          setHealthStatus(d.healthStatus)
          setReports(d.reports || [])
          setStrikes(d.strikes || [])
          setReviews(d.reviews || [])
        }
        setLoading(false)
      })
      .catch(err => {
        console.error('Error loading trust safety details:', err)
        setLoading(false)
      })
  }

  useEffect(() => {
    loadData()
  }, [tutorId])

  if (loading) {
    return (
      <TutorPortalLayout title="Trust & Safety" subtitle="Account health, reports, content reviews, and platform policies">
        <div className="flex h-[400px] items-center justify-center">
          <div className="flex flex-col items-center gap-2">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
            <p className="text-xs text-muted-foreground">Loading account health metrics...</p>
          </div>
        </div>
      </TutorPortalLayout>
    )
  }

  const healthMeta = HEALTH_META[healthStatus] || HEALTH_META['excellent']
  const HealthIcon = healthMeta.icon

  return (
    <TutorPortalLayout
      title="Trust & Safety"
      subtitle="Account health, reports, content reviews, and platform policies"
      actions={
        <Button size="sm" variant="outline" onClick={() => setReportOpen(true)}>
          <Flag className="mr-1.5 h-3.5 w-3.5" />Report an issue
        </Button>
      }
    >
      <div className="grid lg:grid-cols-3 gap-5 mb-5">
        <Card className={cn('lg:col-span-2', healthStatus === 'warning' && 'border-amber-500/40 bg-amber-500/5', healthStatus === 'restricted' && 'border-destructive/40 bg-destructive/5')}>
          <CardContent className="p-5">
            <div className="flex items-start gap-4">
              <div className={cn('h-12 w-12 rounded-full flex items-center justify-center shrink-0',
                healthStatus === 'excellent' && 'bg-green-500/15',
                healthStatus === 'good' && 'bg-blue-500/15',
                healthStatus === 'warning' && 'bg-amber-500/15',
                healthStatus === 'restricted' && 'bg-destructive/15',
              )}>
                <HealthIcon className={cn('h-6 w-6', healthMeta.cls)} />
              </div>
              <div className="flex-1">
                <div className="flex items-center gap-2 flex-wrap">
                  <p className="text-xs text-muted-foreground uppercase tracking-wider">Account health</p>
                  <Badge variant="outline" className="text-[10px]">{healthMeta.label}</Badge>
                </div>
                <p className={cn('text-2xl font-bold', healthMeta.cls)}>{healthScore} / 100</p>
                <Progress value={healthScore} className="h-1.5 mt-2 mb-3" />
                <p className="text-xs text-muted-foreground">
                  {healthStatus === 'excellent' && 'You are in great standing. Keep up the high content quality and quick response time.'}
                  {healthStatus === 'good' && 'You are in good standing. Address any policy updates to secure an excellent rating.'}
                  {healthStatus === 'warning' && 'Your account needs attention. Address the open issues below to restore good standing.'}
                  {healthStatus === 'restricted' && 'Your account is restricted. Contact support and resolve the issues below to restore full access.'}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2"><CardTitle className="text-sm">At a glance</CardTitle></CardHeader>
          <CardContent className="space-y-2.5 text-xs">
            <GlanceRow icon={<Flag className="h-3.5 w-3.5" />} label="Open reports" value={reports.filter(r => r.status !== 'resolved' && r.status !== 'dismissed').length} />
            <GlanceRow icon={<AlertTriangle className="h-3.5 w-3.5" />} label="Active strikes" value={strikes.filter(s => new Date(s.expiresAt) > new Date()).length} />
            <GlanceRow icon={<BookOpen className="h-3.5 w-3.5" />} label="Courses in review" value={reviews.filter(r => r.status === 'pending' || r.status === 'changes-requested').length} />
            <Separator />
            <GlanceRow icon={<MessageSquare className="h-3.5 w-3.5" />} label="Avg response time" value="4h" />
            <GlanceRow icon={<Users className="h-3.5 w-3.5" />} label="Refund rate" value="0.8%" />
          </CardContent>
        </Card>
      </div>

      <Tabs value={tab} onValueChange={setTab}>
        <TabsList>
          <TabsTrigger value="overview" className="text-xs">Overview</TabsTrigger>
          <TabsTrigger value="reports" className="text-xs">Reports ({reports.length})</TabsTrigger>
          <TabsTrigger value="strikes" className="text-xs">Strikes ({strikes.length})</TabsTrigger>
          <TabsTrigger value="reviews" className="text-xs">Course reviews ({reviews.length})</TabsTrigger>
          <TabsTrigger value="policies" className="text-xs">Policies</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="mt-4 space-y-5">
          <Card>
            <CardHeader className="pb-2"><CardTitle className="text-sm flex items-center gap-2"><BadgeCheck className="h-4 w-4" />Tutor certifications</CardTitle></CardHeader>
            <CardContent className="space-y-2">
              <CertRow icon={<CheckCircle2 className="h-3.5 w-3.5 text-green-600 dark:text-green-400" />} label="Email verified" desc="Confirmed at signup" />
              <CertRow icon={<CheckCircle2 className="h-3.5 w-3.5 text-green-600 dark:text-green-400" />} label="Phone verified" desc="Confirmed via SMS OTP" />
              <CertRow icon={<CheckCircle2 className="h-3.5 w-3.5 text-green-600 dark:text-green-400" />} label="PAN linked" desc="Required for TDS compliance" />
              <CertRow icon={<XCircle className="h-3.5 w-3.5 text-muted-foreground" />} label="Government ID verified" desc="Unlocks skill-certified instructor badge" action={<Button size="sm" variant="outline" className="h-7 text-[10px]" onClick={() => toast.success('ID verification flow starting…')}>Verify ID</Button>} />
              <CertRow icon={<CheckCircle2 className="h-3.5 w-3.5 text-green-600 dark:text-green-400" />} label="Expert reviewer status" desc="Reviewed by curriculum team" />
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2"><CardTitle className="text-sm flex items-center gap-2"><Lock className="h-4 w-4" />Security recommendations</CardTitle></CardHeader>
            <CardContent className="space-y-2">
              <SecurityRec ok label="Two-factor authentication enabled" desc="Authenticator app set up" />
              <SecurityRec ok label="Strong password (12+ chars)" desc="Last changed 47 days ago" />
              <SecurityRec ok={false} label="Backup codes generated" desc="Generate them in case you lose your authenticator" action={<Link to="/tutor/settings" className="text-xs text-primary hover:underline">Go to settings</Link>} />
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="reports" className="mt-4">
          <Card>
            <CardContent className="p-0">
              <table className="w-full">
                <thead className="bg-muted/40 border-b">
                  <tr className="text-left text-[10px] uppercase text-muted-foreground">
                    <th className="px-4 py-2.5">Date</th>
                    <th className="px-4 py-2.5">Type</th>
                    <th className="px-4 py-2.5">Target</th>
                    <th className="px-4 py-2.5">Reason</th>
                    <th className="px-4 py-2.5">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {reports.map(r => (
                    <tr key={r.id} className="border-b last:border-0 text-xs hover:bg-muted/30 cursor-pointer" onClick={() => setDetailReport(r)}>
                      <td className="px-4 py-3">{r.reportedAt}</td>
                      <td className="px-4 py-3 capitalize text-muted-foreground">{r.targetType}</td>
                      <td className="px-4 py-3">{r.targetTitle}</td>
                      <td className="px-4 py-3 text-muted-foreground">{r.reason}</td>
                      <td className="px-4 py-3">
                        <Badge variant="outline" className={cn('text-[10px]', REPORT_STATUS_META[r.status]?.cls || 'bg-muted')}>
                          {REPORT_STATUS_META[r.status]?.label || r.status}
                        </Badge>
                      </td>
                    </tr>
                  ))}
                  {reports.length === 0 && (
                    <tr>
                      <td colSpan={5} className="py-8 text-center text-xs text-muted-foreground">No reports generated.</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="strikes" className="mt-4 space-y-3">
          {strikes.length === 0 ? (
            <Card>
              <CardContent className="p-8 text-center">
                <ShieldCheck className="h-10 w-10 text-green-500/60 mx-auto mb-3" />
                <p className="text-sm font-medium">No active strikes</p>
                <p className="text-xs text-muted-foreground mt-1">Your account is clear of policy violations.</p>
              </CardContent>
            </Card>
          ) : (
            strikes.map(s => {
              const expired = new Date(s.expiresAt) < new Date()
              return (
                <Card key={s.id} className={cn(!expired && s.severity === 'major' && 'border-destructive/40 bg-destructive/5', !expired && s.severity === 'minor' && 'border-amber-500/40 bg-amber-500/5')}>
                  <CardContent className="p-4">
                    <div className="flex items-start gap-3">
                      <AlertTriangle className={cn('h-5 w-5 shrink-0 mt-0.5', s.severity === 'major' ? 'text-destructive' : 'text-amber-600 dark:text-amber-400')} />
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <p className="text-sm font-medium">{s.policy}</p>
                          <Badge variant="outline" className={cn('text-[10px] capitalize',
                            s.severity === 'major' ? 'bg-destructive/15 text-destructive border-destructive/30' : 'bg-amber-500/15 text-amber-700 dark:text-amber-400 border-amber-500/30',
                          )}>{s.severity}</Badge>
                          {expired && <Badge variant="outline" className="text-[10px]">Expired</Badge>}
                          {s.isAppealed && <Badge className="text-[10px] bg-green-500/15 text-green-700 dark:text-green-400 border-green-500/30" variant="outline">Appeal Filed</Badge>}
                        </div>
                        <p className="text-xs text-muted-foreground mt-1">{s.description}</p>
                        <div className="flex items-center gap-3 mt-2 text-[10px] text-muted-foreground">
                          <span>Issued {s.issuedAt}</span>
                          <span>·</span>
                          <span>{expired ? 'Expired' : 'Expires'} {s.expiresAt}</span>
                        </div>
                      </div>
                      {s.appealable && !expired && !s.isAppealed && (
                        <Button size="sm" variant="outline" className="h-7 text-[10px] shrink-0" onClick={() => setAppealStrike(s)}>
                          File appeal
                        </Button>
                      )}
                    </div>
                  </CardContent>
                </Card>
              )
            })
          )}
        </TabsContent>

        <TabsContent value="reviews" className="mt-4">
          <Card>
            <CardContent className="p-0">
              <table className="w-full">
                <thead className="bg-muted/40 border-b">
                  <tr className="text-left text-[10px] uppercase text-muted-foreground">
                    <th className="px-4 py-2.5">Course</th>
                    <th className="px-4 py-2.5">Submitted</th>
                    <th className="px-4 py-2.5">Reviewer</th>
                    <th className="px-4 py-2.5">Decision by</th>
                    <th className="px-4 py-2.5">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {reviews.map(rv => {
                    const StatusIcon = REVIEW_STATUS_META[rv.status]?.icon || Clock
                    return (
                      <tr key={rv.id} className="border-b last:border-0 text-xs align-top animate-fade-in">
                        <td className="px-4 py-3 font-medium">{rv.courseTitle}{rv.notes && (
                          <p className="text-[10px] text-muted-foreground font-normal mt-1 max-w-md">{rv.notes}</p>
                        )}</td>
                        <td className="px-4 py-3 text-muted-foreground">{rv.submittedAt}</td>
                        <td className="px-4 py-3 text-muted-foreground">{rv.reviewer || '—'}</td>
                        <td className="px-4 py-3 text-muted-foreground">{rv.estimatedDecisionAt}</td>
                        <td className="px-4 py-3">
                          <Badge variant="outline" className={cn('text-[10px] gap-1', REVIEW_STATUS_META[rv.status]?.cls || 'bg-muted')}>
                            <StatusIcon className="h-3 w-3" />{REVIEW_STATUS_META[rv.status]?.label || rv.status}
                          </Badge>
                        </td>
                      </tr>
                    )
                  })}
                  {reviews.length === 0 && (
                    <tr>
                      <td colSpan={5} className="py-8 text-center text-xs text-muted-foreground">No curriculum reviews.</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="policies" className="mt-4">
          <div className="grid sm:grid-cols-2 gap-3">
            {POLICIES.map(p => (
              <Card key={p.id} className="hover:border-primary/40 transition-colors cursor-pointer" onClick={() => toast.success(`Opening policy: ${p.title}`)}>
                <CardContent className="p-4">
                  <div className="flex items-start gap-3">
                    <div className="h-8 w-8 rounded-md bg-primary/10 text-primary flex items-center justify-center shrink-0"><FileText className="h-4 w-4" /></div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium">{p.title}</p>
                      <p className="text-[10px] text-muted-foreground mt-0.5">{p.desc}</p>
                      <p className="text-[10px] text-muted-foreground mt-1">Updated {p.updated}</p>
                    </div>
                    <ExternalLink className="h-3.5 w-3.5 text-muted-foreground shrink-0" />
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>
      </Tabs>

      <ReportDetailSheet report={detailReport} onClose={() => setDetailReport(null)} />
      <AppealDialog strike={appealStrike} onClose={() => setAppealStrike(null)} tutorId={tutorId} onSave={loadData} />
      <ReportIssueDialog open={reportOpen} onClose={() => setReportOpen(false)} tutorId={tutorId} onSave={loadData} />
    </TutorPortalLayout>
  )
}

function GlanceRow({ icon, label, value }: { icon: React.ReactNode; label: string; value: number | string }) {
  return (
    <div className="flex items-center justify-between">
      <span className="flex items-center gap-2 text-muted-foreground">{icon}{label}</span>
      <span className="font-semibold">{value}</span>
    </div>
  )
}

function CertRow({ icon, label, desc, action }: { icon: React.ReactNode; label: string; desc: string; action?: React.ReactNode }) {
  return (
    <div className="flex items-start gap-3 p-2 rounded-md border bg-muted/30">
      <div className="shrink-0 mt-0.5">{icon}</div>
      <div className="flex-1 min-w-0">
        <p className="text-xs font-medium">{label}</p>
        <p className="text-[10px] text-muted-foreground">{desc}</p>
      </div>
      {action}
    </div>
  )
}

function SecurityRec({ ok, label, desc, action }: { ok: boolean; label: string; desc: string; action?: React.ReactNode }) {
  return (
    <div className="flex items-start gap-3 p-2 rounded-md border bg-muted/30">
      <div className="shrink-0 mt-0.5">
        {ok ? <CheckCircle2 className="h-3.5 w-3.5 text-green-600 dark:text-green-400" /> : <AlertCircle className="h-3.5 w-3.5 text-amber-600 dark:text-amber-400" />}
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-xs font-medium">{label}</p>
        <p className="text-[10px] text-muted-foreground">{desc}</p>
      </div>
      {action}
    </div>
  )
}

function ReportDetailSheet({ report, onClose }: { report: Report | null; onClose: () => void }) {
  if (!report) return null
  return (
    <Sheet open={!!report} onOpenChange={(o) => !o && onClose()}>
      <SheetContent side="right" className="w-[460px] sm:max-w-[460px] p-0 flex flex-col">
        <SheetHeader className="px-5 py-4 border-b shrink-0">
          <SheetTitle className="text-base flex items-center justify-between">
            <span>Report details</span>
            <Badge variant="outline" className={cn('text-[10px]', REPORT_STATUS_META[report.status]?.cls || 'bg-muted')}>
              {REPORT_STATUS_META[report.status]?.label || report.status}
            </Badge>
          </SheetTitle>
          <SheetDescription className="text-xs font-mono">{report.id}</SheetDescription>
        </SheetHeader>
        <div className="flex-1 overflow-y-auto px-5 py-5 space-y-4">
          <Row label="Reported" value={report.reportedAt} />
          <Row label="By" value={report.reportedBy} />
          <Row label="Type" value={<span className="capitalize">{report.targetType}</span>} />
          <Row label="Target" value={report.targetTitle} />
          <Row label="Reason" value={report.reason} />
          <Separator />
          <div>
            <p className="text-[10px] uppercase tracking-wider text-muted-foreground mb-1">Details</p>
            <p className="text-xs text-muted-foreground">{report.details}</p>
          </div>
          {report.outcome && (
            <>
              <Separator />
              <div className="rounded-md border border-green-500/30 bg-green-500/5 p-3">
                <p className="text-[10px] uppercase tracking-wider text-green-700 dark:text-green-400 mb-1">Outcome</p>
                <p className="text-xs">{report.outcome}</p>
              </div>
            </>
          )}
        </div>
        <div className="border-t px-5 py-3 shrink-0">
          <Button variant="outline" className="w-full" onClick={onClose}>Close</Button>
        </div>
      </SheetContent>
    </Sheet>
  )
}

function Row({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="flex items-center justify-between text-xs">
      <span className="text-muted-foreground">{label}</span>
      <span className="font-medium">{value}</span>
    </div>
  )
}

function AppealDialog({ strike, onClose, tutorId, onSave }: { strike: Strike | null; onClose: () => void; tutorId: string; onSave: () => void }) {
  const [reason, setReason] = useState('')
  const [saving, setSaving] = useState(false)
  if (!strike) return null

  const handleSubmit = () => {
    if (reason.trim().length < 20) { toast.error('Please explain your appeal in at least 20 characters'); return }
    setSaving(true)

    fetch(`${import.meta.env.VITE_TUTOR_API_URL}/api/TrustSafety/AppealStrike`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ tutorId: parseInt(tutorId), strikeId: strike.id, appealReason: reason })
    })
      .then(res => res.json())
      .then(resData => {
        if (resData.success) {
          toast.success('Appeal submitted — we will review within 5 business days')
          onSave()
          setReason('')
          onClose()
        } else {
          toast.error(resData.message || 'Error submitting appeal')
        }
        setSaving(false)
      })
      .catch(err => {
        console.error(err)
        toast.error('Network error filing appeal')
        setSaving(false)
      })
  }

  return (
    <Dialog open={!!strike} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="sm:max-w-[480px]">
        <DialogHeader>
          <DialogTitle className="text-base">Appeal strike</DialogTitle>
          <DialogDescription className="text-xs">
            Strike: <span className="font-medium">{strike.policy}</span>. Issued {strike.issuedAt}.
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-2 py-2">
          <Label className="text-xs">Why should this strike be removed? *</Label>
          <Textarea
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            placeholder="Explain what happened and why this strike is incorrect…"
            className="text-xs min-h-[120px]"
            maxLength={1000}
            disabled={saving}
          />
          <p className="text-[10px] text-muted-foreground">{reason.length}/1000 · false appeals may extend the strike duration</p>
        </div>
        <DialogFooter>
          <Button variant="outline" size="sm" onClick={() => { setReason(''); onClose() }} disabled={saving}>Cancel</Button>
          <Button size="sm" onClick={handleSubmit} disabled={saving}>
            {saving ? <Loader2 className="h-3.5 w-3.5 animate-spin mr-1.5" /> : <Send className="h-3.5 w-3.5 mr-1.5" />}
            Submit appeal
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

function ReportIssueDialog({ open, onClose, tutorId, onSave }: { open: boolean; onClose: () => void; tutorId: string; onSave: () => void }) {
  const [issueType, setIssueType] = useState('')
  const [target, setTarget] = useState('')
  const [details, setDetails] = useState('')
  const [saving, setSaving] = useState(false)

  const handleSubmit = () => {
    if (!issueType) { toast.error('Pick an issue type'); return }
    if (!target.trim()) { toast.error('Tell us who or what to report'); return }
    if (details.trim().length < 20) { toast.error('Please give at least 20 characters of context'); return }
    setSaving(true)

    fetch(`${import.meta.env.VITE_TUTOR_API_URL}/api/TrustSafety/ReportIssue`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ tutorId: parseInt(tutorId), issueType, target, details })
    })
      .then(res => res.json())
      .then(resData => {
        if (resData.success) {
          toast.success('Report received — Trust & Safety will review within 24 hours')
          onSave()
          setIssueType(''); setTarget(''); setDetails('')
          onClose()
        } else {
          toast.error(resData.message || 'Error submitting report')
        }
        setSaving(false)
      })
      .catch(err => {
        console.error(err)
        toast.error('Network error submitting report')
        setSaving(false)
      })
  }

  return (
    <Dialog open={open} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle className="text-base">Report an issue</DialogTitle>
          <DialogDescription className="text-xs">
            Help us keep Tracket safe. Reports are confidential — the reported user won't see your name.
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-3 py-2">
          <div className="space-y-1.5">
            <Label className="text-xs">Issue type *</Label>
            <Select value={issueType} onValueChange={setIssueType} disabled={saving}>
              <SelectTrigger className="h-9 text-xs"><SelectValue placeholder="Choose category…" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="spam" className="text-xs">Spam / promotional</SelectItem>
                <SelectItem value="harassment" className="text-xs">Harassment / abuse</SelectItem>
                <SelectItem value="off-platform" className="text-xs">Off-platform solicitation</SelectItem>
                <SelectItem value="impersonation" className="text-xs">Impersonation</SelectItem>
                <SelectItem value="copyright" className="text-xs">Copyright violation</SelectItem>
                <SelectItem value="fake-review" className="text-xs">Fake or coordinated reviews</SelectItem>
                <SelectItem value="content" className="text-xs">Inappropriate course content</SelectItem>
                <SelectItem value="other" className="text-xs">Other</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1.5">
            <Label className="text-xs">Who or what are you reporting? *</Label>
            <Input
              value={target}
              onChange={(e) => setTarget(e.target.value)}
              placeholder="Username, course title, URL…"
              className="h-9 text-xs"
              maxLength={200}
              disabled={saving}
            />
          </div>
          <div className="space-y-1.5">
            <Label className="text-xs">What happened? *</Label>
            <Textarea
              value={details}
              onChange={(e) => setDetails(e.target.value)}
              placeholder="Include dates, screenshots URLs, message text, or any context that helps us investigate."
              className="text-xs min-h-[120px]"
              maxLength={2000}
              disabled={saving}
            />
            <p className="text-[10px] text-muted-foreground">{details.length}/2000</p>
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" size="sm" onClick={() => { setIssueType(''); setTarget(''); setDetails(''); onClose() }} disabled={saving}>Cancel</Button>
          <Button size="sm" onClick={handleSubmit} disabled={saving}>
            {saving ? <Loader2 className="h-3.5 w-3.5 animate-spin mr-1.5" /> : <Flag className="h-3.5 w-3.5 mr-1.5" />}
            Submit report
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
