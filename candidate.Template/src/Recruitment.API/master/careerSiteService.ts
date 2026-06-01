import apiClient from '../apiClient';
import { ApiResponse, CareerSiteDataDto, CareerSiteSettingsDto, JobOpportunityDto, JobDetailDto, ApplicationRequest } from './careerSiteTypes';

// ─── Map raw API response → frontend CareerSiteSettingsDto ─────────────────
// The backend CareersSettingsResponse uses camelCase JSON properties that are
// aliased from PascalCase C# names via [JsonProperty]. We handle both forms.
function mapSettings(raw: any): CareerSiteSettingsDto {
  // headerLayout: backend stores 0/1/2 (int) or 'left-aligned'/'centered' (string)
  const rawHeader = raw.headerLayout ?? raw.HeaderLayout ?? raw.headerLayoutId ?? 0;
  const headerLayout: 'centered' | 'left-aligned' =
    rawHeader === 2 || rawHeader === 'centered' ? 'centered' : 'left-aligned';

  // jobListLayout: backend stores 'table'/'cards'/'compact' (string) or layoutStyleId (int)
  const rawLayout = raw.jobListLayout ?? raw.jobLayoutStyle ?? raw.JobLayoutStyle ?? '';
  const jobListLayout: 'table' | 'cards' | 'compact' =
    rawLayout === 'cards' ? 'cards' : rawLayout === 'compact' ? 'compact' : 'table';

  // footerLayout: 'simple' or 'detailed'
  const rawFooter = raw.footerLayout ?? raw.FooterLayout ?? 'simple';
  const footerLayout: 'simple' | 'detailed' = rawFooter === 'detailed' ? 'detailed' : 'simple';

  // applyBtnStyle
  const rawBtnStyle = raw.applyBtnStyle ?? raw.buttonStyle ?? raw.ButtonStyle ?? 'filled';
  const applyBtnStyle: 'filled' | 'outline' = rawBtnStyle === 'outline' ? 'outline' : 'filled';

  // logoUrl — don't use cdn.tracket.com placeholder as real logo
  const rawLogo = raw.logoUrl ?? raw.LogoUrl ?? '';
  const logoUrl = (!rawLogo || rawLogo.includes('cdn.tracket.com') || rawLogo.startsWith('blob:'))
    ? '/tracket-logo.svg' : rawLogo;

  // coverUrl
  const rawCover = raw.coverUrl ?? raw.coverImageUrl ?? raw.CoverImageUrl ?? '';
  const coverUrl = rawCover.includes('cdn.tracket.com') ? '' : rawCover;

  return {
    settingsId: raw.settingsId ?? raw.SettingsId ?? 0,
    companyName:  raw.companyName  ?? raw.CompanyName  ?? '',
    tagline:      raw.tagline      ?? raw.companyTagline ?? raw.CompanyTagline ?? '',
    about:        raw.about        ?? raw.companyDescription ?? raw.CompanyDescription ?? '',
    email:        raw.email        ?? raw.companyEmail  ?? raw.CompanyEmail  ?? '',
    phone:        raw.phone        ?? raw.companyPhone  ?? raw.CompanyPhone  ?? '',
    // website maps to customDomain in the backend (both directions)
    website:      raw.website      ?? raw.customDomain  ?? raw.CustomDomain  ?? '',
    address:      raw.address      ?? raw.companyAddress ?? raw.CompanyAddress ?? '',
    primaryColor: raw.primaryColor ?? raw.PrimaryColor  ?? '#0f766e',
    accentColor:  raw.accentColor  ?? raw.AccentColor   ?? '#10b981',
    bgColor:      raw.bgColor      ?? raw.backgroundColor ?? raw.BackgroundColor ?? '#ffffff',
    textColor:    raw.textColor    ?? raw.TextColor     ?? '#1f2937',
    logoUrl,
    coverUrl,
    headerLayout,
    showHero:          !!(raw.showHero      ?? raw.showHeroSection  ?? raw.ShowHeroSection  ?? true),
    heroTitle:    raw.heroTitle    ?? raw.headerTitle   ?? raw.HeaderTitle   ?? '',
    heroSubtitle: raw.heroSubtitle ?? raw.headerSubtitle ?? raw.HeaderSubtitle ?? '',
    jobListLayout,
    showSalary:        !!(raw.showSalary         ?? raw.ShowSalary         ?? false),
    showApplicants:    !!(raw.showApplicants      ?? raw.ShowApplicants     ?? false),
    showDeptFilter:    !!(raw.showDeptFilter      ?? raw.ShowDeptFilter     ?? raw.showFilters ?? raw.ShowFilters ?? true),
    showLocationFilter:!!(raw.showLocationFilter  ?? raw.ShowLocationFilter ?? raw.showFilters ?? raw.ShowFilters ?? true),
    showSearch:        !!(raw.showSearch          ?? raw.allowJobSearch     ?? raw.AllowJobSearch ?? true),
    applyBtnText: raw.applyBtnText ?? raw.applyButtonText ?? raw.ApplyButtonText ?? 'Apply Now',
    applyBtnStyle,
    footerLayout,
    footerText:   raw.footerText   ?? raw.footerTitle   ?? raw.FooterTitle  ?? '',
    showPoweredBy:     !!(raw.showPoweredBy    ?? raw.showPoweredByTracket ?? raw.ShowPoweredByTracket ?? true),
    showPrivacyLink:   !!(raw.showPrivacyLink  ?? raw.showPrivacyPolicy    ?? raw.ShowPrivacyPolicy    ?? true),
    showTermsLink:     !!(raw.showTermsLink    ?? raw.showTermsCondition   ?? raw.ShowTermsCondition   ?? true),
    customCss:    raw.customCss    ?? '',
    pageTitle:    raw.pageTitle    ?? raw.metaTitle     ?? raw.MetaTitle    ?? '',
    metaDescription: raw.metaDescription ?? raw.MetaDescription ?? '',
    customDomain: raw.customDomain ?? raw.CustomDomain  ?? '',
  };
}

