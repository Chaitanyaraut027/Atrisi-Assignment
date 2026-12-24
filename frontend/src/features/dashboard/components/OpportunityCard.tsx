import { Building2, Calendar, MapPin, Tag } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Badge } from '../../../components/ui/Badge';
import { Button } from '../../../components/ui/Button';
import { Card } from '../../../components/ui/Card';
import type { DashboardAnnouncement } from '../types/dashboard.types';

interface OpportunityCardProps {
  announcement: DashboardAnnouncement;
  onCategorize?: (id: string) => void;
  isCategorizing?: boolean;
  similarityScore?: number | null;
  matchReason?: string;
}

export function OpportunityCard({
  announcement,
  onCategorize,
  isCategorizing,
  similarityScore,
  matchReason,
}: OpportunityCardProps) {
  return (
    <Card className="flex flex-col justify-between p-5">
      <div>
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div>
            <div className="flex items-center gap-2 text-base font-semibold text-slate-900">
              <Building2 className="h-4 w-4 text-slate-500" />
              <span>{announcement.companyName || 'Unknown Company'}</span>
            </div>
            <p className="mt-0.5 text-sm font-medium text-slate-700">
              {announcement.jobRole || 'Role not specified'}
            </p>
          </div>
          <div className="flex flex-wrap gap-1.5">
            <Badge variant="neutral">
              {announcement.jobType === 'offCampus'
                ? 'Off-Campus'
                : announcement.jobType}
            </Badge>
            {announcement.categorization?.category && (
              <Badge variant="primary">
                {announcement.categorization.category}
              </Badge>
            )}
            {similarityScore !== null && similarityScore !== undefined && (
              <Badge variant="success">
                Match: {Math.round(similarityScore * 100)}%
              </Badge>
            )}
          </div>
        </div>

        {matchReason && (
          <p className="mt-2 text-xs text-indigo-700">{matchReason}</p>
        )}

        <div className="mt-3 flex flex-wrap gap-3 text-xs text-slate-500">
          {announcement.location && (
            <span className="inline-flex items-center gap-1">
              <MapPin className="h-3.5 w-3.5" />
              {announcement.location}
            </span>
          )}
          {announcement.applicationDeadline && (
            <span className="inline-flex items-center gap-1">
              <Calendar className="h-3.5 w-3.5" />
              Deadline: {announcement.applicationDeadline}
            </span>
          )}
          {announcement.eligibility?.minCGPA !== null &&
            announcement.eligibility?.minCGPA !== undefined && (
              <span>Min CGPA: {announcement.eligibility.minCGPA}</span>
            )}
        </div>

        {announcement.requiredSkills?.length > 0 && (
          <div className="mt-3 flex flex-wrap gap-1.5">
            {announcement.requiredSkills.slice(0, 6).map((skill) => (
              <Badge key={skill} variant="neutral">
                {skill}
              </Badge>
            ))}
          </div>
        )}
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-slate-100 pt-3">
        <Link to="/eligibility">
          <Button variant="secondary" className="px-3 py-1.5 text-xs">
            Check Eligibility
          </Button>
        </Link>
        <Link to="/preparation">
          <Button variant="secondary" className="px-3 py-1.5 text-xs">
            Prepare
          </Button>
        </Link>
        {onCategorize && !announcement.categorization?.category && (
          <Button
            variant="ghost"
            className="px-3 py-1.5 text-xs"
            disabled={isCategorizing}
            onClick={() => onCategorize(announcement._id)}
          >
            <Tag className="h-3.5 w-3.5" />
            <span>Categorize with AI</span>
          </Button>
        )}
      </div>
    </Card>
  );
}
