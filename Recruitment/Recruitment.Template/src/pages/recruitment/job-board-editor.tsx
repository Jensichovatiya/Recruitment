import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Switch } from '@/components/ui/switch'
import { Pencil, ArrowLeft, Eye, Save, Palette, Layout, Type } from 'lucide-react'
import { Link } from 'react-router-dom'

export default function JobBoardEditorPage() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon-sm" asChild><Link to="/recruitment/job-board"><ArrowLeft className="h-4 w-4" /></Link></Button>
          <div>
            <h1 className="text-2xl font-bold tracking-tight">Job Board Editor</h1>
            <p className="text-muted-foreground">Customize the look and feel of your career page</p>
          </div>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm"><Eye className="mr-2 h-4 w-4" />Preview</Button>
          <Button size="sm"><Save className="mr-2 h-4 w-4" />Save & Publish</Button>
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <div className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base"><Layout className="h-4 w-4" />General</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="board-name">Board Name</Label>
                <Input id="board-name" defaultValue="Main Career Page" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="board-desc">Description</Label>
                <Textarea id="board-desc" defaultValue="Join our team and build the future with us." rows={3} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="board-url">Custom URL Slug</Label>
                <Input id="board-url" defaultValue="careers" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base"><Palette className="h-4 w-4" />Theme</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label>Template</Label>
                <Select defaultValue="modern">
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="modern">Modern</SelectItem>
                    <SelectItem value="minimal">Minimal</SelectItem>
                    <SelectItem value="colorful">Colorful</SelectItem>
                    <SelectItem value="corporate">Corporate</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="primary-color">Primary Color</Label>
                  <Input id="primary-color" type="color" defaultValue="#3B82F6" className="h-10" />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="bg-color">Background Color</Label>
                  <Input id="bg-color" type="color" defaultValue="#FFFFFF" className="h-10" />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base"><Type className="h-4 w-4" />Content</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="hero-title">Hero Title</Label>
                <Input id="hero-title" defaultValue="Join Our Team" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="hero-subtitle">Hero Subtitle</Label>
                <Input id="hero-subtitle" defaultValue="We're hiring talented people to shape the future" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="hero-cta">CTA Button Text</Label>
                <Input id="hero-cta" defaultValue="View Open Positions" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base"><Pencil className="h-4 w-4" />Settings</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <Label>Show Company Logo</Label>
                <Switch defaultChecked />
              </div>
              <div className="flex items-center justify-between">
                <Label>Show Department Filter</Label>
                <Switch defaultChecked />
              </div>
              <div className="flex items-center justify-between">
                <Label>Show Location Filter</Label>
                <Switch defaultChecked />
              </div>
              <div className="flex items-center justify-between">
                <Label>Enable Job Alerts</Label>
                <Switch />
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
