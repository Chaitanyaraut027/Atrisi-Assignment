import type { LucideIcon } from 'lucide-react';
import { Card } from '../../../components/ui/Card';

interface DashboardMetricCardProps {
  label: string;
  value: number | string;
  icon: LucideIcon;
  helperText?: string;
}

export function DashboardMetricCard({
  label,
  value,
  icon: Icon,
  helperText,
}: DashboardMetricCardProps) {
  return (
    <Card className="p-5">
      <div className="flex items-center justify-between">
        <span className="text-xs font-medium text-slate-500">{label}</span>
        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-slate-100 text-slate-600">
          <Icon className="h-4 w-4" />
        </div>
      </div>
      <div className="mt-2 text-2xl font-semibold text-slate-900">{value}</div>
      {helperText && (
        <p className="mt-1 text-xs text-slate-500">{helperText}</p>
      )}
    </Card>
  );
}
