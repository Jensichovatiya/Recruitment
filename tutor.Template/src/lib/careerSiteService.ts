import { ApiResponse, CareerSiteDataDto, CareerSiteSettingsDto, JobOpportunityDto, JobDetailDto, ApplicationRequest } from './careerSiteTypes';

const RECRUITMENT_API_URL = 'https://localhost:55461/api/';

async function request<T>(endpoint: string, options?: RequestInit): Promise<T> {
  const response = await fetch(`${RECRUITMENT_API_URL}${endpoint}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...options?.headers,
    },
  });
  if (!response.ok) {
    throw new Error(`API Error: ${response.status} ${response.statusText}`);
  }
  return response.json() as Promise<T>;
}

function mapSettings(raw: any): CareerSiteSettingsDto {
  return {
    settingsId: raw.settingsId || raw.SettingsId || 0,
    companyName: raw.companyName || raw.CompanyName || '',
    tagline: raw.tagline || raw.companyTagline || raw.CompanyTagline || '',
    about: raw.about || raw.companyDescription || raw.CompanyDescription || '',
    email: raw.email || raw.companyEmail || raw.CompanyEmail || '',
    phone: raw.phone || raw.companyPhone || raw.CompanyPhone || '',
    website: raw.website || '',
    address: raw.address || raw.companyAddress || raw.CompanyAddress || '',

    // Color defaults match career-site.tsx DEFAULT_CONFIG so empty DB values don't break the UI
    primaryColor: raw.primaryColor || raw.PrimaryColor || '#0f766e',
    accentColor: raw.accentColor || raw.AccentColor || '#10b981',
    bgColor: raw.bgColor || raw.backgroundColor || raw.BackgroundColor || '#ffffff',
    textColor: raw.textColor || raw.TextColor || '#1f2937',

    logoUrl: (raw.logoUrl || raw.LogoUrl || '').includes('cdn.tracket.com') || (raw.logoUrl || '').startsWith('blob:') || !(raw.logoUrl || raw.LogoUrl)
      ? '/tracket-logo.svg'
      : (raw.logoUrl || raw.LogoUrl),
    coverUrl: (raw.coverUrl || raw.coverImageUrl || raw.CoverImageUrl || '').includes('cdn.tracket.com')
      ? ''
      : (raw.coverUrl || raw.coverImageUrl || raw.CoverImageUrl || ''),
    headerLayout: raw.headerLayout === 'centered' ? 'centered' : 'left-aligned',
    showHero: raw.showHero ?? raw.showHeroSection ?? raw.ShowHeroSection ?? true,
    heroTitle: raw.heroTitle || raw.headerTitle || raw.HeaderTitle || '',
    heroSubtitle: raw.heroSubtitle || raw.headerSubtitle || raw.HeaderSubtitle || '',
    jobListLayout: raw.jobListLayout === 'table' ? 'table'
      : raw.jobListLayout === 'compact' ? 'compact'
        : raw.jobLayoutStyle === 'Table' ? 'table'
          : raw.jobLayoutStyle === 'Compact' ? 'compact'
            : 'table',
    showSalary: raw.showSalary ?? raw.ShowSalary ?? false,
    showApplicants: raw.showApplicants ?? raw.ShowApplicants ?? false,
    showDeptFilter: raw.showFilters ?? raw.ShowFilters ?? true,
    showLocationFilter: raw.showFilters ?? raw.ShowFilters ?? true,
    showSearch: raw.showSearch ?? raw.allowJobSearch ?? raw.AllowJobSearch ?? true,
    applyBtnText: raw.applyBtnText || raw.applyButtonText || raw.ApplyButtonText || 'Apply Now',
    applyBtnStyle: raw.applyBtnStyle === 'outline' ? 'outline' : 'filled',
    footerLayout: raw.footerLayout === 'detailed' ? 'detailed' : 'simple',
    footerText: raw.footerText || raw.footerTitle || raw.FooterTitle || '',
    showPoweredBy: raw.showPoweredBy ?? raw.showPoweredByTracket ?? raw.ShowPoweredByTracket ?? true,
    showPrivacyLink: raw.showPrivacyLink ?? raw.showPrivacyPolicy ?? raw.ShowPrivacyPolicy ?? true,
    showTermsLink: raw.showTermsLink ?? raw.showTermsCondition ?? raw.ShowTermsCondition ?? true,
    customCss: raw.customCss || '',
  };
}

function mapJob(raw: any, idx: number): JobOpportunityDto {
  const dept = raw.dept || raw.department || raw.Department;
  const loc = raw.location || raw.Location;

  let salary = raw.salary || raw.salaryRange || 'Not Disclosed';
  if (typeof salary === 'string') {
    salary = salary.replace(/â\x82\xb9/g, '₹').replace(/â‚¹/g, '₹');
  }

  return {
    id: raw.id ?? raw.JobId ?? idx,
    title: raw.title || raw.position || raw.JobTitle || 'Untitled Position',
    dept: (dept && dept !== '') ? dept : 'Engineering',
    location: (loc && loc !== '') ? loc : 'Remote',
    type: raw.type || raw.Type || raw.EmploymentType || 'Full Time',
    salary: salary,
    applicants: raw.applicants ?? 0,
  };
}

const careerSiteService = {
  getCareerSiteData: async (): Promise<ApiResponse<CareerSiteDataDto>> => {
    const raw = await request<ApiResponse<any>>('CareerSite/get-data');

    if (raw.success && raw.data) {
      const mappedSettings = raw.data.settings
        ? mapSettings(raw.data.settings)
        : null;

      const mappedJobs: JobOpportunityDto[] = Array.isArray(raw.data.jobs)
        ? raw.data.jobs.map((j: any, i: number) => mapJob(j, i))
        : [];

      return {
        ...raw,
        data: {
          settings: mappedSettings || ({} as CareerSiteSettingsDto),
          jobs: mappedJobs,
        },
      };
    }

    return raw as ApiResponse<CareerSiteDataDto>;
  },

  getJobDetails: async (id: string): Promise<ApiResponse<JobDetailDto>> => {
    return request<ApiResponse<JobDetailDto>>(`Job/GetJobDetailsForCareerSite/${id}`);
  },

  loadForm: async (jobId: number): Promise<ApiResponse<string>> => {
    return request<ApiResponse<string>>(`formbuilder/load/${jobId}`);
  },

  submitApplication: async (data: ApplicationRequest): Promise<ApiResponse<boolean>> => {
    return request<ApiResponse<boolean>>('CareerSite/submit-application', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }
};

export default careerSiteService;
