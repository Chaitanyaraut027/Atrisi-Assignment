import {
  CalendarClock,
  ChevronLeft,
  ChevronRight,
  FileText,
  Sparkles,
} from 'lucide-react';
import { useState } from 'react';
import { Badge } from '../../../components/ui/Badge';
import { Button } from '../../../components/ui/Button';
import { Card } from '../../../components/ui/Card';
import { AnnouncementFilterPanel } from '../components/AnnouncementFilterPanel';
import { DashboardMetricCard } from '../components/DashboardMetricCard';
import { OpportunityCard } from '../components/OpportunityCard';
import { RecommendationList } from '../components/RecommendationList';
import { SemanticSearchBar } from '../components/SemanticSearchBar';
import {
  useCategorizeAnnouncement,
  useDashboardAnnouncements,
  useDashboardOverview,
  useDashboardRecommendations,
  useSemanticSearch,
} from '../hooks/useDashboard';
import type { ListAnnouncementsParams } from '../types/dashboard.types';

const DEFAULT_FILTERS: ListAnnouncementsParams = {
  company: '',
  role: '',
  jobType: '',
  sortBy: 'createdAt',
  page: 1,
  limit: 6,
};

export function PlacementIntelligencePage() {
  const [filters, setFilters] =
    useState<ListAnnouncementsParams>(DEFAULT_FILTERS);
  const [activeSearchQuery, setActiveSearchQuery] = useState<string | null>(
    null
  );

  const overviewQuery = useDashboardOverview();
  const announcementsQuery = useDashboardAnnouncements(filters);
  const recommendationsQuery = useDashboardRecommendations();
  const searchMutation = useSemanticSearch();
  const categorizeMutation = useCategorizeAnnouncement();

  const handleSemanticSearch = (query: string) => {
    setActiveSearchQuery(query);
    searchMutation.mutate({ query, limit: 10 });
  };

  const handleClearSearch = () => {
    setActiveSearchQuery(null);
    searchMutation.reset();
  };

  const stats = overviewQuery.data?.statistics;
  const insights = overviewQuery.data?.insights;

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-semibold tracking-tight text-slate-900">
          Placement Intelligence
        </h2>
        <p className="mt-1 text-sm text-slate-600">
          Discover opportunities, understand placement trends, and find roles
          aligned with your career goals.
        </p>
      </div>

      {/* Overview Metrics */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <DashboardMetricCard
          label="Total Announcements"
          value={overviewQuery.isLoading ? '—' : (stats?.totalAnnouncements ?? 0)}
          icon={FileText}
        />
        <DashboardMetricCard
          label="Upcoming Opportunities"
          value={
            overviewQuery.isLoading ? '—' : (stats?.upcomingOpportunities ?? 0)
          }
          icon={CalendarClock}
        />
        <DashboardMetricCard
          label="Approaching Deadlines (7d)"
          value={
            overviewQuery.isLoading
              ? '—'
              : (overviewQuery.data?.approachingDeadlines?.length ?? 0)
          }
          icon={Sparkles}
        />
      </div>

      {/* AI Insights */}
      {insights && (
        <Card className="p-5">
          <div className="mb-2 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-indigo-600" />
              <h3 className="text-sm font-semibold text-slate-900">
                AI Placement Insights
              </h3>
            </div>
            <Badge variant="neutral">{insights.insightsMethod}</Badge>
          </div>
          <p className="text-sm text-slate-700">{insights.summary}</p>
        </Card>
      )}

      {/* Semantic Search */}
      <SemanticSearchBar
        onSearch={handleSemanticSearch}
        onClear={handleClearSearch}
        isLoading={searchMutation.isPending}
        hasActiveSearch={Boolean(activeSearchQuery)}
      />

      {activeSearchQuery && searchMutation.isSuccess && searchMutation.data && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold text-slate-900">
              Search Results for &ldquo;{activeSearchQuery}&rdquo; (
              {searchMutation.data.results.length})
            </h3>
            <Badge variant="primary">
              Method: {searchMutation.data.matchingMethod}
            </Badge>
          </div>
          {searchMutation.data.results.length > 0 ? (
            <div className="grid gap-4 sm:grid-cols-2">
              {searchMutation.data.results.map((item) => (
                <OpportunityCard
                  key={item.announcement._id}
                  announcement={item.announcement}
                  similarityScore={item.similarityScore}
                  matchReason={item.matchReason}
                />
              ))}
            </div>
          ) : (
            <Card className="p-6 text-center text-sm text-slate-500">
              No matching opportunities found for your query.
            </Card>
          )}
        </div>
      )}

      {/* Filters & Opportunity Listing */}
      {!activeSearchQuery && (
        <div className="space-y-4">
          <AnnouncementFilterPanel
            filters={filters}
            onChange={setFilters}
            onReset={() => setFilters(DEFAULT_FILTERS)}
          />

          {announcementsQuery.isLoading ? (
            <div className="grid gap-4 sm:grid-cols-2">
              {[1, 2, 3, 4].map((n) => (
                <div
                  key={n}
                  className="h-44 animate-pulse rounded-xl border border-slate-200 bg-slate-100"
                />
              ))}
            </div>
          ) : announcementsQuery.data?.items.length ? (
            <>
              <div className="grid gap-4 sm:grid-cols-2">
                {announcementsQuery.data.items.map((ann) => (
                  <OpportunityCard
                    key={ann._id}
                    announcement={ann}
                    onCategorize={(id) => categorizeMutation.mutate(id)}
                    isCategorizing={categorizeMutation.isPending}
                  />
                ))}
              </div>

              <div className="flex items-center justify-between pt-2">
                <span className="text-xs text-slate-500">
                  Page {announcementsQuery.data.pagination.page} of{' '}
                  {announcementsQuery.data.pagination.totalPages} (
                  {announcementsQuery.data.pagination.total} total)
                </span>
                <div className="flex gap-2">
                  <Button
                    variant="secondary"
                    disabled={(filters.page || 1) <= 1}
                    onClick={() =>
                      setFilters((f) => ({ ...f, page: (f.page || 1) - 1 }))
                    }
                  >
                    <ChevronLeft className="h-4 w-4" />
                    <span>Previous</span>
                  </Button>
                  <Button
                    variant="secondary"
                    disabled={
                      (filters.page || 1) >=
                      announcementsQuery.data.pagination.totalPages
                    }
                    onClick={() =>
                      setFilters((f) => ({ ...f, page: (f.page || 1) + 1 }))
                    }
                  >
                    <span>Next</span>
                    <ChevronRight className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </>
          ) : (
            <Card className="p-6 text-center text-sm text-slate-500">
              No placement announcements match your current filters.
            </Card>
          )}
        </div>
      )}

      {/* Recommendations */}
      {recommendationsQuery.data && (
        <RecommendationList
          recommendations={recommendationsQuery.data.recommendations}
          personalized={recommendationsQuery.data.personalized}
        />
      )}
    </div>
  );
}
