/**
 * Seeds sample data into localStorage on first load (idempotent).
 * Skips any key that already has a value so user edits survive.
 */
const NS = 'recruitment-template:v1'
const SEED_FLAG = `${NS}:seeded:v1`
const k = (name: string) => `${NS}:${name}`

function seedIfEmpty<T>(key: string, rows: T[]) {
  const existing = localStorage.getItem(k(key))
  if (existing !== null) return
  localStorage.setItem(k(key), JSON.stringify(rows))
}

const todayIso = new Date().toISOString()
const d = (offsetDays: number) => {
  const x = new Date()
  x.setDate(x.getDate() + offsetDays)
  return x.toISOString()
}

const employees = [
  { employeeId: 1, employeeCode: 'EMP-001', firstName: 'Sneha', lastName: 'Patel', email: 'sneha@template.local', phone: '+91-98765-43210', gender: 'Female', dateOfBirth: '1992-06-12', department: 'Engineering', designation: 'Engineering Manager', employeeType: 'Fulltime', joiningDate: '2022-03-01', salary: 2500000, city: 'Mumbai', country: 'India', createdDate: todayIso, createdBy: 'seed' },
  { employeeId: 2, employeeCode: 'EMP-002', firstName: 'Rahul', lastName: 'Mehta', email: 'rahul@template.local', phone: '+91-98765-12345', gender: 'Male', department: 'Engineering', designation: 'Senior Developer', employeeType: 'Fulltime', joiningDate: '2023-01-15', salary: 1800000, city: 'Bangalore', country: 'India', createdDate: todayIso, createdBy: 'seed' },
  { employeeId: 3, employeeCode: 'EMP-003', firstName: 'Amit', lastName: 'Patel', email: 'amit@template.local', phone: '+91-90000-11111', department: 'Design', designation: 'UI Designer', employeeType: 'Fulltime', joiningDate: '2023-07-10', salary: 1200000, city: 'Pune', country: 'India', createdDate: todayIso, createdBy: 'seed' },
  { employeeId: 4, employeeCode: 'EMP-004', firstName: 'Kavita', lastName: 'Joshi', email: 'kavita@template.local', phone: '+91-90000-22222', department: 'HR', designation: 'HR Manager', employeeType: 'Fulltime', joiningDate: '2021-11-22', salary: 1500000, city: 'Remote', country: 'India', createdDate: todayIso, createdBy: 'seed' },
]

const departments = [
  { departmentId: 1, departmentCode: 'DEPT-ENG', departmentName: 'Engineering', color: '#3b82f6', employeeCount: 15, description: 'Software development and infrastructure', isActive: true, createdDate: todayIso },
  { departmentId: 2, departmentCode: 'DEPT-DSN', departmentName: 'Design', color: '#8b5cf6', employeeCount: 6, description: 'Product and visual design', isActive: true, createdDate: todayIso },
  { departmentId: 3, departmentCode: 'DEPT-HR', departmentName: 'HR', color: '#f97316', employeeCount: 4, description: 'People operations', isActive: true, createdDate: todayIso },
  { departmentId: 4, departmentCode: 'DEPT-MKT', departmentName: 'Marketing', color: '#ec4899', employeeCount: 5, description: 'Growth and demand generation', isActive: true, createdDate: todayIso },
]

const locations = [
  { locationId: 1, locationCode: 'HQ-MUM', locationName: 'Mumbai HQ', type: 'Headquarters', city: 'Mumbai', state: 'MH', country: 'India', timeZone: 'Asia/Kolkata', employeeCount: 18, isActive: true, createdDate: todayIso },
  { locationId: 2, locationCode: 'OFF-BLR', locationName: 'Bangalore Office', type: 'Office', city: 'Bangalore', state: 'KA', country: 'India', timeZone: 'Asia/Kolkata', employeeCount: 10, isActive: true, createdDate: todayIso },
  { locationId: 3, locationCode: 'RMT-IN', locationName: 'Remote (India)', type: 'Remote', country: 'India', timeZone: 'Asia/Kolkata', employeeCount: 5, isActive: true, createdDate: todayIso },
]

const designations = [
  { designationId: 1, designationCode: 'DEV-JR', designationName: 'Junior Developer', level: 'Junior', departmentId: 1, departmentName: 'Engineering', isActive: true, createdDate: todayIso },
  { designationId: 2, designationCode: 'DEV-SR', designationName: 'Senior Developer', level: 'Senior', departmentId: 1, departmentName: 'Engineering', isActive: true, createdDate: todayIso },
  { designationId: 3, designationCode: 'EM', designationName: 'Engineering Manager', level: 'Lead', departmentId: 1, departmentName: 'Engineering', isActive: true, createdDate: todayIso },
  { designationId: 4, designationCode: 'UI', designationName: 'UI Designer', level: 'Mid', departmentId: 2, departmentName: 'Design', isActive: true, createdDate: todayIso },
]

