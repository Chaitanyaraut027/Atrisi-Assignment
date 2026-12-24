import { AlertCircle, Loader2, Sparkles } from 'lucide-react';
import { useState } from 'react';
import { Button } from '../../../components/ui/Button';
import { Card } from '../../../components/ui/Card';
import { AnnouncementSelector } from '../../eligibility/components/AnnouncementSelector';
import { SkillsInput } from '../../eligibility/components/SkillsInput';
import type { AnnouncementSummary } from '../../eligibility/types/eligibility.types';
import { LearningResourcesPanel } from '../components/LearningResourcesPanel';
import { PracticeQuestionsPanel } from '../components/PracticeQuestionsPanel';
import { PreparationRoadmap } from '../components/PreparationRoadmap';
import { useGeneratePreparation } from '../hooks/usePreparation';

export function PreparationWorkspacePage() {
  const [selectedAnnouncement, setSelectedAnnouncement] =
    useState<AnnouncementSummary | null>(null);
  const [skills, setSkills] = useState<string[]>([]);
  const [durationDays, setDurationDays] = useState<string>('14');
  const [validationError, setValidationError] = useState<string | null>(null);

  const mutation = useGeneratePreparation();

  const handleGenerate = (e: React.FormEvent) => {
    e.preventDefault();
    setValidationError(null);

    if (!selectedAnnouncement) {
      setValidationError('Please select a placement announcement first.');
      return;
    }

    const parsedDays = durationDays.trim() ? Number(durationDays) : undefined;
    if (
      parsedDays !== undefined &&
      (Number.isNaN(parsedDays) || parsedDays < 1 || parsedDays > 180)
    ) {
      setValidationError('Preparation duration must be between 1 and 180 days.');
      return;
    }

    mutation.mutate({
      announcementId: selectedAnnouncement._id,
      studentProfile: { skills },
      preparationDurationDays: parsedDays,
    });
  };

  const errorMessage = validationError || mutation.error?.message || null;

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-semibold tracking-tight text-slate-900">
          Preparation Workspace
        </h2>
        <p className="mt-1 text-sm text-slate-600">
          Prepare smarter with personalized learning plans, skill insights, and
          interview practice.
        </p>
      </div>

      <form onSubmit={handleGenerate} className="space-y-6">
        <AnnouncementSelector
          selectedId={selectedAnnouncement?._id || null}
          onSelect={(ann) => {
            setSelectedAnnouncement(ann);
            setValidationError(null);
          }}
        />

        <Card className="p-6">
          <h3 className="mb-4 text-base font-semibold text-slate-900">
            2. Preparation Preferences
          </h3>
          <div className="grid gap-4 sm:grid-cols-2">
            <SkillsInput skills={skills} onChange={setSkills} />

            <div>
              <label
                htmlFor="prep-duration"
                className="block text-xs font-medium text-slate-700"
              >
                Available Preparation Days (Optional)
              </label>
              <input
                id="prep-duration"
                type="number"
                min={1}
                max={180}
                value={durationDays}
                onChange={(e) => setDurationDays(e.target.value)}
                placeholder="e.g., 14"
                className="mt-2 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
              />
            </div>
          </div>
        </Card>

        {errorMessage && (
          <div
            role="alert"
            className="flex items-center gap-2 rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700"
          >
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>{errorMessage}</span>
          </div>
        )}

        <div className="flex justify-end">
          <Button type="submit" disabled={mutation.isPending}>
            {mutation.isPending ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                <span>Generating Preparation Plan...</span>
              </>
            ) : (
              <>
                <Sparkles className="h-4 w-4" />
                <span>Generate My Preparation Plan</span>
              </>
            )}
          </Button>
        </div>
      </form>

      {mutation.isSuccess && mutation.data?.data && (
        <div className="space-y-6 border-t border-slate-200 pt-6">
          <PreparationRoadmap
            prioritizedTopics={mutation.data.data.prioritizedTopics}
            tasks={mutation.data.data.preparationPlan}
          />
          <LearningResourcesPanel resources={mutation.data.data.resources} />
        </div>
      )}

      {selectedAnnouncement && (
        <PracticeQuestionsPanel announcementId={selectedAnnouncement._id} />
      )}
    </div>
  );
}
