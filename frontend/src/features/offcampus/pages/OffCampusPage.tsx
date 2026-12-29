import { Building2, ExternalLink, MapPin, RotateCcw } from 'lucide-react';
import { useState } from 'react';
import { Badge } from '../../../components/ui/Badge';
import { Button } from '../../../components/ui/Button';
import { Card } from '../../../components/ui/Card';
import { ApplicationGuidancePanel } from '../components/ApplicationGuidancePanel';
import { CompatibilityPanel } from '../components/CompatibilityPanel';
import { JobAnalyzerForm } from '../components/JobAnalyzerForm';
import { ResumeAnalysisPanel } from '../components/ResumeAnalysisPanel';
import {
  useAnalyzeJobDescription,
  useOffCampusOpportunities,
  usePublicJobs,
} from '../hooks/useOffCampus';
import type { OffCampusOpportunity } from '../types/offcampus.types';

export function OffCampusPage() {
  const [selectedOpportunity, setSelectedOpportunity] =
    useState<OffCampusOpportunity | null>(null);
  const [jobFilters, setJobFilters] = useState({
    search: '',
    company: '',
    location: '',
  });

  const analyzeMutation = useAnalyzeJobDescription();
  const historyQuery = useOffCampusOpportunities();
  const publicJobsQuery = usePublicJobs(jobFilters);

  const handleAnalyze = (
    input: { mode: 'text'; text: string } | { mode: 'file'; file: File }
  ) => {
    analyzeMutation.mutate(input, {
      onSuccess: (res) => {
        setSelectedOpportunity(res.data.opportunity);
      },
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-2xl font-semibold tracking-tight text-slate-900">
            Off-Campus Career Intelligence
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            Explore external opportunities, understand job requirements, and
            prepare for your next career move.
          </p>
        </div>
        {selectedOpportunity && (
          <Button
            variant="secondary"
            onClick={() => {
              setSelectedOpportunity(null);
              analyzeMutation.reset();
            }}
          >
            <RotateCcw className="h-4 w-4" />
            <span>Analyze Another Job</span>
          </Button>
        )}
      </div>

      {!selectedOpportunity ? (
        <div className="space-y-8">
          <JobAnalyzerForm
            onAnalyze={handleAnalyze}
            isPending={analyzeMutation.isPending}
            apiError={analyzeMutation.error?.message || null}
          />

          {/* Live Public Off-Campus Jobs */}
          <section className="space-y-4">
            <h3 className="text-sm font-semibold uppercase tracking-wider text-slate-500">
              Live Public Off-Campus Jobs
            </h3>
            <div className="grid gap-3 sm:grid-cols-3">
              <input
                type="text"
                placeholder="Filter by role or skill..."
                value={jobFilters.search}
                onChange={(e) =>
                  setJobFilters((f) => ({ ...f, search: e.target.value }))
                }
                className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
              />
              <input
                type="text"
                placeholder="Filter by company..."
                value={jobFilters.company}
                onChange={(e) =>
                  setJobFilters((f) => ({ ...f, company: e.target.value }))
                }
                className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
              />
              <input
                type="text"
                placeholder="Filter by location..."
                value={jobFilters.location}
                onChange={(e) =>
                  setJobFilters((f) => ({ ...f, location: e.target.value }))
                }
                className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
              />
            </div>

            {publicJobsQuery.isLoading ? (
              <div className="grid gap-3 sm:grid-cols-2">
                {[1, 2].map((n) => (
                  <div
                    key={n}
                    className="h-28 animate-pulse rounded-xl border border-slate-200 bg-slate-100"
                  />
                ))}
              </div>
            ) : publicJobsQuery.data && publicJobsQuery.data.length > 0 ? (
              <div className="grid gap-3 sm:grid-cols-2">
                {publicJobsQuery.data.map((job) => (
                  <Card key={job.slug} className="flex flex-col justify-between p-4">
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <h4 className="font-semibold text-slate-900">
                            {job.jobTitle}
                          </h4>
                          <p className="text-xs text-slate-600">
                            {job.companyName} • {job.location}
                          </p>
                        </div>
                        {job.remote && <Badge variant="success">Remote</Badge>}
                      </div>
                      {job.tags.length > 0 && (
                        <div className="mt-2 flex flex-wrap gap-1">
                          {job.tags.map((tag) => (
                            <Badge key={tag} variant="neutral">
                              {tag}
                            </Badge>
                          ))}
                        </div>
                      )}
                    </div>
                    <div className="mt-4 border-t border-slate-100 pt-3">
                      <a
                        href={job.applyUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 text-xs font-medium text-indigo-600 hover:text-indigo-700"
                      >
                        <span>Apply on Company Site</span>
                        <ExternalLink className="h-3.5 w-3.5" />
                      </a>
                    </div>
                  </Card>
                ))}
              </div>
            ) : (
              <Card className="p-6 text-center text-sm text-slate-500">
                No public jobs match your current filters.
              </Card>
            )}
          </section>

          {historyQuery.data && historyQuery.data.length > 0 && (
            <section className="space-y-3">
              <h3 className="text-sm font-semibold uppercase tracking-wider text-slate-500">
                Previously Analyzed Opportunities
              </h3>
              <div className="grid gap-3 sm:grid-cols-2">
                {historyQuery.data.map((opp, idx) => (
                  <button
                    key={opp._id || idx}
                    type="button"
                    onClick={() => setSelectedOpportunity(opp)}
                    className="rounded-xl border border-slate-200 bg-white p-4 text-left transition-colors hover:border-indigo-300"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-semibold text-slate-900">
                        {opp.companyName || 'Unknown Company'}
                      </span>
                      <Badge variant="neutral">{opp.employmentType}</Badge>
                    </div>
                    <p className="mt-1 text-sm text-slate-600">
                      {opp.jobTitle || 'Role not specified'}
                    </p>
                  </button>
                ))}
              </div>
            </section>
          )}
        </div>
      ) : (
        <div className="space-y-6">
          <Card className="p-6">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <div className="flex items-center gap-2 text-lg font-semibold text-slate-900">
                  <Building2 className="h-5 w-5 text-indigo-600" />
                  <span>{selectedOpportunity.companyName || 'Unknown Company'}</span>
                </div>
                <p className="mt-1 text-base font-medium text-slate-700">
                  {selectedOpportunity.jobTitle || 'Role not specified'}
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                <Badge variant="primary">
                  {selectedOpportunity.employmentType}
                </Badge>
                {selectedOpportunity.location && (
                  <Badge variant="neutral" className="gap-1">
                    <MapPin className="h-3 w-3" />
                    {selectedOpportunity.location}
                  </Badge>
                )}
              </div>
            </div>

            {selectedOpportunity.requiredSkills.length > 0 && (
              <div className="mt-4">
                <h4 className="text-xs font-semibold uppercase text-slate-500">
                  Required Skills
                </h4>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {selectedOpportunity.requiredSkills.map((s) => (
                    <Badge key={s} variant="neutral">
                      {s}
                    </Badge>
                  ))}
                </div>
              </div>
            )}
          </Card>

          {selectedOpportunity._id && (
            <>
              <CompatibilityPanel opportunityId={selectedOpportunity._id} />
              <ResumeAnalysisPanel opportunityId={selectedOpportunity._id} />
              <ApplicationGuidancePanel opportunityId={selectedOpportunity._id} />
            </>
          )}
        </div>
      )}
    </div>
  );
}
