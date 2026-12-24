import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { PlacementIntelligencePage } from '../features/dashboard/pages/PlacementIntelligencePage';

function renderDashboardPage() {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });

  return render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter>
        <PlacementIntelligencePage />
      </MemoryRouter>
    </QueryClientProvider>
  );
}

const MOCK_OVERVIEW = {
  success: true,
  data: {
    statistics: {
      totalAnnouncements: 2,
      upcomingOpportunities: 1,
      eligibleOpportunities: null,
      notEligibleOpportunities: null,
      needsMoreInfoOpportunities: null,
      personalizedEligibilityEvaluated: false,
    },
    upcomingAnnouncements: [],
    approachingDeadlines: [],
    recentAnnouncements: [],
    recommendedActions: [],
    insights: {
      summary: '2 total placement announcements available.',
      highlights: [],
      insightsMethod: 'gemini-summary',
    },
  },
};

const MOCK_LIST = {
  success: true,
  data: {
    items: [
      {
        _id: '507f1f77bcf86cd799439011',
        companyName: 'Acme Corp',
        jobRole: 'React Developer',
        jobType: 'campus',
        location: 'Bengaluru',
        applicationDeadline: '2026-04-15',
        requiredSkills: ['React', 'TypeScript'],
      },
    ],
    pagination: { total: 1, page: 1, limit: 6, totalPages: 1 },
  },
};

const MOCK_RECS = {
  success: true,
  data: {
    personalized: false,
    recommendations: [
      {
        announcement: MOCK_LIST.data.items[0],
        relevanceScore: null,
        eligibilityStatus: 'UNKNOWN',
        missingSkills: [],
        explanation: 'General opportunity.',
      },
    ],
  },
};

describe('Feature 4: Placement Intelligence Dashboard Frontend', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it('1. Renders overview metrics, AI insights, announcements, and recommendations', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockImplementation(async (url: string) => {
        if (url.includes('/api/dashboard/overview')) {
          return { ok: true, json: async () => MOCK_OVERVIEW };
        }
        if (url.includes('/api/dashboard/announcements')) {
          return { ok: true, json: async () => MOCK_LIST };
        }
        if (url.includes('/api/dashboard/recommendations')) {
          return { ok: true, json: async () => MOCK_RECS };
        }
        return { ok: false, status: 404, json: async () => ({}) };
      })
    );

    renderDashboardPage();

    expect(
      await screen.findByText('2 total placement announcements available.')
    ).toBeInTheDocument();
    expect(await screen.findByText('Acme Corp')).toBeInTheDocument();
    expect(screen.getByText('React Developer')).toBeInTheDocument();
    expect(screen.getByText('Recommended for you')).toBeInTheDocument();
  });

  it('2. Performs semantic search and displays similarity score', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockImplementation(async (url: string) => {
        if (url.includes('/api/dashboard/overview')) {
          return { ok: true, json: async () => MOCK_OVERVIEW };
        }
        if (url.includes('/api/dashboard/announcements')) {
          return { ok: true, json: async () => MOCK_LIST };
        }
        if (url.includes('/api/dashboard/recommendations')) {
          return { ok: true, json: async () => MOCK_RECS };
        }
        if (url.includes('/api/dashboard/search')) {
          return {
            ok: true,
            json: async () => ({
              success: true,
              data: {
                matchingMethod: 'semantic-embeddings',
                results: [
                  {
                    announcement: MOCK_LIST.data.items[0],
                    similarityScore: 0.91,
                    matchingMethod: 'semantic-embeddings',
                    matchReason: 'Semantic similarity score (0.91) meets threshold.',
                  },
                ],
              },
            }),
          };
        }
        return { ok: false, status: 404, json: async () => ({}) };
      })
    );

    renderDashboardPage();
    const searchInput = screen.getByLabelText('Semantic opportunity search');
    fireEvent.change(searchInput, { target: { value: 'React frontend roles' } });
    fireEvent.click(screen.getByRole('button', { name: /^Search$/i }));

    await waitFor(() => {
      expect(screen.getByText('Match: 91%')).toBeInTheDocument();
      expect(
        screen.getByText(/Method: semantic-embeddings/i)
      ).toBeInTheDocument();
    });
  });
});
