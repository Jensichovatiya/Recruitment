import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Columns3, Plus, Pencil, Eye, Globe, Settings2 } from 'lucide-react'
import { Link } from 'react-router-dom'

const boards = [
  { id: 1, name: 'Main Career Page', url: 'https://careers.example.com', jobs: 12, theme: 'Modern', status: 'published', lastUpdated: 'Apr 12, 2026' },
  { id: 2, name: 'Engineering Careers', url: 'https://careers.example.com/engineering', jobs: 5, theme: 'Minimal', status: 'published', lastUpdated: 'Apr 10, 2026' },
  { id: 3, name: 'Internship Portal', url: 'https://careers.example.com/internships', jobs: 3, theme: 'Colorful', status: 'draft', lastUpdated: 'Apr 8, 2026' },
]

const recentApplications = [
  { candidate: 'Priya Sharma', job: 'Senior React Developer', board: 'Main Career Page', time: '2 hrs ago' },
  { candidate: 'James Park', job: 'UX Designer', board: 'Main Career Page', time: '5 hrs ago' },
  { candidate: 'Emily Davis', job: 'Backend Developer', board: 'Engineering Careers', time: '1 day ago' },
]

export default function JobBoardPage() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Job Board</h1>
          <p className="text-muted-foreground">Manage your public-facing job boards and career pages</p>
        </div>
        <Button size="sm" asChild>
          <Link to="/recruitment/job-board/editor"><Plus className="mr-2 h-4 w-4" />Create Board</Link>
        </Button>
      </div>

      <div className="grid gap-4">
        {boards.map((board) => (
          <Card key={board.id}>
            <CardContent className="flex items-center gap-4 p-4">
              <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-primary/10">
                <Globe className="h-6 w-6 text-primary" />
              </div>
              <div className="flex-1">
                <div className="flex items-center gap-2">
                  <p className="text-sm font-semibold">{board.name}</p>
                  <Badge variant={board.status === 'published' ? 'default' : 'secondary'} className="text-[10px]">{board.status}</Badge>
                </div>
                <p className="text-xs text-muted-foreground mt-0.5">{board.url}</p>
                <div className="flex items-center gap-3 mt-1 text-xs text-muted-foreground">
                  <span>{board.jobs} active jobs</span>
                  <span>Theme: {board.theme}</span>
                  <span>Updated: {board.lastUpdated}</span>
                </div>
              </div>
              <div className="flex gap-1">
                <Button variant="ghost" size="sm"><Eye className="mr-1 h-3.5 w-3.5" />Preview</Button>
                <Button variant="ghost" size="sm" asChild>
                  <Link to="/recruitment/job-board/editor"><Pencil className="mr-1 h-3.5 w-3.5" />Edit</Link>
                </Button>
                <Button variant="ghost" size="icon-sm"><Settings2 className="h-3.5 w-3.5" /></Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base"><Columns3 className="h-4 w-4" />Recent Applications via Job Board</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <div className="divide-y">
            {recentApplications.map((app, i) => (
              <div key={i} className="flex items-center justify-between p-4">
                <div>
                  <p className="text-sm font-medium">{app.candidate}</p>
                  <p className="text-xs text-muted-foreground">{app.job}</p>
                </div>
                <div className="text-right">
                  <p className="text-xs text-muted-foreground">{app.board}</p>
                  <p className="text-xs text-muted-foreground">{app.time}</p>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
