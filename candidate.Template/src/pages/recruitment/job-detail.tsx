import { useState, useEffect, useMemo } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Separator } from '@/components/ui/separator'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { RichEditor } from '@/components/ui/rich-editor'
import { Sheet, SheetContent } from '@/components/ui/sheet'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import formBuilderService from '@/Recruitment.API/master/formBuilderService'


import {
  ArrowLeft, Star, Clock, Calendar,
  MapPin, Briefcase, DollarSign, GraduationCap, Users,
  MessageSquare, Megaphone,
  Mail, Phone, Plus, Pencil, Trash2, Send,
  CheckCircle2, AlertCircle,
  ChevronRight, Building2, Upload,
} from 'lucide-react'
import { Link, useParams } from 'react-router-dom'
import jobService from '@/operation/api/jobService'
import { candidateService } from '@/operation/api/candidateService'
import employeeService from '@/Recruitment.API/master/employeeService'
import apiClient from '@/operation/api/apiClient'
import { toast } from 'sonner'
import scoreCardService from '@/Recruitment.API/master/scoreCardService'
import { cn } from '@/lib/utils'
import { Loader2 } from 'lucide-react'
import { type FormFieldDef } from '@/components/ui/form-builder'


interface Candidate {
  id: string
  name: string
  initials: string
  rating: number
  appliedAgo: string
  email: string
}

const PIPELINE_STAGES = ['Applied', 'Screening', 'Phone Interview', 'Technical Round', 'HR Round', 'Final Interview', 'Offer', 'Hired']
const STAGE_COLORS: Record<string, string> = {
  'Applied': 'bg-blue-500',
  'Screening': 'bg-amber-500',
  'Phone Interview': 'bg-lime-600',
  'Technical Round': 'bg-cyan-500',
  'HR Round': 'bg-pink-500',
  'Final Interview': 'bg-purple-500',
  'Offer': 'bg-orange-500',
  'Hired': 'bg-emerald-500',
}

/* ── Stars ──────────────────────────────────────────────────────────────── */
function Stars({ count }: { count: number }) {
  return (
    <div className="flex gap-0.5">
      {Array.from({ length: 5 }, (_, i) => (
        <Star key={i} className={`h-2.5 w-2.5 ${i < count ? 'fill-[#EF9F27] text-[#EF9F27]' : 'fill-[#D1D5DB] text-[#D1D5DB]'}`} />
      ))}
    </div>
  )
}



const DEFAULT_ARRAY: any[] = []

interface CandidatesTabProps {
  pipelineInfo?: {
    jobId: number;
    selectedPipelineId: number;
    selectedPipelineName: string;
    pipelines: Array<{
      pipelineId: number;
      pipelineName: string;
      isDefault: boolean;
      stages: Array<{
        stageId: number;
        stageName: string;
        colorCode: string;
        candidateCount: number;
        candidates: Array<{
          candidateId: number;
          firstName: string;
          lastName: string;
          email: string;
          rating: number;
          appliedDate: string;
        }>;
      }>;
    }>;
  };
  onRefresh?: () => void;
}

