import { createBrowserRouter } from 'react-router-dom';
import { AnnouncementAnalyzerPage } from '../features/announcements/pages/AnnouncementAnalyzerPage';
import { AppLayout } from '../layouts/AppLayout';
import { OverviewPage } from '../pages/OverviewPage';
import { PlaceholderPage } from '../pages/PlaceholderPage';

export const router = createBrowserRouter([
  {
    path: '/',
    element: <AppLayout />,
    children: [
      { index: true, element: <OverviewPage /> },
      { path: 'announcements', element: <AnnouncementAnalyzerPage /> },
      {
        path: 'eligibility',
        element: (
          <PlaceholderPage
            title="Smart Eligibility Checker"
            description="Deterministic academic eligibility evaluation and semantic skill matching will be available in the next phase."
          />
        ),
      },
      {
        path: 'preparation',
        element: (
          <PlaceholderPage
            title="Company Preparation"
            description="Personalized preparation roadmaps and practice questions will be available in the next phase."
          />
        ),
      },
      {
        path: 'intelligence',
        element: (
          <PlaceholderPage
            title="Placement Intelligence"
            description="Semantic announcement search, categorization, and insights will be available in the next phase."
          />
        ),
      },
      {
        path: 'off-campus',
        element: (
          <PlaceholderPage
            title="Off-Campus Opportunities"
            description="Off-campus job description analysis, compatibility scoring, and resume feedback will be available in the next phase."
          />
        ),
      },
    ],
  },
]);
