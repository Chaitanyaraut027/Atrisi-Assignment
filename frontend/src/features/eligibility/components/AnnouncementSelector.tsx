import { Building2, Calendar, Check, FileSearch, Search } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Badge } from '../../../components/ui/Badge';
import { Button } from '../../../components/ui/Button';
import { Card } from '../../../components/ui/Card';
import { useAnnouncementsForEligibility } from '../hooks/useEligibility';
import type { AnnouncementSummary } from '../types/eligibility.types';

interface AnnouncementSelectorProps {
  selectedId: string | null;
  onSelect: (announcement: AnnouncementSummary) => void;
}

export function AnnouncementSelector({
  selectedId,
  onSelect,
}: AnnouncementSelectorProps) {
  const [search, setSearch] = useState('');
  const { data: announcements = [], isLoading, isError, error } =
    useAnnouncementsForEligibility(search);

  return (
    <Card className="p-6">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h3 className="text-base font-semibold text-slate-900">
            1. Select Placement Announcement
          </h3>
          <p className="mt-0.5 text-xs text-slate-500">
            Choose a stored announcement to evaluate your eligibility against.
          </p>
        </div>
        <div className="relative w-full sm:w-64">
          <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search company or role..."
            aria-label="Search announcements"
            className="w-full rounded-lg border border-slate-300 bg-white py-2 pl-9 pr-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
          />
        </div>
      </div>

      <div className="mt-4">
        {isLoading && (
          <div className="grid gap-3 sm:grid-cols-2">
            {[1, 2].map((n) => (
              <div
                key={n}
                className="h-24 animate-pulse rounded-lg border border-slate-200 bg-slate-100"
              />
            ))}
          </div>
        )}

        {isError && (
          <div
            role="alert"
            className="rounded-lg border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700"
          >
            Failed to load announcements: {error?.message || 'Unknown error'}
          </div>
        )}

        {!isLoading && !isError && announcements.length === 0 && (
          <div className="rounded-lg border border-dashed border-slate-300 bg-slate-50 p-6 text-center">
            <FileSearch className="mx-auto h-7 w-7 text-slate-400" />
            <p className="mt-2 text-sm font-medium text-slate-700">
              No announcements found
            </p>
            <p className="mt-1 text-xs text-slate-500">
              Analyze a placement notice first so it appears here.
            </p>
            <Link to="/announcements" className="mt-3 inline-block">
              <Button variant="secondary">Go to Announcement Analyzer</Button>
            </Link>
          </div>
        )}

        {!isLoading && !isError && announcements.length > 0 && (
          <div className="grid gap-3 sm:grid-cols-2">
            {announcements.map((ann) => {
              const isSelected = ann._id === selectedId;
              return (
                <button
                  key={ann._id}
                  type="button"
                  onClick={() => onSelect(ann)}
                  className={`flex flex-col justify-between rounded-lg border p-4 text-left transition-colors ${
                    isSelected
                      ? 'border-indigo-600 bg-indigo-50/50 ring-1 ring-indigo-600'
                      : 'border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50'
                  }`}
                >
                  <div className="flex w-full items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5 text-sm font-semibold text-slate-900">
                        <Building2 className="h-4 w-4 shrink-0 text-slate-500" />
                        <span className="truncate">
                          {ann.companyName || 'Unknown Company'}
                        </span>
                      </div>
                      <p className="mt-0.5 truncate text-xs text-slate-600">
                        {ann.jobRole || 'Role not specified'}
                      </p>
                    </div>
                    {isSelected && (
                      <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-indigo-600 text-white">
                        <Check className="h-3 w-3" />
                      </span>
                    )}
                  </div>

                  <div className="mt-3 flex flex-wrap items-center gap-2 text-xs text-slate-500">
                    <Badge variant="neutral">
                      {ann.jobType === 'offCampus' ? 'Off-Campus' : ann.jobType}
                    </Badge>
                    {ann.eligibility?.minCGPA !== null &&
                      ann.eligibility?.minCGPA !== undefined && (
                        <span>Min CGPA: {ann.eligibility.minCGPA}</span>
                      )}
                    {ann.applicationDeadline && (
                      <span className="inline-flex items-center gap-1">
                        <Calendar className="h-3 w-3" />
                        {ann.applicationDeadline}
                      </span>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </div>
    </Card>
  );
}
