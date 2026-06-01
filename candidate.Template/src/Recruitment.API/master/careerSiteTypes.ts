export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
  statusCode: number;
}

export interface JobOpportunityDto {
  id: number;
  title: string;
  dept: string;
  location: string;
  type: string;
  salary: string;
  applicants: number;
}

export interface CareerSiteSettingsDto {
  settingsId?: number;
  companyName: string;
  tagline: string;
  about: string;
  email: string;
  phone: string;
  website: string;
  address: string;
  primaryColor: string;
  accentColor: string;
  bgColor: string;
  textColor: string;
  headerLayout: 'centered' | 'left-aligned';
  showHero: boolean;
  heroTitle: string;
  heroSubtitle: string;
  jobListLayout: 'table' | 'cards' | 'compact';
  showSalary: boolean;
  showApplicants: boolean;
  showDeptFilter: boolean;
  showLocationFilter: boolean;
  showSearch: boolean;
  applyBtnText: string;
  applyBtnStyle: 'filled' | 'outline';
  footerLayout: 'simple' | 'detailed';
  footerText: string;
  showPoweredBy: boolean;
  showPrivacyLink: boolean;
  showTermsLink: boolean;
  logoUrl: string;
  coverUrl: string;
  customCss: string;
  pageTitle?: string;
  metaDescription?: string;
  customDomain?: string;
}

export interface CareerSiteDataDto {
  settings: CareerSiteSettingsDto;
  jobs: JobOpportunityDto[];
}

export interface JobDetailDto {
  id: string;
  jobId: number;
  jobTitle: string;
  jobDescription: string;
  responsibilities: string;
  requirements: string;
  benefits: string;
  skills: string[];
  experience: string;
  openings: number;
  closingDate?: string;
  department: string;
  location: string;
  employmentType: string;
}

export interface FormAnswerDto {
  key: string;
  name?: string;
  label?: string;
  type?: string;
  value: string;
}

export interface ApplicationRequest {
  jobId: number;
  formId?: number;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  currentLocation: string;
  linkedIn: string;
  portfolio: string;
  noticePeriod: string;
  expectedSalary: number;
  resumeUrl: string;
  answers?: FormAnswerDto[];
}
