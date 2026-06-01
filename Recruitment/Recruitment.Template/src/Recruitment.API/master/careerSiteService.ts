import apiClient from '../apiClient';
import { ApiResponse, CareerSiteDataDto, CareerSiteSettingsDto, JobOpportunityDto, JobDetailDto, ApplicationRequest } from './careerSiteTypes';

// Map raw API response (backend field names) → frontend CareerSiteSettingsDto shape
function mapSettings(raw: any): CareerSiteSettingsDto {
  return {
    settingsId: raw.settingsId || raw.SettingsId || 0,
    companyName: raw.companyName || raw.CompanyName || '',
    tagline: raw.tagline || raw.companyTagline || raw.CompanyTagline || '',
    about: raw.about || raw.companyDescription || raw.CompanyDescription || '',
    email: raw.email || raw.companyEmail || raw.CompanyEmail || '',
    phone: raw.phone || raw.companyPhone || raw.CompanyPhone || '',
    website: raw.website || raw.customDomain || raw.CustomDomain || '',
    address: raw.address || raw.companyAddress || raw.CompanyAddress || '',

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
    salary = salary.replace(/â‚¹/g, '₹').replace(/â\x82\xb9/g, '₹');
  }

  return {
    id: raw.id ?? raw.JobId ?? idx,
    title: raw.title || raw.position || raw.JobTitle || 'Untitled Position',
    dept: (dept && dept !== "") ? dept : 'Engineering',
    location: (loc && loc !== "") ? loc : 'Remote',
    type: raw.type || raw.Type || raw.EmploymentType || 'Full Time',
    salary: salary,
    applicants: raw.applicants ?? 0,
  };
}

const careerSiteService = {

  getCareerSiteData: async (): Promise<ApiResponse<CareerSiteDataDto>> => {
    const response = await apiClient.get<ApiResponse<any>>('CareerSite/get-data');
    const raw = response.data;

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

  updateSettings: async (settings: CareerSiteSettingsDto): Promise<ApiResponse<boolean>> => {
    // Map string values back to IDs for the backend model
    const payload = {
      ...settings,
      customDomain: settings.website, // Backend model uses CustomDomain for website URL
      headerLayout: settings.headerLayout === 'centered' ? 2 : 1
    };
    const response = await apiClient.post<ApiResponse<boolean>>('CareerSite/update-settings', payload);
    return response.data;
  },

  publishCareerSite: async (): Promise<ApiResponse<boolean>> => {
    const response = await apiClient.post<ApiResponse<boolean>>('CareerSite/publish');
    return response.data;
  },

  getJobDetails: async (id: string): Promise<ApiResponse<JobDetailDto>> => {
    const response = await apiClient.get<ApiResponse<JobDetailDto>>(`Job/GetJobDetailsForCareerSite/${id}`);
    return response.data;
  },

  submitApplication: async (data: ApplicationRequest): Promise<ApiResponse<boolean>> => {
    const response = await apiClient.post<ApiResponse<boolean>>('CareerSite/submit-application', data);
    return response.data;
  }
};

export default careerSiteService;
