import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { PreparationWorkspacePage } from '../features/preparation/pages/PreparationWorkspacePage';

function renderPreparationPage() {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });

  return render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter>
        <PreparationWorkspacePage />
      </MemoryRouter>
    </QueryClientProvider>
  );
}

const MOCK_ANNOUNCEMENTS = [
  {
    _id: '507f1f77bcf86cd799439011',
    companyName: 'Acme Corp',
    jobRole: 'Full Stack Developer',
    jobType: 'campus',
    applicationDeadline: '2026-04-15',
  },
];

describe('Feature 3: Preparation Workspace Frontend', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it('1. Requires announcement selection before generating plan', async () => {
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

    renderPreparationPage();
    expect(await screen.findByText('Acme Corp')).toBeInTheDocument();

    fireEvent.click(
      screen.getByRole('button', { name: /Generate My Preparation Plan/i })
    );
    expect(await screen.findByRole('alert')).toHaveTextContent(
      /select a placement announcement/i
    );
  });

  it('2. Generates preparation roadmap, resources, and allows local checkbox toggle', async () => {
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
            company: 'Acme Corp',
            role: 'Full Stack Developer',
            recruitmentRounds: [],
            skillAnalysis: {
              matchedSkills: [],
              relatedSkills: [],
              missingSkills: ['SQL'],
              matchingMethod: 'semantic-embeddings',
            },
            prioritizedTopics: [
              {
                topic: 'SQL',
                category: 'Database',
                priorityScore: 88,
                priorityLevel: 'HIGH',
                reason: 'Missing required skill.',
                relatedRound: 'Technical Interview',
                estimatedPrepTime: '4-6 hours',
                relatedSkillGap: 'SQL',
              },
            ],
            preparationPlan: [
              {
                taskTitle: 'Master SQL Joins',
                description: 'Practice INNER and LEFT joins.',
                category: 'Database',
                priority: 'HIGH',
                estimatedDuration: '4 hours',
                relatedSkill: 'SQL',
                relatedRound: 'Technical Interview',
              },
            ],
            resources: [
              {
                topic: 'SQL',
                priorityLevel: 'HIGH',
                searchQuery: 'SQL official documentation and interview guide',
                recommendedPlatforms: ['GeeksforGeeks'],
                reason: 'High priority gap.',
              },
            ],
            generatedAt: '2026-12-23T00:00:00Z',
          },
        }),
      });

    vi.stubGlobal('fetch', fetchMock);

    renderPreparationPage();
    fireEvent.click(await screen.findByText('Acme Corp'));
    fireEvent.click(
      screen.getByRole('button', { name: /Generate My Preparation Plan/i })
    );

    await waitFor(() => {
      expect(screen.getByText('Master SQL Joins')).toBeInTheDocument();
      expect(screen.getByText(/HIGH \(88\/100\)/)).toBeInTheDocument();
      expect(
        screen.getByText(/SQL official documentation and interview guide/i)
      ).toBeInTheDocument();
    });

    const checkbox = screen.getByRole('checkbox');
    expect(checkbox).not.toBeChecked();
    fireEvent.click(checkbox);
    expect(checkbox).toBeChecked();
  });

  it('3. Generates AI practice questions for selected announcement', async () => {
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
            company: 'Acme Corp',
            role: 'Full Stack Developer',
            topic: 'JavaScript',
            difficulty: 'MEDIUM',
            questionType: 'TECHNICAL',
            questions: [
              {
                questionText: 'Explain event loop in JavaScript.',
                questionType: 'TECHNICAL',
                difficulty: 'MEDIUM',
                topic: 'JavaScript',
                relatedRound: 'Technical Interview',
                expectedAnswerPoints: ['Call stack, microtask queue, macrotask queue'],
                hints: [],
              },
            ],
          },
        }),
      });

    vi.stubGlobal('fetch', fetchMock);

    renderPreparationPage();
    fireEvent.click(await screen.findByText('Acme Corp'));

    fireEvent.click(
      screen.getByRole('button', { name: /Generate Questions/i })
    );

    expect(
      await screen.findByText(/Explain event loop in JavaScript/i)
    ).toBeInTheDocument();
  });
});
