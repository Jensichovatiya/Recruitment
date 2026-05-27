/**
 * Template-mode api-client — NO BACKEND.
 *
 * All domain calls run against localStorage. Public surface (interfaces +
 * named `xxxApi` objects) matches the real api-client so pages work unchanged.
 */
import { auth } from '@/lib/auth'

// ── Storage helpers ───────────────────────────────────────────────────────
const NS = 'recruitment-template:v1'
const k = (name: string) => `${NS}:${name}`

function readList<T>(key: string): T[] {
  try { const raw = localStorage.getItem(k(key)); return raw ? JSON.parse(raw) as T[] : [] } catch { return [] }
}
function writeList<T>(key: string, rows: T[]) {
  try { localStorage.setItem(k(key), JSON.stringify(rows)) } catch { /* ignore */ }
}
function readObj<T>(key: string): T | null {
  try { const raw = localStorage.getItem(k(key)); return raw ? JSON.parse(raw) as T : null } catch { return null }
}
function writeObj<T>(key: string, obj: T) {
  try { localStorage.setItem(k(key), JSON.stringify(obj)) } catch { /* ignore */ }
}

const now = () => new Date().toISOString()
const nextId = <T extends { [k: string]: any }>(rows: T[], idField: string) =>
  rows.reduce((m, r) => Math.max(m, Number(r[idField]) || 0), 0) + 1

function fakeDelay<T>(value: T, ms = 80): Promise<T> {
  return new Promise((resolve) => setTimeout(() => resolve(value), ms))
}

// ── Generic envelope (mirrors server ApiResponseModel<T>) ─────────────────
export interface ApiEnvelope<T> {
  success: boolean
  message: string
  data: T | null
  errors?: string[] | null
  statusCode: number
  correlationaId?: string | null
  timestamp?: string
}
const ok = <T>(data: T, message = 'OK'): ApiEnvelope<T> =>
  ({ success: true, message, data, statusCode: 200, timestamp: now() })
const notFound = <T>(message = 'Not found'): ApiEnvelope<T> =>
  ({ success: false, message, data: null as any, statusCode: 404, timestamp: now() })

// Generic CRUD factory over localStorage
function crud<T extends Record<string, any>>(storageKey: string, idField: keyof T) {
  const list = () => readList<T>(storageKey)
  const save = (rows: T[]) => writeList<T>(storageKey, rows)
  return {
    async getAll(): Promise<ApiEnvelope<T[]>> { return fakeDelay(ok(list())) },
    async getById(id: number): Promise<ApiEnvelope<T>> {
      const row = list().find((r) => Number(r[idField]) === id)
      return fakeDelay(row ? ok(row) : notFound<T>('Record not found'))
    },
    async add(body: Partial<T> & Record<string, any>): Promise<ApiEnvelope<T>> {
      const rows = list()
      const newId = nextId(rows, idField as string)
      const row = { ...body, [idField]: newId, isDeleted: false, createdBy: body.userActionBy || currentUser(), createdDate: now() } as unknown as T
      rows.unshift(row)
      save(rows)
      return fakeDelay(ok(row, 'Created'))
    },
    async edit(body: Partial<T> & Record<string, any>): Promise<ApiEnvelope<T>> {
      const rows = list()
      const id = Number(body[idField as string])
      const idx = rows.findIndex((r) => Number(r[idField]) === id)
      if (idx < 0) return fakeDelay(notFound<T>('Record not found'))
      const row = { ...rows[idx], ...body, updatedBy: body.userActionBy || currentUser(), updatedDate: now() } as T
      rows[idx] = row
      save(rows)
      return fakeDelay(ok(row, 'Updated'))
    },
    async delete(id: number): Promise<ApiEnvelope<boolean>> {
      const rows = list()
      const idx = rows.findIndex((r) => Number(r[idField]) === id)
      if (idx < 0) return fakeDelay(notFound<boolean>('Record not found'))
      rows.splice(idx, 1)
      save(rows)
      return fakeDelay(ok(true, 'Deleted'))
    },
  }
}

// ── Common — current user for audit ───────────────────────────────────────
export function currentUser(): string {
  return auth.get()?.username || auth.get()?.email || 'template-user'
}

