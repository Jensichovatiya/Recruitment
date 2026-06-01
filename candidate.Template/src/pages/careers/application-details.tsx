import { useState, useEffect, useMemo } from 'react'
import { useParams, Link } from 'react-router-dom'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { 
  ArrowLeft, CheckCircle2, Circle, Clock, Loader2, 
  MapPin, Briefcase, Calendar, MessageSquare, FileText,
  Mail, Phone, Star, Check
} from 'lucide-react'
import { useDynamicCandidateId } from '@/hooks/use-dynamic-candidate'
import { cn } from '@/lib/utils'

// Map event types to specific ATS icons based on keywords
const getEventIcon = (title: string, type: string) => {
  const lowerTitle = title.toLowerCase();
  if (lowerTitle.includes('resume') || lowerTitle.includes('cover') || lowerTitle.includes('portfolio') || lowerTitle.includes('file')) return FileText;
  if (lowerTitle.includes('email') || lowerTitle.includes('confirmed')) return Mail;
  if (lowerTitle.includes('call') || lowerTitle.includes('phone')) return Phone;
  if (lowerTitle.includes('shortlist') || lowerTitle.includes('rating') || type === 'StageMoved') return Star;
  if (lowerTitle.includes('schedule') || lowerTitle.includes('interview')) return Calendar;
  if (lowerTitle.includes('note') || lowerTitle.includes('comment') || type === 'Note') return MessageSquare;
  return CheckCircle2; // Fallback
}

