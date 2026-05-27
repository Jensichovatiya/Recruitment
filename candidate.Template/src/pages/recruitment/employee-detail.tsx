import { useState, useEffect } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Separator } from '@/components/ui/separator'
import { ArrowLeft, Mail, Phone, MapPin, Calendar, Building2, Pencil, Loader2, Shield, FileText } from 'lucide-react'
import { Link, useParams } from 'react-router-dom'
import employeeService from '@/Recruitment.API/master/employeeService'
import { EmployeeDetailResponse } from '@/Recruitment.API/master/employeeTypes'
import { toast } from 'sonner'

export default function EmployeeDetailPage() {
  const { id } = useParams()
  const [emp, setEmp] = useState<EmployeeDetailResponse | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (id) fetchEmployee(id)
  }, [id])

  const fetchEmployee = async (employeeId: string) => {
    setLoading(true)
    try {
      const response: any = await employeeService.getById(employeeId)
      
      // 1. Handle stringified JSON just in case Axios didn't parse it
      let res = response;
      if (typeof res === 'string') {
        try { res = JSON.parse(res) } catch (e) { console.error('Parse error', e) }
      }

      // 2. Handle casing issues (success vs Success vs isSuccess)
      const isSuccess = res.success === true || res.Success === true || res.isSuccess === true;
      
      // 3. Handle double-wrapper, missing wrapper, or casing for Data
      const rawData = res.data || res.Data || res.result || res;
      
      // 4. Handle array mapping if backend returned a list
      const finalData = Array.isArray(rawData) ? rawData[0] : rawData;

      // 5. Final fallback: even if success flag is missing, if basicInfo exists, it's valid
      if (isSuccess || finalData?.basicInfo) {
        if (finalData && finalData.basicInfo) {
          setEmp(finalData)
        } else {
          toast.error(res.message || res.Message || 'Employee data format is invalid')
        }
      } else {
        toast.error(res.message || res.Message || 'Failed to load employee details')
      }
    } catch (error) {
      console.error('Error fetching employee details:', error)
      toast.error('Error loading employee details')
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center p-10 space-y-4">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
        <p className="text-sm text-muted-foreground">Loading employee details...</p>
      </div>
    )
  }

  if (!emp || !emp.basicInfo) {
    return (
      <div className="text-center p-10">
        <p className="text-lg font-semibold text-muted-foreground">Employee not found</p>
        <Button variant="outline" className="mt-4" asChild><Link to="/recruitment/employees">Back to List</Link></Button>
      </div>
    )
  }

  const basic = emp.basicInfo
  const professional = emp.professionalDetails
  const personal = emp.personalDetails

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon-sm" asChild><Link to="/recruitment/employees"><ArrowLeft className="h-4 w-4" /></Link></Button>
        <div className="flex-1">
          <h1 className="text-2xl font-bold tracking-tight">Employee Detail</h1>
          <p className="text-muted-foreground">View and manage employee information</p>
        </div>
        <Button variant="outline" size="sm" asChild><Link to={`/recruitment/employees/${id}/edit`}><Pencil className="mr-2 h-4 w-4" />Edit</Link></Button>
      </div>

      <div className="grid gap-6 md:grid-cols-3">
        <Card className="md:col-span-1">
          <CardContent className="pt-6 text-center">
            <Avatar className="h-20 w-20 mx-auto">
              <AvatarFallback className="text-2xl">{basic.firstName?.[0]}{basic.lastName?.[0]}</AvatarFallback>
            </Avatar>
            <h2 className="mt-3 text-lg font-semibold">{basic.firstName} {basic.lastName}</h2>
            <p className="text-sm text-muted-foreground">{basic.designationName}</p>
            <Badge variant="default" className="mt-2">{basic.isActive ? 'Active' : 'Inactive'}</Badge>
            <Separator className="my-4" />
            <div className="space-y-3 text-left">
              <div className="flex items-center gap-2 text-sm"><Mail className="h-4 w-4 text-muted-foreground" />{basic.email}</div>
              <div className="flex items-center gap-2 text-sm"><Phone className="h-4 w-4 text-muted-foreground" />{basic.phone}</div>
              <div className="flex items-center gap-2 text-sm"><MapPin className="h-4 w-4 text-muted-foreground" />{personal?.address || basic.city}</div>
              <div className="flex items-center gap-2 text-sm">
                <Calendar className="h-4 w-4 text-muted-foreground" />
                Joined {basic.joiningDate ? new Date(basic.joiningDate).toLocaleDateString() : '—'}
              </div>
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
                <div><p className="text-xs text-muted-foreground">Employee Code</p><p className="text-sm font-medium">{basic.employeeCode}</p></div>
                <div><p className="text-xs text-muted-foreground">Department</p><p className="text-sm font-medium flex items-center gap-1"><Building2 className="h-3.5 w-3.5" />{basic.departmentName}</p></div>
                <div><p className="text-xs text-muted-foreground">Designation</p><p className="text-sm font-medium">{basic.designationName}</p></div>
                <div><p className="text-xs text-muted-foreground">Employment Type</p><p className="text-sm font-medium">{professional?.employmentType || basic.employeeType}</p></div>
                <div><p className="text-xs text-muted-foreground">Employee Status</p><p className="text-sm font-medium">{basic.employeeStatusName || '—'}</p></div>
                <div><p className="text-xs text-muted-foreground">Reporting To</p><p className="text-sm font-medium">{professional?.reportingTo || basic.managerName || '—'}</p></div>
                <div><p className="text-xs text-muted-foreground">Join Date</p><p className="text-sm font-medium">{basic.joiningDate ? new Date(basic.joiningDate).toLocaleDateString() : '—'}</p></div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-base">Personal Details</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 gap-4">
                <div><p className="text-xs text-muted-foreground">Gender</p><p className="text-sm font-medium">{personal?.gender || basic.gender || '—'}</p></div>
                <div><p className="text-xs text-muted-foreground">Marital Status</p><p className="text-sm font-medium">{personal?.maritalStatus || '—'}</p></div>
                <div><p className="text-xs text-muted-foreground">Date of Birth</p><p className="text-sm font-medium">{basic.dateOfBirth ? new Date(basic.dateOfBirth).toLocaleDateString() : '—'}</p></div>
                <div><p className="text-xs text-muted-foreground">Emergency Contact</p><p className="text-sm font-medium">{personal?.emergencyContactName || '—'} ({personal?.emergencyContactNumber || '—'})</p></div>
              </div>
            </CardContent>
          </Card>
        </div>
        
        {/* Documents Card (spanning full width below) */}
        <div className="md:col-span-3">
          <Card>
            <CardHeader>
              <CardTitle className="text-base flex items-center gap-2">
                <Shield className="h-4 w-4" /> Documents
              </CardTitle>
            </CardHeader>
            <CardContent>
              {(!basic.documents || basic.documents.length === 0) ? (
                <p className="text-sm text-muted-foreground">No documents uploaded.</p>
              ) : (
                <div className="flex flex-wrap gap-4">
                  {basic.documents.map((doc: any, i: number) => (
                    <div key={i} className="flex items-center gap-2 rounded-md border p-3 min-w-[200px]">
                      <FileText className="h-5 w-5 text-muted-foreground" />
                      <div className="flex flex-col">
                        <span className="text-sm font-medium">{doc.documentType}</span>
                        <a href={`${import.meta.env.VITE_RECRUITMENT_API_URL}/EmployeeDocuments/${doc.documentUrl}`} target="_blank" rel="noreferrer" className="text-xs text-primary hover:underline">
                          View Document
                        </a>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}

