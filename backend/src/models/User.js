import mongoose from 'mongoose';

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      index: true,
    },
    passwordHash: { type: String, required: true, select: false },
    role: {
      type: String,
      enum: ['student', 'admin'],
      default: 'student',
      index: true,
    },
    college: { type: String, trim: true, default: '' },
    branch: { type: String, trim: true, default: '' },
    graduationYear: { type: Number, default: null },
    academicProfile: {
      tenthPercentage: { type: Number, min: 0, max: 100, default: null },
      twelfthPercentage: { type: Number, min: 0, max: 100, default: null },
      cgpa: { type: Number, min: 0, max: 10, default: null },
      cgpaScale: { type: Number, default: 10 },
      activeBacklogs: { type: Number, min: 0, default: null },
      totalBacklogs: { type: Number, min: 0, default: null },
      skills: { type: [String], default: [] },
    },
  },
  { timestamps: true }
);

export const User = mongoose.models.User || mongoose.model('User', userSchema);