const jobs = [
  { jobId: 1, jobTitle: 'Senior React Developer', department: 'Engineering', designation: 'Senior Developer', location: 'Mumbai (Hybrid)', employmentType: 'Fulltime', experience: '3-5 years', minSalary: 1800000, maxSalary: 2500000, openings: 2, tags: 'urgent, hybrid', jobDescription: 'Build the next-gen recruitment platform. React + TypeScript.', requiredSkills: 'React, TypeScript, Node.js', niceToHaveSkills: 'AWS, Docker', postDate: todayIso, closingDate: d(30), publishToCareerPage: true, createdDate: todayIso },
  { jobId: 2, jobTitle: 'UI/UX Designer', department: 'Design', designation: 'UI Designer', location: 'Remote', employmentType: 'Fulltime', experience: '1-3 years', minSalary: 900000, maxSalary: 1400000, openings: 1, jobDescription: 'Design beautiful, accessible interfaces.', requiredSkills: 'Figma, Design Systems', postDate: todayIso, closingDate: d(21), publishToCareerPage: true, createdDate: todayIso },
  { jobId: 3, jobTitle: 'HR Coordinator', department: 'HR', designation: 'HR Manager', location: 'Mumbai', employmentType: 'Fulltime', experience: '0-1 years', openings: 1, postDate: todayIso, closingDate: d(14), publishToCareerPage: false, createdDate: todayIso },
]

const candidates = [
  { candidateId: 1, firstName: 'Priya', lastName: 'Sharma', email: 'priya@example.com', phone: '+91-98765-00001', city: 'Bangalore', country: 'India', expectedSalary: 2000000, currentSalary: 1500000, noticePeriod: 30, linkedIn: 'https://linkedin.com/in/priya', createdDate: todayIso },
  { candidateId: 2, firstName: 'Arjun', lastName: 'Reddy', email: 'arjun@example.com', phone: '+91-98765-00002', city: 'Hyderabad', country: 'India', expectedSalary: 2400000, noticePeriod: 60, createdDate: todayIso },
  { candidateId: 3, firstName: 'Lisa', lastName: 'Adams', email: 'lisa@example.com', phone: '+1-202-555-0101', city: 'New York', country: 'USA', expectedSalary: 120000, noticePeriod: 14, createdDate: todayIso },
  { candidateId: 4, firstName: 'James', lastName: 'Park', email: 'james@example.com', phone: '+82-10-0000-0000', city: 'Seoul', country: 'Korea', expectedSalary: 1800000, createdDate: todayIso },
]

const stages = [
  { stageId: 1, stageName: 'Applied', colorCode: '#94a3b8', description: 'Candidate has submitted an application', slaHours: 48, createdDate: todayIso },
  { stageId: 2, stageName: 'Screening', colorCode: '#3b82f6', description: 'Recruiter screening call', slaHours: 72, createdDate: todayIso },
  { stageId: 3, stageName: 'Technical', colorCode: '#8b5cf6', description: 'Technical round', slaHours: 120, requireInterview: true, createdDate: todayIso },
  { stageId: 4, stageName: 'Offer', colorCode: '#10b981', description: 'Offer extended', slaHours: 72, requireApproval: true, createdDate: todayIso },
  { stageId: 5, stageName: 'Hired', colorCode: '#059669', description: 'Offer accepted', createdDate: todayIso },
]

const pipelines = [
  { pipelineId: 1, name: 'Default Engineering Pipeline', description: 'Standard 5-stage hiring flow', isDefaultPipeline: true, defaultSlaHours: 72, enableSlaAlerts: true, emailOnStageChange: true, createdDate: todayIso },
]

const interviews = [
  { interviewId: 1, title: 'Technical Round — Priya Sharma', interviewDate: d(1), startTime: '10:00', endTime: '11:00', location: 'Google Meet', description: 'System design + coding', candidateId: 1, jobId: 1, createdDate: todayIso },
  { interviewId: 2, title: 'HR Screen — Arjun Reddy', interviewDate: d(3), startTime: '14:00', endTime: '14:45', location: 'Phone', candidateId: 2, jobId: 1, createdDate: todayIso },
]

const appointments = [
  { appointmentId: 1, title: 'Client Sync', appointmentDate: d(2), startTime: '15:00', endTime: '15:30', location: 'Conference Room A', description: 'Weekly client sync', createdDate: todayIso },
]

const todos = [
  { todoId: 1, title: 'Review resumes for Senior React role', todoDate: d(0), startTime: '09:00', endTime: '10:00', priority: 'High', relatedJobId: 1, description: 'Focus on candidates with 3+ YOE', createdDate: todayIso },
  { todoId: 2, title: 'Prepare offer letter for Priya', todoDate: d(4), priority: 'Medium', isAllDay: true, createdDate: todayIso },
]

const meetings = [
  { meetingId: 1, title: 'Hiring committee — Q2 plan', meetingDate: d(5), startTime: '11:00', endTime: '12:00', attendees: 'sneha@, rahul@, kavita@', meetingLink: 'https://meet.example.com/abc', description: 'Plan H2 hiring', createdDate: todayIso },
]

const deadlines = [
  { deadlineId: 1, title: 'Close Senior React role', deadlineDate: d(30), isAllDay: true, relatedTo: 'Job #1', description: 'Job #1 closing date', createdDate: todayIso },
]

export function seedTemplateData() {
  if (localStorage.getItem(SEED_FLAG) === 'done') return
  seedIfEmpty('employees', employees)
  seedIfEmpty('departments', departments)
  seedIfEmpty('locations', locations)
  seedIfEmpty('designations', designations)
  seedIfEmpty('jobs', jobs)
  seedIfEmpty('candidates', candidates)
  seedIfEmpty('stages', stages)
  seedIfEmpty('pipelines', pipelines)
  seedIfEmpty('interviews', interviews)
  seedIfEmpty('appointments', appointments)
  seedIfEmpty('todos', todos)
  seedIfEmpty('meetings', meetings)
  seedIfEmpty('deadlines', deadlines)
  localStorage.setItem(SEED_FLAG, 'done')
}

export function resetTemplateData() {
  const keys = Object.keys(localStorage).filter((x) => x.startsWith(NS))
  keys.forEach((x) => localStorage.removeItem(x))
}

