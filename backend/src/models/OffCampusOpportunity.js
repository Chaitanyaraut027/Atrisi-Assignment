import mongoose from 'mongoose';

const offCampusOpportunitySchema = new mongoose.Schema(
  {
    companyName: { type: String, default: null, index: true },
    jobTitle: { type: String, default: null, index: true },
    location: { type: String, default: null, index: true },
    employmentType: {
      type: String,
      enum: ['internship', 'full-time', 'part-time', 'contract', 'unknown'],
      default: 'unknown',
      index: true,
    },
    experienceRequirement: { type: String, default: null },
    educationRequirement: { type: String, default: null },
    eligibilityCriteria: {
      minCGPA: { type: Number, default: null },
      allowedBranches: { type: [String], default: [] },
      backlogsAllowed: { type: Boolean, default: null },
    },
    requiredSkills: { type: [String], default: [] },
    preferredSkills: { type: [String], default: [] },
    responsibilities: { type: [String], default: [] },
    softSkills: { type: [String], default: [] },
    applicationDeadline: { type: String, default: null },
    applicationInstructions: { type: String, default: null },
    missingInformation: { type: [String], default: [] },
    sourceType: { type: String, enum: ['text', 'pdf', 'image'], default: 'text' },
    analysisStatus: {
      type: String,
      enum: ['completed', 'partial', 'failed'],
      default: 'completed',
    },
    status: {
      type: String,
      enum: ['active', 'archived'],
      default: 'active',
      index: true,
    },
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
      index: true,
    },
  },
  { timestamps: true }
);

export const OffCampusOpportunity =
  mongoose.models.OffCampusOpportunity ||
  mongoose.model('OffCampusOpportunity', offCampusOpportunitySchema);
