import { InterviewExperience } from '../../models/InterviewExperience.js';
import { sendSuccess } from '../../utils/apiResponse.js';
import { asyncHandler } from '../../utils/asyncHandler.js';
import {
  createExperienceSchema,
  listExperiencesQuerySchema,
} from './experience.validation.js';

function escapeRegex(str) {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

export const createExperience = asyncHandler(async (req, res) => {
  const data = createExperienceSchema.parse(req.body);
  const created = await InterviewExperience.create({
    ...data,
    userId: req.user.id,
  });

  const populated = await InterviewExperience.findById(created._id)
    .populate('userId', 'name college branch graduationYear')
    .lean();

  return sendSuccess({
    res,
    statusCode: 201,
    message: 'Interview experience shared successfully',
    data: populated,
  });
});

export const listExperiences = asyncHandler(async (req, res) => {
  const query = listExperiencesQuerySchema.parse(req.query);
  const filter = {};

  if (query.company) {
    filter.companyName = new RegExp(escapeRegex(query.company), 'i');
  }

  const skip = (query.page - 1) * query.limit;
  const [items, total] = await Promise.all([
    InterviewExperience.find(filter)
      .populate('userId', 'name college branch graduationYear')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(query.limit)
      .lean(),
    InterviewExperience.countDocuments(filter),
  ]);

  return sendSuccess({
    res,
    statusCode: 200,
    message: 'Interview experiences retrieved successfully',
    data: {
      items,
      pagination: {
        total,
        page: query.page,
        limit: query.limit,
        totalPages: Math.ceil(total / query.limit) || 1,
      },
    },
  });
});