// ─── Map raw job → JobOpportunityDto ──────────────────────────────────────
function mapJob(raw: any, idx: number): JobOpportunityDto {
  const dept = raw.dept || raw.department || raw.Department || '';
  const loc  = raw.location || raw.Location || '';
  let salary = raw.salary || raw.salaryRange || 'Not Disclosed';
  if (typeof salary === 'string') {
    // Fix mojibake ₹ symbol from DB
    salary = salary.replace(/â‚¹/g, '₹');
  }
  return {
    id:         raw.id ?? raw.jobId ?? raw.JobId ?? idx,
    title:      raw.title      || raw.position   || raw.JobTitle || 'Untitled Position',
    dept:       dept !== '' ? dept : 'Engineering',
    location:   loc  !== '' ? loc  : 'Remote',
    type:       raw.type       || raw.Type        || raw.employmentType || raw.EmploymentType || 'Full Time',
    salary,
    applicants: raw.applicants ?? 0,
  };
}

// ─── Build the save payload matching CareersSettingsRequest C# model ───────
// The C# [JsonProperty] attributes define the JSON keys. We must match exactly.
function buildSavePayload(s: CareerSiteSettingsDto) {
  return {
    settingsId:         s.settingsId ?? 0,
    companyName:        s.companyName,
    tagline:            s.tagline,          // → CompanyTagline
    about:              s.about,            // → CompanyDescription
    email:              s.email,            // → CompanyEmail
    phone:              s.phone,            // → CompanyPhone
    address:            s.address,          // → CompanyAddress
    primaryColor:       s.primaryColor,
    accentColor:        s.accentColor,
    bgColor:            s.bgColor,          // → BackgroundColor
    textColor:          s.textColor,
    logoUrl:            s.logoUrl === '/tracket-logo.svg' ? '' : s.logoUrl,
    coverUrl:           s.coverUrl,         // → CoverImageUrl
    // Header
    headerLayout:       s.headerLayout === 'centered' ? 2 : 1,  // → HeaderLayoutId (int)
    showHero:           s.showHero,         // → ShowHeroSection
    headerTitle:        s.heroTitle,        // heroTitle maps to headerTitle
    headerSubtitle:     s.heroSubtitle,     // heroSubtitle maps to headerSubtitle
    // Job listing
    jobListLayout:      s.jobListLayout,    // → JobLayoutStyle
    showSalary:         s.showSalary,
    showApplicants:     s.showApplicants,
    showFilters:        s.showDeptFilter || s.showLocationFilter,
    showDeptFilter:     s.showDeptFilter,
    showLocationFilter: s.showLocationFilter,
    showSearch:         s.showSearch,       // → AllowJobSearch
    applyBtnText:       s.applyBtnText,     // → ApplyButtonText
    applyBtnStyle:      s.applyBtnStyle,    // → ButtonStyle
    // Footer
    footerLayout:       s.footerLayout,
    footerTitle:        s.footerText,       // → FooterTitle
    footerText:         s.footerText,
    showPoweredBy:      s.showPoweredBy,    // → ShowPoweredByTracket
    showPrivacyLink:    s.showPrivacyLink,  // → ShowPrivacyPolicy
    showTermsLink:      s.showTermsLink,    // → ShowTermsCondition
    // SEO
    metaTitle:          s.pageTitle,        // pageTitle → MetaTitle
    metaDescription:    s.metaDescription,
    customDomain:       s.customDomain || s.website,
    // System fields
    userActionBy:       'Admin',
    sourceFrom:         'Web',
  };
}

// ─── Service ───────────────────────────────────────────────────────────────
const careerSiteService = {

  getCareerSiteData: async (preview = false): Promise<ApiResponse<CareerSiteDataDto>> => {
    const response = await apiClient.get<ApiResponse<any>>(`CareerSite/get-data${preview ? '?preview=true' : ''}`);
    const raw = response.data;

    if (raw.success && raw.data) {
      const mappedSettings = raw.data.settings ? mapSettings(raw.data.settings) : null;
      const mappedJobs: JobOpportunityDto[] = Array.isArray(raw.data.jobs)
        ? raw.data.jobs.map((j: any, i: number) => mapJob(j, i))
        : [];

      return {
        ...raw,
        data: {
          settings: mappedSettings ?? ({} as CareerSiteSettingsDto),
          jobs: mappedJobs,
        },
      };
    }

    return raw as ApiResponse<CareerSiteDataDto>;
  },

  updateSettings: async (settings: CareerSiteSettingsDto): Promise<ApiResponse<boolean>> => {
    const payload = buildSavePayload(settings);
    const response = await apiClient.post<ApiResponse<boolean>>('CareerSite/update-settings', payload);
    return response.data;
  },

  uploadImage: async (file: File, type: 'logo' | 'cover'): Promise<string | null> => {
    const apiBase = import.meta.env.VITE_RECRUITMENT_API_URL || 'http://localhost:55462';
    const formData = new FormData();
    formData.append('file', file);
    formData.append('type', type);
    try {
      const res = await fetch(`${apiBase}/api/CareerSite/upload-image`, {
        method: 'POST',
        body: formData,
      });
      const json = await res.json();
      if (json.success && json.data) return json.data as string;
      return null;
    } catch {
      return null;
    }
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
  },
};

export default careerSiteService;
