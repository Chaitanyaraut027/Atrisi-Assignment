import {
  ArrowRight,
  BookOpen,
  Briefcase,
  Building2,
  CheckCircle2,
  Compass,
  FileSearch,
  MessageSquare,
  Sparkles,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';

const CAMPUS_JOURNEY = [
  {
    step: '01',
    title: 'Analyze Notice',
    description: 'Upload PDFs/images or paste T&P notices to extract cutoffs & rounds.',
    to: '/announcements',
  },
  {
    step: '02',
    title: 'Check Eligibility',
    description: 'Verify 10th, 12th, CGPA, branch, and backlog rules deterministically.',
    to: '/eligibility',
  },
  {
    step: '03',
    title: 'Prepare Smarter',
    description: 'Get prioritized study roadmaps and role-specific practice questions.',
    to: '/preparation',
  },
  {
    step: '04',
    title: 'Track Campus Drives',
    description: 'Browse all 32 campus companies, tech stacks, rounds, and packages.',
    to: '/campus-companies',
  },
  {
    step: '05',
    title: 'Peer Insights',
    description: 'Read real interview experiences and apply to off-campus roles.',
    to: '/experiences',
  },
];

const FEATURES = [
  {
    title: 'AI Announcement Analyzer',
    description:
      'Turn placement PDFs, images, or text notices into structured eligibility, rounds, and deadlines.',
    to: '/announcements',
    icon: FileSearch,
    badge: 'AI Extraction',
  },
  {
    title: '32 Campus Companies',
    description:
      'Explore KIT Kolhapur T&P recruiters with Visited/Upcoming status, tech stacks, and packages.',
    to: '/campus-companies',
    icon: Building2,
    badge: 'Live Directory',
  },
  {
    title: 'Smart Eligibility Checker',
    description:
      'Deterministic academic eligibility checks paired with semantic & TF-IDF skill matching.',
    to: '/eligibility',
    icon: CheckCircle2,
    badge: 'Deterministic + ML',
  },
  {
    title: 'Preparation Workspace',
    description:
      'Generate prioritized study roadmaps, learning resources, and AI practice questions.',
    to: '/preparation',
    icon: BookOpen,
    badge: 'Personalized',
  },
  {
    title: 'Placement Intelligence',
    description:
      'Search announcements with natural language, filter drives, and view AI insights.',
    to: '/intelligence',
    icon: Compass,
    badge: 'Semantic Search',
  },
  {
    title: 'Off-Campus & Experiences',
    description:
      'Analyze external JDs, check resume fit, apply to live public jobs, and read peer experiences.',
    to: '/off-campus',
    icon: Briefcase,
    badge: 'Career Growth',
  },
];

export function OverviewPage() {
  return (
    <div className="space-y-10">
      {/* Hero Section */}
      <Card className="border-indigo-100 bg-gradient-to-br from-white via-indigo-50/40 to-slate-50 p-6 sm:p-10">
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
          <div className="max-w-2xl space-y-3">
            <div className="inline-flex items-center gap-1.5 rounded-full bg-indigo-50 px-3 py-1 text-xs font-medium text-indigo-700">
              <Sparkles className="h-3.5 w-3.5" />
              <span>PlacementAI — Campus &amp; Off-Campus Intelligence</span>
            </div>
            <h2 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
              Your complete placement journey, organized in one place.
            </h2>
            <p className="text-sm leading-relaxed text-slate-600 sm:text-base">
              Analyze placement notices, verify academic eligibility, explore 32
              campus recruiting companies, build personalized prep roadmaps, and
              learn from peer interview experiences.
            </p>
          </div>
          <div className="flex flex-wrap gap-3 shrink-0">
            <Link to="/campus-companies">
              <Button variant="secondary">
                <Building2 className="h-4 w-4" />
                <span>Explore 32 Campus Companies</span>
              </Button>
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

      {/* Campus Journey */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-semibold uppercase tracking-wider text-slate-500">
            Your Campus Placement Journey
          </h3>
          <Link
            to="/experiences"
            className="inline-flex items-center gap-1 text-xs font-medium text-indigo-600 hover:text-indigo-700"
          >
            <MessageSquare className="h-3.5 w-3.5" />
            <span>Read Peer Experiences</span>
          </Link>
        </div>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          {CAMPUS_JOURNEY.map((item) => (
            <Link key={item.step} to={item.to} className="group block">
              <Card className="h-full p-4 transition-all group-hover:border-indigo-300 group-hover:shadow-sm">
                <span className="text-xs font-bold text-indigo-600">
                  STEP {item.step}
                </span>
                <h4 className="mt-1 text-sm font-semibold text-slate-900">
                  {item.title}
                </h4>
                <p className="mt-1 text-xs leading-relaxed text-slate-600">
                  {item.description}
                </p>
              </Card>
            </Link>
          ))}
        </div>
      </section>

      {/* Platform Features */}
      <section className="space-y-4">
        <h3 className="text-sm font-semibold uppercase tracking-wider text-slate-500">
          Platform Modules
        </h3>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map((feature) => {
            const Icon = feature.icon;
            return (
              <Link key={feature.to} to={feature.to} className="group block">
                <Card className="flex h-full flex-col justify-between p-5 transition-all group-hover:border-indigo-300 group-hover:shadow-sm">
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600">
                        <Icon className="h-4 w-4" />
                      </div>
                      <Badge variant="primary">{feature.badge}</Badge>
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
