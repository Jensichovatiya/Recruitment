import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { ExternalLink, Copy, Eye, Link as LinkIcon, QrCode } from 'lucide-react'
import { Input } from '@/components/ui/input'
import { toast } from 'sonner'

const publicLinks = [
  { id: 1, job: 'Senior React Developer', code: 'JOB-001', url: 'https://careers.example.com/jobs/senior-react-developer', views: 1250, applications: 89, status: 'active' },
  { id: 2, job: 'UX Designer', code: 'JOB-002', url: 'https://careers.example.com/jobs/ux-designer', views: 840, applications: 42, status: 'active' },
  { id: 3, job: 'Product Manager', code: 'JOB-003', url: 'https://careers.example.com/jobs/product-manager', views: 620, applications: 35, status: 'active' },
  { id: 4, job: 'Backend Developer', code: 'JOB-005', url: 'https://careers.example.com/jobs/backend-developer', views: 320, applications: 18, status: 'paused' },
  { id: 5, job: 'Data Analyst', code: 'JOB-008', url: 'https://careers.example.com/jobs/data-analyst', views: 0, applications: 0, status: 'draft' },
]

export default function JobPublicLinkPage() {
  const handleCopy = (url: string) => {
    navigator.clipboard.writeText(url)
    toast.success('Link copied to clipboard')
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Job Public Links</h1>
          <p className="text-muted-foreground">Manage shareable public links for job postings</p>
        </div>
      </div>

      <div className="grid gap-4">
        {publicLinks.map((link) => (
          <Card key={link.id}>
            <CardContent className="flex items-center gap-4 p-4">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
                <LinkIcon className="h-5 w-5 text-primary" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <p className="text-sm font-medium">{link.job}</p>
                  <Badge variant="outline" className="text-[10px]">{link.code}</Badge>
                  <Badge variant={link.status === 'active' ? 'default' : link.status === 'paused' ? 'secondary' : 'outline'} className="text-[10px]">
                    {link.status}
                  </Badge>
                </div>
                <div className="flex items-center gap-2 mt-1">
                  <Input value={link.url} readOnly className="h-7 text-xs bg-muted/50 max-w-md" />
                  <Button variant="ghost" size="icon-sm" onClick={() => handleCopy(link.url)}><Copy className="h-3.5 w-3.5" /></Button>
                </div>
              </div>
              <div className="flex items-center gap-4 text-sm text-muted-foreground">
                <div className="flex items-center gap-1"><Eye className="h-3.5 w-3.5" />{link.views} views</div>
                <div>{link.applications} applications</div>
              </div>
              <div className="flex gap-1">
                <Button variant="ghost" size="icon-sm"><ExternalLink className="h-3.5 w-3.5" /></Button>
                <Button variant="ghost" size="icon-sm"><QrCode className="h-3.5 w-3.5" /></Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  )
}