// ── Auth (stubbed — accepts any credentials) ──────────────────────────────
export const authApi = {
  async login(data: { username?: string; email?: string; password: string; company?: string }) {
    const u = data.username || data.email || 'demo'
    return fakeDelay({
      data: {
        userId: 'template-1', username: u, email: u.includes('@') ? u : `${u}@template.local`,
        mobile: '0000000000', role: 'Admin', roleType: 'Admin',
        companyId: 1, companyName: data.company || 'Template Co', permissions: [] as string[],
      },
      token: 'template-token',
      permissions: [] as string[],
      subscription: null as any,
      onboardingCompleted: true,
    })
  },
  async signup(_data: any) { return fakeDelay(ok(true, 'Account created')) },
  async forgotPassword(_email: string) { return fakeDelay(ok('reset-token', 'Reset link sent')) },
  async resetPassword(_data: any) { return fakeDelay(ok(true, 'Password reset')) },
  async verifyOtp(_data: any) { return fakeDelay(ok(true, 'Email verified')) },
  async resendOtp(_data: any) { return fakeDelay(ok(true, 'OTP resent')) },
  async checkCompany(_name: string) { return fakeDelay(ok(true, 'Company accepted')) },
  async getProfile() {
    const a = auth.get()
    return fakeDelay({ data: { username: a?.username || 'demo', email: a?.email || 'demo@template.local', role: 'Admin' }, permissions: [], subscription: null })
  },
  async clearCache() { return fakeDelay(ok(true)) },
}

// ── Subscription (static demo plans) ──────────────────────────────────────
const DEMO_PLANS = [
  { planId: 1, name: 'Free', code: 'free', monthlyPrice: 0, yearlyPrice: 0, maxUsers: 3, maxStorageMB: 100, features: ['Core features', 'Community support'], description: 'Try it out', sortOrder: 1, isActive: true, maxJobs: 3, maxCandidates: 10, maxInterviews: 5, dailyApplicationLimit: 10 },
  { planId: 2, name: 'Starter', code: 'starter', monthlyPrice: 999, yearlyPrice: 9990, maxUsers: 10, maxStorageMB: 1000, features: ['Job posting', 'Candidate pipeline', 'Email alerts'], description: 'For small teams', sortOrder: 2, isPopular: true, isActive: true, maxJobs: 20, maxCandidates: 200, maxInterviews: 100, dailyApplicationLimit: 100, allowCareerSite: true },
  { planId: 3, name: 'Growth', code: 'growth', monthlyPrice: 2999, yearlyPrice: 29990, maxUsers: 50, maxStorageMB: 10000, features: ['Everything in Starter', 'Job boards', 'Advanced reports', 'API access'], description: 'Scaling teams', sortOrder: 3, isActive: true, maxJobs: 100, maxCandidates: 2000, maxInterviews: 1000, dailyApplicationLimit: 500, allowCareerSite: true, allowJobBoards: true, allowApiAccess: true, allowAdvancedReports: true },
  { planId: 4, name: 'Enterprise', code: 'enterprise', monthlyPrice: -1, yearlyPrice: -1, maxUsers: 0, maxStorageMB: 0, features: ['Everything in Growth', 'SSO', 'White-label', 'Dedicated support'], description: 'Custom pricing', sortOrder: 4, isActive: true, maxJobs: 0, maxCandidates: 0, maxInterviews: 0, dailyApplicationLimit: 0, allowCareerSite: true, allowJobBoards: true, allowApiAccess: true, allowAdvancedReports: true, allowSSO: true, allowWhiteLabel: true, allowPrioritySupport: true },
]

export const subscriptionApi = {
  async getPlans() { return fakeDelay(DEMO_PLANS as any[]) },
  async getCurrent() { return fakeDelay(readObj('subscription.current') ?? { planName: 'Free', planCode: 'free', status: 'active', billingCycle: 'monthly' }) },
  async getUsage() { return fakeDelay({}) },
  async checkDaily(_limitType: string) { return fakeDelay({ allowed: true, current: 0, max: 0, remaining: 0, planName: 'Template', message: '' }) },
  async checkResource(_limitType: string) { return fakeDelay({ allowed: true, current: 0, max: 0, remaining: 0, planName: 'Template', message: '' }) },
  async checkFeature(_featureName: string) { return fakeDelay({ allowed: true, planName: 'Template', message: '' }) },
  async changePlan(planCode: string, billingCycle: string, _payment?: any) {
    const plan = DEMO_PLANS.find((p) => p.code === planCode)
    writeObj('subscription.current', { planName: plan?.name || 'Free', planCode, status: 'active', billingCycle })
    return fakeDelay({ success: true, message: 'Plan updated' })
  },
  async incrementUsage(_usageType: string, _count: number = 1) { return fakeDelay(ok(true)) },
}

