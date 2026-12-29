import mongoose from 'mongoose';

const campusCompanySchema = new mongoose.Schema(
  {
    srNo: { type: Number, required: true, unique: true, index: true },
    companyName: { type: String, required: true, trim: true, index: true },
    primaryTechStack: { type: [String], default: [] },
    interviewRounds: { type: [String], default: [] },
    packageLpa: { type: String, default: 'Not specified' },
    visitStatus: {
      type: String,
      enum: ['VISITED', 'UPCOMING'],
      default: 'UPCOMING',
      index: true,
    },
    probableArrivalDate: { type: String, default: null },
    branches: {
      type: [String],
      default: ['CSBS', 'CSE', 'CSE (AIML & DS)', 'E&TC'],
    },
  },
  { timestamps: true }
);

export const CampusCompany =
  mongoose.models.CampusCompany ||
  mongoose.model('CampusCompany', campusCompanySchema);
