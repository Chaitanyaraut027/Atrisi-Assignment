import { Building2, MapPin, RotateCcw } from 'lucide-react';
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
} from '../hooks/useOffCampus';
import type { OffCampusOpportunity } from '../types/offcampus.types';

export function OffCampusPage() {
  const [selectedOpportunity, setSelectedOpportunity] =
    useState<OffCampusOpportunity | null>(null);

  const analyzeMutation = useAnalyzeJobDescription();
  const historyQuery = useOffCampusOpportunities();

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
