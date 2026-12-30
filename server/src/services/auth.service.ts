import bcrypt from 'bcryptjs';
import { prisma } from '../lib/prisma.js';
import { Conflict, Unauthorized } from '../lib/errors.js';
import { signToken, type AuthUser } from '../middleware/auth.js';

export const authService = {
  async register(input: { name: string; email: string; password: string }) {
    const email = input.email.trim().toLowerCase();
    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) {
      throw Conflict('An account with this email address already exists.');
    }

    const passwordHash = await bcrypt.hash(input.password, 12);
    const user = await prisma.user.create({
      data: {
        name: input.name.trim(),
        email,
        passwordHash,
        preferencesJson: {
          theme: 'light',
          defaultExamDuration: 30,
          defaultPassingScore: 60,
        },
      },
      select: { id: true, email: true, name: true, role: true, createdAt: true, preferencesJson: true },
    });

    const token = signToken(user as AuthUser);
    return { user, token };
  },

  async login(input: { email: string; password: string }) {
    const email = input.email.trim().toLowerCase();
    const user = await prisma.user.findUnique({ where: { email } });
    if (!user) {
      throw Unauthorized('Invalid email or password.');
    }

    const valid = await bcrypt.compare(input.password, user.passwordHash);
    if (!valid) {
      throw Unauthorized('Invalid email or password.');
    }

    const safeUser = {
      id: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
      createdAt: user.createdAt,
      preferencesJson: user.preferencesJson,
    };

    const token = signToken(safeUser as AuthUser);
    return { user: safeUser, token };
  },

  async getProfile(userId: string) {
    return prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        createdAt: true,
        preferencesJson: true,
        _count: {
          select: {
            courses: true,
            questions: true,
            exams: true,
            attempts: true,
            flashcards: true,
          },
        },
      },
    });
  },

  async updateProfile(userId: string, data: { name?: string; preferencesJson?: Record<string, unknown> }) {
    const existing = await prisma.user.findUnique({ where: { id: userId } });
    const mergedPrefs =
      data.preferencesJson !== undefined
        ? { ...((existing?.preferencesJson as Record<string, unknown>) || {}), ...data.preferencesJson }
        : undefined;

    return prisma.user.update({
      where: { id: userId },
      data: {
        ...(data.name !== undefined ? { name: data.name.trim() } : {}),
        ...(mergedPrefs !== undefined ? { preferencesJson: mergedPrefs as never } : {}),
      },
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        createdAt: true,
        preferencesJson: true,
      },
    });
  },
};
