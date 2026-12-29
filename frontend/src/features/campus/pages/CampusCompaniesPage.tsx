import {
  Building2,
  Calendar,
  CheckCircle2,
  Clock,
  Cpu,
  IndianRupee,
  Layers,
  Search,
  X,
} from 'lucide-react';
import { useState } from 'react';
import { Badge } from '../../../components/ui/Badge';
import { Button } from '../../../components/ui/Button';
import { Card } from '../../../components/ui/Card';
import { useCampusCompanies } from '../hooks/useCampusCompanies';
import type { CampusCompanyItem } from '../types/campus.types';

export function CampusCompaniesPage() {
  const [statusFilter, setStatusFilter] = useState<'' | 'VISITED' | 'UPCOMING'>('');
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState<CampusCompanyItem | null>(null);

  const { data: companies = [], isLoading } = useCampusCompanies(
    statusFilter,
    search
  );

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-semibold tracking-tight text-slate-900">
          Campus Recruiting Companies
        </h2>
        <p className="mt-1 text-sm text-slate-600">
          KIT&apos;s College of Engineering Kolhapur — T&amp;P Cell (CSBS, CSE,
          AIML &amp; DS, E&amp;TC). Click any company to view its tech stack,
          interview rounds, and package.
        </p>
      </div>

      {/* Filters */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap gap-2">
          {(['', 'VISITED', 'UPCOMING'] as const).map((st) => (
            <Button
              key={st || 'ALL'}
              variant={statusFilter === st ? 'primary' : 'secondary'}
              onClick={() => setStatusFilter(st)}
              className="px-3 py-1.5 text-xs"
            >
              {st === '' ? 'All Companies' : st === 'VISITED' ? 'Visited' : 'Upcoming (Jan–Mar 2027)'}
            </Button>
          ))}
        </div>

        <div className="relative w-full sm:w-72">
          <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search company or tech stack..."
            className="w-full rounded-lg border border-slate-300 bg-white py-2 pl-9 pr-3 text-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
          />
        </div>
      </div>

      {/* Grid */}
      {isLoading ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3, 4, 5, 6].map((n) => (
            <div
              key={n}
              className="h-40 animate-pulse rounded-xl border border-slate-200 bg-slate-100"
            />
          ))}
        </div>
      ) : companies.length === 0 ? (
        <Card className="p-8 text-center text-sm text-slate-500">
          No companies match your filter.
        </Card>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {companies.map((c) => {
            const isVisited = c.visitStatus === 'VISITED';
            return (
              <button
                key={c._id}
                type="button"
                onClick={() => setSelected(c)}
                className="group flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-5 text-left shadow-xs transition-all hover:border-indigo-300 hover:shadow-sm"
              >
                <div className="w-full">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600">
                        <Building2 className="h-4 w-4" />
                      </div>
                      <div>
                        <h3 className="font-semibold text-slate-900 group-hover:text-indigo-700">
                          {c.companyName}
                        </h3>
                        <span className="text-xs text-slate-500">
                          Package: {c.packageLpa}
                        </span>
                      </div>
                    </div>

                    {isVisited ? (
                      <Badge variant="success" className="gap-1">
                        <CheckCircle2 className="h-3 w-3" />
                        Visited
                      </Badge>
                    ) : (
                      <Badge variant="warning" className="gap-1">
                        <Clock className="h-3 w-3" />
                        {c.probableArrivalDate || 'Upcoming'}
                      </Badge>
                    )}
                  </div>

                  <div className="mt-3 flex flex-wrap gap-1">
                    {c.primaryTechStack.slice(0, 4).map((tech) => (
                      <Badge key={tech} variant="neutral">
                        {tech}
                      </Badge>
                    ))}
                    {c.primaryTechStack.length > 4 && (
                      <Badge variant="neutral">
                        +{c.primaryTechStack.length - 4} more
                      </Badge>
                    )}
                  </div>
                </div>

                <div className="mt-4 w-full border-t border-slate-100 pt-2.5 text-xs font-medium text-indigo-600">
                  Click to view rounds &amp; tech stack →
                </div>
              </button>
            );
          })}
        </div>
      )}

      {/* Detail Modal */}
      {selected && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4"
          onClick={() => setSelected(null)}
        >
          <Card
            className="max-h-[90vh] w-full max-w-2xl overflow-y-auto p-6"
            onClick={(e: React.MouseEvent) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4 border-b border-slate-100 pb-4">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="text-xl font-semibold text-slate-900">
                    {selected.companyName}
                  </h3>
                  {selected.visitStatus === 'VISITED' ? (
                    <Badge variant="success">Visited</Badge>
                  ) : (
                    <Badge variant="warning">
                      Probable Arrival: {selected.probableArrivalDate}
                    </Badge>
                  )}
                </div>
                <div className="mt-1.5 flex flex-wrap items-center gap-4 text-xs text-slate-600">
                  <span className="inline-flex items-center gap-1 font-medium text-emerald-700">
                    <IndianRupee className="h-3.5 w-3.5" />
                    Package: {selected.packageLpa}
                  </span>
                  {selected.probableArrivalDate && (
                    <span className="inline-flex items-center gap-1">
                      <Calendar className="h-3.5 w-3.5" />
                      Expected: {selected.probableArrivalDate}
                    </span>
                  )}
                </div>
              </div>
              <button
                type="button"
                aria-label="Close modal"
                onClick={() => setSelected(null)}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-5 space-y-5">
              <div>
                <div className="mb-2 flex items-center gap-2 text-sm font-semibold text-slate-900">
                  <Cpu className="h-4 w-4 text-indigo-600" />
                  <span>Primary Technology Stack</span>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {selected.primaryTechStack.map((tech) => (
                    <Badge key={tech} variant="primary">
                      {tech}
                    </Badge>
                  ))}
                </div>
              </div>

              <div>
                <div className="mb-2 flex items-center gap-2 text-sm font-semibold text-slate-900">
                  <Layers className="h-4 w-4 text-indigo-600" />
                  <span>Interview Rounds</span>
                </div>
                <ol className="space-y-2">
                  {selected.interviewRounds.map((round, idx) => (
                    <li
                      key={idx}
                      className="rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-800"
                    >
                      {round}
                    </li>
                  ))}
                </ol>
              </div>
            </div>
          </Card>
        </div>
      )}
    </div>
  );
}
