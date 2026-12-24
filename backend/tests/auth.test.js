import jwt from 'jsonwebtoken';
import request from 'supertest';
import { beforeEach, describe, expect, it, vi } from 'vitest';

const mockUserFindOne = vi.fn();
const mockUserCreate = vi.fn();
const mockUserFindById = vi.fn();
const mockRefreshCreate = vi.fn();
const mockRefreshFindOne = vi.fn();

vi.mock('../src/models/User.js', () => ({
  User: {
    findOne: mockUserFindOne,
    create: mockUserCreate,
    findById: mockUserFindById,
    countDocuments: vi.fn().mockResolvedValue(2),
    find: vi.fn().mockReturnValue({
      select: vi.fn().mockReturnThis(),
      sort: vi.fn().mockReturnThis(),
      limit: vi.fn().mockReturnThis(),
      lean: vi.fn().mockResolvedValue([]),
    }),
  },
}));

vi.mock('../src/models/RefreshToken.js', () => ({
  RefreshToken: {
    create: mockRefreshCreate,
    findOne: mockRefreshFindOne,
    findOneAndUpdate: vi.fn().mockResolvedValue(null),
  },
}));

const { env } = await import('../src/config/env.js');
const { createApp } = await import('../src/app.js');

const app = createApp();

describe('Authentication & RBAC', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockRefreshCreate.mockResolvedValue({});
  });

  it('1. Registers a new student and ignores any client-sent role', async () => {
    mockUserFindOne.mockReturnValue({ lean: vi.fn().mockResolvedValue(null) });
    mockUserCreate.mockResolvedValue({
      _id: '507f1f77bcf86cd799439011',
      name: 'Riya Patel',
      email: 'riya@college.edu',
      role: 'student',
      college: 'COEP',
      branch: 'CS',
      graduationYear: 2026,
      createdAt: new Date(),
    });

    const res = await request(app).post('/api/auth/register').send({
      name: 'Riya Patel',
      email: 'riya@college.edu',
      password: 'Password123',
      confirmPassword: 'Password123',
      college: 'COEP',
      branch: 'CS',
      graduationYear: 2026,
      role: 'admin',
    });

    expect(res.status).toBe(201);
    expect(res.body.data.user.role).toBe('student');
    expect(res.body.data.accessToken).toBeTruthy();
  });

  it('2. Rejects duplicate email registration with 409', async () => {
    mockUserFindOne.mockReturnValue({
      lean: vi.fn().mockResolvedValue({ _id: 'existing' }),
    });

    const res = await request(app).post('/api/auth/register').send({
      name: 'Riya Patel',
      email: 'riya@college.edu',
      password: 'Password123',
      confirmPassword: 'Password123',
      college: 'COEP',
      branch: 'CS',
      graduationYear: 2026,
    });

    expect(res.status).toBe(409);
  });

  it('3. Rejects unauthenticated /api/auth/me with 401', async () => {
    const res = await request(app).get('/api/auth/me');
    expect(res.status).toBe(401);
  });

  it('4. Rejects student access to /api/admin/overview with 403', async () => {
    const studentToken = jwt.sign(
      { sub: '507f1f77bcf86cd799439011', email: 's@test.com', role: 'student' },
      env.JWT_ACCESS_SECRET,
      { expiresIn: '15m' }
    );

    const res = await request(app)
      .get('/api/admin/overview')
      .set('Authorization', `Bearer ${studentToken}`);

    expect(res.status).toBe(403);
  });

  it('5. Allows admin access to /api/admin/students with 200', async () => {
    const adminToken = jwt.sign(
      { sub: '507f1f77bcf86cd799439099', email: 'a@test.com', role: 'admin' },
      env.JWT_ACCESS_SECRET,
      { expiresIn: '15m' }
    );

    const res = await request(app)
      .get('/api/admin/students')
      .set('Authorization', `Bearer ${adminToken}`);

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
  });
});
