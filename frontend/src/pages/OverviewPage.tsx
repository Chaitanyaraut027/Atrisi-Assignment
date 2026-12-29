import {
  ArrowRight,
  BookOpen,
  Briefcase,
  CheckCircle2,
  Compass,
  FileSearch,
  Sparkles,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';

const FEATURES = [
  {
    title: 'AI Announcement Analyzer',
    description:
      'Upload placement PDFs/images or paste notices to extract structured eligibility, rounds, and deadlines.',
    to: '/announcements',
    icon: FileSearch,
    available: true,
  },
  {
    title: 'Smart Eligibility Checker',
    description:
      'Compare your academic profile against company cutoffs with deterministic rules and skill matching.',
    to: '/eligibility',
    icon: CheckCircle2,
    available: false,
  },
  {
    title: 'Company Preparation',
    description:
      'Get prioritized study roadmaps, practice questions, and curated learning resources.',
    to: '/preparation',
    icon: BookOpen,
    available: false,
  },
  {
    title: 'Placement Intelligence',
    description:
      'Search announcements with natural language, track deadlines, and view personalized recommendations.',
    to: '/intelligence',
    icon: Compass,
    available: false,
  },
  {
    title: 'Off-Campus Opportunities',
    description:
      'Analyze off-campus job descriptions, check compatibility, and get resume improvement tips.',
    to: '/off-campus',
    icon: Briefcase,
    available: false,
  },
];

export function OverviewPage() {
  return (
    <div className="space-y-8">
      <Card className="p-6 sm:p-8">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-center">
          <div className="max-w-2xl space-y-2">
            <div className="inline-flex items-center gap-1.5 rounded-full bg-indigo-50 px-3 py-1 text-xs font-medium text-indigo-700">
              <Sparkles className="h-3.5 w-3.5" />
              <span>PlacementAI Workspace</span>
            </div>
            <h2 className="text-2xl font-semibold tracking-tight text-slate-900">
              Turn placement notices into clear action plans
            </h2>
            <p className="text-sm leading-relaxed text-slate-600">
              Start by analyzing a campus placement announcement or job notice.
              PlacementAI extracts eligibility criteria, recruitment rounds,
              required skills, and missing details automatically.
            </p>
          </div>
          <div className="flex flex-wrap gap-3 shrink-0">
            <Link to="/campus-companies">
              <Button variant="secondary">Explore 32 Campus Companies</Button>
            </Link>
            <Link to="/announcements">
              <Button>
                <span>Analyze Announcement</span>
                <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
          </div>
        </div>
      </Card>

      <section className="space-y-4">
        <h3 className="text-sm font-semibold uppercase tracking-wider text-slate-500">
          Platform Modules
        </h3>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map((feature) => {
            const Icon = feature.icon;
            return (
              <Link key={feature.to} to={feature.to} className="group block">
                <Card className="flex h-full flex-col justify-between p-5 transition-colors group-hover:border-indigo-300">
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-slate-100 text-slate-700 group-hover:bg-indigo-50 group-hover:text-indigo-600">
                        <Icon className="h-4 w-4" />
                      </div>
                      <Badge variant={feature.available ? 'success' : 'neutral'}>
                        {feature.available ? 'Available' : 'Coming Soon'}
                      </Badge>
                    </div>
                    <h4 className="font-semibold text-slate-900">
                      {feature.title}
                    </h4>
                    <p className="text-sm text-slate-600">
                      {feature.description}
                    </p>
                  </div>
                </Card>
              </Link>
            );
          })}
        </div>
      </section>
    </div>
  );
}
