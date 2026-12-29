import mongoose from 'mongoose';

const interviewExperienceSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    companyName: { type: String, required: true, trim: true, index: true },
    jobRole: { type: String, required: true, trim: true },
    difficulty: {
      type: String,
      enum: ['EASY', 'MEDIUM', 'HARD'],
      default: 'MEDIUM',
    },
    outcome: {
      type: String,
      enum: ['SELECTED', 'REJECTED', 'IN_PROGRESS'],
      default: 'IN_PROGRESS',
    },
    experience: { type: String, required: true, trim: true },
    tips: { type: String, trim: true, default: '' },
  },
  { timestamps: true }
);

export const InterviewExperience =
  mongoose.models.InterviewExperience ||
  mongoose.model('InterviewExperience', interviewExperienceSchema);
