import { createBrowserRouter, Navigate, Outlet } from 'react-router-dom'
import { RootLayout } from '@/app/layout/root-layout'
import { ProtectedRoute } from '@/app/layout/protected-route'

import SignIn from '@/pages/auth/sign-in'
import SignUp from '@/pages/auth/sign-up'
import TwoFactor from '@/pages/auth/two-factor'
import ForgotPassword from '@/pages/auth/forgot-password'
import ResetPassword from '@/pages/auth/reset-password'
import FindWorkspace from '@/pages/auth/find-workspace'
import RouteError from '@/pages/errors/route-error'
import NotFound from '@/pages/errors/not-found'

import Dashboard from '@/Recruitment.ui/master/dashboard'
import InboxPage from '@/pages/recruitment/inbox'
import CalendarPage from '@/pages/recruitment/calendar'
import CreateTodoPage from '@/pages/recruitment/create-todo'
import AppointmentsPage from '@/pages/recruitment/appointments'
import CreateAppointmentPage from '@/pages/recruitment/create-appointment'
import Jobs from '@/pages/recruitment/jobs'
import AddJob from '@/pages/recruitment/add-job'
import JobDetail from '@/pages/recruitment/job-detail'
import JobPublicLinkPage from '@/pages/recruitment/job-public-link'
import HiringPipelinePage from '@/operation/ui/HiringPipeline'
import PipelineManagerPage from '@/operation/ui/PipelineManager'
import CandidatesPage from '@/Recruitment.ui/master/candidateList'
import AddCandidate from '@/pages/recruitment/add-candidate'
import Pipeline from '@/pages/recruitment/pipeline'
import JobBoardPage from '@/pages/recruitment/job-board'
import CareerSitePage from '@/pages/recruitment/career-site'
import JobBoardEditorPage from '@/pages/recruitment/job-board-editor'
import EmployeesPage from '@/Recruitment.ui/master/employeeList'
import NewEmployeePage from '@/pages/recruitment/new-employee'
import EmployeeDetailPage from '@/pages/recruitment/employee-detail'
import StructuresPage from '@/pages/recruitment/structures'
import StructureEditorPage from '@/pages/recruitment/structure-editor'
import IntegrationsPage from '@/pages/recruitment/integrations'
import DepartmentsPage from '@/pages/recruitment/departments'
import LocationsPage from '@/pages/recruitment/locations'
import DesignationsPage from '@/pages/recruitment/designations'
import FormBuilderPage from '@/pages/recruitment/formbuilder'
import WebsiteBuilderPage from '@/pages/recruitment/website-builder'
import WebsiteTemplatesPage from '@/pages/recruitment/website-templates'
import WebsiteSitesPage from '@/pages/recruitment/website-sites'
import AdvanceWebsiteBuilderPage from '@/pages/recruitment/advance-website-builder'
import Interviews from '@/pages/recruitment/interviews'
import TalentPool from '@/pages/recruitment/talent-pool'
import Offers from '@/pages/recruitment/offers'
import Onboarding from '@/pages/recruitment/onboarding'
import Clients from '@/pages/recruitment/clients'
import Reports from '@/pages/recruitment/reports'
import Settings from '@/pages/recruitment/settings'
import Subscription from '@/pages/recruitment/subscription'
import Usage from '@/pages/recruitment/usage'
import PaymentGatewaysPage from '@/pages/recruitment/payment-gateways'

