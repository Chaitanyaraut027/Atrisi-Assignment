import { useQuery } from '@tanstack/react-query';
import { Card } from '../../../components/ui/Card';
import { apiRequest } from '../../../lib/api-client';

export function AdminOverviewPage() {
  const { data, isLoading } = useQuery({
    queryKey: ['admin-overview'],
    queryFn: () =>
      apiRequest<{
        success: boolean;
        data: {
          metrics: {
            totalStudents: number;
            totalAnnouncements: number;
            publishedAnnouncements: number;
            archivedAnnouncements: number;
            totalOffCampus: number;
          };
        };
      }>('/api/admin/overview'),
  });

  const metrics = data?.data?.metrics;

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-semibold text-slate-900">Admin Overview</h2>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card className="p-5">
          <div className="text-xs font-medium text-slate-500">Total Students</div>
          <div className="mt-2 text-2xl font-semibold">
            {isLoading ? '—' : (metrics?.totalStudents ?? 0)}
          </div>
        </Card>
        <Card className="p-5">
          <div className="text-xs font-medium text-slate-500">
            Published Announcements
          </div>
          <div className="mt-2 text-2xl font-semibold">
            {isLoading ? '—' : (metrics?.publishedAnnouncements ?? 0)}
          </div>
        </Card>
        <Card className="p-5">
          <div className="text-xs font-medium text-slate-500">
            Archived Announcements
          </div>
          <div className="mt-2 text-2xl font-semibold">
            {isLoading ? '—' : (metrics?.archivedAnnouncements ?? 0)}
          </div>
        </Card>
        <Card className="p-5">
          <div className="text-xs font-medium text-slate-500">
            Off-Campus Opportunities
          </div>
          <div className="mt-2 text-2xl font-semibold">
            {isLoading ? '—' : (metrics?.totalOffCampus ?? 0)}
          </div>
        </Card>
      </div>
    </div>
  );
}