function CandidatesTab({ pipelineInfo, onRefresh }: CandidatesTabProps) {
  const [view, setView] = useState<'pipeline' | 'table'>('pipeline')
  const [viewedId, setViewedId] = useState<string | null>(null)
  const [selectedFullData, setSelectedFullData] = useState<any>(null)
  const [isDetailsLoading, setIsDetailsLoading] = useState(false)
  const [visibleCounts, setVisibleCounts] = useState<Record<number, number>>({})
  const [currentPage, setCurrentPage] = useState(1)
  const itemsPerPage = 10

  const activePipeline = useMemo(() => {
    if (!pipelineInfo || !pipelineInfo.pipelines || pipelineInfo.pipelines.length === 0) return null;
    return pipelineInfo.pipelines.find((p: any) => p.pipelineId === pipelineInfo.selectedPipelineId) || pipelineInfo.pipelines[0];
  }, [pipelineInfo]);

  const stagesList = useMemo(() => {
    return activePipeline?.stages || [];
  }, [activePipeline]);

  const allCandidates = useMemo(() => {
    if (!stagesList) return []
    const list: any[] = []
    stagesList.forEach((stage: any) => {
      if (stage.candidates) {
        stage.candidates.forEach((c: any) => {
          list.push({
            ...c,
            stageName: stage.stageName,
            stageId: stage.stageId,
            colorCode: stage.colorCode
          })
        })
      }
    })
    return list
  }, [stagesList])

  const totalPages = Math.ceil(allCandidates.length / itemsPerPage)

  const paginatedCandidates = useMemo(() => {
    const start = (currentPage - 1) * itemsPerPage
    return allCandidates.slice(start, start + itemsPerPage)
  }, [allCandidates, currentPage])

  const selectedCandidate = useMemo(() => {
    if (!viewedId) return null
    const found = allCandidates.find((c: any) => String(c.candidateId) === viewedId)
    if (found) {
      return {
        id: String(found.candidateId),
        name: `${found.firstName || ''} ${found.lastName || ''}`.trim() || 'Unknown Candidate',
        initials: found.firstName ? `${found.firstName[0]}${found.lastName?.[0] || ''}` : '??',
        rating: found.rating || 0,
        appliedAgo: found.appliedDate ? new Date(found.appliedDate).toLocaleDateString() : 'Just now',
        email: found.email || ''
      }
    }
    return null
  }, [allCandidates, viewedId])

  const fetchFullCandidate = async (id: string) => {
    setIsDetailsLoading(true)
    try {
      const res = await candidateService.getById(id)
      if (res.success) {
        setSelectedFullData(res.data)
      }
    } catch (error) {
      console.error('Error fetching candidate details:', error)
    } finally {
      setIsDetailsLoading(false)
    }
  }

  useEffect(() => {
    if (viewedId) {
      fetchFullCandidate(viewedId)
    } else {
      setSelectedFullData(null)
    }
  }, [viewedId])

  // Polling for candidates
  useEffect(() => {
    let interval: ReturnType<typeof setTimeout>
    if (onRefresh) {
      interval = setInterval(() => {
        onRefresh()
      }, 30000)
    }
    return () => clearInterval(interval)
  }, [onRefresh])

  // Drag and Drop Handlers
  const handleDragStart = (e: React.DragEvent, candidateId: string) => {
    e.dataTransfer.setData('text/plain', candidateId)
    e.dataTransfer.effectAllowed = 'move'
  }

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault()
  }

  const handleDrop = async (e: React.DragEvent, targetStageId: number) => {
    e.preventDefault()
    const candidateId = e.dataTransfer.getData('text/plain')
    if (!candidateId) return

    try {
      const res = await candidateService.moveStage({
        candidateId: Number(candidateId),
        stageId: targetStageId,
        rating: 0,
        notes: `Moved stage via Kanban board`,
        processedBy: 'Recruiter'
      })

      if (res.success) {
        toast.success('Candidate moved successfully')
        if (onRefresh) onRefresh()
      } else {
        toast.error(res.message || 'Failed to move candidate')
      }
    } catch (err) {
      console.error(err)
      toast.error('An error occurred while moving stage')
    }
  }

  const handleLoadMore = (stageId: number) => {
    setVisibleCounts(prev => ({
      ...prev,
      [stageId]: (prev[stageId] || 5) + 5
    }))
  }

  return (
    <div className="space-y-4 w-full max-w-full min-w-0">
      {/* Custom thin premium scrollbars overrides */}
      <style dangerouslySetInnerHTML={{
        __html: `
        .custom-scrollbar::-webkit-scrollbar {
          width: 5px;
          height: 5px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: transparent;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: rgba(100, 116, 139, 0.25);
          border-radius: 9999px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover {
          background: rgba(100, 116, 139, 0.45);
        }
      `}} />

      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="text-sm font-medium">Total Candidates:</span>
          <Badge variant="secondary" className="rounded-full px-2 bg-blue-50 text-blue-700 font-semibold border border-blue-100">
            {allCandidates.length}
          </Badge>
          {activePipeline && (
            <Badge variant="outline" className="text-xs border-blue-200 bg-blue-50/20 text-blue-700">
              Active: {activePipeline.pipelineName}
            </Badge>
          )}
        </div>
        <div className="flex items-center bg-muted p-1 rounded-md">
          <button
            onClick={() => setView('pipeline')}
            className={`px-3 py-1 text-xs rounded font-medium transition-all ${view === 'pipeline' ? 'bg-white shadow-sm font-bold text-foreground' : 'text-muted-foreground'}`}
          >
            Pipeline View
          </button>
          <button
            onClick={() => setView('table')}
            className={`px-3 py-1 text-xs rounded font-medium transition-all ${view === 'table' ? 'bg-white shadow-sm font-bold text-foreground' : 'text-muted-foreground'}`}
          >
            Table View
          </button>
        </div>
      </div>

      {view === 'pipeline' ? (
        <div className="w-full max-w-full overflow-x-auto overflow-y-hidden pb-4 custom-scrollbar scroll-smooth">
          <div className="flex gap-3.5 items-start min-w-max pr-4">
            {stagesList.map((stage) => {
              const visibleLimit = visibleCounts[stage.stageId] || 5;
              const candidatesToShow = (stage.candidates || []).slice(0, visibleLimit);
              const totalInStage = stage.candidateCount ?? (stage.candidates || []).length;

              return (
                <div
                  key={stage.stageId}
                  onDragOver={handleDragOver}
                  onDrop={(e) => handleDrop(e, stage.stageId)}
                  className="flex-shrink-0 w-[240px] flex flex-col gap-2.5 bg-slate-50/50 dark:bg-slate-900/10 p-3 rounded-2xl border border-slate-100 dark:border-slate-800"
                >
                  <div className="flex items-center justify-between px-1">
                    <div className="flex items-center gap-2 min-w-0">
                      <div className="h-2.5 w-2.5 rounded-full shrink-0" style={{ backgroundColor: stage.colorCode || '#64748b' }} />
                      <span className="text-xs font-bold uppercase tracking-wide truncate max-w-[140px] text-slate-700 dark:text-slate-300">
                        {stage.stageName}
                      </span>
                    </div>
                    <Badge variant="secondary" className="text-[10px] font-bold rounded-full px-2 py-0.5 shrink-0 bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400">
                      {totalInStage}
                    </Badge>
                  </div>

                  <div className="flex flex-col gap-2 max-h-[580px] overflow-y-auto pr-1 custom-scrollbar scroll-smooth min-h-[120px]">
                    {candidatesToShow.map((c) => {
                      const name = `${c.firstName || ''} ${c.lastName || ''}`.trim() || 'Unknown Candidate';
                      const initials = c.firstName ? `${c.firstName[0]}${c.lastName?.[0] || ''}`.toUpperCase() : '??';
                      const emailTruncated = c.email && c.email.length > 22 ? `${c.email.substring(0, 20)}...` : c.email;

                      return (
                        <Card
                          key={c.candidateId}
                          draggable
                          onDragStart={(e) => handleDragStart(e, String(c.candidateId))}
                          className="shadow-sm border border-slate-100 dark:border-slate-800/80 hover:shadow-md hover:border-blue-200 transition-all duration-200 cursor-grab active:cursor-grabbing bg-card rounded-xl"
                        >
                          <CardContent className="p-3">
                            <div className="flex items-start gap-2.5">
                              <Avatar className="h-7 w-7 text-[10px] shrink-0 border border-slate-100 shadow-sm">
                                <AvatarFallback className="bg-blue-50 text-blue-700 font-bold">
                                  {initials}
                                </AvatarFallback>
                              </Avatar>
                              <div className="flex-1 min-w-0">
                                <p
                                  className="text-xs font-bold leading-tight truncate hover:text-blue-600 transition-colors cursor-pointer"
                                  onClick={() => setViewedId(String(c.candidateId))}
                                  title={name}
                                >
                                  {name}
                                </p>
                                <p className="text-[10px] text-muted-foreground mt-0.5 truncate" title={c.email}>
                                  {emailTruncated}
                                </p>
                                <div className="flex items-center justify-between mt-2 pt-2 border-t border-slate-100 dark:border-slate-800/50">
                                  <span className="text-[9px] text-muted-foreground/80 font-medium">
                                    {c.appliedDate ? new Date(c.appliedDate).toLocaleDateString(undefined, { month: 'short', day: 'numeric' }) : 'Just now'}
                                  </span>
                                  <Stars count={c.rating} />
                                </div>
                              </div>
                            </div>
                          </CardContent>
                        </Card>
                      );
                    })}

                    {candidatesToShow.length === 0 && (
                      <div className="flex-1 flex flex-col items-center justify-center rounded-xl border border-dashed border-slate-200 dark:border-slate-800 p-6 text-center text-[10px] text-muted-foreground bg-background/50 py-10">
                        No candidates
                      </div>
                    )}

                    {(stage.candidates || []).length > visibleLimit && (
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleLoadMore(stage.stageId)}
                        className="w-full text-[10px] text-blue-600 hover:text-blue-700 hover:bg-blue-50/50 py-1.5 font-bold mt-1 border border-dashed border-blue-100"
                      >
                        + View More ({(stage.candidates || []).length - visibleLimit} left)
                      </Button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      ) : (
        <Card className="rounded-xl overflow-hidden border border-slate-100 dark:border-slate-800">
          <CardContent className="p-0">
            <div className="w-full overflow-x-auto custom-scrollbar">
              <table className="w-full text-sm border-collapse min-w-[600px]">
                <thead>
                  <tr className="border-b bg-slate-50/50 dark:bg-slate-900/10 text-left">
                    <th className="px-5 py-3.5 font-semibold text-slate-600 dark:text-slate-400 text-xs uppercase tracking-wider">Candidate</th>
                    <th className="px-5 py-3.5 font-semibold text-slate-600 dark:text-slate-400 text-xs uppercase tracking-wider">Stage</th>
                    <th className="px-5 py-3.5 font-semibold text-slate-600 dark:text-slate-400 text-xs uppercase tracking-wider">Rating</th>
                    <th className="px-5 py-3.5 font-semibold text-slate-600 dark:text-slate-400 text-xs uppercase tracking-wider">Applied</th>
                    <th className="px-5 py-3.5 font-semibold text-slate-600 dark:text-slate-400 text-xs uppercase tracking-wider">Email</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {paginatedCandidates.map((c: any) => {
                    const name = `${c.firstName || ''} ${c.lastName || ''}`.trim() || 'Unknown Candidate';
                    const initials = c.firstName ? `${c.firstName[0]}${c.lastName?.[0] || ''}`.toUpperCase() : '??';

                    return (
                      <tr key={c.candidateId}
                        className="hover:bg-slate-50/30 dark:hover:bg-slate-800/10 transition-colors"
                      >
                        <td className="px-5 py-3.5">
                          <div className="flex items-center gap-2.5">
                            <Avatar className="h-7 w-7 text-[10px] border">
                              <AvatarFallback className="bg-blue-50 text-blue-700 font-bold">{initials}</AvatarFallback>
                            </Avatar>
                            <span className="font-bold text-xs text-slate-800 dark:text-slate-200 hover:text-blue-600 transition-colors cursor-pointer" onClick={() => setViewedId(String(c.candidateId))}>
                              {name}
                            </span>
                          </div>
                        </td>
                        <td className="px-5 py-3.5">
                          <span
                            className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold text-white shadow-sm"
                            style={{ backgroundColor: c.colorCode || '#64748b' }}
                          >
                            {c.stageName}
                          </span>
                        </td>
                        <td className="px-5 py-3.5"><Stars count={c.rating} /></td>
                        <td className="px-5 py-3.5 text-xs text-muted-foreground">
                          {c.appliedDate ? new Date(c.appliedDate).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' }) : 'Just now'}
                        </td>
                        <td className="px-5 py-3.5 text-xs text-muted-foreground font-medium">{c.email}</td>
                      </tr>
                    );
                  })}

                  {allCandidates.length === 0 && (
                    <tr>
                      <td colSpan={5} className="px-5 py-12 text-center text-xs text-muted-foreground">
                        No candidates found in this pipeline.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            {/* Premium Table Pagination UI */}
            {totalPages > 1 && (
              <div className="flex items-center justify-between px-5 py-4 border-t bg-slate-50/30 dark:bg-slate-900/5">
                <div className="text-xs text-muted-foreground font-medium">
                  Showing <span className="font-bold text-foreground">{(currentPage - 1) * itemsPerPage + 1}</span> to{' '}
                  <span className="font-bold text-foreground">{Math.min(currentPage * itemsPerPage, allCandidates.length)}</span> of{' '}
                  <span className="font-bold text-foreground">{allCandidates.length}</span> candidates
                </div>
                <div className="flex items-center gap-1.5">
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={currentPage === 1}
                    onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                    className="h-8 px-2.5 font-bold text-xs"
                  >
                    Previous
                  </Button>
                  {Array.from({ length: totalPages }, (_, i) => i + 1).map(pageNum => (
                    <Button
                      key={pageNum}
                      variant={currentPage === pageNum ? 'default' : 'outline'}
                      size="sm"
                      onClick={() => setCurrentPage(pageNum)}
                      className={`h-8 w-8 p-0 text-xs font-bold ${currentPage === pageNum ? 'bg-blue-600 hover:bg-blue-700 text-white shadow-sm' : ''}`}
                    >
                      {pageNum}
                    </Button>
                  ))}
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={currentPage === totalPages}
                    onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                    className="h-8 px-2.5 font-bold text-xs"
                  >
                    Next
                  </Button>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* Candidate Detail Sheet */}
      <Sheet open={!!viewedId} onOpenChange={(open) => !open && setViewedId(null)}>
        <SheetContent side="right" className="w-[500px] sm:max-w-[500px] p-0 flex flex-col">
          {selectedCandidate && (
            <>
              <div className="shrink-0 bg-gradient-to-br from-primary/5 to-primary/10 px-6 pt-10 pb-6 border-b">
                <div className="flex items-start gap-4">
                  <Avatar className="h-16 w-16 border-2 border-background shadow-md">
                    <AvatarFallback className="text-xl bg-primary/20 text-primary font-bold">
                      {selectedCandidate.initials}
                    </AvatarFallback>
                  </Avatar>
                  <div className="flex-1 min-w-0 pt-1">
                    <div className="flex items-center gap-2 mb-0.5">
                      <h3 className="text-lg font-bold truncate">{selectedCandidate.name}</h3>
                      <Badge className="text-[10px] px-2 py-0.5 shrink-0 bg-primary text-white">
                        Active
                      </Badge>
                    </div>
                    <p className="text-sm text-muted-foreground">{selectedCandidate.email}</p>
                    <div className="flex items-center gap-2 mt-4">
                      <Button size="sm" onClick={() => { window.open(`mailto:${selectedCandidate.email}`); toast.success('Opening email client') }}>
                        <Mail className="mr-1.5 h-3.5 w-3.5" />Send Message
                      </Button>
                      <Button variant="outline" size="sm">
                        <Calendar className="mr-1.5 h-3.5 w-3.5" />Schedule
                      </Button>
                    </div>
                  </div>
                </div>
              </div>

              <ScrollArea className="flex-1">
                {isDetailsLoading ? (
                  <div className="flex items-center justify-center py-20">
                    <Loader2 className="h-8 w-8 animate-spin text-primary/40" />
                  </div>
                ) : (
                  <div className="p-6 space-y-6">
                    <div>
                      <h4 className="text-sm font-semibold mb-4">Candidate Information</h4>
                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-1">
                          <p className="text-[10px] text-muted-foreground uppercase font-medium">Phone</p>
                          <p className="text-sm font-medium">{selectedFullData?.mobileNo || selectedFullData?.phone || 'N/A'}</p>
                        </div>
                        <div className="space-y-1">
                          <p className="text-[10px] text-muted-foreground uppercase font-medium">Location</p>
                          <p className="text-sm font-medium">{selectedFullData?.location || 'Not Specified'}</p>
                        </div>
                        <div className="space-y-1">
                          <p className="text-[10px] text-muted-foreground uppercase font-medium">Applied Date</p>
                          <p className="text-sm font-medium">{selectedCandidate.appliedAgo}</p>
                        </div>
                        <div className="space-y-1">
                          <p className="text-[10px] text-muted-foreground uppercase font-medium">Experience</p>
                          <p className="text-sm font-medium">{selectedFullData?.experience || 'N/A'}</p>
                        </div>
                      </div>
                    </div>
                    <Separator />
                    <div>
                      <h4 className="text-sm font-semibold mb-3">Professional Summary</h4>
                      <p className="text-xs text-muted-foreground leading-relaxed">
                        {selectedFullData?.aboutInfo || 'Highly knowledgeable about the company\'s applications and processes. Experienced professional with a strong track record.'}
                      </p>
                    </div>
                  </div>
                )}
              </ScrollArea>
            </>
          )}
        </SheetContent>
      </Sheet>
    </div>
  )
}





function JobDetailsTab({ job }: { job: any }) {
  const [isEditing, setIsEditing] = useState(false)
  const [description, setDescription] = useState(job.jobDescription || job.JobDescription || '')

  const requiredSkills = job.requiredSkills || job.RequiredSkills || ['Figma', 'User Research', 'Prototyping', 'Design Systems', 'Interaction Design']
  const niceToHaveSkills = job.niceToHaveSkills || job.NiceToHaveSkills || ['Motion Design', 'Front-end Development', 'Accessibility', 'Data Visualization']

  const formatSalary = () => {
    const min = job.salaryMin || job.SalaryMin
    const max = job.salaryMax || job.SalaryMax
    if (min && max) return `₹${min}L - ₹${max}L`
    return job.salary || job.SalaryRange || job.Salary || '—'
  }

  const [form, setForm] = useState({
    location: job.location || job.Location || '',
    department: job.department || job.Department || '',
    type: job.type || job.EmploymentType || job.Type || '',
    salary: formatSalary(),
    experience: job.experience || job.Experience || '',
    education: job.education || job.Education || '',
    openings: job.openings || job.Openings || 0,
    hiringManager: job.hiringManager || job.HiringManager || '',
    closingDate: job.closingDate || job.ClosingDate || ''
  })

  // Sync state if job changes
  useEffect(() => {
    setDescription(job.jobDescription || job.JobDescription || '')
    setForm({
      location: job.location || job.Location || '',
      department: job.department || job.Department || '',
      type: job.type || job.EmploymentType || job.Type || '',
      salary: formatSalary(),
      experience: job.experience || job.Experience || '',
      education: job.education || job.Education || '',
      openings: job.openings || job.Openings || 0,
      hiringManager: job.hiringManager || job.HiringManager || '',
      closingDate: job.closingDate || job.ClosingDate || ''
    })
  }, [job])

  const handleSave = async () => {
    try {
      const res = await jobService.save({
        ...job,
        ...form,
        jobDescription: description
      })
      if (res.success) {
        toast.success('Job details saved successfully')
        setIsEditing(false)
      }
    } catch (error) {
      toast.error('Failed to save job details')
    }
  }

  const updateForm = (updates: Partial<typeof form>) => {
    setForm(prev => ({ ...prev, ...updates }))
  }

  return (
    <div className="grid gap-8 lg:grid-cols-3 mt-6">
      {/* ── Left Side: Job Description ── */}
      <div className="lg:col-span-2">
        <Card className="border-none shadow-none bg-transparent">
          <CardHeader className="px-0 pt-0 flex flex-row items-center justify-between space-y-0 pb-4">
            <CardTitle className="text-xl font-bold tracking-tight">Job Description</CardTitle>
            {/* Edit button removed */}
          </CardHeader>
          <CardContent className="px-0">
            {isEditing ? (
              <>
                <RichEditor
                  variant="rich"
                  value={description}
                  onChange={setDescription}
                  placeholder="Write the job description..."
                />

                <div className="flex gap-3 mt-8">
                  <Button onClick={handleSave}>
                    Save Changes
                  </Button>
                  <Button variant="ghost" onClick={() => setIsEditing(false)}>Cancel</Button>
                </div>
              </>
            ) : (
              <div className="rounded-xl border bg-card p-8 min-h-[400px] shadow-sm">
                <div
                  className="prose prose-slate max-w-none 
                    prose-headings:font-bold prose-headings:tracking-tight
                    prose-h2:text-xl prose-h2:mb-4 prose-h2:mt-8
                    prose-p:text-muted-foreground prose-p:leading-relaxed
                    prose-li:text-muted-foreground prose-li:my-1"
                  dangerouslySetInnerHTML={{ __html: description }}
                />
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* ── Right Side: Job Details Sidebar ── */}
      <div className="lg:col-span-1">
        <Card className="sticky top-4 shadow-sm border-muted/20">
          <CardHeader className="pb-3 border-b bg-muted/5">
            <CardTitle className="text-sm font-bold uppercase tracking-wider text-muted-foreground">Job Details</CardTitle>
          </CardHeader>
          <CardContent className="p-6 space-y-6">
            <div className="space-y-4">
              {isEditing ? (
                <div className="space-y-3">
                  <div className="space-y-1"><Label className="text-[10px] uppercase font-bold">Department</Label><Input value={form.department} onChange={e => updateForm({ department: e.target.value })} className="h-8 text-xs" /></div>
                  <div className="space-y-1"><Label className="text-[10px] uppercase font-bold">Location</Label><Input value={form.location} onChange={e => updateForm({ location: e.target.value })} className="h-8 text-xs" /></div>
                  <div className="space-y-1"><Label className="text-[10px] uppercase font-bold">Employment Type</Label><Input value={form.type} onChange={e => updateForm({ type: e.target.value })} className="h-8 text-xs" /></div>
                  <div className="space-y-1"><Label className="text-[10px] uppercase font-bold">Experience</Label><Input value={form.experience} onChange={e => updateForm({ experience: e.target.value })} className="h-8 text-xs" /></div>
                  <div className="space-y-1"><Label className="text-[10px] uppercase font-bold">Salary Range</Label><Input value={form.salary} onChange={e => updateForm({ salary: e.target.value })} className="h-8 text-xs" /></div>
                  <div className="space-y-1"><Label className="text-[10px] uppercase font-bold">Education</Label><Input value={form.education} onChange={e => updateForm({ education: e.target.value })} className="h-8 text-xs" /></div>
                </div>
              ) : (
                [
                  { icon: Building2, label: 'Department', value: form.department },
                  { icon: MapPin, label: 'Location', value: form.location },
                  { icon: Briefcase, label: 'Employment Type', value: form.type },
                  { icon: Clock, label: 'Experience', value: form.experience },
                  { icon: DollarSign, label: 'Salary Range', value: form.salary },
                  { icon: GraduationCap, label: 'Education', value: form.education },
                ].map(({ icon: Icon, label, value }) => (
                  <div key={label} className="flex items-start gap-3">
                    <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-primary/5">
                      <Icon className="h-4 w-4 text-primary" />
                    </div>
                    <div>
                      <p className="text-[10px] text-muted-foreground uppercase tracking-wide font-semibold">{label}</p>
                      <p className="text-sm font-medium mt-0.5">{value || '—'}</p>
                    </div>
                  </div>
                ))
              )}
            </div>

            <Separator />

            <div className="space-y-3 text-xs">
              <div className="flex justify-between items-center">
                <span className="text-muted-foreground">Posted</span>
                <span className="font-semibold">{job.postedDate ? new Date(job.postedDate).toLocaleDateString() : 'N/A'}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-muted-foreground">Closing</span>
                {isEditing ? (
                  <Input type="date" value={form.closingDate?.split('T')[0]} onChange={e => updateForm({ closingDate: e.target.value })} className="h-7 w-32 text-[10px]" />
                ) : (
                  <span className="font-semibold">{job.closingDate ? new Date(job.closingDate).toLocaleDateString() : 'No Deadline'}</span>
                )}
              </div>
              <div className="flex justify-between items-center">
                <span className="text-muted-foreground">Openings</span>
                {isEditing ? (
                  <Input type="number" value={form.openings} onChange={e => updateForm({ openings: parseInt(e.target.value) })} className="h-7 w-20 text-[10px]" />
                ) : (
                  <span className="font-semibold">{form.openings || '—'}</span>
                )}
              </div>
              <div className="flex justify-between items-center">
                <span className="text-muted-foreground">Manager</span>
                {isEditing ? (
                  <Input value={form.hiringManager} onChange={e => updateForm({ hiringManager: e.target.value })} className="h-7 w-32 text-[10px]" />
                ) : (
                  <span className="font-semibold">{form.hiringManager || '—'}</span>
                )}
              </div>
            </div>

            <Separator />

            <div className="space-y-3">
              <p className="text-[10px] text-muted-foreground uppercase tracking-wide font-bold">Required Skills</p>
              <div className="flex gap-1.5 flex-wrap">
                {requiredSkills.map((s: string) => (
                  <Badge key={s} variant="default" className="text-[10px] px-2 py-0.5 bg-primary/10 text-primary border-none hover:bg-primary/20 transition-colors">
                    {s}
                  </Badge>
                ))}
              </div>
            </div>

            <div className="space-y-3">
              <p className="text-[10px] text-muted-foreground uppercase tracking-wide font-bold">Nice to Have</p>
              <div className="flex gap-1.5 flex-wrap">
                {niceToHaveSkills.map((s: string) => (
                  <Badge key={s} variant="outline" className="text-[10px] px-2 py-0.5 border-muted-foreground/20 text-muted-foreground">
                    {s}
                  </Badge>
                ))}
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}



function TimelineNotesTab({ timelineData }: { timelineData: any[] }) {
  const [noteText, setNoteText] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  const activities = Array.isArray(timelineData) ? timelineData.filter((i: any) => i.type === 'Activity') : [];
  const notes = Array.isArray(timelineData) ? timelineData.filter((i: any) => i.type === 'Note') : [];

  const handleAddNote = async () => {
    if (!noteText.trim()) return
    setIsSubmitting(true)
    try {
      const res = await candidateService.addNote({
        candidateId: 0,
        stageId: 1,
        noteText: noteText.trim(),
        createdBy: 'Admin'
      })
      if (res.success) {
        toast.success('Note added')
        setNoteText('')
        // Ideally re-fetch or update local state
      } else {
        toast.error(res.message || 'Failed to add note')
      }
    } catch (error) {
      toast.error('Error adding note')
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="grid gap-6 lg:grid-cols-3">
      <div className="lg:col-span-2">
        <Card>
          <CardHeader><CardTitle className="text-base">Activity Timeline</CardTitle></CardHeader>
          <CardContent>
            <div className="relative">
              <div className="absolute left-[15px] top-2 bottom-2 w-px bg-border" />
              <div className="space-y-6">
                {activities.map((item: any, idx: number) => {
                  const Icon = item.iconType === 'Move' ? ChevronRight :
                    item.iconType === 'Note' ? MessageSquare :
                      item.iconType === 'Apply' ? Users : CheckCircle2
                  return (
                    <div key={idx} className="relative flex gap-3">
                      <div className={`relative z-10 flex h-8 w-8 shrink-0 items-center justify-center rounded-full border bg-background ${item.color || 'text-blue-500'}`}>
                        <Icon className="h-3.5 w-3.5" />
                      </div>
                      <div className="flex-1 pt-0.5">
                        <p className="text-sm font-medium">{item.title}</p>
                        <p className="text-xs text-muted-foreground mt-0.5">{item.content}</p>
                        <span className="text-[10px] text-muted-foreground">{item.createdDate} · {item.userName}</span>
                      </div>
                    </div>
                  )
                })}
                {activities.length === 0 && (
                  <p className="text-xs text-muted-foreground ml-10">No activity yet.</p>
                )}
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
      <Card className="h-fit">
        <CardHeader><CardTitle className="text-base">Notes</CardTitle></CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Textarea placeholder="Add a note..." value={noteText} onChange={(e) => setNoteText(e.target.value)} rows={3} className="text-sm" />
            <Button size="sm" disabled={!noteText.trim() || isSubmitting} onClick={handleAddNote}>
              {isSubmitting ? <Loader2 className="mr-2 h-3.5 w-3.5 animate-spin" /> : <Send className="mr-2 h-3.5 w-3.5" />}
              Add Note
            </Button>
          </div>
          <Separator />
          <div className="space-y-4">
            {notes.map((n: any) => (
              <div key={n.noteId || n.id} className="space-y-1.5">
                <div className="flex items-center gap-2">
                  <Avatar size="sm"><AvatarFallback className="text-[10px]">{n.userName?.[0] || '?'}</AvatarFallback></Avatar>
                  <div><p className="text-xs font-medium">{n.userName}</p><p className="text-[10px] text-muted-foreground">{n.createdDate}</p></div>
                </div>
                <p className="text-xs text-muted-foreground leading-relaxed pl-10">{n.content}</p>
              </div>
            ))}
            {notes.length === 0 && (
              <p className="text-xs text-muted-foreground text-center py-4">No notes available.</p>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

/* ══════════════════════════════════════════════════════════════════════════
   4. HIRING TEAM TAB
   ══════════════════════════════════════════════════════════════════════════ */

function HiringTeamTab() {
  const { id } = useParams()
  const [team, setTeam] = useState<any[]>([])
  const [allEmployees, setAllEmployees] = useState<any[]>([])
  const [selectedEmployee, setSelectedEmployee] = useState<string>('')
  const [isLoading, setIsLoading] = useState(false)
  const [isAdding, setIsAdding] = useState(false)
  const [removingId, setRemovingId] = useState<string | null>(null)

  useEffect(() => {
    if (id) {
      fetchTeam()
      fetchEmployees()
    }
  }, [id])

  const fetchTeam = async () => {
    setIsLoading(true)
    try {
      const res = await jobService.getHiringTeam(id!)
      if (res.success) {
        setTeam(res.data || [])
      }
    } catch (e) {
      console.error(e)
    } finally {
      setIsLoading(false)
    }
  }

  const fetchEmployees = async () => {
    try {
      const res = await employeeService.getAll()
      if (res.success) {
        setAllEmployees(res.data || [])
      }
    } catch (e) {
      console.error(e)
    }
  }

  const handleAdd = async () => {
    if (!selectedEmployee) return
    setIsAdding(true)
    try {
      const currentEmployeeIds = team
        .map(m => parseInt(m.EmployeeId || m.employeeId, 10))
        .filter(id => !isNaN(id));

      const newEmpId = parseInt(selectedEmployee, 10);
      if (isNaN(newEmpId)) {
        toast.error('Invalid employee selected. Please refresh the page and try again.');
        setIsAdding(false);
        return;
      }
      
      const employeeIds = [...currentEmployeeIds, newEmpId];

      const res = await jobService.saveHiringTeam({
        jobId: parseInt(id!),
        employeeIds: employeeIds,
        userActionBy: 'Admin'
      })
      if (res.success) {
        toast.success('Team member added')
        setSelectedEmployee('')
        fetchTeam()
      } else {
        toast.error(res.message || 'Failed to add member')
      }
    } catch (e) {
      toast.error('Error adding member')
    } finally {
      setIsAdding(false)
    }
  }

  const handleRemove = async (memberId: number) => {
    setRemovingId(memberId.toString())
    try {
      // Safely extract the integer EmployeeId from the current team (ignoring GUIDs)
      const currentEmployeeIds = team
        .map(m => parseInt(m.EmployeeId || m.employeeId, 10))
        .filter(empId => !isNaN(empId));

      const employeeIds = currentEmployeeIds.filter(empId => empId.toString() !== memberId.toString());

      const res = await jobService.saveHiringTeam({
        jobId: parseInt(id!),
        employeeIds: employeeIds,
        userActionBy: 'Admin'
      })
      if (res.success) {
        toast.success('Team member removed')
        fetchTeam()
      } else {
        toast.error(res.message || 'Failed to remove member')
      }
    } catch (e) {
      toast.error('Error removing member')
    } finally {
      setRemovingId(null)
    }
  }

  const availableEmployees = allEmployees.filter(emp =>
    !team.some(m => m.employeeId === emp.employeeId || m.employeeId === emp.id)
  )

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm font-medium">Team Members ({team.length})</p>
        <div className="flex items-center gap-2">
          <Select value={selectedEmployee} onValueChange={setSelectedEmployee}>
            <SelectTrigger className="w-[200px] h-9 text-xs">
              <SelectValue placeholder="Select an employee" />
            </SelectTrigger>
            <SelectContent>
              {availableEmployees.map(emp => {
                const empId = emp.EmployeeId || emp.employeeId;
                if (empId === undefined || empId === null) return null;
                return (
                  <SelectItem key={empId} value={empId.toString()}>
                    {emp.firstName || emp.FirstName} {emp.lastName || emp.LastName}
                  </SelectItem>
                )
              })}
            </SelectContent>
          </Select>
          <Button size="sm" className="h-9" onClick={handleAdd} disabled={isAdding || !selectedEmployee}>
            {isAdding ? <Loader2 className="h-4 w-4 animate-spin mr-1.5" /> : <Plus className="h-4 w-4 mr-1.5" />}
            Add
          </Button>
        </div>
      </div>

      {isLoading ? (
        <div className="flex items-center justify-center py-10">
          <Loader2 className="h-8 w-8 animate-spin text-primary/40" />
        </div>
      ) : team.length === 0 ? (
        <div className="text-center py-10 text-sm text-muted-foreground bg-muted/20 rounded-lg border border-dashed">
          No hiring team members added yet.
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {team.map((m, idx) => {
            const memberId = m.employeeId || m.EmployeeId || m.memberId || m.id || m.jobHiringTeamId || '';
            const isRemoving = memberId ? removingId === memberId.toString() : false;
            return (
              <Card key={idx} className="relative group">
                <Button
                  variant="destructive"
                  size="icon"
                  className="absolute right-2 top-2 h-7 w-7 opacity-0 group-hover:opacity-100 transition-opacity z-10 rounded-full shadow-sm"
                  onClick={() => handleRemove(memberId)}
                  disabled={isRemoving}
                >
                  {isRemoving ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Trash2 className="h-3.5 w-3.5" />}
                </Button>
                <CardContent className="pt-6 text-center space-y-3">
                  <Avatar className="h-14 w-14 mx-auto border shadow-sm">
                    <AvatarFallback className="text-lg bg-primary/10 text-primary">
                      {((m.employeeName || m.EmployeeName || m.firstName)?.[0] || '') + ((m.employeeName || m.EmployeeName || m.lastName)?.split(' ')?.[1]?.[0] || '')}
                    </AvatarFallback>
                  </Avatar>
                  <div>
                    <p className="text-sm font-semibold truncate">{m.employeeName || m.EmployeeName || `${m.firstName} ${m.lastName}`}</p>
                    <p className="text-xs text-muted-foreground truncate">{m.department || m.Department || 'No Department'}</p>
                    <Badge variant="secondary" className="text-[10px] mt-1.5 truncate max-w-full">
                      {m.designation || m.Designation || 'No Designation'}
                    </Badge>
                  </div>
                  <Separator />
                  <div className="space-y-2 text-left px-1">
                    <div className="flex items-center gap-2 text-xs text-muted-foreground">
                      <Mail className="h-3.5 w-3.5 shrink-0" />
                      <span className="truncate" title={m.email || m.Email}>{m.email || m.Email || 'No Email'}</span>
                    </div>
                    <div className="flex items-center gap-2 text-xs text-muted-foreground">
                      <Phone className="h-3.5 w-3.5 shrink-0" />
                      {m.mobileNo || m.MobileNo || m.phone || '—'}
                    </div>
                  </div>
                </CardContent>
              </Card>
            )
          })}
        </div>
      )}
    </div>
  )
}

/* ══════════════════════════════════════════════════════════════════════════
   5. SETTINGS TAB
   ══════════════════════════════════════════════════════════════════════════ */

function ApplicationFormTab() {
  const { id } = useParams()
  // State for Application Form
  const [fields, setFields] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [hasCandidates, setHasCandidates] = useState(false)
  const [screeningQuestions, setScreeningQuestions] = useState<string[]>([])
  const [scoreCategories, setScoreCategories] = useState<any[]>([])

  useEffect(() => {
    if (id) {
      formBuilderService.loadForm(parseInt(id)).then((res) => {
        if (res.success && res.data) {
          try {
            const parsed = JSON.parse(res.data)
            if (Array.isArray(parsed)) {
              setFields(parsed)
            } else {
              setFields(parsed.fields || [])
            }
          } catch (e) {
            console.error('Error parsing form JSON:', e)
            setFields([])
          }
          setLoading(false)
        } else {
          setFields([])
          setLoading(false)
        }
      }).catch(() => setLoading(false))

      jobService.getPipelineCandidates(id).then((res) => {
        if (res.success && res.data && res.data.length > 0) {
          setHasCandidates(true)
        }
      })

      scoreCardService.loadScoreCard(parseInt(id)).then(res => {
        if (res.success && res.data) {
          setScoreCategories(JSON.parse(res.data))
        } else {
          setScoreCategories([
            { id: 'sc1', name: 'Technical Skills', description: 'Programming and tools', weight: 50, criteria: [{ id: 'cr1', label: 'Framework Knowledge' }] },
            { id: 'sc2', name: 'Soft Skills', description: 'Communication and teamwork', weight: 50, criteria: [{ id: 'cr2', label: 'Communication' }] }
          ])
        }
      })

      jobService.getScreeningQuestions(id).then(res => {
        if (res.success && res.data && res.data.length > 0) {
          setScreeningQuestions(res.data)
        }
      })
    }
  }, [id])

  const addQuestion = () => setScreeningQuestions([...screeningQuestions, ''])
  const removeQuestion = (idx: number) => setScreeningQuestions(screeningQuestions.filter((_, i) => i !== idx))
  const updateQuestion = (idx: number, val: string) => {
    const q = [...screeningQuestions]
    q[idx] = val
    setScreeningQuestions(q)
  }

  const addScoreCategory = () => setScoreCategories([...scoreCategories, {
    id: `sc${Date.now()}`, name: 'New Category', description: 'Describe this category', weight: 0, criteria: [{ id: `cr${Date.now()}`, label: 'New criteria' }]
  }])

  const removeScoreCategory = (id: string) => setScoreCategories(scoreCategories.filter(c => c.id !== id))

  const updateScoreWeight = (id: string, weight: number) => setScoreCategories(scoreCategories.map(c => c.id === id ? { ...c, weight } : c))

  const addScoreCriteria = (catId: string) => setScoreCategories(scoreCategories.map(c => c.id === catId ? { ...c, criteria: [...c.criteria, { id: `cr${Date.now()}`, label: 'New criteria' }] } : c))

  const removeScoreCriteria = (catId: string, crId: string) => setScoreCategories(scoreCategories.map(c => c.id === catId ? { ...c, criteria: c.criteria.filter((cr: any) => cr.id !== crId) } : c))

  const totalWeight = scoreCategories.reduce((sum, cat) => sum + (cat.weight || 0), 0)

  if (loading) return <div className="p-4 text-center text-muted-foreground">Loading form...</div>

  return (
    <div className="space-y-6">
      {/* ── Section 1: Application Form Preview ── */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-lg font-semibold">Application Form Preview</h3>
            <p className="text-sm text-muted-foreground">This is how the form appears to candidates.</p>
          </div>
          <div className="flex items-center gap-3">
            {!hasCandidates && (
              <Button asChild variant="outline" size="sm">
                <Link to={`/recruitment/formbuilder?jobId=${id}`}>
                  <Pencil className="mr-2 h-4 w-4" />Edit Form
                </Link>
              </Button>
            )}
          </div>
        </div>
        <Card className="rounded-xl">
          <CardContent className="p-5">
            {fields.length === 0 ? (
              <div className="text-center text-muted-foreground py-4">No application form has been configured for this job yet.</div>
            ) : (
              <div className="grid grid-cols-2 gap-4">
                {fields.map((field) => {
                  const isStatic = ['divider', 'spacer', 'h1', 'h2', 'h3', 'h4', 'heading', 'paragraph', 'quote', 'html', 'submit', 'reset', 'primary-btn', 'secondary-btn', 'danger-btn', 'static-image', 'link'].includes(field.type);
                  return (
                    <div key={field.id} className={field.columns === 12 || field.colSpan === 2 || ['divider', 'spacer', 'h1', 'h2', 'paragraph', 'quote', 'submit', 'primary-btn', 'secondary-btn', 'danger-btn'].includes(field.type) ? 'col-span-2' : 'col-span-1'}>
                      {!isStatic && (
                        <Label className="text-sm font-medium mb-1.5 block">
                          {field.label}
                          {field.required && <span className="text-destructive ml-0.5">*</span>}
                        </Label>
                      )}
                      {field.type === 'divider' ? (
                        <Separator className="my-2" />
                      ) : field.type === 'spacer' ? (
                        <div className="h-6" />
                      ) : ['submit', 'primary-btn'].includes(field.type) ? (
                        <Button className="w-full" disabled>{field.label || 'Submit'}</Button>
                      ) : ['secondary-btn', 'reset'].includes(field.type) ? (
                        <Button variant="secondary" className="w-full" disabled>{field.label || 'Reset'}</Button>
                      ) : field.type === 'danger-btn' ? (
                        <Button variant="destructive" className="w-full" disabled>{field.label || 'Delete'}</Button>
                      ) : field.type === 'link' ? (
                        <a href="#" onClick={(e) => e.preventDefault()} className="text-sm text-primary underline block mt-1">{field.placeholder || field.label || 'Link'}</a>
                      ) : ['h1', 'h2', 'h3', 'h4', 'heading'].includes(field.type) ? (
                        <div className={cn(
                          field.type === 'h1' && 'text-xl font-bold mt-2',
                          field.type === 'h2' && 'text-lg font-bold mt-1.5',
                          (field.type === 'h3' || field.type === 'heading') && 'text-base font-bold mt-1',
                          field.type === 'h4' && 'text-sm font-bold mt-1'
                        )}>
                          {field.placeholder || field.label}
                        </div>
                      ) : field.type === 'file' ? (
                        <div className="flex flex-col items-center justify-center rounded-md border-2 border-dashed py-4 px-4 text-center bg-muted/20">
                          <Upload className="h-5 w-5 text-muted-foreground mb-1" />
                          <p className="text-xs text-muted-foreground">File upload field</p>
                        </div>
                      ) : field.type === 'textarea' ? (
                        <Textarea placeholder={field.placeholder} rows={3} disabled className="bg-muted/50" />
                      ) : field.type === 'select' ? (
                        <Select disabled>
                          <SelectTrigger className="bg-muted/50"><SelectValue placeholder={field.placeholder || 'Select...'} /></SelectTrigger>
                        </Select>
                      ) : field.type === 'radio' || field.type === 'checkbox' ? (
                        <div className="flex flex-wrap gap-x-4 gap-y-1.5">
                          {(field.options?.length ? field.options : ['Option 1', 'Option 2']).map((o: any) => (
                            <label key={o} className="flex items-center gap-1.5 text-sm text-muted-foreground select-none">
                              <div className={`h-4 w-4 shrink-0 border-2 border-muted-foreground/40 ${field.type === 'radio' ? 'rounded-full' : 'rounded-sm'}`} />
                              {o}
                            </label>
                          ))}
                        </div>
                      ) : field.type === 'paragraph' || field.type === 'quote' ? (
                        <div className={cn("rounded-md px-3 py-2 text-sm text-muted-foreground bg-muted/40", field.type === 'quote' && "border-l-4 border-primary/50 italic")}>
                          {field.placeholder || field.label || 'Text...'}
                        </div>
                      ) : (
                        <Input type={field.type === 'email' ? 'email' : field.type === 'number' ? 'number' : 'text'} placeholder={field.placeholder} disabled className="bg-muted/50" />
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* ── Section 2: Screening Questions ── */}
      <div className="space-y-4">
        <h3 className="text-lg font-semibold">Screening Questions</h3>
        <Card className="rounded-xl">
          <CardContent className="p-5">
            {screeningQuestions.length === 0 ? (
              <div className="text-center text-muted-foreground py-4">No screening questions configured.</div>
            ) : (
              <div className="space-y-3">
                {screeningQuestions.map((q, idx) => (
                  <div key={idx} className="flex items-start gap-3 rounded-md bg-muted/30 p-3">
                    <span className="text-sm font-semibold text-muted-foreground w-4 mt-0.5">{idx + 1}.</span>
                    <p className="text-sm text-foreground">{q}</p>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* ── Section 3: Score Card ── */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-lg font-semibold">Score Card</h3>
            <p className="text-sm text-muted-foreground">Evaluation criteria for candidates</p>
          </div>
          <Badge variant={totalWeight === 100 ? 'success' : 'destructive'} className="text-xs">
            Total Weight: {totalWeight}%
          </Badge>
        </div>

        <div className="space-y-4">
          {scoreCategories.length === 0 ? (
            <div className="text-center text-muted-foreground py-4 bg-muted/20 rounded-xl border border-dashed">No score card configured.</div>
          ) : (
            scoreCategories.map((cat) => (
              <Card key={cat.id} className="rounded-xl overflow-hidden">
                <div className="bg-muted/30 p-4 border-b flex justify-between items-start">
                  <div>
                    <h4 className="font-semibold text-sm">{cat.name}</h4>
                    {cat.description && <p className="text-xs text-muted-foreground mt-0.5">{cat.description}</p>}
                  </div>
                  <Badge variant="outline" className="bg-background">Weight: {cat.weight}%</Badge>
                </div>
                <CardContent className="p-0">
                  <div className="divide-y">
                    {cat.criteria.map((cr: any) => (
                      <div key={cr.id} className="p-3 px-4 flex items-center gap-3">
                        <div className="h-1.5 w-1.5 rounded-full bg-primary/60 shrink-0" />
                        <p className="text-sm">{cr.label}</p>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            ))
          )}
        </div>
      </div>
    </div>
  )
}





function HiringPipelineTab() {
  const [pipelines, setPipelines] = useState<any[]>([])
  const [selectedPipelineId, setSelectedPipelineId] = useState<number | null>(null)
  const { id } = useParams()

  useEffect(() => {
    const loadPipelines = async () => {
      try {
        const res = await jobService.getAllPipelines();
        if (res.success && res.data) {
          setPipelines(res.data);

          const jobRes = await jobService.getById(id!);
          const jobData = jobRes.data as any;
          const pId = jobData?.jobPipelineId || jobData?.PipelineId;
          if (jobRes.success && pId) {
            setSelectedPipelineId(pId);
          } else if (res.data) {
            const defaultPipeline = res.data.find((p: any) => p.isDefault || p.IsDefault);
            if (defaultPipeline) {
              setSelectedPipelineId(defaultPipeline.pipelineId || defaultPipeline.PipelineId);
            }
          }
        }
      } catch (error) {
        console.error('Error loading pipelines:', error);
      }
    };
    if (id) loadPipelines();
  }, [id]);

  const handlePipelineChange = async (pipelineId: number) => {
    if (!confirm("Are you sure you want to change the pipeline? This will affect all candidates.")) return;

    setSelectedPipelineId(pipelineId);
    try {
      const res = await jobService.updateJobPipeline(parseInt(id!), pipelineId);
      if (res.success) {
        toast.success('Pipeline assigned to job successfully');
      } else {
        toast.error(res.message || 'Failed to assign pipeline');
      }
    } catch (error) {
      toast.error('An error occurred while saving pipeline');
    }
  };

  const getStageColor = (stageName: string) => {
    const name = (stageName || '').toLowerCase();
    if (name.includes('applied')) return '#3b82f6'; // bg-blue-500
    if (name.includes('screening')) return '#f97316'; // bg-orange-500
    if (name.includes('phone')) return '#22c55e'; // bg-green-500
    if (name.includes('technical')) return '#14b8a6'; // bg-teal-500
    if (name.includes('hr')) return '#ec4899'; // bg-pink-500
    if (name.includes('final')) return '#a855f7'; // bg-purple-500
    if (name.includes('hired')) return '#16a34a'; // bg-green-600
    if (name.includes('offer')) return '#6b7280'; // bg-gray-500
    return '#9ca3af'; // bg-gray-400 default
  }

  const selectedPipeline = pipelines.find(p => (p.pipelineId || p.PipelineId) === selectedPipelineId)
  const availablePipelines = pipelines.filter(p => (p.pipelineId || p.PipelineId) !== selectedPipelineId)

  return (
    <div className="space-y-6">
      {/* 1. Selected Pipeline Section */}
      <div className="space-y-3">
        <h3 className="text-lg font-semibold">Selected Pipeline</h3>
        {selectedPipelineId && selectedPipeline ? (
          <Card className="rounded-xl border-blue-500 border-2 bg-blue-50/10 shadow-sm">
            <CardContent className="p-5">
              <div className="flex items-start justify-between">
                <div>
                  <div className="flex items-center gap-3">
                    <h4 className="text-xl font-bold text-blue-700">{selectedPipeline.pipelineName || selectedPipeline.PipelineName}</h4>
                    {selectedPipeline.isDefault && <Badge variant="secondary" className="bg-blue-100 text-blue-700 hover:bg-blue-200">Default</Badge>}
                  </div>
                  <div className="flex items-center gap-1 mt-4 flex-wrap">
                    {(selectedPipeline.stages || selectedPipeline.Stages || []).map((stage: any, i: number, arr: any[]) => (
                      <div key={i} className="flex items-center gap-1.5 mb-2">
                        <div className="px-3 py-1.5 rounded-full text-xs font-semibold text-white whitespace-nowrap shadow-sm" style={{ backgroundColor: stage.colorCode || getStageColor(stage.stageName || stage.name) }}>
                          {stage.stageName || stage.name}
                        </div>
                        {i < arr.length - 1 && <ChevronRight className="h-4 w-4 text-muted-foreground mx-1 shrink-0" />}
                      </div>
                    ))}
                  </div>
                </div>

                <Select value="" onValueChange={(val) => handlePipelineChange(parseInt(val))}>
                  <SelectTrigger className="w-[180px] bg-white">
                    <SelectValue placeholder="Change Pipeline" />
                  </SelectTrigger>
                  <SelectContent>
                    {availablePipelines.length === 0 ? (
                      <SelectItem value="none" disabled>No other pipelines</SelectItem>
                    ) : (
                      availablePipelines.map((p) => (
                        <SelectItem key={p.pipelineId || p.PipelineId} value={String(p.pipelineId || p.PipelineId)}>
                          {p.pipelineName || p.PipelineName}
                        </SelectItem>
                      ))
                    )}
                  </SelectContent>
                </Select>
              </div>
            </CardContent>
          </Card>
        ) : (
          <Card className="rounded-xl border-dashed border-2 bg-muted/10">
            <CardContent className="p-8 flex flex-col items-center justify-center text-center space-y-3">
              <div className="h-10 w-10 rounded-full bg-muted flex items-center justify-center">
                <ChevronRight className="h-5 w-5 text-muted-foreground" />
              </div>
              <div>
                <h4 className="text-sm font-bold">No pipeline selected</h4>
                <p className="text-xs text-muted-foreground mt-1">Select a pipeline from the list below</p>
              </div>
            </CardContent>
          </Card>
        )}
      </div>

      {/* 2. All Available Pipelines Section */}
      <div className="space-y-4 pt-4 border-t">
        <h3 className="text-lg font-semibold">Other Hiring Pipelines</h3>
        <div className="space-y-4">
          {availablePipelines.map((pipeline) => {
            const pId = pipeline.pipelineId || pipeline.PipelineId;
            const pName = pipeline.pipelineName || pipeline.PipelineName;
            const pStages = pipeline.stages || pipeline.Stages || [];
            return (
              <Card
                key={pId}
                className="rounded-xl cursor-pointer transition-all hover:border-blue-300 hover:shadow-md"
                onClick={() => handlePipelineChange(pId)}
              >
                <CardContent className="p-5 flex items-center justify-between gap-4">
                  <div className="space-y-3 flex-1 overflow-hidden">
                    <div className="flex items-center gap-3">
                      <span className="font-bold text-base">{pName}</span>
                      {pipeline.isDefault && <Badge variant="secondary" className="bg-gray-100 text-gray-700 hover:bg-gray-200">Default</Badge>}
                    </div>
                    <div className="flex items-center gap-1 overflow-x-auto pb-1 scrollbar-hide">
                      {pStages.map((stage: any, i: number) => (
                        <div key={stage.stageId || i} className="flex items-center gap-1 shrink-0">
                          <div className="px-2.5 py-1 rounded-full text-[10px] font-semibold text-white whitespace-nowrap" style={{ backgroundColor: stage.colorCode || getStageColor(stage.stageName || stage.name) }}>
                            {stage.stageName || stage.name}
                          </div>
                          {i < pStages.length - 1 && <ChevronRight className="h-3.5 w-3.5 text-muted-foreground/60 shrink-0" />}
                        </div>
                      ))}
                    </div>
                  </div>
                  <div className="text-right shrink-0 flex flex-col items-end gap-1">
                    <span className="text-sm font-semibold">{pStages.length} Stages</span>
                  </div>
                </CardContent>
              </Card>
            )
          })}
          {availablePipelines.length === 0 && (
            <p className="text-sm text-muted-foreground py-4">No other pipelines available.</p>
          )}
        </div>
      </div>

      {/* Bottom Actions */}
      <div className="flex items-center justify-between pt-6 mt-6 border-t">
        <Button variant="outline">Previous</Button>
        <div className="flex items-center gap-3">
          <Button variant="outline">Save as Draft</Button>
          <Button className="bg-blue-600 hover:bg-blue-700 text-white">Create Job</Button>
        </div>
      </div>
    </div>
  )
}



export default function JobDetailPage() {
  const { id } = useParams()
  const [activeTab, setActiveTab] = useState('candidates')
  const [job, setJob] = useState<any>(null)
  const [pipelineData, setPipelineData] = useState<any>(null)
  const [timelineData, setTimelineData] = useState<any[]>([])
  const [teamData, setTeamData] = useState<any[]>([])
  const [jobStages, setJobStages] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (id && id !== 'undefined') {
      fetchJobDetails()
    }
  }, [id])

  useEffect(() => {
    if (id && id !== 'undefined' && job) {
      if (activeTab === 'candidates') fetchPipeline()
      if (activeTab === 'timeline') fetchTimeline()
      if (activeTab === 'team') fetchTeam()
    }
  }, [id, activeTab, job])

  const fetchJobDetails = async () => {
    try {
      const res = await jobService.getById(id!)
      if (res.success) {
        setJob(res.data)
        // Dynamically load the pipeline stages assigned to this job
        const data = res.data as any;
        const pId = data?.jobPipelineId || data?.JobPipelineId;
        if (pId) {
          const pipeRes = await jobService.getAllPipelines();
          if (pipeRes.success && pipeRes.data) {
            const currentPipeline = pipeRes.data.find((p: any) => (p.pipelineId || p.PipelineId) === pId);
            if (currentPipeline) {
              setJobStages(currentPipeline.stages || currentPipeline.Stages || []);
            }
          }
        }
      } else {
        toast.error(res.message || 'Failed to load job details')
      }
    } catch (error) {
      toast.error('An error occurred while fetching job details')
    } finally {
      setLoading(false)
    }
  }

  const fetchPipeline = async () => {
    try {
      const res = await jobService.getJobPipeline(id!)
      if (res.success) {
        setPipelineData(res.data)
      }
    } catch (error) {
      console.error('Pipeline error:', error)
    }
  }

  const fetchTimeline = async () => {
    try {
      const res = await jobService.getTimeline(id!)
      if (res.success) setTimelineData(res.data || [])
    } catch (error) {
      console.error('Timeline error:', error)
    }
  }

  const fetchTeam = async () => {
    try {
      const res = await jobService.getHiringTeam(id!)
      if (res.success) setTeamData(res.data || [])
    } catch (error) {
      console.error('Team error:', error)
    }
  }

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-center">
        <Loader2 className="h-12 w-12 animate-spin text-primary/40 mb-4" />
        <p className="text-sm font-medium text-muted-foreground">Loading job details...</p>
      </div>
    )
  }

  if (!job) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-center">
        <AlertCircle className="h-12 w-12 text-destructive mb-4" />
        <h2 className="text-lg font-bold">Job Not Found</h2>
        <Button variant="link" asChild><Link to="/recruitment/jobs">Back to Jobs</Link></Button>
      </div>
    )
  }

  return (
    <div className="space-y-4 w-full max-w-full min-w-0">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Button variant="ghost" size="icon-sm" asChild><Link to="/recruitment/jobs"><ArrowLeft className="h-4 w-4" /></Link></Button>
          <div>
            <Badge variant="outline" className="text-[10px] uppercase tracking-wide font-semibold mb-1">{job.department || job.Department}</Badge>
            <div className="flex items-center gap-2">
              <h1 className="text-xl font-bold tracking-tight">{job.jobTitle || job.JobTitle || job.title}</h1>
            </div>
            <p className="text-xs text-muted-foreground mt-0.5">{job.location || job.Location} · {job.type || job.EmploymentType}</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm"><Megaphone className="mr-2 h-4 w-4" />Share & Promote</Button>
          <Badge variant="success" className="px-3 py-1 text-xs"><CheckCircle2 className="mr-1 h-3 w-3" />{job.status}</Badge>
        </div>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="w-auto inline-flex mb-6 overflow-x-auto max-w-full">
          <TabsTrigger value="candidates">Candidates</TabsTrigger>
          <TabsTrigger value="job-details">Job Details</TabsTrigger>
          <TabsTrigger value="timeline">Timeline & Notes</TabsTrigger>
          <TabsTrigger value="team">Hiring Team</TabsTrigger>
          <TabsTrigger value="application-form">Application Form</TabsTrigger>
          <TabsTrigger value="hiring-pipeline">Hiring Pipeline</TabsTrigger>
        </TabsList>

        <TabsContent value="candidates">
          <CandidatesTab pipelineInfo={pipelineData} onRefresh={fetchPipeline} />
        </TabsContent>
        <TabsContent value="job-details"><JobDetailsTab job={job} /></TabsContent>
        <TabsContent value="timeline"><TimelineNotesTab timelineData={timelineData} /></TabsContent>
        <TabsContent value="team"><HiringTeamTab /></TabsContent>
        <TabsContent value="application-form"><ApplicationFormTab /></TabsContent>
        <TabsContent value="hiring-pipeline"><HiringPipelineTab /></TabsContent>
      </Tabs>
    </div>
  )
}
