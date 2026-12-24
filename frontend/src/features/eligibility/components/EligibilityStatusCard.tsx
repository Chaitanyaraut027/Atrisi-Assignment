import { AlertTriangle, CheckCircle2, XCircle } from 'lucide-react';
import { Card } from '../../../components/ui/Card';
import type { EligibilityStatus } from '../types/eligibility.types';

interface EligibilityStatusCardProps {
  status: EligibilityStatus;
  passedCount: number;
  failedCount: number;
  unknownCount: number;
}

const STATUS_CONFIG: Record<
  EligibilityStatus,
  {
    title: string;
    subtitle: string;
    bg: string;
    border: string;
    text: string;
    Icon: typeof CheckCircle2;
  }
> = {
  ELIGIBLE: {
    title: 'Eligible',
    subtitle: 'You meet all known mandatory academic criteria for this role.',
    bg: 'bg-emerald-50',
    border: 'border-emerald-200',
    text: 'text-emerald-800',
    Icon: CheckCircle2,
  },
  NOT_ELIGIBLE: {
    title: 'Not Eligible',
    subtitle: 'One or more mandatory academic criteria were not satisfied.',
    bg: 'bg-rose-50',
    border: 'border-rose-200',
    text: 'text-rose-800',
    Icon: XCircle,
  },
  NEEDS_MORE_INFORMATION: {
    title: 'Needs More Information',
    subtitle:
      'No mandatory criterion failed, but some required details are missing.',
    bg: 'bg-amber-50',
    border: 'border-amber-200',
    text: 'text-amber-800',
    Icon: AlertTriangle,
  },
};

export function EligibilityStatusCard({
  status,
  passedCount,
  failedCount,
  unknownCount,
}: EligibilityStatusCardProps) {
  const cfg = STATUS_CONFIG[status];
  const Icon = cfg.Icon;

  return (
    <Card className={`p-6 ${cfg.bg} ${cfg.border}`}>
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div className="flex items-start gap-3">
          <Icon className={`mt-0.5 h-6 w-6 shrink-0 ${cfg.text}`} />
          <div>
            <h3 className={`text-lg font-semibold ${cfg.text}`}>{cfg.title}</h3>
            <p className={`mt-0.5 text-sm ${cfg.text}`}>{cfg.subtitle}</p>
          </div>
        </div>

        <div className="flex items-center gap-4 text-xs font-medium text-slate-700">
          <span>Passed: {passedCount}</span>
          <span>Failed: {failedCount}</span>
          <span>Unknown: {unknownCount}</span>
        </div>
      </div>
    </Card>
  );
}
