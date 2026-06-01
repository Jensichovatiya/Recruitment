import React from 'react'
import { 
  Sparkles, 
  GitCommit, 
  MessageSquare, 
  FileText, 
  Calendar, 
  Video, 
  CheckSquare, 
  Rocket, 
  AlertCircle, 
  Award,
  MapPin,
  Clock,
  Users,
  Handshake
} from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'

export interface TimelineEvent {
  type: string
  title: string
  content: string
  createdDate: string
  userName: string
  candidateId?: number | string
  candidateName?: string
  interviewerName?: string
  location?: string
  eventStatus?: string
  eventDate?: string
  eventTime?: string
  color?: string
  extraDetails?: string
}

interface TimelineFeedProps {
  events: TimelineEvent[]
  showCandidateName?: boolean
}

// Config mapping for rich icons, background styles, and accent colors per event type
const EVENT_CFG: Record<string, {
  icon: React.ComponentType<any>
  iconColor: string
  bgColor: string
  borderColor: string
}> = {
  candidate_applied: { icon: Sparkles, iconColor: 'text-sky-500', bgColor: 'bg-sky-50 dark:bg-sky-950/20', borderColor: 'border-sky-200 dark:border-sky-800/40' },
  stage_change: { icon: GitCommit, iconColor: 'text-violet-500', bgColor: 'bg-violet-50 dark:bg-violet-950/20', borderColor: 'border-violet-200 dark:border-violet-800/40' },
  note: { icon: MessageSquare, iconColor: 'text-slate-500', bgColor: 'bg-slate-50 dark:bg-slate-900/20', borderColor: 'border-slate-200 dark:border-slate-800/40' },
  feedback: { icon: FileText, iconColor: 'text-amber-500', bgColor: 'bg-amber-50 dark:bg-amber-950/20', borderColor: 'border-amber-200 dark:border-amber-800/40' },
  interview: { icon: Video, iconColor: 'text-indigo-500', bgColor: 'bg-indigo-50 dark:bg-indigo-950/20', borderColor: 'border-indigo-200 dark:border-indigo-800/40' },
  appointment: { icon: Calendar, iconColor: 'text-fuchsia-500', bgColor: 'bg-fuchsia-50 dark:bg-fuchsia-950/20', borderColor: 'border-fuchsia-200 dark:border-fuchsia-800/40' },
  todo: { icon: CheckSquare, iconColor: 'text-orange-500', bgColor: 'bg-orange-50 dark:bg-orange-950/20', borderColor: 'border-orange-200 dark:border-orange-800/40' },
  onboarding: { icon: Rocket, iconColor: 'text-emerald-500', bgColor: 'bg-emerald-50 dark:bg-emerald-950/20', borderColor: 'border-emerald-200 dark:border-emerald-800/40' },
  deadline: { icon: AlertCircle, iconColor: 'text-rose-500', bgColor: 'bg-rose-50 dark:bg-rose-950/20', borderColor: 'border-rose-200 dark:border-rose-800/40' },
  meeting: { icon: Video, iconColor: 'text-pink-500', bgColor: 'bg-pink-50 dark:bg-pink-950/20', borderColor: 'border-pink-200 dark:border-pink-800/40' },
  offer: { icon: Handshake, iconColor: 'text-teal-500', bgColor: 'bg-teal-50 dark:bg-teal-950/20', borderColor: 'border-teal-200 dark:border-teal-800/40' },
  verified_certificate: { icon: Award, iconColor: 'text-yellow-500', bgColor: 'bg-yellow-50 dark:bg-yellow-950/20', borderColor: 'border-yellow-200 dark:border-yellow-800/40' }
};

// Styling variants for status badges
const STATUS_BADGE_VARIANTS: Record<string, 'default' | 'success' | 'warning' | 'secondary' | 'destructive'> = {
  scheduled: 'default',
  active: 'default',
  sent: 'default',
  completed: 'success',
  accepted: 'success',
  hired: 'success',
  pending: 'warning',
  negotiating: 'warning',
  draft: 'secondary',
  withdrawn: 'secondary',
  cancelled: 'destructive',
  declined: 'destructive',
  overdue: 'destructive'
};

