import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { EligibilityCheckerPage } from '../features/eligibility/pages/EligibilityCheckerPage';

function renderEligibilityPage() {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });

  return render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter>
        <EligibilityCheckerPage />
      </MemoryRouter>
    </QueryClientProvider>
  );
}

const MOCK_ANNOUNCEMENTS = [
  {
    _id: '507f1f77bcf86cd799439011',
    companyName: 'Acme Corp',
    jobRole: 'Software Engineer',
    jobType: 'campus',
    applicationDeadline: '2026-04-15',
    eligibility: { minCGPA: 7.0, allowedBranches: ['CS', 'IT'] },
  },
];

describe('Feature 2: Smart Eligibility Checker Frontend', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it('1. Loads announcements and requires selection before checking eligibility', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        ok: true,
        json: async () => ({
          success: true,
          data: { items: MOCK_ANNOUNCEMENTS },
        }),
      })
    );

    renderEligibilityPage();
    expect(await screen.findByText('Acme Corp')).toBeInTheDocument();

    fireEvent.click(
      screen.getByRole('button', { name: /Check My Eligibility/i })
    );
    expect(await screen.findByRole('alert')).toHaveTextContent(
      /select a placement announcement/i
    );
  });

  it('2. Supports adding and removing skills', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        ok: true,
        json: async () => ({ success: true, data: { items: [] } }),
      })
    );

    renderEligibilityPage();
    const skillInput = screen.getByLabelText('Technical Skills');
    fireEvent.change(skillInput, { target: { value: 'TypeScript' } });
    fireEvent.click(screen.getByRole('button', { name: /Add skill/i }));

    expect(screen.getByText('TypeScript')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Remove TypeScript/i }));
    expect(screen.queryByText('TypeScript')).not.toBeInTheDocument();
  });

  it('3. Displays ELIGIBLE result, criteria breakdown, skill match, and fallback TF-IDF message', async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          success: true,
          data: { items: MOCK_ANNOUNCEMENTS },
        }),
      })
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          success: true,
          data: {
            eligibility: {
              status: 'ELIGIBLE',
              passedCount: 1,
              failedCount: 0,
              unknownCount: 0,
              criteriaResults: [
                {
                  criterion: 'Minimum CGPA',
                  required: 7.0,
                  actual: 8.7,
                  status: 'PASSED',
                  explanation: 'Your CGPA meets the required minimum.',
                },
              ],
            },
            skillAnalysis: {
              matchingSkills: [
                {
                  requiredSkill: 'React',
                  matchedStudentSkill: 'React',
                  similarity: 1,
                },
              ],
              potentialMatches: [],
              missingSkills: ['SQL'],
              matchingMethod: 'semantic-embeddings',
            },
            tfidfSkillAnalysis: null,
            explanation: 'You are eligible for Acme Corp.',
          },
        }),
      });

    vi.stubGlobal('fetch', fetchMock);

    renderEligibilityPage();
    const card = await screen.findByText('Acme Corp');
    fireEvent.click(card);

    fireEvent.change(screen.getByLabelText('Current CGPA'), {
      target: { value: '8.7' },
    });

    fireEvent.click(
      screen.getByRole('button', { name: /Check My Eligibility/i })
    );

    await waitFor(() => {
      expect(screen.getByText('Eligible')).toBeInTheDocument();
      expect(screen.getByText('Minimum CGPA')).toBeInTheDocument();
      expect(screen.getByText('React (100%)')).toBeInTheDocument();
      expect(screen.getByText('SQL')).toBeInTheDocument();
      expect(
        screen.getByText(/Additional TF-IDF skill analysis is temporarily unavailable/i)
      ).toBeInTheDocument();
      expect(
        screen.getByText('You are eligible for Acme Corp.')
      ).toBeInTheDocument();
    });
  });

  it('4. Displays NOT_ELIGIBLE status when mandatory criteria fail', async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          success: true,
          data: { items: MOCK_ANNOUNCEMENTS },
        }),
      })
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          success: true,
          data: {
            eligibility: {
              status: 'NOT_ELIGIBLE',
              passedCount: 0,
              failedCount: 1,
              unknownCount: 0,
              criteriaResults: [
                {
                  criterion: 'Minimum CGPA',
                  required: 7.0,
                  actual: 5.5,
                  status: 'FAILED',
                  explanation: 'Your CGPA is below 7.0.',
                },
              ],
            },
            skillAnalysis: {
              matchingSkills: [],
              potentialMatches: [],
              missingSkills: [],
              matchingMethod: 'none-required',
            },
            tfidfSkillAnalysis: null,
            explanation: 'You do not meet the CGPA cutoff.',
          },
        }),
      });

    vi.stubGlobal('fetch', fetchMock);

    renderEligibilityPage();
    fireEvent.click(await screen.findByText('Acme Corp'));
    fireEvent.click(
      screen.getByRole('button', { name: /Check My Eligibility/i })
    );

    expect(await screen.findByText('Not Eligible')).toBeInTheDocument();
  });
});
