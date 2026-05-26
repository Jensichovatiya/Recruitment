import { Link, useParams } from 'react-router-dom'
import {
  Briefcase, MapPin, Mail, Linkedin, Github, Globe, Award,
  GraduationCap, CheckCircle2, ExternalLink, Share2, MessageSquare,
} from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Separator } from '@/components/ui/separator'

const PROFILE = {
  name: 'Jane Doe',
  title: 'Frontend Engineer',
  location: 'Bengaluru, India',
  about: '3+ years building modern web apps. Passionate about clean UI, design systems, and performance.',
  verified: ['Email', 'Phone', 'Government ID', 'Background check'],
  skills: ['React', 'TypeScript', 'Tailwind CSS', 'Node.js', 'GraphQL'],
  certificates: [
    { id: 'CRT-C1-1042', name: 'React.js — From Zero to Pro', issuer: 'Tracket Learning', date: 'Mar 2026', score: 92 },
    { id: 'CRT-T1-0827', name: 'JavaScript Fundamentals', issuer: 'Tracket Mock Tests', date: 'Feb 2026', score: 88 },
    { id: 'CRT-C7-0654', name: 'Mastering SQL', issuer: 'Tracket Learning', date: 'Jan 2026', score: 84 },
  ],
  experience: [
    { role: 'Frontend Engineer', company: 'Netflora Labs', from: 'Jan 2024', to: 'Present', desc: 'Built design system and revamped checkout flow.' },
    { role: 'Junior Web Developer', company: 'Bytewise', from: 'Jul 2022', to: 'Dec 2023', desc: 'Maintained internal dashboards.' },
  ],
  education: [{ degree: 'B.Tech, Computer Science', school: 'IIIT Hyderabad', from: '2018', to: '2022' }],
}

export default function PublicCandidateProfilePage() {
  const { handle } = useParams()

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b bg-card">
        <div className="max-w-4xl mx-auto px-6 h-14 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2"><div className="h-7 w-7 rounded bg-primary text-primary-foreground flex items-center justify-center"><Briefcase className="h-3.5 w-3.5" /></div><span className="text-sm font-bold">Tracket</span></Link>
          <div className="flex items-center gap-2">
            <Button size="sm" variant="outline"><Share2 className="mr-1.5 h-3.5 w-3.5" />Share</Button>
            <Button size="sm"><MessageSquare className="mr-1.5 h-3.5 w-3.5" />Contact</Button>
          </div>
        </div>
      </header>

      {/* Hero */}
      <div className="bg-gradient-to-br from-primary/10 via-background to-background border-b">
        <div className="max-w-4xl mx-auto px-6 py-10 flex items-start gap-5">
          <Avatar className="h-24 w-24 border-4 border-background shadow-lg">
            <AvatarFallback className="text-2xl bg-primary/15 text-primary">JD</AvatarFallback>
          </Avatar>
          <div className="flex-1">
            <div className="flex items-center gap-2">
              <h1 className="text-2xl font-bold">{PROFILE.name}</h1>
              <Badge className="text-[10px] bg-blue-500/15 text-blue-700 dark:text-blue-400 border-blue-500/30 hover:bg-blue-500/15" variant="outline"><CheckCircle2 className="h-3 w-3 mr-0.5" />Verified</Badge>
            </div>
            <p className="text-sm text-muted-foreground mt-0.5">{PROFILE.title}</p>
            <p className="text-xs text-muted-foreground mt-2 flex items-center gap-3">
              <span className="flex items-center gap-1"><MapPin className="h-3 w-3" />{PROFILE.location}</span>
              <span className="flex items-center gap-1"><Globe className="h-3 w-3" />tracket.com/{handle || 'jane'}</span>
            </p>
            <div className="flex gap-2 mt-3">
              <Button size="sm" variant="outline"><Linkedin className="mr-1.5 h-3.5 w-3.5" />LinkedIn</Button>
              <Button size="sm" variant="outline"><Github className="mr-1.5 h-3.5 w-3.5" />GitHub</Button>
              <Button size="sm" variant="outline"><Mail className="mr-1.5 h-3.5 w-3.5" />Email</Button>
            </div>
          </div>
          <div className="hidden md:block text-right">
            <p className="text-[10px] uppercase tracking-wider text-muted-foreground">Profile strength</p>
            <p className="text-2xl font-bold text-green-500">92%</p>
          </div>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-6 py-8 grid gap-6 md:grid-cols-3">
        <div className="md:col-span-2 space-y-5">
          <Card>
            <CardContent className="p-5">
              <p className="text-sm font-semibold mb-2">About</p>
              <p className="text-xs text-muted-foreground leading-relaxed">{PROFILE.about}</p>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-5">
              <p className="text-sm font-semibold mb-3">Verified Certificates</p>
              <div className="space-y-3">
                {PROFILE.certificates.map((c) => (
                  <div key={c.id} className="flex items-start gap-3 p-3 rounded-md border hover:border-primary/40">
                    <Award className="h-5 w-5 text-amber-500 shrink-0 mt-0.5" />
                    <div className="flex-1">
                      <p className="text-xs font-semibold">{c.name}</p>
                      <p className="text-[10px] text-muted-foreground">{c.issuer} · {c.date} · Score {c.score}%</p>
                    </div>
                    <Link to={`/verify/${c.id}`} className="text-[10px] text-primary flex items-center gap-1 shrink-0">Verify<ExternalLink className="h-2.5 w-2.5" /></Link>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-5">
              <p className="text-sm font-semibold mb-3">Experience</p>
              <div className="space-y-3">
                {PROFILE.experience.map((e, i) => (
                  <div key={i} className="flex gap-3">
                    <div className="h-9 w-9 rounded-md bg-primary/10 text-primary flex items-center justify-center shrink-0"><Briefcase className="h-4 w-4" /></div>
                    <div>
                      <p className="text-sm font-medium">{e.role} <span className="text-muted-foreground font-normal">· {e.company}</span></p>
                      <p className="text-[10px] text-muted-foreground">{e.from} – {e.to}</p>
                      <p className="text-xs mt-1 text-muted-foreground">{e.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-5">
              <p className="text-sm font-semibold mb-3">Education</p>
              {PROFILE.education.map((d, i) => (
                <div key={i} className="flex gap-3">
                  <div className="h-9 w-9 rounded-md bg-primary/10 text-primary flex items-center justify-center shrink-0"><GraduationCap className="h-4 w-4" /></div>
                  <div>
                    <p className="text-sm font-medium">{d.degree}</p>
                    <p className="text-xs text-muted-foreground">{d.school}</p>
                    <p className="text-[10px] text-muted-foreground">{d.from} – {d.to}</p>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>

        <div className="space-y-5">
          <Card>
            <CardContent className="p-5">
              <p className="text-sm font-semibold mb-3">Skills</p>
              <div className="flex flex-wrap gap-1.5">
                {PROFILE.skills.map((s) => <Badge key={s} variant="secondary" className="text-xs">{s}</Badge>)}
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-5">
              <p className="text-sm font-semibold mb-3">Verifications</p>
              <div className="space-y-1.5">
                {PROFILE.verified.map((v) => (
                  <div key={v} className="flex items-center gap-2 text-xs">
                    <CheckCircle2 className="h-3.5 w-3.5 text-green-500" />{v}
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
          <Card className="border-primary/30 bg-primary/5">
            <CardContent className="p-4">
              <p className="text-xs font-semibold">Looking to hire?</p>
              <p className="text-[10px] text-muted-foreground mt-0.5">Open to opportunities · Available from Jun 1</p>
              <Button size="sm" className="w-full mt-3">Send a message</Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}

