import { CheckSquare, Compass, Loader2 } from 'lucide-react';
import { useState } from 'react';
import { Badge } from '../../../components/ui/Badge';
import { Button } from '../../../components/ui/Button';
import { Card } from '../../../components/ui/Card';
import { useApplicationGuidance } from '../hooks/useOffCampus';

interface ApplicationGuidancePanelProps {
  opportunityId: string;
}

export function ApplicationGuidancePanel({
  opportunityId,
}: ApplicationGuidancePanelProps) {
  const [checked, setChecked] = useState<Record<number, boolean>>({});
  const mutation = useApplicationGuidance();

  return (
    <Card className="p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <Compass className="h-5 w-5 text-indigo-600" />
          <h3 className="text-base font-semibold text-slate-900">
            Application & Interview Guidance
          </h3>
        </div>
        <Button
          variant="secondary"
          disabled={mutation.isPending}
          onClick={() => mutation.mutate(opportunityId)}
        >
          {mutation.isPending ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              <span>Generating...</span>
            </>
          ) : (
            <span>Generate Guidance</span>
          )}
        </Button>
      </div>

      {mutation.isSuccess && mutation.data?.data && (
        <div className="mt-5 space-y-4 border-t border-slate-100 pt-4">
          <div>
            <h4 className="text-xs font-semibold uppercase text-slate-700">
              Technical Topics to Revise
            </h4>
            <div className="mt-1.5 flex flex-wrap gap-1.5">
              {mutation.data.data.technicalTopicsToRevise.map((t) => (
                <Badge key={t} variant="primary">
                  {t}
                </Badge>
              ))}
            </div>
          </div>

          <div>
            <div className="mb-2 flex items-center justify-between">
              <h4 className="flex items-center gap-1.5 text-xs font-semibold uppercase text-slate-700">
                <CheckSquare className="h-3.5 w-3.5" />
                <span>Application Checklist</span>
              </h4>
              <span className="text-xs text-slate-500">
                Local session progress only
              </span>
            </div>
            <div className="space-y-2">
              {mutation.data.data.applicationChecklist.map((item, idx) => (
                <label
                  key={idx}
                  className="flex cursor-pointer items-center gap-2 text-sm text-slate-700"
                >
                  <input
                    type="checkbox"
                    checked={Boolean(checked[idx])}
                    onChange={() =>
                      setChecked((prev) => ({ ...prev, [idx]: !prev[idx] }))
                    }
                    className="h-4 w-4 rounded border-slate-300 text-indigo-600"
                  />
                  <span className={checked[idx] ? 'line-through text-slate-400' : ''}>
                    {item}
                  </span>
                </label>
              ))}
            </div>
          </div>
        </div>
      )}
    </Card>
  );
}
