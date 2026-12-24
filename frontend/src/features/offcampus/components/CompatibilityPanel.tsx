import { AlertCircle, Loader2 } from 'lucide-react';
import { useState } from 'react';
import { Badge } from '../../../components/ui/Badge';
import { Button } from '../../../components/ui/Button';
import { Card } from '../../../components/ui/Card';
import { SkillsInput } from '../../eligibility/components/SkillsInput';
import { useMatchOffCampus } from '../hooks/useOffCampus';

interface CompatibilityPanelProps {
  opportunityId: string;
}

export function CompatibilityPanel({ opportunityId }: CompatibilityPanelProps) {
  const [branch, setBranch] = useState('');
  const [cgpa, setCgpa] = useState('');
  const [skills, setSkills] = useState<string[]>([]);

  const mutation = useMatchOffCampus();

  const handleCheck = (e: React.FormEvent) => {
    e.preventDefault();
    mutation.mutate({
      opportunityId,
      studentProfile: {
        branch: branch.trim() || undefined,
        cgpa: cgpa ? Number(cgpa) : null,
        skills,
      },
    });
  };

  return (
    <Card className="p-6">
      <h3 className="text-base font-semibold text-slate-900">
        Your Job Compatibility
      </h3>
      <p className="mt-1 text-xs text-slate-500">
        Compatibility is an estimate of profile alignment, not probability of
        selection.
      </p>

      <form onSubmit={handleCheck} className="mt-4 space-y-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <input
            type="text"
            value={branch}
            onChange={(e) => setBranch(e.target.value)}
            placeholder="Branch (e.g., CS, IT)"
            aria-label="Compatibility branch"
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
          />
          <input
            type="number"
            min={0}
            max={10}
            step="0.01"
            value={cgpa}
            onChange={(e) => setCgpa(e.target.value)}
            placeholder="CGPA (e.g., 8.5)"
            aria-label="Compatibility CGPA"
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
          />
        </div>

        <SkillsInput skills={skills} onChange={setSkills} />

        <Button type="submit" disabled={mutation.isPending}>
          {mutation.isPending ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              <span>Evaluating Compatibility...</span>
            </>
          ) : (
            <span>Check Compatibility</span>
          )}
        </Button>
      </form>

      {mutation.isError && (
        <div
          role="alert"
          className="mt-4 flex items-center gap-2 rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700"
        >
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{mutation.error?.message}</span>
        </div>
      )}

      {mutation.isSuccess && mutation.data?.data && (
        <div className="mt-5 space-y-4 border-t border-slate-100 pt-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Badge
                variant={
                  mutation.data.data.compatibility.status === 'HIGH_MATCH'
                    ? 'success'
                    : mutation.data.data.compatibility.status === 'NOT_ELIGIBLE'
                      ? 'danger'
                      : 'warning'
                }
              >
                {mutation.data.data.compatibility.status}
              </Badge>
              <span className="text-sm font-semibold text-slate-900">
                Score: {mutation.data.data.compatibility.compatibilityScore}/100
              </span>
            </div>
            <Badge variant="neutral">
              {mutation.data.data.skillAnalysis.matchingMethod}
            </Badge>
          </div>
          <p className="text-sm text-slate-700">
            {mutation.data.data.compatibility.explanation}
          </p>
          {mutation.data.data.skillAnalysis.missingRequiredSkills.length > 0 && (
            <div>
              <span className="text-xs font-semibold text-rose-700">
                Missing Required Skills:
              </span>
              <div className="mt-1.5 flex flex-wrap gap-1.5">
                {mutation.data.data.skillAnalysis.missingRequiredSkills.map(
                  (s) => (
                    <Badge key={s} variant="danger">
                      {s}
                    </Badge>
                  )
                )}
              </div>
            </div>
          )}
        </div>
      )}
    </Card>
  );
}