// ── Payment (stub) ────────────────────────────────────────────────────────
export const paymentApi = {
  async createOrder(data: { amount: number; currency?: string; planCode: string; billingCycle: string; email: string; companyName: string }) {
    return fakeDelay({ orderId: `tmpl-${Date.now()}`, amount: data.amount, currency: data.currency ?? 'INR', keyId: 'template', testMode: true })
  },
  async verify(_data: any) { return fakeDelay({ verified: true, testMode: true }) },
  async getKey() { return fakeDelay({ keyId: 'template' }) },
}

// ── Dashboard ─────────────────────────────────────────────────────────────
export const dashboardApi = {
  async get() {
    const jobs = readList<any>('jobs')
    const candidates = readList<any>('candidates')
    const interviews = readList<any>('interviews')
    return fakeDelay({
      stats: {
        totalJobs: jobs.length,
        openJobs: jobs.filter((j) => !j.isDeleted && (!j.closingDate || new Date(j.closingDate) >= new Date())).length,
        totalCandidates: candidates.length,
        activeCandidates: candidates.filter((c) => !c.isDeleted).length,
        totalApplications: 0,
        interviewsScheduled: interviews.filter((i) => !i.isDeleted).length,
        offersExtended: 0, hires: 0,
      },
      recentJobs: jobs.slice(0, 5),
      recentCandidates: candidates.slice(0, 5),
      chartData: [],
    })
  },
}

// ── Employee ──────────────────────────────────────────────────────────────
export interface EmployeeWorkExperience { experienceId?: number; jobTitle?: string; company?: string; fromDate?: string | null; toDate?: string | null; isCurrent?: boolean | null; description?: string }
export interface EmployeeEducation { educationId?: number; institutionName?: string; degree?: string; fieldOfStudy?: string; startDate?: string | null; endDate?: string | null; isCurrentlyStudying?: boolean | null; grade?: string }
export interface EmployeeDocument { documentId?: number; documentType?: string; documentNumber?: string; issueDate?: string | null; expiryDate?: string | null; issuingAuthority?: string; documentUrl?: string; isVerified?: boolean | null; notes?: string }
export interface EmployeeRequest {
  employeeId?: number; employeeCode?: string; firstName?: string; lastName?: string; email?: string; phone?: string;
  gender?: string; dateOfBirth?: string | null; address?: string; city?: string; state?: string; zipCode?: string; country?: string;
  department?: string; designation?: string; employeeType?: string; joiningDate?: string | null; salary?: number | null;
  reportingManager?: string; linkedIn?: string; profilePictureUrl?: string; notes?: string;
  workExperience?: EmployeeWorkExperience[]; education?: EmployeeEducation[]; documents?: EmployeeDocument[];
  userActionBy: string; sourceFrom: string;
}
export type EmployeeResponse = Omit<EmployeeRequest, 'userActionBy' | 'sourceFrom'> & { isDeleted?: boolean; createdBy?: string; createdDate?: string; updatedBy?: string; updatedDate?: string; createdFrom?: string; updatedFrom?: string; sourceFrom?: string; resultStatus?: number; resultMessage?: string }
export const employeeApi = crud<EmployeeResponse>('employees', 'employeeId')