export default function ApplicationDetailsPage() {
  const { id } = useParams()
  const candidateId = useDynamicCandidateId()
  const [loading, setLoading] = useState(true)
  const [timelineGroups, setTimelineGroups] = useState<any[]>([])
  const [applicationData, setApplicationData] = useState<any>(null)
  const [pipelineStages, setPipelineStages] = useState<string[]>([])
  
  useEffect(() => {
    if (candidateId && id) {
      fetchTimeline()
    } else {
      setLoading(false)
    }
  }, [candidateId, id])

  const fetchTimeline = async () => {
    try {
      setLoading(true)
      const res = await fetch(`${import.meta.env.VITE_CANDIDATE_API_URL}/api/candidate/applications/${id}/timeline?candidateId=${candidateId}`)
      if (!res.ok) throw new Error(`API error: ${res.status}`)
      
      const result = await res.json()
      if (result.success && result.data) {
        setTimelineGroups(result.data)
        
        // Also fetch the application details if available, but for now we will infer from timeline
        const appsRes = await fetch(`${import.meta.env.VITE_CANDIDATE_API_URL}/api/candidate/applications?candidateId=${candidateId}`)
        if (appsRes.ok) {
           const appsResult = await appsRes.json()
           if (appsResult.success && appsResult.data) {
               const app = appsResult.data.find((a: any) => a.applicationId.toString() === id)
               if (app) {
                   setApplicationData(app)
                   // Fetch pipeline stages for this job
                   if (app.jobId) {
                       const pipelineRes = await fetch(`${import.meta.env.VITE_CANDIDATE_API_URL}/api/candidate/jobs/${app.jobId}/pipeline-stages`)
                       if (pipelineRes.ok) {
                           const pipelineResult = await pipelineRes.json()
                           if (pipelineResult.success && pipelineResult.data) {
                               setPipelineStages(pipelineResult.data.map((stage: any) => stage.stageName))
                           }
                       }
                   }
               }
           }
        }
      }
    } catch (err) {
      console.error('Error fetching timeline:', err)
    } finally {
      setLoading(false)
    }
  }

  // Merge dynamic API data with the static pipeline blueprint
  const enrichedPipeline = useMemo(() => {
    if (timelineGroups.length === 0 && pipelineStages.length === 0) return []
    
    // Fallback if API fails to fetch pipeline stages
    const stagesToUse = pipelineStages.length > 0 ? pipelineStages : ['Applied', 'Screening', 'Interview', 'Offer', 'Hired'];
    
    // Find the furthest stage reached
    let currentStageIndex = 0;
    
    const mapped = stagesToUse.map((stageName, index) => {
      // Look for this stage in our dynamic API response
      const apiGroup = timelineGroups.find(g => g.stageName.toLowerCase().includes(stageName.toLowerCase()))
      
      if (apiGroup) {
        currentStageIndex = Math.max(currentStageIndex, index);
        return {
          ...apiGroup,
          displayName: stageName,
          status: 'completed', // We will evaluate this after mapping all
          stepNumber: index + 1
        }
      }
      
      return {
        stageName: stageName,
        displayName: stageName,
        events: [],
        status: 'upcoming',
        stepNumber: index + 1
      }
    });

    // Mark the last found stage as 'in-progress' if it's not the final stage or 'Rejected'
    if (mapped[currentStageIndex]) {
        const stageName = mapped[currentStageIndex].displayName.toLowerCase()
        if (currentStageIndex !== mapped.length - 1 && stageName !== 'rejected') {
            mapped[currentStageIndex].status = 'in-progress'
        }
    }

    return mapped;
  }, [timelineGroups, pipelineStages])

  const completedCount = enrichedPipeline.filter(s => s.status === 'completed').length;

  return (
    <div className="min-h-screen bg-[#fafafa] pb-12 font-sans">
      {/* Top Header */}
      <header className="bg-white border-b py-4">
        <div className="max-w-6xl mx-auto px-6 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="h-8 w-8 bg-blue-600 rounded flex items-center justify-center">
              <Briefcase className="h-4 w-4 text-white" />
            </div>
            <span className="font-bold text-lg text-slate-800">Tracket</span>
          </div>
          <Link to="/careers/my-applications" className="text-sm font-medium text-slate-500 hover:text-slate-900 flex items-center gap-2 transition-colors">
            <ArrowLeft className="h-4 w-4" />
            Back to Applications
          </Link>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-6 mt-8">
        {loading ? (
          <div className="flex flex-col items-center justify-center py-32 text-slate-500">
            <Loader2 className="h-8 w-8 animate-spin mb-4 text-blue-600" />
            <p>Loading application details...</p>
          </div>
        ) : (
          <>
            {/* Header Card */}
            <Card className="mb-8 border-slate-200 shadow-sm rounded-xl overflow-hidden bg-white">
              <CardContent className="p-6 md:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6">
                <div className="flex items-start md:items-center gap-5">
                  <div className="h-14 w-14 rounded-xl bg-blue-50 flex items-center justify-center border border-blue-100 shrink-0">
                    <Briefcase className="h-6 w-6 text-blue-600" />
                  </div>
                  <div>
                    <h1 className="text-2xl font-bold text-slate-900 tracking-tight">
                      {applicationData?.jobTitle || 'Software Engineer'}
                    </h1>
                    <div className="flex items-center gap-4 mt-2 text-sm text-slate-500 flex-wrap">
                      <span className="flex items-center gap-1.5 font-medium">
                        Tracket <span className="text-slate-300">•</span> {applicationData?.department || 'Engineering'}
                      </span>
                      <span className="flex items-center gap-1.5">
                        <MapPin className="h-4 w-4 text-slate-400" />
                        {applicationData?.location || 'Remote'}
                      </span>
                      <span className="flex items-center gap-1.5">
                        <Clock className="h-4 w-4 text-slate-400" />
                        Full Time
                      </span>
                      {applicationData?.appliedDate && (
                        <span className="flex items-center gap-1.5">
                          <span className="text-slate-300 mx-1">•</span>
                          Applied on {new Date(applicationData.appliedDate).toLocaleDateString(undefined, {month: 'short', day: 'numeric', year: 'numeric'})}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
                
                <div className="flex items-center gap-3">
                  <Badge className="bg-purple-100 hover:bg-purple-100 text-purple-700 px-3 py-1.5 rounded-lg border-purple-200 text-sm font-semibold shadow-sm flex items-center gap-1.5">
                    <Briefcase className="h-4 w-4" />
                    {applicationData?.currentStage || (enrichedPipeline.find(s => s.status === 'in-progress')?.displayName || 'Applied')} Stage
                  </Badge>
                </div>
              </CardContent>
            </Card>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
              
              {/* Timeline Column */}
              <div className="lg:col-span-8">
                <div className="flex items-center justify-between mb-8">
                  <h2 className="text-lg font-bold text-slate-900">Application steps</h2>
                  <span className="text-sm font-medium text-slate-500">{completedCount} of {pipelineStages.length > 0 ? pipelineStages.length : 5} completed</span>
                </div>
                
                <div className="relative pl-6 md:pl-8">
                  {/* Master Timeline Line */}
                  <div className="absolute left-10 top-6 bottom-12 w-[2px] bg-slate-200"></div>
                  
                  <div className="space-y-12">
                    {enrichedPipeline.map((group, groupIdx) => {
                      const isCompleted = group.status === 'completed';
                      const isInProgress = group.status === 'in-progress';
                      const isUpcoming = group.status === 'upcoming';
                      
                      // Calculate the first event's date for the stage header
                      let stageDate = null;
                      if (group.events && group.events.length > 0) {
                          const dates = group.events.map((e:any) => new Date(e.createdAt).getTime()).filter((d:number) => !isNaN(d));
                          if (dates.length > 0) {
                              stageDate = new Date(Math.min(...dates));
                          }
                      }

                      return (
                        <div key={groupIdx} className="relative z-10">
                          {/* Colored line overlay for completed stages */}
                          {isCompleted && groupIdx !== enrichedPipeline.length - 1 && (
                              <div className="absolute -left-10 md:-left-[30px] top-8 bottom-[-48px] w-[2px] bg-blue-600"></div>
                          )}
                          {isInProgress && groupIdx !== enrichedPipeline.length - 1 && (
                              <div className="absolute -left-10 md:-left-[30px] top-8 bottom-[-48px] w-[2px] bg-blue-200"></div>
                          )}

                          <div className="flex flex-col md:flex-row gap-4 md:gap-6">
                            
                            {/* Stage Icon */}
                            <div className="absolute -left-10 md:-left-[39px] bg-[#fafafa] py-1">
                              {isCompleted ? (
                                <div className="h-6 w-6 rounded-full bg-blue-600 flex items-center justify-center ring-4 ring-[#fafafa] z-20 shadow-sm relative">
                                  <Check className="h-3.5 w-3.5 text-white" strokeWidth={3} />
                                </div>
                              ) : isInProgress ? (
                                <div className="h-6 w-6 rounded-full border-2 border-blue-600 bg-white flex items-center justify-center ring-4 ring-[#fafafa] z-20 relative">
                                  <div className="h-2 w-2 rounded-full bg-blue-600"></div>
                                </div>
                              ) : (
                                <div className="h-6 w-6 rounded-full border-2 border-slate-300 bg-slate-100 flex items-center justify-center ring-4 ring-[#fafafa] z-20 relative text-[10px] font-bold text-slate-400">
                                  {group.stepNumber}
                                </div>
                              )}
                            </div>

                            {/* Stage Content */}
                            <div className="flex-1 ml-2 md:ml-0">
                              <div className="mb-4">
                                <div className="flex items-center gap-3">
                                  <h3 className={cn(
                                    "text-lg font-bold tracking-tight",
                                    isUpcoming ? "text-slate-400" : "text-slate-900"
                                  )}>
                                    {group.displayName}
                                  </h3>
                                  
                                  {isInProgress && (
                                    <Badge variant="secondary" className="bg-blue-50 text-blue-600 hover:bg-blue-50 border border-blue-100 text-xs font-semibold px-2 py-0.5">
                                      In progress
                                    </Badge>
                                  )}
                                  
                                  {stageDate && (
                                    <span className="text-xs font-medium text-slate-400">
                                      • &nbsp; {stageDate.toLocaleDateString(undefined, {month: 'short', day: 'numeric', year: 'numeric'})}
                                    </span>
                                  )}
                                </div>
                                {isUpcoming && (
                                    <p className="text-sm text-slate-400 mt-1">Not started yet</p>
                                )}
                              </div>
                              
                              {/* Event Cards */}
                              {(isCompleted || isInProgress) && group.events && group.events.length > 0 && (
                                <div className="space-y-3">
                                  {group.events.map((event: any, eventIdx: number) => {
                                    const Icon = getEventIcon(event.eventTitle || '', event.eventType || '');
                                    const eventDate = event.createdAt ? new Date(event.createdAt) : null;
                                    
                                    return (
                                      <Card key={eventIdx} className="border border-slate-200 shadow-sm hover:border-slate-300 transition-colors bg-white">
                                        <CardContent className="p-4 flex gap-4">
                                          <div className="mt-0.5 shrink-0">
                                            <div className="h-8 w-8 rounded bg-slate-50 border border-slate-100 flex items-center justify-center">
                                              <Icon className="h-4 w-4 text-slate-500" strokeWidth={2.5} />
                                            </div>
                                          </div>
                                          <div className="flex-1 min-w-0">
                                            <h4 className="text-sm font-semibold text-slate-900">
                                              {event.eventTitle}
                                            </h4>
                                            
                                            {event.eventDescription && (
                                              <p className="text-sm text-slate-500 mt-1 leading-relaxed">
                                                {event.eventDescription}
                                              </p>
                                            )}
                                            
                                            {eventDate && (
                                              <div className="mt-2 text-[11px] font-medium text-slate-400 uppercase tracking-wider">
                                                {eventDate.toLocaleDateString(undefined, {month: 'short', day: 'numeric'})}, {eventDate.toLocaleTimeString(undefined, {hour: 'numeric', minute: '2-digit'})}
                                              </div>
                                            )}
                                          </div>
                                        </CardContent>
                                      </Card>
                                    )
                                  })}
                                </div>
                              )}
                            </div>
                          </div>
                        </div>
                      )
                    })}
                  </div>
                </div>
              </div>

              {/* Sidebar Column */}
              <div className="lg:col-span-4 space-y-6">
                
                {/* Application Details Card */}
                <Card className="border-slate-200 shadow-sm rounded-xl overflow-hidden">
                  <CardContent className="p-6">
                    <h3 className="font-bold text-slate-900 mb-5">Application details</h3>
                    
                    <div className="space-y-5">
                      <div className="flex gap-3">
                        <FileText className="h-5 w-5 text-slate-400 shrink-0" />
                        <div>
                          <p className="text-sm font-medium text-slate-700">Resume submitted</p>
                          <p className="text-sm text-slate-900 font-semibold mt-0.5 break-all">
                            {applicationData?.resumeUrl ? applicationData.resumeUrl.split('/').pop() : 'Jane_Doe_Resume_v4.pdf'}
                          </p>
                        </div>
                      </div>
                      
                      <div className="flex gap-3">
                        <Mail className="h-5 w-5 text-slate-400 shrink-0" />
                        <div>
                          <p className="text-sm font-medium text-slate-700">Cover letter</p>
                          <p className="text-sm text-slate-900 font-semibold mt-0.5">Included</p>
                        </div>
                      </div>
                      
                      <div className="flex gap-3">
                        <span className="text-slate-400 font-semibold shrink-0 text-lg leading-5">$</span>
                        <div>
                          <p className="text-sm font-medium text-slate-700">Expected salary</p>
                          <p className="text-sm text-slate-900 font-semibold mt-0.5">Not specified</p>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                {/* Recruiter Card */}
                <Card className="border-slate-200 shadow-sm rounded-xl overflow-hidden">
                  <CardContent className="p-6">
                    <h3 className="font-bold text-slate-900 mb-5">Recruiter</h3>
                    
                    <div className="space-y-4 mb-6">
                      <div className="flex items-center gap-3">
                        <div className="h-6 w-6 rounded-full bg-slate-200 flex items-center justify-center shrink-0">
                          <span className="text-[10px] font-bold text-slate-500">PM</span>
                        </div>
                        <span className="text-sm font-medium text-slate-900">Priya Menon</span>
                      </div>
                      
                      <div className="flex items-center gap-3">
                        <Mail className="h-4 w-4 text-slate-400 shrink-0 ml-1" />
                        <span className="text-sm text-slate-600">priya@tracket.io</span>
                      </div>
                      
                      <div className="flex items-center gap-3">
                        <Phone className="h-4 w-4 text-slate-400 shrink-0 ml-1" />
                        <span className="text-sm text-slate-600">+91 98xxxxxx21</span>
                      </div>
                    </div>

                    <Button variant="outline" className="w-full text-slate-700 font-semibold border-slate-300">
                      Message recruiter
                    </Button>
                  </CardContent>
                </Card>

                {/* Actions Card */}
                <Card className="border-slate-200 shadow-sm rounded-xl overflow-hidden">
                  <CardContent className="p-6">
                    <h3 className="font-bold text-slate-900 mb-2">Need to update something?</h3>
                    <p className="text-sm text-slate-500 mb-6">
                      You can withdraw or update your application at any time.
                    </p>
                    
                    <div className="flex items-center gap-4">
                      <Button variant="outline" className="flex-1 text-slate-700 font-semibold border-slate-300">
                        Update Info
                      </Button>
                      <Button variant="ghost" className="text-red-600 hover:text-red-700 hover:bg-red-50 font-semibold">
                        Withdraw
                      </Button>
                    </div>
                  </CardContent>
                </Card>

              </div>
            </div>
          </>
        )}
      </main>
    </div>
  )
}
