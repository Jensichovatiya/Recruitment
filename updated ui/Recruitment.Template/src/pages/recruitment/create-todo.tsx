import { useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { DatePicker } from '@/components/ui/date-picker'
import { CheckSquare, ArrowLeft } from 'lucide-react'
import { Link } from 'react-router-dom'

export default function CreateTodoPage() {
  const [due, setDue] = useState<Date | undefined>(undefined)
  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon-sm" asChild><Link to="/recruitment/calendar"><ArrowLeft className="h-4 w-4" /></Link></Button>
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Create New Todo</h1>
          <p className="text-muted-foreground">Add a new task to your recruitment workflow</p>
        </div>
      </div>

      <Card className="max-w-2xl">
        <CardHeader>
          <CardTitle className="flex items-center gap-2"><CheckSquare className="h-5 w-5" />Todo Details</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="title">Title</Label>
            <Input id="title" placeholder="Enter todo title..." />
          </div>
          <div className="space-y-2">
            <Label htmlFor="description">Description</Label>
            <Textarea id="description" placeholder="Add a description..." rows={4} />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Priority</Label>
              <Select>
                <SelectTrigger><SelectValue placeholder="Select priority" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="low">Low</SelectItem>
                  <SelectItem value="medium">Medium</SelectItem>
                  <SelectItem value="high">High</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="due">Due Date</Label>
              <DatePicker
                value={due}
                onValueChange={setDue}
                placeholder="Pick a due date"
                minDate={new Date()}
              />
            </div>
          </div>
          <div className="space-y-2">
            <Label>Related To</Label>
            <Select>
              <SelectTrigger><SelectValue placeholder="Link to a job or candidate" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="job-001">JOB-001: Senior React Developer</SelectItem>
                <SelectItem value="job-002">JOB-002: UX Designer</SelectItem>
                <SelectItem value="job-003">JOB-003: Product Manager</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="flex gap-2 pt-4">
            <Button>Create Todo</Button>
            <Button variant="outline" asChild><Link to="/recruitment/calendar">Cancel</Link></Button>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
