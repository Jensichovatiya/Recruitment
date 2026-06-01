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
import { type FormFieldDef } from '@/components/ui/form-builder'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import formBuilderService from '@/Recruitment.API/master/formBuilderService'
import { TimelineFeed } from '@/components/ui/timeline-feed'


import {
  ArrowLeft, MoreHorizontal, Star, Clock, Calendar,
  MapPin, Briefcase, DollarSign, GraduationCap, Users,
  MessageSquare, Megaphone,
  Mail, Phone, Plus, Pencil, Trash2, Send,
  CheckCircle2, AlertCircle,
  ChevronRight, Building2, Upload,
} from 'lucide-react'
import { Link, useParams, useNavigate } from 'react-router-dom'
import jobService from '@/operation/api/jobService'
import { candidateService } from '@/operation/api/candidateService'
import { toast } from 'sonner'
import scoreCardService from '@/Recruitment.API/master/scoreCardService'
import { Loader2 } from 'lucide-react'



interface Candidate {
  id: string
  name: string
  initials: string
  rating: number
  appliedAgo: string
  email: string
}

const PIPELINE_STAGES = ['New Applied', 'Shortlisted', 'Screening', 'Design Challenge', 'Interview', 'Tests', 'Offer', 'Hired']
const STAGE_COLORS: Record<string, string> = {
  'New Applied': 'bg-blue-500',
  'Shortlisted': 'bg-pink-500',
  'Screening': 'bg-amber-500',
  'Design Challenge': 'bg-purple-500',
  'Interview': 'bg-cyan-500',
  'Tests': 'bg-orange-500',
  'Offer': 'bg-teal-500',
  'Hired': 'bg-emerald-500',
}

/* ── Stars ──────────────────────────────────────────────────────────────── */
function Stars({ count }: { count: number }) {
  return (
    <div className="flex gap-0.5">
      {Array.from({ length: 5 }, (_, i) => (
        <Star key={i} className={`h-3 w-3 ${i < count ? 'fill-amber-400 text-amber-400' : 'text-muted-foreground/30'}`} />
      ))}
    </div>
  )
}



const DEFAULT_ARRAY: any[] = []

