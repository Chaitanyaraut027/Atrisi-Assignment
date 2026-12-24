import { env } from '../../config/env.js';
import { sendSuccess } from '../../utils/apiResponse.js';
import { asyncHandler } from '../../utils/asyncHandler.js';
import {
  getCurrentUser,
  loginUser,
  registerStudent,
  revokeRefreshToken,
  rotateRefreshToken,
  updateStudentProfile,
} from './auth.service.js';
import {
  loginSchema,
  registerSchema,
  updateProfileSchema,
} from './auth.validation.js';

const REFRESH_COOKIE_NAME = 'placementai_refresh';

function setRefreshCookie(res, token) {
  const isProd = env.NODE_ENV === 'production';
  res.cookie(REFRESH_COOKIE_NAME, token, {
    httpOnly: true,
    secure: isProd,
    sameSite: isProd ? 'none' : 'lax',
    maxAge: 7 * 24 * 60 * 60 * 1000,
    path: '/api/auth',
  });
}

export const register = asyncHandler(async (req, res) => {
  const validated = registerSchema.parse(req.body);
  const { user, accessToken, refreshToken } = await registerStudent(validated);
  setRefreshCookie(res, refreshToken);

  return sendSuccess({
    res,
    statusCode: 201,
    message: 'Registration successful',
    data: { user, accessToken },
  });
});

export const login = asyncHandler(async (req, res) => {
  const validated = loginSchema.parse(req.body);
  const { user, accessToken, refreshToken } = await loginUser(validated);
  setRefreshCookie(res, refreshToken);

  return sendSuccess({
    res,
    statusCode: 200,
    message: 'Login successful',
    data: { user, accessToken },
  });
});

export const refresh = asyncHandler(async (req, res) => {
  const rawToken = req.cookies?.[REFRESH_COOKIE_NAME];
  const { user, accessToken, refreshToken } = await rotateRefreshToken(rawToken);
  setRefreshCookie(res, refreshToken);

  return sendSuccess({
    res,
    statusCode: 200,
    message: 'Session refreshed',
    data: { user, accessToken },
  });
});

export const logout = asyncHandler(async (req, res) => {
  const rawToken = req.cookies?.[REFRESH_COOKIE_NAME];
  await revokeRefreshToken(rawToken);
  res.clearCookie(REFRESH_COOKIE_NAME, { path: '/api/auth' });

  return sendSuccess({
    res,
    statusCode: 200,
    message: 'Logged out successfully',
  });
});

export const me = asyncHandler(async (req, res) => {
  const user = await getCurrentUser(req.user.id);
  return sendSuccess({
    res,
    statusCode: 200,
    message: 'User profile retrieved',
    data: { user },
  });
});

export const updateProfile = asyncHandler(async (req, res) => {
  const updates = updateProfileSchema.parse(req.body);
  const user = await updateStudentProfile(req.user.id, updates);
  return sendSuccess({
    res,
    statusCode: 200,
    message: 'Profile updated successfully',
    data: { user },
  });
});
