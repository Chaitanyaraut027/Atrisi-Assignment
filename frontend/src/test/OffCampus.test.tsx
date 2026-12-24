import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { OffCampusPage } from '../features/offcampus/pages/OffCampusPage';

function renderOffCampusPage() {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });

  return render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter>
        <OffCampusPage />
      </MemoryRouter>
    </QueryClientProvider>
  );
}

const MOCK_OPP = {
  _id: '507f1f77bcf86cd799439022',
  companyName: 'CloudScale Inc',
  jobTitle: 'Backend Engineer',
  location: 'Remote',
  employmentType: 'full-time',
  experienceRequirement: '0-2 years',
  educationRequirement: 'B.Tech',
  requiredSkills: ['Node.js', 'PostgreSQL'],
  preferredSkills: ['Docker'],
  responsibilities: ['Build APIs'],
  softSkills: [],
  applicationDeadline: null,
  applicationInstructions: null,
  missingInformation: [],
};

describe('Feature 5: Off-Campus Career Intelligence Frontend', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it('1. Validates empty job description submission', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        ok: true,
        json: async () => ({ success: true, data: { items: [] } }),
      })
    );

    renderOffCampusPage();
    fireEvent.click(
      screen.getByRole('button', { name: /Analyze Job Description/i })
    );
    expect(await screen.findByRole('alert')).toHaveTextContent(
      /paste at least 20 characters/i
    );
  });

  it('2. Analyzes pasted JD and renders compatibility, resume, and guidance panels', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockImplementation(async (url: string) => {
        if (url.includes('/api/offcampus?')) {
          return { ok: true, json: async () => ({ success: true, data: { items: [] } }) };
        }
        if (url.includes('/api/offcampus/analyze-text')) {
          return {
            ok: true,
            json: async () => ({
              success: true,
              data: { opportunity: MOCK_OPP, sourceType: 'text' },
            }),
          };
        }
        if (url.includes('/match')) {
          return {
            ok: true,
            json: async () => ({
              success: true,
              data: {
                compatibility: {
                  compatibilityScore: 85,
                  status: 'HIGH_MATCH',
                  eligibilityStatus: 'ELIGIBLE',
                  factors: {
                    requiredSkillMatch: 100,
                    preferredSkillMatch: 0,
                    educationCompatibility: 100,
                    experienceCompatibility: 50,
                    roleRelevance: 100,
                  },
                  explanation: 'Strong alignment with Node.js.',
                },
                skillAnalysis: {
                  strongMatches: [],
                  relatedMatches: [],
                  missingRequiredSkills: ['PostgreSQL'],
                  missingPreferredSkills: [],
                  matchingMethod: 'semantic-embeddings',
                },
              },
            }),
          };
        }
        return { ok: false, status: 404, json: async () => ({}) };
      })
    );

    renderOffCampusPage();
    fireEvent.change(screen.getByLabelText('Job description text'), {
      target: {
        value: 'CloudScale Inc is hiring a Backend Engineer with Node.js and PostgreSQL.',
      },
    });
    fireEvent.click(
      screen.getByRole('button', { name: /Analyze Job Description/i })
    );

    await waitFor(() => {
      expect(screen.getByText('CloudScale Inc')).toBeInTheDocument();
      expect(screen.getByText('Your Job Compatibility')).toBeInTheDocument();
      expect(screen.getByText('Resume Analysis')).toBeInTheDocument();
      expect(
        screen.getByText('Application & Interview Guidance')
      ).toBeInTheDocument();
    });

    fireEvent.click(
      screen.getByRole('button', { name: /Check Compatibility/i })
    );

    await waitFor(() => {
      expect(screen.getByText('HIGH_MATCH')).toBeInTheDocument();
      expect(screen.getByText('Score: 85/100')).toBeInTheDocument();
    });
  });
});
