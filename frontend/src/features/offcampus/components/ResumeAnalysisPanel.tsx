import { AlertCircle, FileCheck, Loader2 } from 'lucide-react';
import { useState } from 'react';
import { Badge } from '../../../components/ui/Badge';
import { Button } from '../../../components/ui/Button';
import { Card } from '../../../components/ui/Card';
import { useAnalyzeResume } from '../hooks/useOffCampus';

interface ResumeAnalysisPanelProps {
  opportunityId: string;
}

export function ResumeAnalysisPanel({
  opportunityId,
}: ResumeAnalysisPanelProps) {
  const [resumeText, setResumeText] = useState('');
  const [validationError, setValidationError] = useState<string | null>(null);
  const mutation = useAnalyzeResume();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setValidationError(null);
    if (resumeText.trim().length < 30) {
      setValidationError('Please paste at least 30 characters of resume text.');
      return;
    }
    mutation.mutate({ opportunityId, resumeText: resumeText.trim() });
  };

  const error = validationError || mutation.error?.message;

  return (
    <Card className="p-6">
      <div className="mb-3 flex items-center gap-2">
        <FileCheck className="h-5 w-5 text-indigo-600" />
        <h3 className="text-base font-semibold text-slate-900">
          Resume Analysis
        </h3>
      </div>

      <form onSubmit={handleSubmit} className="space-y-3">
        <textarea
          value={resumeText}
          onChange={(e) => setResumeText(e.target.value)}
          rows={5}
          placeholder="Paste your resume text here to compare against the job description..."
          aria-label="Resume text"
          className="w-full rounded-lg border border-slate-300 p-3 text-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
        />

        {error && (
          <div
            role="alert"
            className="flex items-center gap-2 rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700"
          >
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <Button type="submit" disabled={mutation.isPending}>
          {mutation.isPending ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              <span>Analyzing Resume...</span>
            </>
          ) : (
            <span>Analyze Resume</span>
          )}
        </Button>
      </form>

      {mutation.isSuccess && mutation.data?.data && (
        <div className="mt-5 space-y-4 border-t border-slate-100 pt-4">
          <div>
            <h4 className="text-xs font-semibold uppercase text-emerald-700">
              Existing Relevant Skills
            </h4>
            <div className="mt-1.5 flex flex-wrap gap-1.5">
              {mutation.data.data.existingRelevantSkills.map((s) => (
                <Badge key={s} variant="success">
                  {s}
                </Badge>
              ))}
            </div>
          </div>
          <div>
            <h4 className="text-xs font-semibold uppercase text-rose-700">
              Missing Keywords
            </h4>
            <div className="mt-1.5 flex flex-wrap gap-1.5">
              {mutation.data.data.missingKeywords.map((k) => (
                <Badge key={k} variant="danger">
                  {k}
                </Badge>
              ))}
            </div>
          </div>
          <div>
            <h4 className="text-xs font-semibold uppercase text-slate-700">
              Suggested Improvements
            </h4>
            <ul className="mt-1.5 list-disc space-y-1 pl-5 text-sm text-slate-600">
              {mutation.data.data.suggestedImprovements.map((imp, idx) => (
                <li key={idx}>{imp}</li>
              ))}
            </ul>
          </div>
          <p className="text-xs text-slate-500">
            {mutation.data.data.disclaimer}
          </p>
        </div>
      )}
    </Card>
  );
}
