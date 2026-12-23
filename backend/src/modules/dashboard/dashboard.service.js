import { Announcement } from '../../models/Announcement.js';
import { PreparationPlan } from '../../models/PreparationPlan.js';
import { evaluateEligibility } from '../eligibility/eligibility.service.js';

function escapeRegex(str) {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

export async function getDashboardOverview(studentProfile = null) {
  const now = new Date();
  const sevenDaysMs = 7 * 24 * 60 * 60 * 1000;

  const [announcements, preparationPlans] = await Promise.all([
    Announcement.find({})
      .select(
        'companyName jobRole jobType location eligibility applicationDeadline requiredSkills categorization createdAt'
      )
      .sort({ createdAt: -1 })
      .lean(),
    PreparationPlan.find({})
      .select('announcementId company role prioritizedTopics generatedAt')
      .sort({ generatedAt: -1 })
      .limit(5)
      .lean(),
  ]);

  const upcomingAnnouncements = [];
  const approachingDeadlines = [];

  for (const ann of announcements) {
    if (ann.applicationDeadline) {
      const deadlineDate = new Date(ann.applicationDeadline);
      if (!Number.isNaN(deadlineDate.getTime()) && deadlineDate >= now) {
        upcomingAnnouncements.push(ann);
        if (deadlineDate.getTime() - now.getTime() <= sevenDaysMs) {
          approachingDeadlines.push(ann);
        }
      }
    }
  }

  let eligibleOpportunities = null;
  let notEligibleOpportunities = null;
  let needsMoreInfoOpportunities = null;

  if (studentProfile) {
    eligibleOpportunities = 0;
    notEligibleOpportunities = 0;
    needsMoreInfoOpportunities = 0;

    for (const ann of announcements) {
      const res = evaluateEligibility(ann.eligibility || {}, studentProfile);
      if (res.status === 'ELIGIBLE') eligibleOpportunities += 1;
      else if (res.status === 'NOT_ELIGIBLE') notEligibleOpportunities += 1;
      else needsMoreInfoOpportunities += 1;
    }
  }

  const recommendedActions = [];
  if (approachingDeadlines.length > 0) {
    recommendedActions.push(
      `Review ${approachingDeadlines.length} upcoming deadline(s) within the next 7 days.`
    );
  }
  if (!studentProfile) {
    recommendedActions.push(
      'Provide your academic profile to calculate personalized eligibility.'
    );
  }

  return {
    statistics: {
      totalAnnouncements: announcements.length,
      upcomingOpportunities: upcomingAnnouncements.length,
      eligibleOpportunities,
      notEligibleOpportunities,
      needsMoreInfoOpportunities,
      personalizedEligibilityEvaluated: Boolean(studentProfile),
    },
    upcomingAnnouncements: upcomingAnnouncements.slice(0, 10),
    approachingDeadlines: approachingDeadlines.slice(0, 5),
    recentAnnouncements: announcements.slice(0, 10),
    preparationSummary: preparationPlans,
    recommendedActions,
  };
}

export async function listDashboardAnnouncements(query, studentProfile = null) {
  const filter = {};

  if (query.search) {
    const regex = new RegExp(escapeRegex(query.search), 'i');
    filter.$or = [
      { companyName: regex },
      { jobRole: regex },
      { jobDescription: regex },
      { requiredSkills: regex },
    ];
  }

  if (query.company) {
    filter.companyName = new RegExp(escapeRegex(query.company), 'i');
  }

  if (query.role) {
    filter.jobRole = new RegExp(escapeRegex(query.role), 'i');
  }

  if (query.jobType) {
    filter.jobType = query.jobType;
  }

  if (query.branch) {
    filter['eligibility.allowedBranches'] = new RegExp(
      `^${escapeRegex(query.branch)}$`,
      'i'
    );
  }

  if (query.minCGPA !== undefined) {
    filter['eligibility.minCGPA'] = { $lte: query.minCGPA };
  }

  if (query.deadlineFrom || query.deadlineTo) {
    filter.applicationDeadline = {};
    if (query.deadlineFrom) filter.applicationDeadline.$gte = query.deadlineFrom;
    if (query.deadlineTo) filter.applicationDeadline.$lte = query.deadlineTo;
  }

  const sortField =
    query.sortBy === 'deadline'
      ? 'applicationDeadline'
      : query.sortBy === 'companyName'
        ? 'companyName'
        : 'createdAt';
  const sortOrder = query.sortBy === 'createdAt' ? -1 : 1;

  const skip = (query.page - 1) * query.limit;

  const [items, total] = await Promise.all([
    Announcement.find(filter)
      .select(
        'companyName jobRole jobType location eligibility applicationDeadline requiredSkills categorization createdAt'
      )
      .sort({ [sortField]: sortOrder })
      .skip(skip)
      .limit(query.limit)
      .lean(),
    Announcement.countDocuments(filter),
  ]);

  let enriched = items;
  if (studentProfile) {
    enriched = items.map((ann) => ({
      ...ann,
      eligibilityResult: evaluateEligibility(ann.eligibility || {}, studentProfile),
    }));

    if (query.eligibilityStatus) {
      enriched = enriched.filter(
        (item) => item.eligibilityResult.status === query.eligibilityStatus
      );
    }
  }

  return {
    items: enriched,
    pagination: {
      total,
      page: query.page,
      limit: query.limit,
      totalPages: Math.ceil(total / query.limit) || 1,
    },
  };
}