// ── Job ───────────────────────────────────────────────────────────────────
export interface JobRequest {
  jobId?: number; jobTitle?: string; location?: string; department?: string; designation?: string;
  employmentType?: string; experience?: string; minSalary?: number; maxSalary?: number; openings?: number;
  education?: string; tags?: string; jobDescription?: string; requiredSkills?: string; niceToHaveSkills?: string;
  postDate?: string | null; closingDate?: string | null;
  publishToCareerPage?: boolean; postToJobBoards?: boolean; acceptReferrals?: boolean;
  userActionBy: string; sourceFrom: string;
}
export type JobResponse = Omit<JobRequest, 'userActionBy' | 'sourceFrom'> & { isDeleted?: boolean; createdBy?: string; createdDate?: string; updatedBy?: string; updatedDate?: string; createdFrom?: string; updatedFrom?: string; resultStatus?: number; resultMessage?: string }
export const jobApi = crud<JobResponse>('jobs', 'jobId')

// ── Candidate ─────────────────────────────────────────────────────────────
export interface ExperienceDto { experienceId?: number; jobTitle?: string; company?: string; fromDate?: string | null; toDate?: string | null; isCurrent?: boolean; description?: string }
export interface EducationDto { educationId?: number; institutionName?: string; degree?: string; fieldOfStudy?: string; startDate?: string | null; endDate?: string | null; isCurrentlyStudying?: boolean; grade?: string }
export interface CandidateRequest {
  candidateId?: number; firstName?: string; lastName?: string; email?: string; phone?: string; gender?: string;
  dateOfBirth?: string | null; address?: string; city?: string; state?: string; zipCode?: string; country?: string;
  expectedSalary?: number | null; currentSalary?: number | null; noticePeriod?: number | null;
  linkedIn?: string; portfolioUrl?: string; resumeUrl?: string; notes?: string;
  experience?: ExperienceDto[]; education?: EducationDto[];
  userActionBy: string; sourceFrom: string;
}
export type CandidateResponse = Omit<CandidateRequest, 'userActionBy' | 'sourceFrom'> & { isDeleted?: boolean; createdBy?: string; createdDate?: string; updatedBy?: string; updatedDate?: string; createdFrom?: string; updatedFrom?: string; resultStatus?: number; resultMessage?: string }
export const candidateApi = crud<CandidateResponse>('candidates', 'candidateId')

// ── Interview ─────────────────────────────────────────────────────────────
export interface InterviewRequest { interviewId?: number; title?: string; interviewDate: string; startTime?: string; endTime?: string; isAllDay?: boolean; isMultiDay?: boolean; repeatPattern?: string; candidateId?: number | null; jobId?: number | null; location?: string; description?: string; userActionBy: string; sourceFrom: string }
export type InterviewResponse = Omit<InterviewRequest, 'userActionBy' | 'sourceFrom'> & { isDeleted?: boolean; createdBy?: string; createdDate?: string; updatedBy?: string; updatedDate?: string; createdFrom?: string; updatedFrom?: string; resultStatus?: number; resultMessage?: string }
export const interviewApi = crud<InterviewResponse>('interviews', 'interviewId')

// ── Department ────────────────────────────────────────────────────────────
export interface DepartmentRequest { departmentId?: number; departmentName?: string; departmentCode?: string; headManagerId?: number | null; locationId?: number | null; parentDepartmentId?: number | null; color?: string; employeeCount?: number | null; description?: string; isActive?: boolean; userActionBy: string; sourceFrom: string }
export type DepartmentResponse = Omit<DepartmentRequest, 'userActionBy' | 'sourceFrom'> & { isDeleted?: boolean; createdBy?: string; createdDate?: string; updatedBy?: string; updatedDate?: string; sourceFrom?: string; resultStatus?: number; resultMessage?: string }
export const departmentApi = crud<DepartmentResponse>('departments', 'departmentId')

// ── Location ──────────────────────────────────────────────────────────────
export interface LocationRequest { locationId?: number; locationCode?: string; locationName?: string; type?: string; streetAddress?: string; zipCode?: string; city?: string; state?: string; country?: string; phone?: string; email?: string; timeZone?: string; employeeCount?: number | null; isActive?: boolean; userActionBy: string; sourceFrom: string }
export type LocationResponse = Omit<LocationRequest, 'userActionBy' | 'sourceFrom'> & { isDeleted?: boolean; createdBy?: string; createdDate?: string; updatedBy?: string; updatedDate?: string; sourceFrom?: string; resultStatus?: number; resultMessage?: string }
export const locationApi = crud<LocationResponse>('locations', 'locationId')