export const router = createBrowserRouter([
  {
    path: '/',
    element: <ProtectedRoute><RootLayout /></ProtectedRoute>,
    errorElement: <RouteError />,
    children: [
      { index: true, element: <Navigate to="/recruitment/dashboard" replace /> },
      { path: 'recruitment/dashboard', element: <Dashboard /> },
      { path: 'recruitment/inbox', element: <InboxPage /> },
      { path: 'recruitment/calendar', element: <CalendarPage /> },
      { path: 'recruitment/todos/new', element: <CreateTodoPage /> },
      { path: 'recruitment/appointments', element: <AppointmentsPage /> },
      { path: 'recruitment/appointments/new', element: <CreateAppointmentPage /> },
      { path: 'recruitment/jobs', element: <Jobs /> },
      { path: 'recruitment/jobs/new', element: <AddJob /> },
      { path: 'recruitment/jobs/detail', element: <JobDetail /> },
      { path: 'recruitment/jobs/:id', element: <JobDetail /> },
      { path: 'recruitment/jobs/public-link', element: <JobPublicLinkPage /> },
      { path: 'recruitment/hiring-pipeline', element: <HiringPipelinePage /> },
      { path: 'recruitment/pipeline-manager', element: <PipelineManagerPage /> },
      { path: 'recruitment/candidates', element: <CandidatesPage /> },
      { path: 'recruitment/candidates/new', element: <AddCandidate /> },
      { path: 'recruitment/candidates/detail', element: <AddCandidate /> },
      { path: 'recruitment/candidates/:id', element: <AddCandidate /> },
      { path: 'recruitment/pipeline', element: <Pipeline /> },
      { path: 'recruitment/job-board', element: <JobBoardPage /> },
      { path: 'recruitment/job-board/editor', element: <JobBoardEditorPage /> },
      { path: 'recruitment/career-site', element: <CareerSitePage /> },
      { path: 'recruitment/website-templates', element: <WebsiteTemplatesPage /> },
      { path: 'recruitment/website-sites', element: <WebsiteSitesPage /> },
      { path: 'recruitment/employees', element: <EmployeesPage /> },
      { path: 'recruitment/employees/new', element: <NewEmployeePage /> },
      { path: 'recruitment/employees/:id/edit', element: <NewEmployeePage /> },
      { path: 'recruitment/employees/detail', element: <EmployeeDetailPage /> },
      { path: 'recruitment/employees/:id', element: <EmployeeDetailPage /> },
      { path: 'recruitment/structures', element: <StructuresPage /> },
      { path: 'recruitment/structures/editor', element: <StructureEditorPage /> },
      { path: 'recruitment/integrations', element: <IntegrationsPage /> },
      { path: 'recruitment/departments', element: <DepartmentsPage /> },
      { path: 'recruitment/locations', element: <LocationsPage /> },
      { path: 'recruitment/designations', element: <DesignationsPage /> },
      { path: 'recruitment/interviews', element: <Interviews /> },
      { path: 'recruitment/interviews/schedule', element: <Interviews /> },
      { path: 'recruitment/talent-pool', element: <TalentPool /> },
      { path: 'recruitment/talent-pool/new', element: <AddCandidate /> },
      { path: 'recruitment/offers', element: <Offers /> },
      { path: 'recruitment/onboarding', element: <Onboarding /> },
      { path: 'recruitment/clients', element: <Clients /> },
      { path: 'recruitment/clients/new', element: <Clients /> },
      { path: 'recruitment/clients/:id', element: <Clients /> },
      { path: 'recruitment/reports', element: <Reports /> },
      { path: 'recruitment/settings', element: <Settings /> },
      { path: 'recruitment/subscription', element: <Subscription /> },
      { path: 'recruitment/usage', element: <Usage /> },
      { path: 'recruitment/settings/payment-gateways', element: <PaymentGatewaysPage /> },
      { path: 'recruitment/payout-approvals', lazy: () => import('@/pages/recruitment/payout-approvals').then((m) => ({ Component: m.default })) },
    ],
  },
  // ── All public routes share one error boundary via this layout-only parent ──
  {
    element: <Outlet />,
    errorElement: <RouteError />,
    children: [
      { path: '/recruitment/formbuilder', element: <FormBuilderPage /> },
      { path: '/recruitment/website-builder', element: <WebsiteBuilderPage /> },
      { path: '/recruitment/advance-website-builder', element: <AdvanceWebsiteBuilderPage /> },
      { path: '/website', lazy: () => import('@/pages/website/index').then((m) => ({ Component: m.default })) },
      { path: '/website/:slug', lazy: () => import('@/pages/website/index').then((m) => ({ Component: m.default })) },
      { path: '/site/:siteSlug', lazy: () => import('@/pages/website/index').then((m) => ({ Component: m.default })) },
      { path: '/site/:siteSlug/:pageSlug', lazy: () => import('@/pages/website/index').then((m) => ({ Component: m.default })) },
      { path: '/careers', lazy: () => import('@/pages/careers/index').then((m) => ({ Component: m.default })) },
      { path: '/careers/jobs/:id', lazy: () => import('@/pages/careers/job-view').then((m) => ({ Component: m.default })) },
      { path: '/careers/jobs/:id/apply', lazy: () => import('@/pages/careers/apply').then((m) => ({ Component: m.default })) },
      { path: '/careers/my-applications', lazy: () => import('@/pages/careers/my-applications').then((m) => ({ Component: m.default })) },
      { path: '/careers/my-applications/:id', lazy: () => import('@/pages/careers/application-details').then((m) => ({ Component: m.default })) },

      // ── Ecosystem (public) ──
      { path: '/home', lazy: () => import('@/pages/ecosystem/index').then((m) => ({ Component: m.default })) },
      { path: '/pricing', lazy: () => import('@/pages/ecosystem/pricing').then((m) => ({ Component: m.default })) },
      { path: '/for-employers', lazy: () => import('@/pages/marketing/for-employers').then((m) => ({ Component: m.default })) },

      // ── Marketing site (multi-page) ──
      { path: '/site', lazy: () => import('@/pages/site/index').then((m) => ({ Component: m.default })) },
      { path: '/site/employers', lazy: () => import('@/pages/site/employers').then((m) => ({ Component: m.default })) },
      { path: '/site/candidates', lazy: () => import('@/pages/site/candidates').then((m) => ({ Component: m.default })) },
      { path: '/site/tutors', lazy: () => import('@/pages/site/tutors').then((m) => ({ Component: m.default })) },
      { path: '/site/product', lazy: () => import('@/pages/site/product').then((m) => ({ Component: m.default })) },
      { path: '/site/customers', lazy: () => import('@/pages/site/customers').then((m) => ({ Component: m.default })) },
      { path: '/site/about', lazy: () => import('@/pages/site/about').then((m) => ({ Component: m.default })) },
      { path: '/site/pricing', lazy: () => import('@/pages/site/pricing').then((m) => ({ Component: m.default })) },
      { path: '/site/contact', lazy: () => import('@/pages/site/contact').then((m) => ({ Component: m.default })) },

      // ── Public profiles + verify ──
      { path: '/u/:handle', lazy: () => import('@/pages/public/candidate-profile').then((m) => ({ Component: m.default })) },
      { path: '/tutors/:handle', lazy: () => import('@/pages/public/tutor-profile').then((m) => ({ Component: m.default })) },
      { path: '/verify/:id', lazy: () => import('@/pages/public/verify-certificate').then((m) => ({ Component: m.default })) },

      // ── Candidate portal ──
      { path: '/candidate/dashboard', lazy: () => import('@/pages/candidate/dashboard').then((m) => ({ Component: m.default })) },
      { path: '/candidate/profile', lazy: () => import('@/pages/candidate/profile').then((m) => ({ Component: m.default })) },
      { path: '/candidate/resume', lazy: () => import('@/pages/candidate/resume').then((m) => ({ Component: m.default })) },
      { path: '/candidate/interests', lazy: () => import('@/pages/candidate/interests').then((m) => ({ Component: m.default })) },
      { path: '/candidate/mock-tests', lazy: () => import('@/pages/candidate/mock-tests').then((m) => ({ Component: m.default })) },
      { path: '/candidate/mock-tests/:id', lazy: () => import('@/pages/candidate/take-test').then((m) => ({ Component: m.default })) },
      { path: '/candidate/courses', lazy: () => import('@/pages/candidate/courses').then((m) => ({ Component: m.default })) },
      { path: '/candidate/courses/:id', lazy: () => import('@/pages/candidate/course-detail').then((m) => ({ Component: m.default })) },
      { path: '/candidate/courses/:id/learn', lazy: () => import('@/pages/candidate/course-learn').then((m) => ({ Component: m.default })) },
      { path: '/candidate/courses/:id/exam', lazy: () => import('@/pages/candidate/course-exam').then((m) => ({ Component: m.default })) },
      { path: '/candidate/certificates', lazy: () => import('@/pages/candidate/certificates').then((m) => ({ Component: m.default })) },
      { path: '/candidate/certificates/:id', lazy: () => import('@/pages/candidate/certificate-view').then((m) => ({ Component: m.default })) },
      { path: '/candidate/cart', lazy: () => import('@/pages/candidate/cart').then((m) => ({ Component: m.default })) },
      { path: '/candidate/checkout', lazy: () => import('@/pages/candidate/checkout').then((m) => ({ Component: m.default })) },
      { path: '/candidate/payment-callback', lazy: () => import('@/pages/candidate/payment-callback').then((m) => ({ Component: m.default })) },
      { path: '/candidate/notifications', lazy: () => import('@/pages/candidate/notifications').then((m) => ({ Component: m.default })) },
      { path: '/candidate/settings', lazy: () => import('@/pages/candidate/settings').then((m) => ({ Component: m.default })) },
      { path: '/candidate/mentoring', lazy: () => import('@/pages/candidate/mentoring').then((m) => ({ Component: m.default })) },
      { path: '/candidate/messages', lazy: () => import('@/pages/candidate/messages').then((m) => ({ Component: m.default })) },

      // ── Tutor portal ──
      { path: '/tutor/onboarding', lazy: () => import('@/pages/tutor/onboarding').then((m) => ({ Component: m.default })) },
      { path: '/tutor/dashboard', lazy: () => import('@/pages/tutor/dashboard').then((m) => ({ Component: m.default })) },
      { path: '/tutor/courses', lazy: () => import('@/pages/tutor/courses').then((m) => ({ Component: m.default })) },
      { path: '/tutor/courses/new', lazy: () => import('@/pages/tutor/course-builder').then((m) => ({ Component: m.default })) },
      { path: '/tutor/courses/:id/edit', lazy: () => import('@/pages/tutor/course-builder').then((m) => ({ Component: m.default })) },
      { path: '/tutor/students', lazy: () => import('@/pages/tutor/students').then((m) => ({ Component: m.default })) },
      { path: '/tutor/earnings', lazy: () => import('@/pages/tutor/earnings').then((m) => ({ Component: m.default })) },
      { path: '/tutor/messages', lazy: () => import('@/pages/tutor/messages').then((m) => ({ Component: m.default })) },
      { path: '/tutor/analytics', lazy: () => import('@/pages/tutor/analytics').then((m) => ({ Component: m.default })) },
      { path: '/tutor/coupons', lazy: () => import('@/pages/tutor/coupons').then((m) => ({ Component: m.default })) },
      { path: '/tutor/promotions', lazy: () => import('@/pages/tutor/promotions').then((m) => ({ Component: m.default })) },
      { path: '/tutor/payouts', lazy: () => import('@/pages/tutor/payouts').then((m) => ({ Component: m.default })) },
      { path: '/tutor/invoices', lazy: () => import('@/pages/tutor/invoices').then((m) => ({ Component: m.default })) },
      { path: '/tutor/profile', lazy: () => import('@/pages/tutor/profile').then((m) => ({ Component: m.default })) },
      { path: '/tutor/settings', lazy: () => import('@/pages/tutor/settings').then((m) => ({ Component: m.default })) },
      { path: '/tutor/trust-safety', lazy: () => import('@/pages/tutor/trust-safety').then((m) => ({ Component: m.default })) },
      { path: '/tutor/mock-tests', lazy: () => import('@/pages/tutor/mock-tests').then((m) => ({ Component: m.default })) },

      // ── Auth ──
      { path: '/auth/portal', lazy: () => import('@/pages/auth/portal-sign-in').then((m) => ({ Component: m.default })) },
      { path: '/auth/sign-in', element: <SignIn /> },
      { path: '/admin/login', element: <SignIn /> },
      { path: '/auth/sign-up', element: <SignUp /> },
      { path: '/auth/two-factor', element: <TwoFactor /> },
      { path: '/auth/forgot-password', element: <ForgotPassword /> },
      { path: '/auth/reset-password', element: <ResetPassword /> },
      { path: '/auth/find-workspace', element: <FindWorkspace /> },

      // ── Catch-all 404 ──
      { path: '*', element: <NotFound /> },
    ],
  },
])

