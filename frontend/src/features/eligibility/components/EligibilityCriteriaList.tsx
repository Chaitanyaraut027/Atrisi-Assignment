import { CheckCircle2, HelpCircle, XCircle } from 'lucide-react';
import { Card } from '../../../components/ui/Card';
import type { CriterionResult } from '../types/eligibility.types';

interface EligibilityCriteriaListProps {
  criteriaResults: CriterionResult[];
}

function formatVal(val: string | number | string[] | null | undefined): string {
  if (val === null || val === undefined) return 'Not specified';
  if (Array.isArray(val)) return val.length ? val.join(', ') : 'Not specified';
  return String(val);
}

export function EligibilityCriteriaList({
  criteriaResults,
}: EligibilityCriteriaListProps) {
  return (
    <Card className="p-6">
      <h3 className="mb-4 text-base font-semibold text-slate-900">
        Academic Criteria Breakdown
      </h3>
      <div className="divide-y divide-slate-100">
        {criteriaResults.map((item) => {
          const Icon =
            item.status === 'PASSED'
              ? CheckCircle2
              : item.status === 'FAILED'
                ? XCircle
                : HelpCircle;
          const iconColor =
            item.status === 'PASSED'
              ? 'text-emerald-600'
              : item.status === 'FAILED'
                ? 'text-rose-600'
                : 'text-amber-600';

          return (
            <div
              key={item.criterion}
              className="flex flex-col justify-between gap-2 py-3 sm:flex-row sm:items-center"
            >
              <div className="flex items-start gap-2.5">
                <Icon className={`mt-0.5 h-4 w-4 shrink-0 ${iconColor}`} />
                <div>
                  <div className="text-sm font-medium text-slate-900">
                    {item.criterion}
                  </div>
                  <p className="text-xs text-slate-600">{item.explanation}</p>
                </div>
              </div>
              <div className="flex shrink-0 items-center gap-4 pl-6 text-xs text-slate-600 sm:pl-0">
                <span>
                  Required: <strong>{formatVal(item.required)}</strong>
                </span>
                <span>
                  Yours: <strong>{formatVal(item.actual)}</strong>
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </Card>
  );
}
