import mongoose from 'mongoose';

const recruitmentRoundSchema = new mongoose.Schema(
  {
    roundNumber: { type: Number, required: true },
    roundName: { type: String, required: true },
    description: { type: String, default: null },
    topics: { type: [String], default: [] },
  },
  { _id: false }
);

const announcementSchema = new mongoose.Schema(
  {
    companyName: { type: String, default: null, index: true },
    jobRole: { type: String, default: null },
    jobDescription: { type: String, default: null },
    jobType: {
      type: String,
      enum: ['campus', 'offCampus', 'unknown'],
      default: 'unknown',
    },
    location: { type: String, default: null },
    eligibility: {
      minTenthPercentage: { type: Number, default: null },
      minTwelfthPercentage: { type: Number, default: null },
      minCGPA: { type: Number, default: null },
      allowedBranches: { type: [String], default: [] },
      backlogsAllowed: { type: Boolean, default: null },
      otherRequirements: { type: [String], default: [] },
    },
    applicationDeadline: { type: String, default: null },
    recruitmentRounds: { type: [recruitmentRoundSchema], default: [] },
    requiredSkills: { type: [String], default: [] },
    additionalInformation: { type: [String], default: [] },
    missingInformation: { type: [String], default: [] },
    sourceType: { type: String, enum: ['pdf', 'image', 'text'], default: 'text' },
    extractionMethod: { type: String, default: 'direct-text' },
    status: {
      type: String,
      enum: ['published', 'archived'],
      default: 'published',
      index: true,
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    embedding: { type: [Number], default: undefined, select: false },
    categorization: {
      category: { type: String, default: null },
      employmentType: { type: String, default: null },
      domain: { type: String, default: null },
      experienceLevel: { type: String, default: null },
      technologies: { type: [String], default: [] },
      contentHash: { type: String, default: null },
      categorizedAt: { type: Date, default: null },
    },
  },
  { timestamps: true }
);

export const Announcement =
  mongoose.models.Announcement ||
  mongoose.model('Announcement', announcementSchema);
