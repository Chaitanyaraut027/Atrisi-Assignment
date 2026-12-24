import { Button } from '../../../components/ui/Button';
import { Card } from '../../../components/ui/Card';
import type { ListAnnouncementsParams } from '../types/dashboard.types';

interface AnnouncementFilterPanelProps {
  filters: ListAnnouncementsParams;
  onChange: (next: ListAnnouncementsParams) => void;
  onReset: () => void;
}

export function AnnouncementFilterPanel({
  filters,
  onChange,
  onReset,
}: AnnouncementFilterPanelProps) {
  return (
    <Card className="p-4">
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
        <input
          type="text"
          value={filters.company || ''}
          onChange={(e) =>
            onChange({ ...filters, company: e.target.value, page: 1 })
          }
          placeholder="Filter by company..."
          aria-label="Filter by company"
          className="rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
        />

        <input
          type="text"
          value={filters.role || ''}
          onChange={(e) =>
            onChange({ ...filters, role: e.target.value, page: 1 })
          }
          placeholder="Filter by role..."
          aria-label="Filter by role"
          className="rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
        />

        <select
          value={filters.jobType || ''}
          onChange={(e) =>
            onChange({
              ...filters,
              jobType: e.target.value as ListAnnouncementsParams['jobType'],
              page: 1,
            })
          }
          aria-label="Filter by job type"
          className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
        >
          <option value="">All Job Types</option>
          <option value="campus">Campus</option>
          <option value="offCampus">Off-Campus</option>
        </select>

        <select
          value={filters.sortBy || 'createdAt'}
          onChange={(e) =>
            onChange({
              ...filters,
              sortBy: e.target.value as ListAnnouncementsParams['sortBy'],
            })
          }
          aria-label="Sort announcements"
          className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
        >
          <option value="createdAt">Newest First</option>
          <option value="deadline">Deadline</option>
          <option value="companyName">Company Name</option>
        </select>

        <Button variant="secondary" onClick={onReset}>
          Reset Filters
        </Button>
      </div>
    </Card>
  );
}