export function TimelineFeed({ events, showCandidateName = true }: TimelineFeedProps) {
  const getEventConfig = (type: string) => {
    const key = type.toLowerCase();
    if (key.includes('certificate')) return EVENT_CFG.verified_certificate;
    return EVENT_CFG[key] || EVENT_CFG.note;
  };

  const getStatusVariant = (status?: string) => {
    if (!status) return 'secondary';
    const key = status.toLowerCase();
    return STATUS_BADGE_VARIANTS[key] || 'secondary';
  };

  const formatEventDate = (dateStr: string) => {
    try {
      const date = new Date(dateStr);
      return date.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' });
    } catch {
      return dateStr;
    }
  };

  const formatEventTime = (dateStr: string) => {
    try {
      const date = new Date(dateStr);
      return date.toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' });
    } catch {
      return '';
    }
  };

  return (
    <div className="relative pl-8 pr-1 py-2">
      {/* Central Timeline Line */}
      <div className="absolute left-[15px] top-4 bottom-4 w-0.5 bg-gradient-to-b from-primary/20 via-border to-primary/5" />

      <div className="space-y-6">
        {events.map((event, idx) => {
          const cfg = getEventConfig(event.type);
          const Icon = cfg.icon;
          const initials = event.userName?.split(' ').map(n => n[0]).join('') || 'U';

          return (
            <div key={idx} className="relative group animate-in fade-in slide-in-from-left-4 duration-300">
              {/* Event Circular Badge Node */}
              <div className={`absolute -left-[37px] top-1.5 z-10 flex h-[28px] w-[28px] items-center justify-center rounded-full border-2 bg-background shadow-sm transition-all duration-300 group-hover:scale-110 group-hover:border-primary ${cfg.borderColor}`}>
                <Icon className={`h-3.5 w-3.5 ${cfg.iconColor}`} />
              </div>

              {/* Event Content Card */}
              <div className={`rounded-xl border p-4 shadow-sm backdrop-blur-sm transition-all duration-300 hover:shadow-md hover:border-muted-foreground/30 ${cfg.bgColor} ${cfg.borderColor}`}>
                {/* Header */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-2 mb-2 border-b border-muted/30">
                  <div>
                    <h5 className="font-semibold text-sm tracking-tight text-foreground group-hover:text-primary transition-colors">
                      {event.title}
                    </h5>
                    {showCandidateName && event.candidateName && (
                      <p className="text-xs font-medium text-muted-foreground mt-0.5">
                        Candidate: <span className="text-foreground hover:underline cursor-pointer">{event.candidateName}</span>
                      </p>
                    )}
                  </div>
                  <div className="flex items-center gap-2 self-start sm:self-auto">
                    {event.eventStatus && (
                      <Badge variant={getStatusVariant(event.eventStatus)} className="text-[10px] uppercase font-semibold tracking-wider">
                        {event.eventStatus}
                      </Badge>
                    )}
                    <span className="text-[10px] text-muted-foreground font-medium">
                      {formatEventDate(event.createdDate)}
                    </span>
                  </div>
                </div>

                {/* Event Body Description */}
                {event.content && (
                  <p className="text-xs text-muted-foreground leading-relaxed whitespace-pre-line mb-3">
                    {event.content}
                  </p>
                )}

                {/* Event Metadata Footer */}
                <div className="flex flex-wrap items-center justify-between gap-3 pt-1 text-[11px] text-muted-foreground border-t border-dashed border-muted/20">
                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5">
                    {/* Date and Time Details */}
                    {event.eventDate && (
                      <div className="flex items-center gap-1 font-medium bg-background/50 px-2 py-0.5 rounded-md border border-border/50">
                        <Clock className="h-3 w-3 text-primary/70" />
                        <span>
                          {event.eventDate} {event.eventTime ? `at ${event.eventTime}` : `at ${formatEventTime(event.createdDate)}`}
                        </span>
                      </div>
                    )}

                    {/* Interviewer assignments */}
                    {event.interviewerName && (
                      <div className="flex items-center gap-1 font-medium bg-background/50 px-2 py-0.5 rounded-md border border-border/50">
                        <Users className="h-3 w-3 text-indigo-500/70" />
                        <span>Interviewer: {event.interviewerName}</span>
                      </div>
                    )}

                    {/* Location or Call Links */}
                    {event.location && (
                      <div className="flex items-center gap-1 font-medium bg-background/50 px-2 py-0.5 rounded-md border border-border/50 max-w-[200px] truncate">
                        <MapPin className="h-3 w-3 text-rose-500/70 shrink-0" />
                        <span className="truncate">{event.location}</span>
                      </div>
                    )}
                  </div>

                  {/* Creator / Action Taker */}
                  <div className="flex items-center gap-1.5 ml-auto">
                    <Avatar className="h-5 w-5 border">
                      <AvatarFallback className="text-[8px] bg-primary/10 text-primary font-bold">
                        {initials}
                      </AvatarFallback>
                    </Avatar>
                    <span className="font-medium text-foreground">{event.userName}</span>
                  </div>
                </div>
              </div>
            </div>
          );
        })}

        {events.length === 0 && (
          <div className="flex flex-col items-center justify-center py-12 px-4 border border-dashed rounded-xl bg-muted/10">
            <MessageSquare className="h-8 w-8 text-muted-foreground/30 mb-2 animate-bounce" />
            <p className="text-sm font-medium text-muted-foreground">No timeline events logged yet.</p>
            <p className="text-xs text-muted-foreground/60 text-center max-w-[250px] mt-1">
              Events will appear as interviews are scheduled, candidates change stages, or notes are added.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
