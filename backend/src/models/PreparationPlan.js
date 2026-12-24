import mongoose from 'mongoose';

const preparationPlanSchema = new mongoose.Schema(
  {
    announcementId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Announcement',
      required: true,
      index: true,
    },
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
      index: true,
    },
    company: { type: String, default: null },
    role: { type: String, default: null },
    recruitmentRounds: { type: Array, default: [] },
    skillAnalysis: { type: Object, default: {} },
    prioritizedTopics: { type: Array, default: [] },
    preparationPlan: { type: Array, default: [] },
    resources: { type: Array, default: [] },
    generatedAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

export const PreparationPlan =
  mongoose.models.PreparationPlan ||
  mongoose.model('PreparationPlan', preparationPlanSchema);
