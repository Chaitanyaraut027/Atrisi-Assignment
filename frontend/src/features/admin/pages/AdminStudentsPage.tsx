import { useQuery } from '@tanstack/react-query';
import { Card } from '../../../components/ui/Card';
import { apiRequest } from '../../../lib/api-client';

export function AdminStudentsPage() {
  const { data, isLoading } = useQuery({
    queryKey: ['admin-students'],
    queryFn: () =>
      apiRequest<{
        success: boolean;
        data: {
          students: Array<{
            _id: string;
            name: string;
            email: string;
            college?: string;
            branch?: string;
            graduationYear?: number | null;
          }>;
        };
      }>('/api/admin/students'),
  });

  const students = data?.data?.students || [];

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-semibold text-slate-900">Students</h2>
      <Card className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase text-slate-500">
            <tr>
              <th className="px-4 py-3">Name</th>
              <th className="px-4 py-3">Email</th>
              <th className="px-4 py-3">College</th>
              <th className="px-4 py-3">Branch</th>
              <th className="px-4 py-3">Grad Year</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {isLoading ? (
              <tr>
                <td colSpan={5} className="px-4 py-6 text-center text-slate-500">
                  Loading students...
                </td>
              </tr>
            ) : students.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-4 py-6 text-center text-slate-500">
                  No students registered yet.
                </td>
              </tr>
            ) : (
              students.map((s) => (
                <tr key={s._id}>
                  <td className="px-4 py-3 font-medium text-slate-900">{s.name}</td>
                  <td className="px-4 py-3 text-slate-600">{s.email}</td>
                  <td className="px-4 py-3 text-slate-600">{s.college || '—'}</td>
                  <td className="px-4 py-3 text-slate-600">{s.branch || '—'}</td>
                  <td className="px-4 py-3 text-slate-600">
                    {s.graduationYear || '—'}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </Card>
    </div>
  );
}
