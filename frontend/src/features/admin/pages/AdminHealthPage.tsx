import { useQuery } from '@tanstack/react-query';
import { Badge } from '../../../components/ui/Badge';
import { Card } from '../../../components/ui/Card';
import { apiRequest } from '../../../lib/api-client';

export function AdminHealthPage() {
  const { data, isLoading } = useQuery({
    queryKey: ['admin-health'],
    queryFn: () =>
      apiRequest<{
        success: boolean;
        data: {
          nodeBackend: { status: string };
          mongodb: { connected: boolean };
          pythonMlService: { enabled: boolean; available: boolean };
          gemini: { configured: boolean; model: string };
        };
      }>('/api/admin/health'),
  });

  const health = data?.data;

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-semibold text-slate-900">System Health</h2>
      <div className="grid gap-4 sm:grid-cols-2">
        <Card className="p-5">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium">Node.js Backend</span>
            <Badge variant="success">
              {isLoading ? 'Checking...' : health?.nodeBackend.status}
            </Badge>
          </div>
        </Card>
        <Card className="p-5">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium">MongoDB</span>
            <Badge variant={health?.mongodb.connected ? 'success' : 'danger'}>
              {isLoading
                ? 'Checking...'
                : health?.mongodb.connected
                  ? 'Connected'
                  : 'Disconnected'}
            </Badge>
          </div>
        </Card>
        <Card className="p-5">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium">Python ML Service</span>
            <Badge
              variant={health?.pythonMlService.available ? 'success' : 'warning'}
            >
              {isLoading
                ? 'Checking...'
                : health?.pythonMlService.available
                  ? 'Available'
                  : 'Unavailable (Fallback Active)'}
            </Badge>
          </div>
        </Card>
        <Card className="p-5">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium">Gemini AI</span>
            <Badge variant={health?.gemini.configured ? 'success' : 'danger'}>
              {isLoading
                ? 'Checking...'
                : health?.gemini.configured
                  ? `Configured (${health.gemini.model})`
                  : 'Not Configured'}
            </Badge>
          </div>
        </Card>
      </div>
    </div>
  );
}