// ── Designation ───────────────────────────────────────────────────────────
export interface DesignationRequest { designationId?: number; designationName?: string; designationCode?: string; departmentId?: number | null; description?: string; level?: string; isActive?: boolean; userActionBy: string; sourceFrom: string }
export type DesignationResponse = Omit<DesignationRequest, 'userActionBy' | 'sourceFrom'> & { departmentName?: string; isDeleted?: boolean; createdBy?: string; createdDate?: string; updatedBy?: string; updatedDate?: string; sourceFrom?: string; resultStatus?: number; resultMessage?: string }
export const designationApi = crud<DesignationResponse>('designations', 'designationId')

// ── Pipeline + Stage ──────────────────────────────────────────────────────
export interface PipelineRequest { pipelineId?: number; name?: string; description?: string; isDefaultPipeline?: boolean; defaultSlaHours?: number; autoRejectAfterDays?: number; enableSlaAlerts?: boolean; enableAutoReject?: boolean; emailOnStageChange?: boolean; notifyHiringManager?: boolean; dailyPipelineDigest?: boolean; minScoreToAdvance?: number; autoRejectBelowScore?: number; weightedScoring?: boolean; requireFeedbackPerStage?: boolean; userActionBy: string; sourceFrom: string }
export type PipelineResponse = Omit<PipelineRequest, 'userActionBy' | 'sourceFrom'> & { isDeleted?: boolean; createdBy?: string; createdDate?: string; updatedBy?: string; updatedDate?: string; resultStatus?: number; resultMessage?: string }
export interface PipelineStageLink { pipelineId: number; stageId: number; order: number }
const pipelineCrud = crud<PipelineResponse>('pipelines', 'pipelineId')
export const pipelineApi = {
  ...pipelineCrud,
  async addStageToPipeline(_body: PipelineStageLink) { return fakeDelay(ok<any>(true, 'Stage added')) },
}

export interface StageRequest { stageId?: number; stageName?: string; colorCode?: string; description?: string; slaHours?: number; autoRejectDays?: number; requireQuizAssessment?: boolean; requireInterview?: boolean; requireApproval?: boolean; autoSendEmail?: boolean; notifyTeam?: boolean; userActionBy: string; sourceFrom: string }
export type StageResponse = Omit<StageRequest, 'userActionBy' | 'sourceFrom'> & { isDeleted?: boolean; createdBy?: string; createdDate?: string; updatedBy?: string; updatedDate?: string; resultStatus?: number; resultMessage?: string }
export const stageApi = crud<StageResponse>('stages', 'stageId')

// ── Appointment ───────────────────────────────────────────────────────────
export interface AppointmentRequest { appointmentId?: number; title?: string; appointmentDate: string; startTime?: string; endTime?: string; isAllDay?: boolean; isMultiDay?: boolean; repeatPattern?: string; candidateId?: number | null; jobId?: number | null; location?: string; description?: string; userActionBy: string }
export type AppointmentResponse = Omit<AppointmentRequest, 'userActionBy'> & { isDeleted?: boolean; createdBy?: string; createdDate?: string; updatedBy?: string; updatedDate?: string; createdFrom?: string; updatedFrom?: string; resultStatus?: number; resultMessage?: string }
export const appointmentApi = crud<AppointmentResponse>('appointments', 'appointmentId')

// ── Todo ──────────────────────────────────────────────────────────────────
export interface TodoRequest { todoId?: number; title?: string; todoDate: string; startTime?: string; endTime?: string; isAllDay?: boolean; isMultiDay?: boolean; repeatPattern?: string; priority?: string; relatedJobId?: number | null; description?: string; userActionBy: string; sourceFrom: string }
export type TodoResponse = Omit<TodoRequest, 'userActionBy' | 'sourceFrom'> & { isDeleted?: boolean; createdBy?: string; createdDate?: string; updatedBy?: string; updatedDate?: string; createdFrom?: string; updatedFrom?: string; resultStatus?: number; resultMessage?: string }
export const todoApi = crud<TodoResponse>('todos', 'todoId')

