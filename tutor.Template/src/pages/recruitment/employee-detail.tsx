import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Separator } from '@/components/ui/separator'
import { ArrowLeft, Mail, Phone, MapPin, Calendar, Building2, Pencil } from 'lucide-react'
import { Link } from 'react-router-dom'

const employee = {
  name: 'Rahul Mehta', email: 'rahul@example.com', phone: '+91 98765 43210',
  department: 'Engineering', designation: 'Senior Developer', status: 'active',
  joinDate: 'Jan 15, 2024', location: 'Mumbai, India', employmentType: 'Full Time',
  reportingTo: 'Sneha Patel', employeeId: 'EMP-001',
}

export default function EmployeeDetailPage() {
  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon-sm" asChild><Link to="/recruitment/employees"><ArrowLeft className="h-4 w-4" /></Link></Button>
        <div className="flex-1">
          <h1 className="text-2xl font-bold tracking-tight">Employee Detail</h1>
          <p className="text-muted-foreground">View and manage employee information</p>
        </div>
        <Button variant="outline" size="sm"><Pencil className="mr-2 h-4 w-4" />Edit</Button>
      </div>

      <div className="grid gap-6 md:grid-cols-3">
        <Card className="md:col-span-1">
          <CardContent className="pt-6 text-center">
            <Avatar className="h-20 w-20 mx-auto">
              <AvatarFallback className="text-2xl">RM</AvatarFallback>
            </Avatar>
            <h2 className="mt-3 text-lg font-semibold">{employee.name}</h2>
            <p className="text-sm text-muted-foreground">{employee.designation}</p>
            <Badge variant="default" className="mt-2">{employee.status}</Badge>
            <Separator className="my-4" />
            <div className="space-y-3 text-left">
              <div className="flex items-center gap-2 text-sm"><Mail className="h-4 w-4 text-muted-foreground" />{employee.email}</div>
              <div className="flex items-center gap-2 text-sm"><Phone className="h-4 w-4 text-muted-foreground" />{employee.phone}</div>
              <div className="flex items-center gap-2 text-sm"><MapPin className="h-4 w-4 text-muted-foreground" />{employee.location}</div>
              <div className="flex items-center gap-2 text-sm"><Calendar className="h-4 w-4 text-muted-foreground" />Joined {employee.joinDate}</div>
            </div>
          </CardContent>
        </Card>

        <div className="md:col-span-2 space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Employment Information</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 gap-4">
                <div><p className="text-xs text-muted-foreground">Employee ID</p><p className="text-sm font-medium">{employee.employeeId}</p></div>
                <div><p className="text-xs text-muted-foreground">Department</p><p className="text-sm font-medium flex items-center gap-1"><Building2 className="h-3.5 w-3.5" />{employee.department}</p></div>
                <div><p className="text-xs text-muted-foreground">Designation</p><p className="text-sm font-medium">{employee.designation}</p></div>
                <div><p className="text-xs text-muted-foreground">Employment Type</p><p className="text-sm font-medium">{employee.employmentType}</p></div>
                <div><p className="text-xs text-muted-foreground">Reporting To</p><p className="text-sm font-medium">{employee.reportingTo}</p></div>
                <div><p className="text-xs text-muted-foreground">Join Date</p><p className="text-sm font-medium">{employee.joinDate}</p></div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-base">Recent Activity</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {[
                  { action: 'Completed onboarding training', time: '2 days ago' },
                  { action: 'Updated profile information', time: '1 week ago' },
                  { action: 'Joined Engineering team', time: 'Jan 15, 2024' },
                ].map((activity, i) => (
                  <div key={i} className="flex items-center justify-between text-sm">
                    <span>{activity.action}</span>
                    <span className="text-xs text-muted-foreground">{activity.time}</span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
