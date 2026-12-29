import { CampusCompany } from '../../models/CampusCompany.js';
import { sendSuccess } from '../../utils/apiResponse.js';
import { asyncHandler } from '../../utils/asyncHandler.js';

function escapeRegex(str) {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

export const listCampusCompanies = asyncHandler(async (req, res) => {
  const { status = '', search = '' } = req.query;
  const filter = {};

  if (status === 'VISITED' || status === 'UPCOMING') {
    filter.visitStatus = status;
  }

  if (String(search).trim()) {
    const regex = new RegExp(escapeRegex(String(search).trim()), 'i');
    filter.$or = [{ companyName: regex }, { primaryTechStack: regex }];
  }

  const companies = await CampusCompany.find(filter)
    .sort({ srNo: 1 })
    .lean();

  return sendSuccess({
    res,
    statusCode: 200,
    message: 'Campus companies retrieved successfully',
    data: { items: companies },
  });
});
