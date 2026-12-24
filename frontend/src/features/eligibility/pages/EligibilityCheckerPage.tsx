import { AlertCircle, Loader2, RotateCcw } from 'lucide-react';
import { useState } from 'react';
import { Button } from '../../../components/ui/Button';
import { AnnouncementSelector } from '../components/AnnouncementSelector';
import { EligibilityCriteriaList } from '../components/EligibilityCriteriaList';
import { EligibilityExplanation } from '../components/EligibilityExplanation';
import { EligibilityStatusCard } from '../components/EligibilityStatusCard';
import { SkillMatchAnalysis } from '../components/SkillMatchAnalysis';
import { StudentProfileForm } from '../components/StudentProfileForm';
import { useCheckEligibility } from '../hooks/useEligibility';
import type {
  AnnouncementSummary,
  StudentProfileInput,
} from '../types/eligibility.types';

const INITIAL_PROFILE: StudentProfileInput = {
  branch: '',
  tenthPercentage: null,
  twelfthPercentage: null,
  cgpa: null,
  cgpaScale: 10,
  activeBacklogs: null,
  skills: [],
};

export function EligibilityCheckerPage() {
  const [selectedAnnouncement, setSelectedAnnouncement] =
    useState<AnnouncementSummary | null>(null);
  const [profile, setProfile] = useState<StudentProfileInput>(INITIAL_PROFILE);
  const [validationError, setValidationError] = useState<string | null>(null);

  const mutation = useCheckEligibility();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setValidationError(null);

    if (!selectedAnnouncement) {
      setValidationError('Please select a placement announcement first.');
      return;
    }

    if (
      profile.tenthPercentage !== null &&
      profile.tenthPercentage !== undefined &&
      (profile.tenthPercentage < 0 || profile.tenthPercentage > 100)
    ) {
      setValidationError('10th percentage must be between 0 and 100.');
      return;
    }

    if (
      profile.twelfthPercentage !== null &&
      profile.twelfthPercentage !== undefined &&
      (profile.twelfthPercentage < 0 || profile.twelfthPercentage > 100)
    ) {
      setValidationError('12th percentage must be between 0 and 100.');
      return;
    }

    if (
      profile.activeBacklogs !== null &&
      profile.activeBacklogs !== undefined &&
      profile.activeBacklogs < 0
    ) {
      setValidationError('Active backlogs cannot be negative.');
      return;
    }

    const cleanProfile: StudentProfileInput = {
      ...profile,
      branch: profile.branch?.trim() || undefined,
    };

    mutation.mutate({
      announcementId: selectedAnnouncement._id,
      studentProfile: cleanProfile,
    });
  };

  const errorMessage = validationError || mutation.error?.message || null;

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-semibold tracking-tight text-slate-900">
          Smart Eligibility Checker
        </h2>
        <p className="mt-1 text-sm text-slate-600">
          Know where you stand before applying. Check your academic eligibility
          and identify skill gaps.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <AnnouncementSelector
          selectedId={selectedAnnouncement?._id || null}
          onSelect={(ann) => {
            setSelectedAnnouncement(ann);
            setValidationError(null);
          }}
        />

        <StudentProfileForm profile={profile} onChange={setProfile} />

        {errorMessage && (
          <div
            role="alert"
            className="flex items-center gap-2 rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700"
          >
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>{errorMessage}</span>
          </div>
        )}

        <div className="flex flex-wrap items-center justify-end gap-3">
          {mutation.isSuccess && (
            <Button
              variant="secondary"
              onClick={() => mutation.reset()}
              disabled={mutation.isPending}
            >
              <RotateCcw className="h-4 w-4" />
              <span>Clear Result</span>
            </Button>
          )}
          <Button type="submit" disabled={mutation.isPending}>
            {mutation.isPending ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                <span>Checking Eligibility...</span>
              </>
            ) : (
              <span>Check My Eligibility</span>
            )}
          </Button>
        </div>
      </form>

      {mutation.isSuccess && mutation.data?.data && (
        <div className="space-y-6 border-t border-slate-200 pt-6">
          <EligibilityStatusCard
            status={mutation.data.data.eligibility.status}
            passedCount={mutation.data.data.eligibility.passedCount}
            failedCount={mutation.data.data.eligibility.failedCount}
            unknownCount={mutation.data.data.eligibility.unknownCount}
          />

          <EligibilityCriteriaList
            criteriaResults={mutation.data.data.eligibility.criteriaResults}
          />

          <SkillMatchAnalysis
            skillAnalysis={mutation.data.data.skillAnalysis}
            tfidfSkillAnalysis={mutation.data.data.tfidfSkillAnalysis}
          />

          <EligibilityExplanation explanation={mutation.data.data.explanation} />
        </div>
      )}
    </div>
  );
}
