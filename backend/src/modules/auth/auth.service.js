import crypto from 'node:crypto';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { env } from '../../config/env.js';
import { RefreshToken } from '../../models/RefreshToken.js';
import { User } from '../../models/User.js';
import { AppError } from '../../utils/AppError.js';

function hashToken(token) {
  return crypto.createHash('sha256').update(token).digest('hex');
}

function signAccessToken(user) {
  return jwt.sign(
    { sub: String(user._id), email: user.email, role: user.role },
    env.JWT_ACCESS_SECRET,
    { expiresIn: env.JWT_ACCESS_EXPIRES_IN }
  );
}

async function issueRefreshToken(userId) {
  const rawToken = crypto.randomBytes(40).toString('hex');
  const tokenHash = hashToken(rawToken);
  const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);

  await RefreshToken.create({ userId, tokenHash, expiresAt });
  return rawToken;
}

function sanitizeUser(user) {
  return {
    id: String(user._id),
    name: user.name,
    email: user.email,
    role: user.role,
    college: user.college,
    branch: user.branch,
    graduationYear: user.graduationYear,
    academicProfile: user.academicProfile,
    createdAt: user.createdAt,
  };
}

export async function registerStudent(data) {
  const existing = await User.findOne({ email: data.email }).lean();
  if (existing) {
    throw new AppError('An account with this email already exists.', 409);
  }

  const passwordHash = await bcrypt.hash(data.password, 12);
  const user = await User.create({
    name: data.name,
    email: data.email,
    passwordHash,
    role: 'student', // Always enforce student role on public registration
    college: data.college,
    branch: data.branch,
    graduationYear: data.graduationYear,
  });

  const accessToken = signAccessToken(user);
  const refreshToken = await issueRefreshToken(user._id);

  return { user: sanitizeUser(user), accessToken, refreshToken };
}

export async function loginUser({ email, password }) {
  const user = await User.findOne({ email }).select('+passwordHash');
  if (!user) {
    throw new AppError('Invalid email or password.', 401);
  }

  const valid = await bcrypt.compare(password, user.passwordHash);
  if (!valid) {
    throw new AppError('Invalid email or password.', 401);
  }

  const accessToken = signAccessToken(user);
  const refreshToken = await issueRefreshToken(user._id);

  return { user: sanitizeUser(user), accessToken, refreshToken };
}

export async function rotateRefreshToken(rawRefreshToken) {
  if (!rawRefreshToken) {
    throw new AppError('Refresh token missing.', 401);
  }

  const tokenHash = hashToken(rawRefreshToken);
  const existing = await RefreshToken.findOne({ tokenHash });

  if (!existing || existing.revokedAt || existing.expiresAt < new Date()) {
    throw new AppError('Invalid or expired refresh token.', 401);
  }

  existing.revokedAt = new Date();
  await existing.save();

  const user = await User.findById(existing.userId);
  if (!user) {
    throw new AppError('User account not found.', 401);
  }

  const accessToken = signAccessToken(user);
  const refreshToken = await issueRefreshToken(user._id);

  return { user: sanitizeUser(user), accessToken, refreshToken };
}

export async function revokeRefreshToken(rawRefreshToken) {
  if (!rawRefreshToken) return;
  const tokenHash = hashToken(rawRefreshToken);
  await RefreshToken.findOneAndUpdate(
    { tokenHash },
    { $set: { revokedAt: new Date() } }
  );
}

export async function getCurrentUser(userId) {
  const user = await User.findById(userId);
  if (!user) {
    throw new AppError('User not found.', 404);
  }
  return sanitizeUser(user);
}

export async function updateStudentProfile(userId, updates) {
  const user = await User.findByIdAndUpdate(
    userId,
    { $set: updates },
    { new: true, runValidators: true }
  );
  if (!user) {
    throw new AppError('User not found.', 404);
  }
  return sanitizeUser(user);
}