// ── Meeting ───────────────────────────────────────────────────────────────
export interface MeetingRequest { meetingId?: number; title?: string; meetingDate: string; startTime?: string; endTime?: string; isAllDay?: boolean; isMultiDay?: boolean; repeatPattern?: string; attendees?: string; meetingLink?: string; description?: string; userActionBy: string }
export type MeetingResponse = Omit<MeetingRequest, 'userActionBy'> & { isDeleted?: boolean; createdBy?: string; createdDate?: string; updatedBy?: string; updatedDate?: string; createdFrom?: string; updatedFrom?: string; resultStatus?: number; resultMessage?: string }
export const meetingApi = crud<MeetingResponse>('meetings', 'meetingId')

// ── Deadline ──────────────────────────────────────────────────────────────
export interface DeadlineRequest { deadlineId?: number; title?: string; deadlineDate: string; startTime?: string; endTime?: string; isAllDay?: boolean; isMultiDay?: boolean; repeatPattern?: string; relatedTo?: string; candidateId?: number | null; description?: string; userActionBy: string; sourceFrom: string }
export type DeadlineResponse = Omit<DeadlineRequest, 'userActionBy' | 'sourceFrom'> & { isDeleted?: boolean; createdBy?: string; createdDate?: string; updatedBy?: string; updatedDate?: string; createdFrom?: string; updatedFrom?: string; resultStatus?: number; resultMessage?: string }
export const deadlineApi = crud<DeadlineResponse>('deadlines', 'deadlineId')

// ── Settings (singleton) ──────────────────────────────────────────────────
export interface SettingsRequest { settingsId?: number; organizationName?: string; industry?: string; primaryContactEmail?: string; defaultCurrency?: string; defaultTimezone?: string; dateFormat?: string; enableTalentPool?: boolean; requireApprovalForJobPosting?: boolean; autoRejectBelowScore?: boolean; enableOfferLetterGeneration?: boolean; enableOnboardingChecklist?: boolean; companyTagline?: string; primaryBrandColor?: string; aboutUs?: string; userActionBy: string; sourceFrom: string }
export type SettingsResponse = Omit<SettingsRequest, 'userActionBy' | 'sourceFrom'> & { isDeleted?: boolean; createdBy?: string; createdDate?: string; updatedBy?: string; updatedDate?: string; createdFrom?: string; updatedFrom?: string }

export const settingsApi = {
  async get() { return fakeDelay(ok<SettingsResponse>(readObj<SettingsResponse>('settings') ?? { settingsId: 1, organizationName: 'Template Co', defaultCurrency: 'USD', defaultTimezone: 'UTC', dateFormat: 'DD-MM-YYYY', enableTalentPool: true, requireApprovalForJobPosting: false, autoRejectBelowScore: false, enableOfferLetterGeneration: true, enableOnboardingChecklist: true, primaryBrandColor: '#3b82f6' })) },
  async getById(_id: number) { return fakeDelay(ok<SettingsResponse>(readObj<SettingsResponse>('settings') ?? { settingsId: 1 })) },
  async add(body: SettingsRequest) { const row = { ...body, settingsId: 1, createdDate: now() } as SettingsResponse; writeObj('settings', row); return fakeDelay(ok(row, 'Saved')) },
  async edit(body: SettingsRequest) { const row = { ...readObj<SettingsResponse>('settings'), ...body, updatedDate: now() } as SettingsResponse; writeObj('settings', row); return fakeDelay(ok(row, 'Saved')) },
  async delete(_id: number) { try { localStorage.removeItem(k('settings')) } catch {}; return fakeDelay(ok(true, 'Deleted')) },
}

// ── System Settings ───────────────────────────────────────────────────────
export interface SystemSettingsRequest { settingsId?: number; newApplicationReceived?: boolean; interviewScheduled?: boolean; offerStatusChanged?: boolean; candidateStageMoved?: boolean; jobPostingExpiringSoon?: boolean; weeklyHiringSummary?: boolean; applicationReceivedConfirmation?: boolean; interviewInvitation?: boolean; rejectionNotification?: boolean; offerLetterDelivery?: boolean; browserNotifications?: boolean; mobilePush?: boolean; inAppNotifications?: boolean; createdBy?: string; updatedBy?: string; sourceFrom: string }
export type SystemSettingsResponse = Omit<SystemSettingsRequest, 'sourceFrom'> & { isDeleted?: boolean; createdDate?: string; updatedDate?: string; sourceFrom?: string }

