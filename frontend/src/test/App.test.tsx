import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { AnnouncementAnalyzerPage } from '../features/announcements/pages/AnnouncementAnalyzerPage';
import { AuthProvider } from '../features/auth/context/AuthContext';
import { AppLayout } from '../layouts/AppLayout';
import { OverviewPage } from '../pages/OverviewPage';

function renderWithProviders(initialRoute = '/') {
  const testQueryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });

  return render(
    <QueryClientProvider client={testQueryClient}>
      <AuthProvider>
        <MemoryRouter initialEntries={[initialRoute]}>
          <Routes>
            <Route path="/" element={<AppLayout />}>
              <Route index element={<OverviewPage />} />
              <Route path="announcements" element={<AnnouncementAnalyzerPage />} />
            </Route>
          </Routes>
        </MemoryRouter>
      </AuthProvider>
    </QueryClientProvider>
  );
}

describe('PlacementAI Frontend — Foundation & Feature 1', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it('1. Renders application shell and sidebar navigation', () => {
    renderWithProviders('/');
    expect(screen.getByText('PlacementAI')).toBeInTheDocument();
    expect(screen.getByText('Announcements')).toBeInTheDocument();
    expect(screen.getByText('Eligibility Checker')).toBeInTheDocument();
    expect(screen.getAllByText('Off-Campus Opportunities').length).toBeGreaterThan(0);
  });

  it('2. Renders Overview page with CTA to analyze announcement', () => {
    renderWithProviders('/');
    expect(
      screen.getByText(/Your complete placement journey, organized in one place/i)
    ).toBeInTheDocument();
    expect(screen.getByText('Analyze Announcement')).toBeInTheDocument();
  });

  it('3. Validates empty submission on Analyzer page', async () => {
    renderWithProviders('/announcements');
    fireEvent.click(screen.getByRole('button', { name: /Analyze Announcement/i }));
    expect(await screen.findByRole('alert')).toHaveTextContent(
      /paste at least 10 characters/i
    );
  });

  it('4. Validates unsupported file extension on Analyzer page', async () => {
    renderWithProviders('/announcements');
    const input = screen.getByLabelText('Upload announcement file');
    const badFile = new File(['hello'], 'notes.txt', { type: 'text/plain' });
    fireEvent.change(input, { target: { files: [badFile] } });

    expect(await screen.findByRole('alert')).toHaveTextContent(
      /Unsupported file type/i
    );
  });

  it('5. Submits pasted text and renders structured analysis results', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        ok: true,
        json: async () => ({
          success: true,
          message: 'Announcement analyzed successfully',
          data: {
            sourceType: 'text',
            extractionMethod: 'direct-text',
            announcement: {
              companyName: 'Acme Corp',
              jobRole: 'Software Engineer',
              jobDescription: 'Backend services',
              jobType: 'campus',
              location: 'Bengaluru',
              eligibility: {
                minTenthPercentage: 75,
                minTwelfthPercentage: 75,
                minCGPA: 7.5,
                allowedBranches: ['CSE', 'IT'],
                backlogsAllowed: false,
                otherRequirements: [],
              },
              applicationDeadline: '2026-04-15',
              recruitmentRounds: [
                {
                  roundNumber: 1,
                  roundName: 'Online Assessment',
                  description: 'DSA',
                  topics: ['Arrays'],
                },
              ],
              requiredSkills: ['Node.js', 'SQL'],
              additionalInformation: [],
              missingInformation: ['CTC details'],
            },
          },
        }),
      })
    );

    renderWithProviders('/announcements');
    const textarea = screen.getByLabelText('Announcement text');
    fireEvent.change(textarea, {
      target: {
        value: 'Acme Corp is hiring Software Engineers. Min CGPA 7.5, CSE/IT.',
      },
    });
    fireEvent.click(screen.getByRole('button', { name: /Analyze Announcement/i }));

    await waitFor(() => {
      expect(screen.getByText('Acme Corp')).toBeInTheDocument();
      expect(screen.getByText('Software Engineer')).toBeInTheDocument();
      expect(screen.getByText('Node.js')).toBeInTheDocument();
      expect(screen.getByText('CTC details')).toBeInTheDocument();
    });
  });

  it('6. Displays backend error message when API fails', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        ok: false,
        status: 502,
        json: async () => ({
          success: false,
          message: 'AI provider request failed.',
        }),
      })
    );

    renderWithProviders('/announcements');
    fireEvent.change(screen.getByLabelText('Announcement text'), {
      target: {
        value: 'Acme Corp is hiring Software Engineers. Min CGPA 7.5.',
      },
    });
    fireEvent.click(screen.getByRole('button', { name: /Analyze Announcement/i }));

    expect(await screen.findByRole('alert')).toHaveTextContent(
      /AI provider request failed/i
    );
  });
});
