import { createBrowserRouter } from 'react-router-dom';
import { AdminLayout } from '../features/admin/layouts/AdminLayout';
import { AdminHealthPage } from '../features/admin/pages/AdminHealthPage';
import { AdminOverviewPage } from '../features/admin/pages/AdminOverviewPage';
import { AdminStudentsPage } from '../features/admin/pages/AdminStudentsPage';
import { AnnouncementAnalyzerPage } from '../features/announcements/pages/AnnouncementAnalyzerPage';
import { CampusCompaniesPage } from '../features/campus/pages/CampusCompaniesPage';
import { ProtectedRoute } from '../features/auth/components/ProtectedRoute';
import { LoginPage } from '../features/auth/pages/LoginPage';
import { ProfilePage } from '../features/auth/pages/ProfilePage';
import { RegisterPage } from '../features/auth/pages/RegisterPage';
import { PlacementIntelligencePage } from '../features/dashboard/pages/PlacementIntelligencePage';
import { InterviewExperiencesPage } from '../features/experiences/pages/InterviewExperiencesPage';
import { EligibilityCheckerPage } from '../features/eligibility/pages/EligibilityCheckerPage';
import { OffCampusPage } from '../features/offcampus/pages/OffCampusPage';
import { PreparationWorkspacePage } from '../features/preparation/pages/PreparationWorkspacePage';
import { AppLayout } from '../layouts/AppLayout';
import { OverviewPage } from '../pages/OverviewPage';

export const router = createBrowserRouter([
  { path: '/login', element: <LoginPage /> },
  { path: '/register', element: <RegisterPage /> },
  {
    path: '/admin',
    element: (
      <ProtectedRoute allowedRoles={['admin']}>
        <AdminLayout />
      </ProtectedRoute>
    ),
    children: [
      { index: true, element: <AdminOverviewPage /> },
      { path: 'students', element: <AdminStudentsPage /> },
      { path: 'health', element: <AdminHealthPage /> },
    ],
  },
  {
    path: '/',
    element: <AppLayout />,
    children: [
      { index: true, element: <OverviewPage /> },
      { path: 'announcements', element: <AnnouncementAnalyzerPage /> },
      { path: 'eligibility', element: <EligibilityCheckerPage /> },
      { path: 'preparation', element: <PreparationWorkspacePage /> },
      { path: 'intelligence', element: <PlacementIntelligencePage /> },
      { path: 'off-campus', element: <OffCampusPage /> },
      { path: 'campus-companies', element: <CampusCompaniesPage /> },
      { path: 'experiences', element: <InterviewExperiencesPage /> },
      {
        path: 'profile',
        element: (
          <ProtectedRoute allowedRoles={['student', 'admin']}>
            <ProfilePage />
          </ProtectedRoute>
        ),
      },
    ],
  },
]);