export const systemSettingsApi = {
  async getAll() { const one = readObj<SystemSettingsResponse>('systemSettings'); return fakeDelay(ok<SystemSettingsResponse[]>(one ? [one] : [])) },
  async getById(_id: number) { const one = readObj<SystemSettingsResponse>('systemSettings'); return fakeDelay(one ? ok(one) : notFound<SystemSettingsResponse>()) },
  async add(body: SystemSettingsRequest) { const row = { ...body, settingsId: 1, createdDate: now() } as SystemSettingsResponse; writeObj('systemSettings', row); return fakeDelay(ok(row, 'Saved')) },
  async edit(body: SystemSettingsRequest) { const row = { ...readObj<SystemSettingsResponse>('systemSettings'), ...body, updatedDate: now() } as SystemSettingsResponse; writeObj('systemSettings', row); return fakeDelay(ok(row, 'Saved')) },
}

// ── Careers Settings ──────────────────────────────────────────────────────
export interface CareersSettingsRequest { settingsId?: number; companyName?: string; companyTagline?: string; companyDescription?: string; companyEmail?: string; companyPhone?: string; companyAddress?: string; companyCity?: string; companyState?: string; companyCountry?: string; companyZipCode?: string; primaryColor?: string; secondaryColor?: string; accentColor?: string; textColor?: string; logoUrl?: string; coverImageUrl?: string; faviconUrl?: string; headerTitle?: string; headerSubtitle?: string; heroImageUrl?: string; heroButtonText?: string; heroButtonUrl?: string; showHeroSection?: boolean; jobsPerPage?: number; showJobCount?: boolean; showFilters?: boolean; defaultSortBy?: string; allowJobSearch?: boolean; footerTitle?: string; footerDescription?: string; socialFacebookUrl?: string; socialTwitterUrl?: string; socialLinkedInUrl?: string; socialInstagramUrl?: string; showFooter?: boolean; metaTitle?: string; metaDescription?: string; metaKeywords?: string; ogImageUrl?: string; customDomain?: string; enableCustomDomain?: boolean; additionalSettings?: any; userActionBy: string; sourceFrom: string }
export type CareersSettingsResponse = Omit<CareersSettingsRequest, 'userActionBy' | 'sourceFrom'> & { isDeleted?: boolean; createdBy?: string; createdDate?: string; updatedBy?: string; updatedDate?: string; sourceFrom?: string; resultStatus?: number; resultMessage?: string }

export const careersSettingsApi = {
  async getAll() { const one = readObj<CareersSettingsResponse>('careersSettings'); return fakeDelay(ok<any>(one ?? null)) },
  async getById(_id: number) { const one = readObj<CareersSettingsResponse>('careersSettings'); return fakeDelay(one ? ok(one) : notFound<CareersSettingsResponse>()) },
  async add(body: CareersSettingsRequest) { const row = { ...body, settingsId: 1, createdDate: now() } as CareersSettingsResponse; writeObj('careersSettings', row); return fakeDelay(ok(row, 'Saved')) },
  async edit(body: CareersSettingsRequest) { const row = { ...readObj<CareersSettingsResponse>('careersSettings'), ...body, updatedDate: now() } as CareersSettingsResponse; writeObj('careersSettings', row); return fakeDelay(ok(row, 'Saved')) },
  async delete(_id: number) { try { localStorage.removeItem(k('careersSettings')) } catch {}; return fakeDelay(ok(true, 'Deleted')) },
}

// ── Onboarding ────────────────────────────────────────────────────────────
export interface OnboardingRequest { onboardingId?: number; title?: string; onboardingDate: string; startTime?: string; endTime?: string; isAllDay?: boolean; isMultiDay?: boolean; repeatPattern?: string; candidateId?: number | null; departmentName?: string; description?: string; userActionBy: string }
export type OnboardingResponse = Omit<OnboardingRequest, 'userActionBy'> & { isDeleted?: boolean; createdBy?: string; createdDate?: string; updatedBy?: string; updatedDate?: string; createdFrom?: string; updatedFrom?: string; resultStatus?: number; resultMessage?: string }
export const onboardingApi = crud<OnboardingResponse>('onboardings', 'onboardingId')