function CandidatesTab({ data = DEFAULT_ARRAY, stages = DEFAULT_ARRAY, onStageChange }: { data?: any[], stages?: any[], onStageChange?: () => void }) {
  const [view, setView] = useState<'pipeline' | 'table'>('pipeline')
  const [columns, setColumns] = useState<Record<string, Candidate[]>>({})
  const [viewedId, setViewedId] = useState<string | null>(null)
  const [selectedFullData, setSelectedFullData] = useState<any>(null)
  const [isDetailsLoading, setIsDetailsLoading] = useState(false)
  const [isUpdatingStage, setIsUpdatingStage] = useState(false)
  
  const [offerModalOpen, setOfferModalOpen] = useState(false)
  const [pendingOfferStage, setPendingOfferStage] = useState<{ candidateId: string; stageId: string } | null>(null)
  const [offerForm, setOfferForm] = useState({
    salaryPackage: '',
    joiningDate: '',
    expirationDate: '',
    clientName: ''
  })
  const [isSubmittingOffer, setIsSubmittingOffer] = useState(false)

  const currentStages = useMemo(() => {
    const defaultStages = stages.length > 0 ? stages.map(s => s.stageName || s.name) : PIPELINE_STAGES;
    const dataStages = data.map((c: any) => c.stageName).filter(Boolean);
    const allStages = Array.from(new Set([...defaultStages, ...dataStages]));
    return allStages;
  }, [data, stages]);

  const selectedCandidate = viewedId
    ? Object.values(columns).flat().find(c => c.id === viewedId)
    : null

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

  useEffect(() => {
    const cols: Record<string, Candidate[]> = {}
    currentStages.forEach(s => cols[s] = [])

    if (data && data.length > 0) {
      data.forEach(c => {
        if (!c || (!c.candidateId && !c.id)) return;

        // Find stage name by ID or fallback
        const stageObj = stages.find(s => String(s.stageId || s.id) === String(c.stageId));
        const stage = stageObj ? (stageObj.stageName || stageObj.name) : (c.stageName || 'New Applied');

        const matchedStage = currentStages.find(s => s === stage) ||
          currentStages.find(s => s.toLowerCase() === stage.toLowerCase())

        if (matchedStage && cols[matchedStage]) {
          cols[matchedStage].push({
            id: String(c.candidateId || c.id),
            name: c.fullName || c.name || `${c.firstName || ''} ${c.lastName || ''}`.trim() || 'Unknown Candidate',
            initials: c.initials || (c.firstName ? `${c.firstName[0]}${c.lastName?.[0] || ''}` : '??'),
            rating: c.rating || 0,
            appliedAgo: c.daysInStage ? `${c.daysInStage} days ago` : (c.createdDate ? new Date(c.createdDate).toLocaleDateString() : 'Just now'),
            email: c.email || ''
          })
        }
      })
    }
    setColumns(cols)
  }, [data, currentStages])

  const handleDragStart = (e: React.DragEvent, candidateId: string) => {
    e.dataTransfer.setData('candidateId', candidateId)
  }

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault()
  }

  const handleDrop = async (e: React.DragEvent, targetStage: string) => {
    e.preventDefault()
    const candidateId = e.dataTransfer.getData('candidateId')
    if (!candidateId) return

    const stageObj = stages.find(s => (s.stageName || s.name) === targetStage)
    const newStageId = stageObj ? (stageObj.stageId || stageObj.id) : null

    if (!newStageId) return

    const isOffer = (stageObj.stageName || stageObj.name)?.toLowerCase() === 'offer'
    if (isOffer) {
      setPendingOfferStage({ candidateId: candidateId, stageId: String(newStageId) })
      setOfferForm({ salaryPackage: '', joiningDate: '', expirationDate: '', clientName: '' })
      setOfferModalOpen(true)
      return
    }

    try {
      const candidate = data.find(c => String(c.candidateId || c.id) === candidateId)
      const res = await candidateService.moveStage({
        candidateId: parseInt(candidateId),
        stageId: parseInt(newStageId),
        rating: candidate?.rating || 0,
        notes: 'Moved stage via drag and drop',
        processedBy: 'Admin'
      });
      if (res.success) {
        toast.success('Stage updated successfully');
        if (onStageChange) onStageChange();
      } else {
        toast.error(res.message || 'Failed to update stage');
      }
    } catch (error) {
      toast.error('An error occurred while updating stage');
    }
  }

  const submitOffer = async () => {
    if (!pendingOfferStage) return
    setIsSubmittingOffer(true)
    try {
      // Import offerService inline if needed, or assume it's imported (we will add import at top)
      const candidate = data.find(c => String(c.candidateId || c.id) === pendingOfferStage.candidateId)
      
      // 1. Move the stage first
      const stageRes = await candidateService.moveStage({
        candidateId: parseInt(pendingOfferStage.candidateId),
        stageId: parseInt(pendingOfferStage.stageId),
        rating: candidate?.rating || 0,
        notes: 'Moved to Offer stage',
        processedBy: 'Admin'
      })
      
      if (stageRes.success) {
        // 2. Save the Offer using dynamically imported service to avoid top-level import issues here if not added
        const offerModule = await import('@/operation/api/offerService')
        const offerRes = await offerModule.offerService.save({
          candidateId: parseInt(pendingOfferStage.candidateId),
          salaryPackage: offerForm.salaryPackage,
          joiningDate: offerForm.joiningDate || undefined,
          expirationDate: offerForm.expirationDate || undefined,
          clientName: offerForm.clientName,
          status: 'Sent',
          processedBy: 'Admin'
        })
        
        if (offerRes.success) {
          toast.success('Offer created and stage updated')
          setOfferModalOpen(false)
          if (onStageChange) onStageChange()
          if (viewedId === pendingOfferStage.candidateId) {
            fetchFullCandidate(viewedId)
          }
        } else {
          toast.error(offerRes.message || 'Failed to create offer details')
        }
      } else {
        toast.error(stageRes.message || 'Failed to move to Offer stage')
      }
    } catch (error) {
      toast.error('Error submitting offer')
    } finally {
      setIsSubmittingOffer(false)
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="text-sm font-medium">Total Candidates:</span>
          <Badge variant="secondary" className="rounded-full px-2">{data.length}</Badge>
        </div>
        <div className="flex items-center bg-muted p-1 rounded-md">
          <button
            onClick={() => setView('pipeline')}
            className={`px-3 py-1 text-xs rounded font-medium transition-all ${view === 'pipeline' ? 'bg-white shadow-sm' : 'text-muted-foreground'}`}
          >
            Pipeline View
          </button>
          <button
            onClick={() => setView('table')}
            className={`px-3 py-1 text-xs rounded font-medium transition-all ${view === 'table' ? 'bg-white shadow-sm' : 'text-muted-foreground'}`}
          >
            Table View
          </button>
        </div>
      </div>

      {view === 'pipeline' ? (
        <div className="flex gap-4 overflow-x-auto pb-4 scrollbar-hide">
          {currentStages.map((stage) => (
            <div key={stage} className="flex-shrink-0 w-72 space-y-3">
              <div className="flex items-center justify-between px-1">
                <div className="flex items-center gap-2">
                  <div className={`h-2 w-2 rounded-full ${STAGE_COLORS[stage]}`} />
                  <span className="text-[10px] font-bold uppercase tracking-wider">{stage}</span>
                  <span className="text-[10px] text-muted-foreground bg-muted px-1.5 py-0.5 rounded-full">
                    {(columns[stage] || []).length}
                  </span>
                </div>
              </div>

              <div 
                className="space-y-2 min-h-[150px] bg-muted/20 p-2 rounded-lg"
                onDragOver={handleDragOver}
                onDrop={(e) => handleDrop(e, stage)}
              >
                {(columns[stage] || []).map((c) => (
                  <Card key={c.id}
                    className="shadow-sm border-muted cursor-grab active:cursor-grabbing hover:border-primary/50 transition-colors"
                    draggable
                    onDragStart={(e) => handleDragStart(e, c.id)}
                    onClick={() => setViewedId(c.id)}
                  >
                    <CardContent className="p-3">
                      <div className="flex items-start gap-3">
                        <Avatar className="h-8 w-8 text-[10px]">
                          <AvatarFallback>{c.initials}</AvatarFallback>
                        </Avatar>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-semibold truncate">{c.name}</p>
                          <p className="text-[10px] text-muted-foreground mb-2">{c.appliedAgo}</p>
                          <Stars count={c.rating} />
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          ))}
        </div>
      ) : (
        <Card>
          <CardContent className="p-0">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b text-left">
                  <th className="px-4 py-3 font-medium text-muted-foreground">Candidate</th>
                  <th className="px-4 py-3 font-medium text-muted-foreground">Stage</th>
                  <th className="px-4 py-3 font-medium text-muted-foreground">Rating</th>
                  <th className="px-4 py-3 font-medium text-muted-foreground">Applied</th>
                  <th className="px-4 py-3 font-medium text-muted-foreground">Email</th>
                </tr>
              </thead>
              <tbody>
                {data.map((c: any) => (
                  <tr key={c.candidateId || c.id}
                    onClick={() => setViewedId(String(c.candidateId || c.id))}
                    className="border-b last:border-0 hover:bg-muted/50 transition-colors cursor-pointer"
                  >
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <Avatar size="sm"><AvatarFallback className="text-[10px]">{c.firstName?.[0]}{c.lastName?.[0]}</AvatarFallback></Avatar>
                        <span className="font-medium">{c.firstName} {c.lastName}</span>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <Badge variant="outline" className="text-[10px] capitalize">
                        {c.stageName}
                      </Badge>
                    </td>
                    <td className="px-4 py-3"><Stars count={c.rating} /></td>
                    <td className="px-4 py-3 text-xs text-muted-foreground">{new Date(c.createdDate).toLocaleDateString()}</td>
                    <td className="px-4 py-3 text-xs text-muted-foreground">{c.email}</td>
                  </tr>
                ))}
              </tbody>
            </table>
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
                      <div className="flex items-center justify-between mb-4">
                        <h4 className="text-sm font-semibold">Candidate Information</h4>
                        <div className="flex items-center gap-2">
                          <Label className="text-xs text-muted-foreground whitespace-nowrap">Current Stage:</Label>
                          <Select 
                            disabled={isUpdatingStage}
                            value={String(selectedFullData?.stageId || stages.find(s => s.stageName === selectedFullData?.stageName)?.stageId || '')}
                            onValueChange={async (newStageId) => {
                              const sObj = stages.find(s => String(s.stageId || s.id) === newStageId)
                              const isOffer = (sObj?.stageName || sObj?.name)?.toLowerCase() === 'offer'
                              
                              if (isOffer) {
                                setPendingOfferStage({ candidateId: viewedId!, stageId: newStageId })
                                setOfferForm({ salaryPackage: '', joiningDate: '', expirationDate: '', clientName: '' })
                                setOfferModalOpen(true)
                                return
                              }

                              setIsUpdatingStage(true);
                              try {
                                const res = await candidateService.moveStage({
                                  candidateId: parseInt(viewedId!),
                                  stageId: parseInt(newStageId),
                                  rating: selectedFullData?.rating || 0,
                                  notes: 'Moved stage from candidate details',
                                  processedBy: 'Admin'
                                });
                                if (res.success) {
                                  toast.success('Stage updated successfully');
                                  if (onStageChange) onStageChange();
                                  fetchFullCandidate(viewedId!);
                                } else {
                                  toast.error(res.message || 'Failed to update stage');
                                }
                              } catch (error) {
                                toast.error('An error occurred while updating stage');
                              } finally {
                                setIsUpdatingStage(false);
                              }
                            }}
                          >
                            <SelectTrigger className="h-8 w-[140px] text-xs">
                              <SelectValue placeholder="Select Stage" />
                            </SelectTrigger>
                            <SelectContent>
                              {stages.map((s) => (
                                <SelectItem key={s.stageId || s.id} value={String(s.stageId || s.id)}>
                                  {s.stageName || s.name}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>
                      </div>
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
                    <Separator />
                    <div>
                      <h4 className="text-sm font-semibold mb-4">Activity Timeline</h4>
                      {selectedFullData?.evaluationHistory && selectedFullData.evaluationHistory.length > 0 ? (
                        <div className="relative">
                          <div className="absolute left-[11px] top-2 bottom-2 w-px bg-border" />
                          <div className="space-y-4">
                            {selectedFullData.evaluationHistory.map((evalItem: any, idx: number) => (
                              <div key={idx} className="relative flex gap-3">
                                <div className="relative z-10 flex h-6 w-6 shrink-0 items-center justify-center rounded-full border bg-background text-primary">
                                  <CheckCircle2 className="h-3.5 w-3.5" />
                                </div>
                                <div className="flex-1 pt-0.5">
                                  <p className="text-sm font-medium">Stage: {evalItem.stageName}</p>
                                  {evalItem.feedback && <p className="text-xs text-muted-foreground mt-0.5">Feedback: {evalItem.feedback}</p>}
                                  {evalItem.statusRating > 0 && (
                                    <div className="mt-1"><Stars count={evalItem.statusRating} /></div>
                                  )}
                                  <span className="text-[10px] text-muted-foreground block mt-1">
                                    {new Date(evalItem.timestamp).toLocaleString()} · {evalItem.processedBy}
                                  </span>
                                  
                                  {evalItem.notes && evalItem.notes.length > 0 && (
                                    <div className="mt-2 pl-3 border-l-2 border-muted space-y-2">
                                      {evalItem.notes.map((note: any) => (
                                        <div key={note.noteId} className="bg-muted/30 p-2 rounded-md text-xs">
                                          <p className="text-muted-foreground">{note.noteText}</p>
                                          <span className="text-[9px] text-muted-foreground block mt-1">{new Date(note.createdDate).toLocaleString()} · {note.createdBy}</span>
                                        </div>
                                      ))}
                                    </div>
                                  )}
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      ) : (
                        <p className="text-xs text-muted-foreground">No evaluation history available.</p>
                      )}
                    </div>
                  </div>
                )}
              </ScrollArea>
            </>
          )}
        </SheetContent>
      </Sheet>

      {/* Offer Modal */}
      <Sheet open={offerModalOpen} onOpenChange={setOfferModalOpen}>
        <SheetContent side="right" className="w-[400px] sm:max-w-[400px]">
          <div className="flex flex-col h-full">
            <div className="py-4 border-b">
              <h3 className="text-lg font-bold">Create Offer</h3>
              <p className="text-sm text-muted-foreground mt-1">Enter the offer details to send to the candidate.</p>
            </div>
            
            <div className="flex-1 overflow-y-auto py-6 space-y-4">
              <div className="space-y-2">
                <Label className="text-xs font-semibold">Salary Package</Label>
                <Input 
                  placeholder="e.g. $120,000/year" 
                  value={offerForm.salaryPackage}
                  onChange={e => setOfferForm({...offerForm, salaryPackage: e.target.value})}
                />
              </div>
              <div className="space-y-2">
                <Label className="text-xs font-semibold">Client Name (Optional)</Label>
                <Input 
                  placeholder="e.g. Acme Corp" 
                  value={offerForm.clientName}
                  onChange={e => setOfferForm({...offerForm, clientName: e.target.value})}
                />
              </div>
              <div className="space-y-2">
                <Label className="text-xs font-semibold">Joining Date</Label>
                <Input 
                  type="date"
                  value={offerForm.joiningDate}
                  onChange={e => setOfferForm({...offerForm, joiningDate: e.target.value})}
                />
              </div>
              <div className="space-y-2">
                <Label className="text-xs font-semibold">Offer Expiration Date</Label>
                <Input 
                  type="date"
                  value={offerForm.expirationDate}
                  onChange={e => setOfferForm({...offerForm, expirationDate: e.target.value})}
                />
              </div>
            </div>

            <div className="py-4 border-t flex items-center justify-end gap-2">
              <Button variant="outline" onClick={() => setOfferModalOpen(false)}>Cancel</Button>
              <Button onClick={submitOffer} disabled={isSubmittingOffer || !offerForm.salaryPackage}>
                {isSubmittingOffer ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : null}
                Send Offer
              </Button>
            </div>
          </div>
        </SheetContent>
      </Sheet>
    </div>
  )
}





function JobDetailsTab({ job }: { job: any }) {
  const description = job.jobDescription || job.JobDescription || ''
  const requiredSkills = ['Figma', 'User Research', 'Prototyping', 'Design Systems', 'Interaction Design']
  const niceToHaveSkills = ['Motion Design', 'Front-end Development', 'Accessibility', 'Data Visualization']

  return (
    <div className="grid gap-8 lg:grid-cols-3 mt-6">
      {/* ── Left Side: Job Description ── */}
      <div className="lg:col-span-2">
        <Card className="border-none shadow-none bg-transparent">
          <CardHeader className="px-0 pt-0 flex flex-row items-center justify-between space-y-0 pb-4">
            <CardTitle className="text-xl font-bold tracking-tight">Job Description</CardTitle>
          </CardHeader>
          <CardContent className="px-0">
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
              {[
                { icon: Building2, label: 'Department', value: job.department || job.Department },
                { icon: MapPin, label: 'Location', value: job.location || job.Location },
                { icon: Briefcase, label: 'Employment Type', value: job.type || job.Type },
                { icon: Clock, label: 'Experience', value: job.experience || job.Experience },
                { icon: DollarSign, label: 'Salary Range', value: job.salary || job.Salary },
                { icon: GraduationCap, label: 'Education', value: job.education || job.Education },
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
              ))}
            </div>

            <Separator />

            <div className="space-y-3 text-xs">
              <div className="flex justify-between items-center">
                <span className="text-muted-foreground">Posted</span>
                <span className="font-semibold">{(job.postedDate || job.PostedDate) ? new Date(job.postedDate || job.PostedDate).toLocaleDateString() : '—'}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-muted-foreground">Closing</span>
                <span className="font-semibold">{(job.closingDate || job.ClosingDate) ? new Date(job.closingDate || job.ClosingDate).toLocaleDateString() : '—'}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-muted-foreground">Openings</span>
                <span className="font-semibold">{job.openings || job.Openings || '—'}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-muted-foreground">Manager</span>
                <span className="font-semibold">{job.hiringManager || job.HiringManager || '—'}</span>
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



function TimelineNotesTab({ 
  timelineData, 
  jobId, 
  hasMore, 
  onLoadMore, 
  isLoading 
}: { 
  timelineData: any[], 
  jobId: string, 
  hasMore?: boolean, 
  onLoadMore?: () => void, 
  isLoading?: boolean 
}) {
  const [noteText, setNoteText] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [notes, setNotes] = useState<any[]>([])
  const [loadingNotes, setLoadingNotes] = useState(true)

  const activities = Array.isArray(timelineData) ? timelineData : [];

  const fetchNotes = async () => {
    try {
      const res = await jobService.getNotes(jobId)
      if (res.success) setNotes(res.data || [])
    } catch (e) {
      console.error('Error fetching notes', e)
    } finally {
      setLoadingNotes(false)
    }
  }

  useEffect(() => {
    if (jobId) fetchNotes()
  }, [jobId])

  const handleAddNote = async () => {
    if (!noteText.trim()) return
    setIsSubmitting(true)
    try {
      const res = await jobService.addNote(jobId, noteText.trim())
      if (res.success) {
        toast.success('Note added')
        setNoteText('')
        fetchNotes()
      } else {
        toast.error(res.message || 'Failed to add note')
      }
    } catch (error) {
      toast.error('Error adding note')
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleDeleteNote = async (noteId: string) => {
    try {
      const res = await jobService.deleteNote(jobId, noteId)
      if (res.success) {
        toast.success('Note deleted')
        fetchNotes()
      } else {
        toast.error(res.message || 'Failed to delete note')
      }
    } catch (e) {
      toast.error('Error deleting note')
    }
  }

  const handleScroll = (e: React.UIEvent<HTMLDivElement>) => {
    if (!hasMore || isLoading || !onLoadMore) return;
    const { scrollTop, scrollHeight, clientHeight } = e.currentTarget;
    if (scrollHeight - scrollTop <= clientHeight + 50) {
      onLoadMore();
    }
  };

  return (
    <div className="grid gap-6 lg:grid-cols-3">
      <div className="lg:col-span-2">
        <Card>
          <CardHeader><CardTitle className="text-base">Activity Timeline</CardTitle></CardHeader>
          <CardContent 
            className="max-h-[600px] overflow-y-auto pr-2"
            onScroll={handleScroll}
          >
            <TimelineFeed events={activities} showCandidateName={true} />
            {isLoading && (
              <div className="flex justify-center py-4">
                <Loader2 className="h-6 w-6 animate-spin text-primary/40" />
              </div>
            )}
            {!hasMore && activities.length > 0 && (
              <p className="text-center text-xs text-muted-foreground py-4">All activities loaded.</p>
            )}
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
            {loadingNotes ? (
              <div className="flex justify-center py-4"><Loader2 className="h-4 w-4 animate-spin text-muted-foreground" /></div>
            ) : notes.length === 0 ? (
              <p className="text-xs text-muted-foreground text-center py-4">No notes yet. Add the first note.</p>
            ) : (
              notes.map((n: any) => (
                <div key={n.noteId || n.id} className="space-y-1.5 relative group">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Avatar size="sm"><AvatarFallback className="text-[10px]">{n.userName?.[0] || '?'}</AvatarFallback></Avatar>
                      <div><p className="text-xs font-medium">{n.userName}</p><p className="text-[10px] text-muted-foreground">{n.createdDate}</p></div>
                    </div>
                    <Button variant="ghost" size="icon-sm" className="opacity-0 group-hover:opacity-100 h-6 w-6 text-destructive" onClick={() => handleDeleteNote(n.noteId || n.id)}>
                      <Trash2 className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                  <p className="text-xs text-muted-foreground leading-relaxed pl-10">{n.content || n.noteText}</p>
                </div>
              ))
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

function HiringTeamTab({ team = [], jobId, onTeamChange }: { team?: any[], jobId: string, onTeamChange: () => void }) {
  const [isRemoving, setIsRemoving] = useState<string | null>(null);

  const handleRemove = async (memberId: string) => {
    if (!confirm('Are you sure you want to remove this team member?')) return;
    setIsRemoving(memberId);
    try {
      const res = await jobService.removeHiringTeamMember(jobId, memberId);
      if (res.success) {
        toast.success('Team member removed');
        onTeamChange();
      } else {
        toast.error(res.message || 'Failed to remove team member');
      }
    } catch (e) {
      toast.error('Error removing team member');
    } finally {
      setIsRemoving(null);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <p className="text-sm font-medium">Team Members ({team.length})</p>
        <Button size="sm" variant="outline"><Plus className="mr-2 h-4 w-4" />Add Member</Button>
      </div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {team.map((m, idx) => (
          <Card key={idx}>
            <CardContent className="pt-6 text-center space-y-3">
              <Avatar className="h-14 w-14 mx-auto">
                <AvatarFallback className="text-lg">
                  {(m.employeeName?.[0] || '') + (m.employeeName?.split(' ')?.[1]?.[0] || '')}
                </AvatarFallback>
              </Avatar>
              <div>
                <p className="text-sm font-semibold">{m.employeeName}</p>
                <Badge variant="secondary" className="text-[10px] mt-1">{m.designation}</Badge>
              </div>
              <Separator />
              <div className="space-y-2 text-left">
                <div className="flex items-center gap-2 text-xs text-muted-foreground">
                  <Mail className="h-3.5 w-3.5 shrink-0" />
                  <span className="truncate">{m.email}</span>
                </div>
                <div className="flex items-center gap-2 text-xs text-muted-foreground">
                  <Phone className="h-3.5 w-3.5 shrink-0" />
                  {m.mobileNo || 'N/A'}
                </div>
              </div>
              <div className="flex gap-1 pt-1">
                <Button variant="outline" size="sm" className="flex-1 text-xs"><Mail className="mr-1 h-3 w-3" />Email</Button>
                <Button variant="ghost" size="icon-sm" className="text-destructive" onClick={() => handleRemove(m.memberId || m.id)} disabled={isRemoving === (m.memberId || m.id)}>
                  {isRemoving === (m.memberId || m.id) ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Trash2 className="h-3.5 w-3.5" />}
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  )
}

/* ══════════════════════════════════════════════════════════════════════════
   5. SETTINGS TAB
   ══════════════════════════════════════════════════════════════════════════ */






function ApplicationFormTab() {
  const { id } = useParams()
  const [fields, setFields] = useState<FormFieldDef[]>([])
  const [screeningQuestions, setScreeningQuestions] = useState<string[]>([])
  const [scoreCard, setScoreCard] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (id) {
      Promise.all([
        formBuilderService.loadForm(parseInt(id)),
        jobService.getScreeningQuestions(id),
        scoreCardService.loadScoreCard(parseInt(id))
      ]).then(([formRes, sqRes, scRes]) => {
        if (formRes.success && formRes.data) {
          const parsed = JSON.parse(formRes.data)
          setFields(parsed.fields || [])
        }
        if (sqRes.success && sqRes.data) setScreeningQuestions(sqRes.data)
        if (scRes.success && scRes.data) setScoreCard(JSON.parse(scRes.data))
      }).finally(() => setLoading(false))
    }
  }, [id])

  if (loading) return <div className="p-4 text-center text-muted-foreground">Loading form data...</div>

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-lg font-semibold">Application Form Configuration</h3>
          <p className="text-sm text-muted-foreground">Form, screening questions, and score card for this job.</p>
        </div>
      </div>

      <Card>
        <CardHeader className="py-4 border-b">
          <CardTitle className="text-base">1. Application Form Fields</CardTitle>
        </CardHeader>
        <CardContent className="p-6">
          {fields.length === 0 ? (
            <p className="text-sm text-muted-foreground">No custom form fields configured.</p>
          ) : (
            <div className="grid grid-cols-2 gap-4">
              {fields.map((field) => (
                <div key={field.id} className={field.colSpan === 2 ? 'col-span-2' : 'col-span-1'}>
                  <Label className="text-sm font-medium mb-1.5 block">
                    {field.label}
                    {field.required && <span className="text-destructive ml-0.5">*</span>}
                  </Label>
                  {field.type === 'file' ? (
                    <div className="flex flex-col items-center justify-center rounded-md border-2 border-dashed py-4 px-4 text-center bg-muted/20">
                      <Upload className="h-5 w-5 text-muted-foreground mb-1" />
                      <p className="text-xs text-muted-foreground">File upload field</p>
                    </div>
                  ) : field.type === 'textarea' ? (
                    <Textarea placeholder={field.placeholder} rows={3} disabled className="bg-muted/50" />
                  ) : field.type === 'select' ? (
                    <Select disabled><SelectTrigger className="bg-muted/50"><SelectValue placeholder={field.placeholder || 'Select...'} /></SelectTrigger></Select>
                  ) : field.type === 'radio' || field.type === 'checkbox' ? (
                    <div className="flex flex-wrap gap-x-4 gap-y-1.5">
                      {(field.options?.length ? field.options : ['Option 1', 'Option 2']).map((o) => (
                        <label key={o} className="flex items-center gap-1.5 text-sm text-muted-foreground select-none">
                          <div className={`h-4 w-4 shrink-0 border-2 border-muted-foreground/40 ${field.type === 'radio' ? 'rounded-full' : 'rounded-sm'}`} />
                          {o}
                        </label>
                      ))}
                    </div>
                  ) : field.type === 'paragraph' ? (
                    <div className="rounded-md bg-muted/40 px-3 py-2 text-sm text-muted-foreground">{field.placeholder || 'Section text...'}</div>
                  ) : (
                    <Input type={field.type === 'email' ? 'email' : field.type === 'number' ? 'number' : 'text'} placeholder={field.placeholder} disabled className="bg-muted/50" />
                  )}
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="py-4 border-b">
          <CardTitle className="text-base">2. Screening Questions</CardTitle>
        </CardHeader>
        <CardContent className="p-6 space-y-3">
          {screeningQuestions.length === 0 ? (
            <p className="text-sm text-muted-foreground">No screening questions configured.</p>
          ) : (
            screeningQuestions.map((q, i) => (
              <div key={i} className="flex items-start gap-2">
                <span className="text-sm font-semibold w-6 shrink-0">{i + 1}.</span>
                <p className="text-sm text-muted-foreground">{q}</p>
              </div>
            ))
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="py-4 border-b">
          <CardTitle className="text-base">3. Score Card Criteria</CardTitle>
        </CardHeader>
        <CardContent className="p-6 space-y-5">
          {scoreCard.length === 0 ? (
            <p className="text-sm text-muted-foreground">No score card configured.</p>
          ) : (
            scoreCard.map((cat, i) => (
              <div key={i} className="space-y-2">
                <div className="flex items-center justify-between">
                  <div>
                    <h4 className="text-sm font-semibold">{cat.name}</h4>
                    {cat.description && <p className="text-xs text-muted-foreground">{cat.description}</p>}
                  </div>
                  <Badge variant="secondary" className="text-xs">Weight: {cat.weight}%</Badge>
                </div>
                <div className="pl-4 space-y-1">
                  {cat.criteria?.map((cr: any) => (
                    <div key={cr.id} className="flex items-center gap-2">
                      <div className="h-1.5 w-1.5 rounded-full bg-primary shrink-0" />
                      <p className="text-sm text-muted-foreground">{cr.label}</p>
                    </div>
                  ))}
                </div>
                {i < scoreCard.length - 1 && <Separator className="mt-4" />}
              </div>
            ))
          )}
        </CardContent>
      </Card>
    </div>
  )
}

function HiringPipelineTab() {
  const [pipelines, setPipelines] = useState<any[]>([])
  const [activePipelineId, setActivePipelineId] = useState<number>(0)
  const [selectedPipelineId, setSelectedPipelineId] = useState<number>(0)
  const [stages, setStages] = useState<any[]>([])
  const { id } = useParams()
  const navigate = useNavigate()

  useEffect(() => {
    const loadPipelines = async () => {
      try {
        const res = await jobService.getAllPipelines();
        if (res.success && res.data) {
          setPipelines(res.data);
          
          const jobRes = await jobService.getById(id!);
          const jobData = jobRes.data as any;
          const pId = jobData?.jobPipelineId || jobData?.JobPipelineId;
          if (jobRes.success && pId) {
            setActivePipelineId(pId);
            setSelectedPipelineId(pId);
            const currentPipeline = res.data.find((p: any) => (p.pipelineId || p.PipelineId) === pId);
            if (currentPipeline) {
              setStages(currentPipeline.stages || currentPipeline.Stages || []);
            }
          }
        }
      } catch (error) {
        console.error('Error loading pipelines:', error);
      }
    };
    if (id) loadPipelines();
  }, [id]);

  const currentPipelineName = pipelines.find((p) => (p.pipelineId || p.PipelineId) === activePipelineId)?.pipelineName || 'Unknown Pipeline';

  return (
    <div className="space-y-6 max-w-2xl">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-lg font-semibold">Hiring Pipeline</h3>
          <p className="text-sm text-muted-foreground">Current Pipeline: <span className="font-medium text-foreground">{currentPipelineName}</span></p>
        </div>
        <Button size="sm" variant="outline" onClick={() => navigate('/recruitment/pipeline')}>
          <Pencil className="mr-2 h-4 w-4" /> Edit Pipeline
        </Button>
      </div>

      <Card>
        <CardContent className="p-6 space-y-4">
          <div className="flex items-center gap-3">
            <Label className="text-sm font-medium">Selected Pipeline</Label>
            <Select value={String(selectedPipelineId)} disabled>
              <SelectTrigger className="w-[300px]">
                <SelectValue placeholder="Select a pipeline..." />
              </SelectTrigger>
              <SelectContent>
                {pipelines.map((p) => {
                  const pId = p.pipelineId || p.PipelineId;
                  const isCurrent = pId === activePipelineId;
                  return (
                    <SelectItem key={pId} value={String(pId)}>
                      {p.pipelineName || 'No Name'} {isCurrent ? '(Active)' : ''}
                    </SelectItem>
                  );
                })}
              </SelectContent>
            </Select>
          </div>

          {stages.length > 0 && (
            <div className="pt-4 border-t">
              <p className="text-xs font-semibold mb-3 text-muted-foreground">Pipeline Stages</p>
              <div className="flex items-center gap-2 flex-wrap">
                {stages.map((stage, i) => (
                  <div key={stage.stageId} className="flex items-center gap-2">
                    <div className="flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium text-white shadow-sm"
                      style={{ backgroundColor: stage.colorCode || '#6b7280' }}>
                      {stage.stageName || 'No Name'}
                    </div>
                    {i < stages.length - 1 && <ChevronRight className="h-4 w-4 text-muted-foreground/50 shrink-0" />}
                  </div>
                ))}
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}

export default function JobDetailPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [activeTab, setActiveTab] = useState('candidates')
  const [job, setJob] = useState<any>(null)
  const [pipelineData, setPipelineData] = useState<any[]>([])
  const [timelineData, setTimelineData] = useState<any[]>([])
  const [timelinePage, setTimelinePage] = useState(1)
  const [hasMoreTimeline, setHasMoreTimeline] = useState(true)
  const [loadingTimeline, setLoadingTimeline] = useState(false)
  const [teamData, setTeamData] = useState<any[]>([])
  const [jobStages, setJobStages] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (id && id !== 'undefined') {
      fetchJobDetails()
    }
  }, [id])

  useEffect(() => {
    let interval: ReturnType<typeof setInterval>;
    if (id && id !== 'undefined' && job) {
      if (activeTab === 'candidates') {
        fetchPipeline()
        interval = setInterval(fetchPipeline, 30000)
      }
      if (activeTab === 'team') fetchTeam()
    }
    return () => {
      if (interval) clearInterval(interval);
    }
  }, [id, activeTab, job])

  const fetchJobDetails = async () => {
    try {
      const res = await jobService.getById(id!)
      if (res.success) {
        setJob(res.data)
        const pId = (res.data as any).jobPipelineId || (res.data as any).JobPipelineId;
        if (pId) {
          jobService.getAllPipelines().then(pipeRes => {
            if (pipeRes.success && pipeRes.data) {
              const currentPipeline = pipeRes.data.find((p: any) => (p.pipelineId || p.PipelineId) === pId);
              if (currentPipeline) {
                setJobStages(currentPipeline.stages || currentPipeline.Stages || []);
              }
            }
          }).catch(console.error);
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
      const res = await jobService.getPipelineCandidates(id!)
      if (res.success) {
        setPipelineData(res.data || [])
      }
    } catch (error) {
      console.error('Pipeline error:', error)
    }
  }

  const fetchTimeline = async (page: number = 1) => {
    if (loadingTimeline) return;
    setLoadingTimeline(true);
    try {
      const res = await jobService.getTimeline(id!, page, 5)
      if (res.success) {
        if (page === 1) {
           setTimelineData(res.data || [])
        } else {
           setTimelineData(prev => [...prev, ...(res.data || [])])
        }
        
        const currentCount = (page === 1 ? 0 : timelineData.length) + (res.data?.length || 0);
        if (currentCount >= (res.totalRecords || 0) || !res.data || res.data.length < 5) {
           setHasMoreTimeline(false)
        } else {
           setHasMoreTimeline(true)
        }
      }
    } catch (error) {
      console.error('Timeline error:', error)
    } finally {
      setLoadingTimeline(false);
    }
  }

  useEffect(() => {
    if (id && activeTab === 'timeline') {
      fetchTimeline(timelinePage)
    }
  }, [id, activeTab, timelinePage])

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
    <div className="space-y-4">
      {/* Breadcrumb */}
      <div className="text-sm text-muted-foreground mb-2 flex items-center gap-1.5">
        <Link to="/" className="hover:text-foreground transition-colors">Home</Link>
        <ChevronRight className="h-3.5 w-3.5" />
        <Link to="/recruitment/jobs" className="hover:text-foreground transition-colors">Jobs</Link>
        <ChevronRight className="h-3.5 w-3.5" />
        <span className="font-medium text-foreground">{job.jobTitle || job.JobTitle || job.title || job.Title}</span>
      </div>

      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Button variant="ghost" size="icon-sm" asChild><Link to="/recruitment/jobs"><ArrowLeft className="h-4 w-4" /></Link></Button>
          <div>
            <Badge variant="outline" className="text-[10px] uppercase tracking-wide font-semibold mb-1">{job.department || job.Department}</Badge>
            <div className="flex items-center gap-2">
              <h1 className="text-xl font-bold tracking-tight">{job.jobTitle || job.JobTitle || job.title || job.Title}</h1>
              <Button variant="ghost" size="icon-sm"><MoreHorizontal className="h-4 w-4" /></Button>
            </div>
            <p className="text-xs text-muted-foreground mt-0.5">{job.location || job.Location} · {job.type || job.Type}</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm"><Megaphone className="mr-2 h-4 w-4" />Share & Promote</Button>
          <Badge variant="success" className="px-3 py-1 text-xs"><CheckCircle2 className="mr-1 h-3 w-3" />{job.status || job.Status}</Badge>
        </div>
      </div>

      {/* Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <div className="flex items-center justify-between mb-6">
          <TabsList className="w-auto inline-flex overflow-x-auto">
            <TabsTrigger value="candidates">Candidates</TabsTrigger>
            <TabsTrigger value="job-details">Job Details</TabsTrigger>
            <TabsTrigger value="timeline">Timeline & Notes</TabsTrigger>
            <TabsTrigger value="team">Hiring Team</TabsTrigger>
            <TabsTrigger value="application-form">Application Form</TabsTrigger>
            <TabsTrigger value="hiring-pipeline">Hiring Pipeline</TabsTrigger>
          </TabsList>
        </div>

        <TabsContent value="candidates"><CandidatesTab data={pipelineData} stages={jobStages} onStageChange={fetchPipeline} /></TabsContent>
        <TabsContent value="job-details"><JobDetailsTab job={job} /></TabsContent>
        <TabsContent value="timeline">
          <TimelineNotesTab 
            timelineData={timelineData} 
            jobId={id!} 
            hasMore={hasMoreTimeline}
            isLoading={loadingTimeline}
            onLoadMore={() => setTimelinePage(prev => prev + 1)}
          />
        </TabsContent>
        <TabsContent value="team"><HiringTeamTab team={teamData} jobId={id!} onTeamChange={fetchTeam} /></TabsContent>
        <TabsContent value="application-form"><ApplicationFormTab /></TabsContent>
        <TabsContent value="hiring-pipeline"><HiringPipelineTab /></TabsContent>
      </Tabs>
    </div>
  )
}
