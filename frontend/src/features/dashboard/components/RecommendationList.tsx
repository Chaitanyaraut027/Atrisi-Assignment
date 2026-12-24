import { Compass } from 'lucide-react';
import { Badge } from '../../../components/ui/Badge';
import { Card } from '../../../components/ui/Card';
import type { RecommendationItem } from '../types/dashboard.types';

interface RecommendationListProps {
  recommendations: RecommendationItem[];
  personalized: boolean;
}

export function RecommendationList({
  recommendations,
  personalized,
}: RecommendationListProps) {
  return (
    <Card className="p-6">
      <div className="mb-4 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Compass className="h-5 w-5 text-indigo-600" />
          <div>
            <h3 className="text-base font-semibold text-slate-900">
              Recommended for you
            </h3>
            <p className="text-xs text-slate-500">
              {personalized
                ? 'Opportunities ranked using your profile, skills, and role relevance.'
                : 'Showing general opportunities. Complete your profile in Eligibility Checker for personalized ranking.'}
            </p>
          </div>
        </div>
      </div>

      {recommendations.length > 0 ? (
        <div className="divide-y divide-slate-100">
          {recommendations.map((rec) => (
            <div
              key={rec.announcement._id}
              className="flex flex-col justify-between gap-2 py-3 sm:flex-row sm:items-center"
            >
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-sm font-medium text-slate-900">
                    {rec.announcement.companyName || 'Unknown Company'} —{' '}
                    {rec.announcement.jobRole || 'Role'}
                  </span>
                  {rec.eligibilityWarning && (
                    <Badge variant="danger">Not Eligible</Badge>
                  )}
                </div>
                <p className="mt-0.5 text-xs text-slate-600">
                  {rec.explanation}
                </p>
              </div>
              {rec.relevanceScore !== null && (
                <Badge variant="primary">
                  Relevance: {rec.relevanceScore}/100
                </Badge>
              )}
            </div>
          ))}
        </div>
      ) : (
        <p className="text-sm text-slate-500">No recommendations available yet.</p>
      )}
    </Card>
  );
}
