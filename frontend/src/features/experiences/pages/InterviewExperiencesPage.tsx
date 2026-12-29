import { AlertCircle, Building2, Loader2, MessageSquarePlus, Search, User } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Badge } from '../../../components/ui/Badge';
import { Button } from '../../../components/ui/Button';
import { Card } from '../../../components/ui/Card';
import { useAuth } from '../../auth/context/AuthContext';
import { useCreateExperience, useExperiences } from '../hooks/useExperiences';
import type { CreateExperienceInput } from '../types/experience.types';

export function InterviewExperiencesPage() {
  const { user } = useAuth();
  const [companySearch, setCompanySearch] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState<CreateExperienceInput>({
    companyName: '',
    jobRole: '',
    difficulty: 'MEDIUM',
    outcome: 'SELECTED',
    experience: '',
    tips: '',
  });
  const [formError, setFormError] = useState<string | null>(null);

  const { data: experiences = [], isLoading } = useExperiences(companySearch);
  const createMutation = useCreateExperience();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    if (!form.companyName.trim() || !form.jobRole.trim()) {
      setFormError('Company name and job role are required.');
      return;
    }
    if (form.experience.trim().length < 20) {
      setFormError('Please share at least 20 characters about your experience.');
      return;
    }

    createMutation.mutate(form, {
      onSuccess: () => {
        setForm({
          companyName: '',
          jobRole: '',
          difficulty: 'MEDIUM',
          outcome: 'SELECTED',
          experience: '',
          tips: '',
        });
        setShowForm(false);
      },
      onError: (err) => {
        setFormError(err instanceof Error ? err.message : 'Failed to submit.');
      },
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-2xl font-semibold tracking-tight text-slate-900">
            Interview Experiences
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            Learn from peers&apos; real interview rounds, questions, and tips.
          </p>
        </div>

        {user ? (
          <Button onClick={() => setShowForm((s) => !s)}>
            <MessageSquarePlus className="h-4 w-4" />
            <span>{showForm ? 'Cancel' : 'Share Your Experience'}</span>
          </Button>
        ) : (
          <Link to="/login">
            <Button variant="secondary">Sign in to Share Experience</Button>
          </Link>
        )}
      </div>

      {showForm && user && (
        <Card className="p-6">
          <h3 className="mb-4 text-base font-semibold text-slate-900">
            Share Interview Experience
          </h3>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <input
                type="text"
                placeholder="Company Name (e.g., Acme Corp)"
                value={form.companyName}
                onChange={(e) => setForm({ ...form, companyName: e.target.value })}
                className="rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
              />
              <input
                type="text"
                placeholder="Job Role (e.g., SDE Intern)"
                value={form.jobRole}
                onChange={(e) => setForm({ ...form, jobRole: e.target.value })}
                className="rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
              />
              <select
                value={form.difficulty}
                onChange={(e) =>
                  setForm({
                    ...form,
                    difficulty: e.target.value as CreateExperienceInput['difficulty'],
                  })
                }
                className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
              >
                <option value="EASY">Easy</option>
                <option value="MEDIUM">Medium</option>
                <option value="HARD">Hard</option>
              </select>
              <select
                value={form.outcome}
                onChange={(e) =>
                  setForm({
                    ...form,
                    outcome: e.target.value as CreateExperienceInput['outcome'],
                  })
                }
                className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
              >
                <option value="SELECTED">Selected</option>
                <option value="IN_PROGRESS">In Progress</option>
                <option value="REJECTED">Not Selected</option>
              </select>
            </div>

            <textarea
              rows={4}
              placeholder="Describe the interview rounds, questions asked, and overall process..."
              value={form.experience}
              onChange={(e) => setForm({ ...form, experience: e.target.value })}
              className="w-full rounded-lg border border-slate-300 p-3 text-sm focus:border-indigo-500 focus:outline-none"
            />
            <input
              type="text"
              placeholder="Preparation tips for juniors (optional)"
              value={form.tips || ''}
              onChange={(e) => setForm({ ...form, tips: e.target.value })}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
            />

            {formError && (
              <div
                role="alert"
                className="flex items-center gap-2 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-700"
              >
                <AlertCircle className="h-4 w-4 shrink-0" />
                <span>{formError}</span>
              </div>
            )}

            <Button type="submit" disabled={createMutation.isPending}>
              {createMutation.isPending ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>Publishing...</span>
                </>
              ) : (
                <span>Publish Experience</span>
              )}
            </Button>
          </form>
        </Card>
      )}

      {/* Search by Company */}
      <div className="relative max-w-md">
        <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
        <input
          type="text"
          value={companySearch}
          onChange={(e) => setCompanySearch(e.target.value)}
          placeholder="Search experiences by company name..."
          aria-label="Search experiences by company"
          className="w-full rounded-lg border border-slate-300 bg-white py-2 pl-9 pr-3 text-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
        />
      </div>

      {isLoading ? (
        <div className="space-y-3">
          {[1, 2].map((n) => (
            <div
              key={n}
              className="h-32 animate-pulse rounded-xl border border-slate-200 bg-slate-100"
            />
          ))}
        </div>
      ) : experiences.length === 0 ? (
        <Card className="p-8 text-center text-sm text-slate-500">
          No interview experiences found. Be the first to share one!
        </Card>
      ) : (
        <div className="space-y-4">
          {experiences.map((exp) => (
            <Card key={exp._id} className="p-6">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <div className="flex items-center gap-2 text-base font-semibold text-slate-900">
                    <Building2 className="h-4 w-4 text-indigo-600" />
                    <span>{exp.companyName}</span>
                  </div>
                  <p className="mt-0.5 text-sm font-medium text-slate-700">
                    {exp.jobRole}
                  </p>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  <Badge
                    variant={
                      exp.outcome === 'SELECTED'
                        ? 'success'
                        : exp.outcome === 'REJECTED'
                          ? 'danger'
                          : 'warning'
                    }
                  >
                    {exp.outcome}
                  </Badge>
                  <Badge variant="neutral">{exp.difficulty}</Badge>
                </div>
              </div>

              <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-slate-700">
                {exp.experience}
              </p>

              {exp.tips && (
                <div className="mt-3 rounded-lg bg-slate-50 p-3 text-xs text-slate-700">
                  <span className="font-semibold">Tips: </span>
                  {exp.tips}
                </div>
              )}

              <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-slate-100 pt-3 text-xs text-slate-500">
                <User className="h-3.5 w-3.5" />
                <span>
                  Posted by{' '}
                  <strong className="text-slate-700">
                    {exp.userId?.name || 'Student'}
                  </strong>
                  {exp.userId?.branch ? ` • ${exp.userId.branch}` : ''}
                  {exp.userId?.college ? ` • ${exp.userId.college}` : ''}
                  {exp.userId?.graduationYear
                    ? ` (Class of ${exp.userId.graduationYear})`
                    : ''}
                </span>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
