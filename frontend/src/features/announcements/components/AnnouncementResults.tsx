import {
  AlertTriangle,
  Building2,
  Calendar,
  Check,
  Copy,
  GraduationCap,
  Layers,
  RotateCcw,
  Wrench,
} from 'lucide-react';
import { useState } from 'react';
import { Badge } from '../../../components/ui/Badge';
import { Button } from '../../../components/ui/Button';
import { Card } from '../../../components/ui/Card';
import type { AnalyzeAnnouncementData } from '../types/announcement.types';

interface AnnouncementResultsProps {
  result: AnalyzeAnnouncementData;
  onReset: () => void;
}

function displayValue(val: string | number | null | undefined, suffix = ''): string {
  if (val === null || val === undefined || val === '') return 'Not specified';
  return `${val}${suffix}`;
}

export function AnnouncementResults({
  result,
  onReset,
}: AnnouncementResultsProps) {
  const [copied, setCopied] = useState(false);
  const { announcement, sourceType, extractionMethod } = result;
  const { eligibility } = announcement;

  const handleCopy = async () => {
    await navigator.clipboard.writeText(JSON.stringify(announcement, null, 2));
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant="primary">Source: {sourceType.toUpperCase()}</Badge>
          <Badge variant="neutral">Method: {extractionMethod}</Badge>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="secondary" onClick={handleCopy}>
            {copied ? <Check className="h-4 w-4 text-emerald-600" /> : <Copy className="h-4 w-4" />}
            <span>{copied ? 'Copied JSON' : 'Copy Result'}</span>
          </Button>
          <Button variant="secondary" onClick={onReset}>
            <RotateCcw className="h-4 w-4" />
            <span>Analyze Another</span>
          </Button>
        </div>
      </div>

      {/* 1. Company and Role */}
      <Card className="p-6">
        <div className="mb-4 flex items-center gap-2 text-slate-900">
          <Building2 className="h-5 w-5 text-indigo-600" />
          <h3 className="text-base font-semibold">Company & Role</h3>
        </div>
        <dl className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <dt className="text-xs font-medium text-slate-500">Company Name</dt>
            <dd className="mt-1 text-sm font-medium text-slate-900">
              {displayValue(announcement.companyName)}
            </dd>
          </div>
          <div>
            <dt className="text-xs font-medium text-slate-500">Job Role</dt>
            <dd className="mt-1 text-sm font-medium text-slate-900">
              {displayValue(announcement.jobRole)}
            </dd>
          </div>
          <div>
            <dt className="text-xs font-medium text-slate-500">Job Type</dt>
            <dd className="mt-1 text-sm font-medium text-slate-900 capitalize">
              {announcement.jobType === 'offCampus' ? 'Off-Campus' : announcement.jobType}
            </dd>
          </div>
          <div>
            <dt className="text-xs font-medium text-slate-500">Location</dt>
            <dd className="mt-1 text-sm font-medium text-slate-900">
              {displayValue(announcement.location)}
            </dd>
          </div>
        </dl>
        {announcement.jobDescription && (
          <div className="mt-4 border-t border-slate-100 pt-4">
            <dt className="text-xs font-medium text-slate-500">Description</dt>
            <dd className="mt-1 text-sm leading-relaxed text-slate-700">
              {announcement.jobDescription}
            </dd>
          </div>
        )}
      </Card>

      {/* 2. Eligibility Criteria */}
      <Card className="p-6">
        <div className="mb-4 flex items-center gap-2 text-slate-900">
          <GraduationCap className="h-5 w-5 text-indigo-600" />
          <h3 className="text-base font-semibold">Eligibility Criteria</h3>
        </div>
        <dl className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <dt className="text-xs font-medium text-slate-500">Min 10th %</dt>
            <dd className="mt-1 text-sm font-medium text-slate-900">
              {displayValue(eligibility.minTenthPercentage, '%')}
            </dd>
          </div>
          <div>
            <dt className="text-xs font-medium text-slate-500">Min 12th %</dt>
            <dd className="mt-1 text-sm font-medium text-slate-900">
              {displayValue(eligibility.minTwelfthPercentage, '%')}
            </dd>
          </div>
          <div>
            <dt className="text-xs font-medium text-slate-500">Min CGPA</dt>
            <dd className="mt-1 text-sm font-medium text-slate-900">
              {displayValue(eligibility.minCGPA)}
            </dd>
          </div>
          <div>
            <dt className="text-xs font-medium text-slate-500">Active Backlogs</dt>
            <dd className="mt-1 text-sm font-medium text-slate-900">
              {eligibility.backlogsAllowed === null
                ? 'Not specified'
                : eligibility.backlogsAllowed
                  ? 'Allowed'
                  : 'Not Allowed'}
            </dd>
          </div>
        </dl>
        <div className="mt-4 border-t border-slate-100 pt-4">
          <dt className="text-xs font-medium text-slate-500">Allowed Branches</dt>
          <dd className="mt-2 flex flex-wrap gap-1.5">
            {eligibility.allowedBranches.length > 0 ? (
              eligibility.allowedBranches.map((branch) => (
                <Badge key={branch} variant="neutral">
                  {branch}
                </Badge>
              ))
            ) : (
              <span className="text-sm text-slate-500">Not specified</span>
            )}
          </dd>
        </div>
      </Card>

      {/* 3. Recruitment Process & 4. Required Skills */}
      <div className="grid gap-6 lg:grid-cols-2">
        <Card className="p-6">
          <div className="mb-4 flex items-center gap-2 text-slate-900">
            <Layers className="h-5 w-5 text-indigo-600" />
            <h3 className="text-base font-semibold">Recruitment Process</h3>
          </div>
          {announcement.recruitmentRounds.length > 0 ? (
            <ol className="space-y-3">
              {announcement.recruitmentRounds.map((round) => (
                <li
                  key={round.roundNumber}
                  className="rounded-lg border border-slate-100 bg-slate-50 p-3"
                >
                  <div className="text-sm font-medium text-slate-900">
                    Round {round.roundNumber}: {round.roundName}
                  </div>
                  {round.description && (
                    <p className="mt-1 text-xs text-slate-600">
                      {round.description}
                    </p>
                  )}
                </li>
              ))}
            </ol>
          ) : (
            <p className="text-sm text-slate-500">No recruitment rounds specified.</p>
          )}
        </Card>

        <Card className="p-6">
          <div className="mb-4 flex items-center gap-2 text-slate-900">
            <Wrench className="h-5 w-5 text-indigo-600" />
            <h3 className="text-base font-semibold">Required Skills</h3>
          </div>
          {announcement.requiredSkills.length > 0 ? (
            <div className="flex flex-wrap gap-2">
              {announcement.requiredSkills.map((skill) => (
                <Badge key={skill} variant="primary">
                  {skill}
                </Badge>
              ))}
            </div>
          ) : (
            <p className="text-sm text-slate-500">No specific skills listed.</p>
          )}
        </Card>
      </div>

      {/* 5. Application Details & 6. Missing Information */}
      <div className="grid gap-6 lg:grid-cols-2">
        <Card className="p-6">
          <div className="mb-3 flex items-center gap-2 text-slate-900">
            <Calendar className="h-5 w-5 text-indigo-600" />
            <h3 className="text-base font-semibold">Application Details</h3>
          </div>
          <p className="text-sm text-slate-700">
            <span className="font-medium text-slate-500">Deadline: </span>
            {displayValue(announcement.applicationDeadline)}
          </p>
          {announcement.additionalInformation.length > 0 && (
            <ul className="mt-3 list-disc space-y-1 pl-5 text-sm text-slate-600">
              {announcement.additionalInformation.map((info, idx) => (
                <li key={idx}>{info}</li>
              ))}
            </ul>
          )}
        </Card>

        <Card className="p-6">
          <div className="mb-3 flex items-center gap-2 text-slate-900">
            <AlertTriangle className="h-5 w-5 text-amber-600" />
            <h3 className="text-base font-semibold">Missing Information</h3>
          </div>
          {announcement.missingInformation.length > 0 ? (
            <ul className="list-disc space-y-1 pl-5 text-sm text-amber-800">
              {announcement.missingInformation.map((item, idx) => (
                <li key={idx}>{item}</li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-slate-500">
              All key fields were explicitly provided.
            </p>
          )}
        </Card>
      </div>
    </div>
  );
}
