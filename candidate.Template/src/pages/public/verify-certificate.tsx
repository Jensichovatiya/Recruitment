import { Link, useParams } from 'react-router-dom'
import {
  Briefcase, CheckCircle2, Award, Calendar, User, GraduationCap,
  ShieldCheck, Globe, ExternalLink, Linkedin, Share2, Download,
} from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'

export default function VerifyCertificatePage() {
  const { id } = useParams()

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b bg-card">
        <div className="max-w-3xl mx-auto px-6 h-14 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2">
            <div className="h-7 w-7 rounded bg-primary text-primary-foreground flex items-center justify-center"><Briefcase className="h-3.5 w-3.5" /></div>
            <span className="text-sm font-bold">Tracket Verify</span>
          </Link>
          <Badge variant="outline" className="text-[10px] bg-green-500/15 text-green-700 dark:text-green-400 border-green-500/30">
            <ShieldCheck className="h-3 w-3 mr-1" />Verified
          </Badge>
        </div>
      </header>

      <div className="max-w-3xl mx-auto px-6 py-10">
        <Card>
          <CardContent className="p-8 text-center">
            <div className="h-16 w-16 rounded-full bg-green-500/15 text-green-500 flex items-center justify-center mx-auto mb-4">
              <CheckCircle2 className="h-8 w-8" />
            </div>
            <p className="text-[10px] uppercase tracking-widest text-muted-foreground">Credential verified</p>
            <h1 className="text-2xl font-bold mt-2">This certificate is genuine</h1>
            <p className="text-xs text-muted-foreground mt-1">ID: <span className="font-mono">{id || 'CRT-C1-1042'}</span></p>

            <Separator className="my-6" />

            <div className="grid sm:grid-cols-2 gap-4 text-left max-w-xl mx-auto">
              <Item icon={User} label="Awarded to" value="Jane Doe" />
              <Item icon={Award} label="Credential" value="React.js — From Zero to Pro" />
              <Item icon={GraduationCap} label="Issuer" value="Tracket Learning" />
              <Item icon={User} label="Tutor" value="Aman Sharma" />
              <Item icon={Calendar} label="Issued on" value="Mar 24, 2026" />
              <Item icon={CheckCircle2} label="Score" value="92%" />
            </div>

            <Separator className="my-6" />

            <div className="flex flex-wrap gap-2 justify-center">
              <Button size="sm" variant="outline"><Download className="mr-1.5 h-3.5 w-3.5" />Download PDF</Button>
              <Button size="sm" variant="outline"><Linkedin className="mr-1.5 h-3.5 w-3.5" />Add to LinkedIn</Button>
              <Button size="sm" variant="outline"><Share2 className="mr-1.5 h-3.5 w-3.5" />Share</Button>
            </div>
          </CardContent>
        </Card>

        <Card className="mt-4 border-primary/30 bg-primary/5">
          <CardContent className="p-4 text-xs flex items-center gap-3">
            <ShieldCheck className="h-5 w-5 text-primary shrink-0" />
            <div>
              <p className="font-semibold">Issued by Tracket — backed by anti-tamper hashing</p>
              <p className="text-muted-foreground">All Tracket certificates are signed and verifiable forever. <Link to="/" className="text-primary hover:underline">Learn more</Link></p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

function Item({ icon: Icon, label, value }: { icon: any; label: string; value: string }) {
  return (
    <div className="flex items-start gap-2.5">
      <Icon className="h-4 w-4 text-muted-foreground shrink-0 mt-0.5" />
      <div>
        <p className="text-[10px] uppercase tracking-wider text-muted-foreground">{label}</p>
        <p className="text-xs font-semibold mt-0.5">{value}</p>
      </div>
    </div>
  )
}

