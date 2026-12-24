import { BookOpen } from 'lucide-react';
import { Badge } from '../../../components/ui/Badge';
import { Card } from '../../../components/ui/Card';
import type { LearningResource } from '../types/preparation.types';

interface LearningResourcesPanelProps {
  resources: LearningResource[];
}

export function LearningResourcesPanel({
  resources,
}: LearningResourcesPanelProps) {
  return (
    <Card className="p-6">
      <div className="mb-4 flex items-center gap-2">
        <BookOpen className="h-5 w-5 text-indigo-600" />
        <h3 className="text-base font-semibold text-slate-900">
          Recommended Learning Resources
        </h3>
      </div>

      {resources.length > 0 ? (
        <div className="grid gap-4 sm:grid-cols-2">
          {resources.map((res) => (
            <div
              key={res.topic}
              className="rounded-lg border border-slate-200 p-4"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-sm font-semibold text-slate-900">
                  {res.topic}
                </span>
                <Badge variant="neutral">{res.priorityLevel}</Badge>
              </div>
              <p className="mt-1 text-xs text-slate-600">{res.reason}</p>
              <p className="mt-2 text-xs font-medium text-indigo-700">
                Search: &ldquo;{res.searchQuery}&rdquo;
              </p>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {res.recommendedPlatforms.map((p) => (
                  <Badge key={p} variant="neutral">
                    {p}
                  </Badge>
                ))}
              </div>
            </div>
          ))}
        </div>
      ) : (
        <p className="text-sm text-slate-500">No resources available.</p>
      )}
    </Card>
  );
}
