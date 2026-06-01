import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Video, Plus, Clock, MapPin, ExternalLink } from 'lucide-react'
import { Link } from 'react-router-dom'

const appointments = [
  { id: 1, title: 'Technical Interview', candidate: 'Priya Sharma', role: 'Senior Developer', date: 'Apr 14, 2026', time: '10:00 AM', duration: '60 min', mode: 'Video Call', status: 'upcoming' },
  { id: 2, title: 'HR Round', candidate: 'James Park', role: 'UX Designer', date: 'Apr 14, 2026', time: '2:00 PM', duration: '45 min', mode: 'Video Call', status: 'upcoming' },
  { id: 3, title: 'Final Interview', candidate: 'Sarah Chen', role: 'Product Manager', date: 'Apr 15, 2026', time: '11:00 AM', duration: '60 min', mode: 'In-Person', status: 'scheduled' },
  { id: 4, title: 'Portfolio Review', candidate: 'Michael Brown', role: 'Graphic Designer', date: 'Apr 16, 2026', time: '3:00 PM', duration: '30 min', mode: 'Video Call', status: 'scheduled' },
  { id: 5, title: 'Technical Interview', candidate: 'Emily Davis', role: 'Backend Developer', date: 'Apr 13, 2026', time: '10:00 AM', duration: '60 min', mode: 'Video Call', status: 'completed' },
]

export default function AppointmentsPage() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Appointments</h1>
          <p className="text-muted-foreground">Manage interview appointments and video calls</p>
        </div>
        <Button size="sm" asChild>
          <Link to="/recruitment/appointments/new"><Plus className="mr-2 h-4 w-4" />New Appointment</Link>
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2"><Video className="h-5 w-5" />All Appointments</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <div className="divide-y">
            {appointments.map((apt) => (
              <div key={apt.id} className="flex items-center gap-4 p-4 hover:bg-muted/50 transition-colors">
                <Avatar size="sm">
                  <AvatarFallback>{apt.candidate.split(' ').map(n => n[0]).join('')}</AvatarFallback>
                </Avatar>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium">{apt.title}</p>
                  <p className="text-sm text-muted-foreground">{apt.candidate} - {apt.role}</p>
                </div>
                <div className="flex items-center gap-2 text-xs text-muted-foreground">
                  <Clock className="h-3 w-3" />
                  <span>{apt.date}, {apt.time} ({apt.duration})</span>
                </div>
                <Badge variant={apt.mode === 'Video Call' ? 'default' : 'outline'} className="text-xs">
                  {apt.mode === 'Video Call' && <Video className="mr-1 h-3 w-3" />}
                  {apt.mode === 'In-Person' && <MapPin className="mr-1 h-3 w-3" />}
                  {apt.mode}
                </Badge>
                <Badge variant={apt.status === 'upcoming' ? 'default' : apt.status === 'scheduled' ? 'secondary' : 'outline'} className="text-xs">
                  {apt.status}
                </Badge>
                {apt.mode === 'Video Call' && apt.status !== 'completed' && (
                  <Button variant="ghost" size="icon-sm"><ExternalLink className="h-3.5 w-3.5" /></Button>
                )}
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
