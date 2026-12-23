import { env } from '../../config/env.js';

function evaluateNumericMinimum({
  criterion,
  required,
  actual,
  unit = '',
  missingReqMsg,
  missingActualMsg,
}) {
  if (required === null || required === undefined) {
    return {
      criterion,
      required: null,
      actual: actual ?? null,
      status: 'UNKNOWN',
      explanation: missingReqMsg,
    };
  }

  if (actual === null || actual === undefined) {
    return {
      criterion,
      required,
      actual: null,
      status: 'UNKNOWN',
      explanation: missingActualMsg,
    };
  }

  if (actual >= required) {
    return {
      criterion,
      required,
      actual,
      status: 'PASSED',
      explanation: `Your ${criterion.toLowerCase()} (${actual}${unit}) meets the required minimum (${required}${unit}).`,
    };
  }

  return {
    criterion,
    required,
    actual,
    status: 'FAILED',
    explanation: `Your ${criterion.toLowerCase()} (${actual}${unit}) is below the required minimum (${required}${unit}).`,
  };
}

function evaluateBranch(allowedBranches, studentBranch) {
  const criterion = 'Allowed Branches';
  if (!Array.isArray(allowedBranches) || allowedBranches.length === 0) {
    return {
      criterion,
      required: null,
      actual: studentBranch ?? null,
      status: 'UNKNOWN',
      explanation: 'Allowed branches are not specified in the announcement.',
    };
  }

  if (!studentBranch) {
    return {
      criterion,
      required: allowedBranches,
      actual: null,
      status: 'UNKNOWN',
      explanation: 'Your branch is missing from your academic profile.',
    };
  }

  const normalizedAllowed = allowedBranches.map((b) => b.trim().toLowerCase());
  const normalizedStudent = studentBranch.trim().toLowerCase();

  if (normalizedAllowed.includes(normalizedStudent)) {
    return {
      criterion,
      required: allowedBranches,
      actual: studentBranch,
      status: 'PASSED',
      explanation: `Your branch (${studentBranch}) is eligible.`,
    };
  }

  return {
    criterion,
    required: allowedBranches,
    actual: studentBranch,
    status: 'FAILED',
    explanation: `Your branch (${studentBranch}) is not in the allowed branches (${allowedBranches.join(', ')}).`,
  };
}

function evaluateBacklogs(backlogsAllowed, activeBacklogs) {
  const criterion = 'Active Backlogs';
  if (backlogsAllowed === null || backlogsAllowed === undefined) {
    return {
      criterion,
      required: null,
      actual: activeBacklogs ?? null,
      status: 'UNKNOWN',
      explanation: 'Backlog policy is not specified in the announcement.',
    };
  }

  if (activeBacklogs === null || activeBacklogs === undefined) {
    return {
      criterion,
      required: backlogsAllowed ? 'Allowed' : 'Not Allowed (0)',
      actual: null,
      status: 'UNKNOWN',
      explanation: 'Your active backlog count is missing from your profile.',
    };
  }

  if (backlogsAllowed === true || activeBacklogs === 0) {
    return {
      criterion,
      required: backlogsAllowed ? 'Allowed' : '0',
      actual: activeBacklogs,
      status: 'PASSED',
      explanation:
        activeBacklogs === 0
          ? 'You have 0 active backlogs.'
          : 'Active backlogs are permitted for this drive.',
    };
  }

  return {
    criterion,
    required: '0',
    actual: activeBacklogs,
    status: 'FAILED',
    explanation: `Active backlogs are not allowed, and you have ${activeBacklogs}.`,
  };
}

export function evaluateEligibility(announcementEligibility = {}, studentProfile = {}) {
  const targetScale = env.CGPA_SCALE || 10;
  const studentScale = studentProfile.cgpaScale ?? targetScale;
  const normalizedCgpa =
    studentProfile.cgpa !== null && studentProfile.cgpa !== undefined
      ? Number(((studentProfile.cgpa / studentScale) * targetScale).toFixed(4))
      : null;

  const criteriaResults = [
    evaluateNumericMinimum({
      criterion: 'Minimum 10th Percentage',
      required: announcementEligibility.minTenthPercentage,
      actual: studentProfile.tenthPercentage,
      unit: '%',
      missingReqMsg: '10th percentage cutoff is not specified in the announcement.',
      missingActualMsg: 'Your 10th percentage is missing from your profile.',
    }),
    evaluateNumericMinimum({
      criterion: 'Minimum 12th Percentage',
      required: announcementEligibility.minTwelfthPercentage,
      actual: studentProfile.twelfthPercentage,
      unit: '%',
      missingReqMsg: '12th percentage cutoff is not specified in the announcement.',
      missingActualMsg: 'Your 12th percentage is missing from your profile.',
    }),
    evaluateNumericMinimum({
      criterion: 'Minimum CGPA',
      required: announcementEligibility.minCGPA,
      actual: normalizedCgpa,
      missingReqMsg: 'CGPA cutoff is not specified in the announcement.',
      missingActualMsg: 'Your CGPA is missing from your profile.',
    }),
    evaluateBranch(announcementEligibility.allowedBranches, studentProfile.branch),
    evaluateBacklogs(
      announcementEligibility.backlogsAllowed,
      studentProfile.activeBacklogs
    ),
  ];

  const passedCount = criteriaResults.filter((c) => c.status === 'PASSED').length;
  const failedCount = criteriaResults.filter((c) => c.status === 'FAILED').length;
  const unknownCount = criteriaResults.filter((c) => c.status === 'UNKNOWN').length;

  let status = 'ELIGIBLE';
  if (failedCount > 0) {
    status = 'NOT_ELIGIBLE';
  } else if (unknownCount > 0) {
    status = 'NEEDS_MORE_INFORMATION';
  }

  return {
    status,
    criteriaResults,
    passedCount,
    failedCount,
    unknownCount,
  };
}
