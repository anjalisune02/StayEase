import bcrypt from 'bcryptjs';
import crypto from 'crypto';
import { prisma } from '../utils/prisma';
import { BadRequestError, NotFoundError, UnauthorizedError } from '../utils/errors';
import { generateAccessToken, generateRefreshToken, verifyRefreshToken } from '../utils/jwt';
import { notificationService } from './notification.service';
import { UserRole } from '../types';

export class AuthService {
  /**
   * Register a new user (Customer or Owner).
   */
  async register(data: {
    email: string;
    password: string;
    name: string;
    role?: UserRole;
    phoneNumber?: string;
  }) {
    const publicRole: 'CUSTOMER' | 'OWNER' =
      data.role === 'OWNER' ? 'OWNER' : 'CUSTOMER';

    const existing = await prisma.user.findUnique({
      where: { email: data.email.toLowerCase() },
    });

    if (existing) {
      throw new BadRequestError('An account with this email address already exists');
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(data.password, salt);

    const user = await prisma.user.create({
      data: {
        email: data.email.toLowerCase(),
        password: hashedPassword,
        name: data.name,
        role: publicRole,
        phoneNumber: data.phoneNumber,
      },
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        phoneNumber: true,
        avatar: true,
        createdAt: true,
      },
    });

    // Generate tokens
    const accessToken = generateAccessToken({
      userId: user.id,
      email: user.email,
      role: user.role,
    });

    const refreshToken = generateRefreshToken({
      userId: user.id,
      email: user.email,
      role: user.role,
    });

    // Save refresh token in DB
    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + 7);

    await prisma.refreshToken.create({
      data: {
        userId: user.id,
        token: refreshToken,
        expiresAt,
      },
    });

    // Welcome notification
    await notificationService.sendInApp(
      user.id,
      'Welcome to StayEase!',
      `Hello ${user.name}, your account has been successfully created. Explore top hotels across India!`,
      'SYSTEM'
    );

    return { user, accessToken, refreshToken };
  }

  /**
   * Authenticate user with email and password.
   */
  async login(email: string, password: string) {
    const user = await prisma.user.findUnique({
      where: { email: email.toLowerCase() },
    });

    if (!user) {
      throw new UnauthorizedError('Invalid email or password');
    }

    if (user.isSuspended) {
      throw new UnauthorizedError('Account is suspended. Please contact platform support.');
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      throw new UnauthorizedError('Invalid email or password');
    }

    const accessToken = generateAccessToken({
      userId: user.id,
      email: user.email,
      role: user.role,
    });

    const refreshToken = generateRefreshToken({
      userId: user.id,
      email: user.email,
      role: user.role,
    });

    // Save refresh token
    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + 7);

    await prisma.refreshToken.create({
      data: {
        userId: user.id,
        token: refreshToken,
        expiresAt,
      },
    });

    return {
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
        phoneNumber: user.phoneNumber,
        avatar: user.avatar,
      },
      accessToken,
      refreshToken,
    };
  }

  /**
   * Rotates refresh token and issues a new access token.
   */
  async refresh(refreshToken: string) {
    let payload;
    try {
      payload = verifyRefreshToken(refreshToken);
    } catch {
      throw new UnauthorizedError('Invalid or expired refresh token');
    }

    const tokenDoc = await prisma.refreshToken.findUnique({
      where: { token: refreshToken },
      include: { user: true },
    });

    if (!tokenDoc || tokenDoc.revoked || tokenDoc.expiresAt < new Date()) {
      throw new UnauthorizedError('Refresh token is invalid or has expired');
    }

    if (tokenDoc.user.isSuspended) {
      throw new UnauthorizedError('User account is suspended');
    }

    // Revoke used refresh token (Token Rotation pattern)
    await prisma.refreshToken.update({
      where: { id: tokenDoc.id },
      data: { revoked: true },
    });

    // Issue new tokens
    const newAccessToken = generateAccessToken({
      userId: tokenDoc.user.id,
      email: tokenDoc.user.email,
      role: tokenDoc.user.role,
    });

    const newRefreshToken = generateRefreshToken({
      userId: tokenDoc.user.id,
      email: tokenDoc.user.email,
      role: tokenDoc.user.role,
    });

    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + 7);

    await prisma.refreshToken.create({
      data: {
        userId: tokenDoc.user.id,
        token: newRefreshToken,
        expiresAt,
      },
    });

    return {
      accessToken: newAccessToken,
      refreshToken: newRefreshToken,
    };
  }

  /**
   * Logs out user by revoking their refresh token.
   */
  async logout(refreshToken: string) {
    if (!refreshToken) return;
    await prisma.refreshToken.updateMany({
      where: { token: refreshToken },
      data: { revoked: true },
    });
  }

  /**
   * Generates a password reset token and sends instruction email.
   */
  async forgotPassword(email: string) {
    const user = await prisma.user.findUnique({
      where: { email: email.toLowerCase() },
    });

    // Prevent email enumeration
    if (!user) {
      return { message: 'If an account exists, a password reset email has been sent.' };
    }

    const resetToken = crypto.randomBytes(32).toString('hex');
    const expiresAt = new Date(Date.now() + 60 * 60 * 1000); // 1 hour

    await prisma.passwordResetToken.create({
      data: {
        userId: user.id,
        token: resetToken,
        expiresAt,
      },
    });

    await notificationService.sendEmail(
      user.email,
      'StayEase - Reset Your Password',
      `<p>Use the token below to reset your password:</p><p><b>${resetToken}</b></p>`
    );

    return {
      message: 'If an account exists, a password reset email has been sent.',
      devToken: process.env.NODE_ENV !== 'production' ? resetToken : undefined,
    };
  }

  /**
   * Resets password using token.
   */
  async resetPassword(token: string, newPassword: string) {
    const tokenDoc = await prisma.passwordResetToken.findUnique({
      where: { token },
      include: { user: true },
    });

    if (!tokenDoc || tokenDoc.used || tokenDoc.expiresAt < new Date()) {
      throw new BadRequestError('Password reset token is invalid or has expired');
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(newPassword, salt);

    await prisma.$transaction([
      prisma.user.update({
        where: { id: tokenDoc.userId },
        data: { password: hashedPassword },
      }),
      prisma.passwordResetToken.update({
        where: { id: tokenDoc.id },
        data: { used: true },
      }),
      // Revoke existing refresh tokens
      prisma.refreshToken.updateMany({
        where: { userId: tokenDoc.userId },
        data: { revoked: true },
      }),
    ]);

    return { message: 'Password reset successful. Please log in with your new password.' };
  }

  /**
   * Get authenticated user profile.
   */
  async getProfile(userId: string) {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        phoneNumber: true,
        avatar: true,
        createdAt: true,
      },
    });

    if (!user) {
      throw new NotFoundError('User not found');
    }

    return user;
  }

  /**
   * Update profile.
   */
  async updateProfile(userId: string, data: { name?: string; phoneNumber?: string; avatar?: string }) {
    return prisma.user.update({
      where: { id: userId },
      data,
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        phoneNumber: true,
        avatar: true,
      },
    });
  }
}

export const authService = new AuthService();
