import crypto from 'crypto';
import { NextFunction, Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { env } from '../config/env';
import { AppError } from '../middleware/errorHandler';
import { Organization } from '../models/Organization';
import { Role } from '../models/Role';
import { User } from '../models/User';
import { recordAuditLog } from '../services/audit.service';
import { createOrganizationDefaults } from '../services/seed.service';
import { AuthRequest, RoleName } from '../types';

const signToken = (userId: string, organizationId: string): string => {
  return jwt.sign({ userId, organizationId }, env.jwtSecret, {
    expiresIn: env.jwtExpiresIn as jwt.SignOptions['expiresIn'],
  });
};

const toSlug = (name: string): string => {
  const base = name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 40);
  const suffix = crypto.randomBytes(3).toString('hex');
  return `${base || 'org'}-${suffix}`;
};

export const signup = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { organizationName, name, email, phone, password, city } = req.body as {
      organizationName: string;
      name: string;
      email: string;
      phone?: string;
      password: string;
      city?: string;
    };

    const existingUser = await User.findOne({ email: email.toLowerCase() });
    if (existingUser) {
      return next(new AppError('An account with this email already exists', 409));
    }

    const organization = await Organization.create({
      name: organizationName,
      slug: toSlug(organizationName),
      email: email.toLowerCase(),
      phone,
      city,
    });

    const rolesMap = await createOrganizationDefaults(organization._id.toString());
    const superAdminRole = rolesMap['Super Admin'];

    const passwordHash = await bcrypt.hash(password, 10);
    const user = await User.create({
      organizationId: organization._id,
      roleId: superAdminRole._id,
      name,
      email: email.toLowerCase(),
      phone,
      passwordHash,
      designation: 'Organization Owner',
      isActive: true,
      lastLoginAt: new Date(),
    });

    await recordAuditLog({
      organizationId: organization._id.toString(),
      userId: user._id.toString(),
      userEmail: user.email,
      action: 'SIGNUP',
      resource: 'Organization',
      resourceId: organization._id.toString(),
      ipAddress: req.ip,
    });

    const token = signToken(user._id.toString(), organization._id.toString());

    res.status(201).json({
      success: true,
      message: 'Workspace created successfully',
      data: {
        token,
        user: {
          id: user._id,
          name: user.name,
          email: user.email,
          phone: user.phone,
          designation: user.designation,
          roleName: superAdminRole.name,
          permissions: superAdminRole.permissions,
          organizationId: organization._id,
          organizationName: organization.name,
        },
      },
    });
  } catch (error) {
    next(error);
  }
};

export const login = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { email, password } = req.body as { email: string; password: string };

    const user = await User.findOne({ email: email.toLowerCase() });
    if (!user) {
      return next(new AppError('Invalid email or password', 401));
    }

    if (!user.isActive) {
      return next(new AppError('Your account has been deactivated. Contact your administrator.', 403));
    }

    const isMatch = await bcrypt.compare(password, user.passwordHash);
    if (!isMatch) {
      return next(new AppError('Invalid email or password', 401));
    }

    const role = await Role.findById(user.roleId);
    const organization = await Organization.findById(user.organizationId);
    if (!role || !organization) {
      return next(new AppError('Workspace or role configuration missing', 403));
    }

    user.lastLoginAt = new Date();
    await user.save();

    await recordAuditLog({
      organizationId: organization._id.toString(),
      userId: user._id.toString(),
      userEmail: user.email,
      action: 'LOGIN',
      resource: 'User',
      resourceId: user._id.toString(),
      ipAddress: req.ip,
    });

    const token = signToken(user._id.toString(), organization._id.toString());

    res.json({
      success: true,
      message: 'Logged in successfully',
      data: {
        token,
        user: {
          id: user._id,
          name: user.name,
          email: user.email,
          phone: user.phone,
          designation: user.designation,
          roleName: role.name as RoleName,
          permissions: role.permissions,
          organizationId: organization._id,
          organizationName: organization.name,
        },
      },
    });
  } catch (error) {
    next(error);
  }
};

export const forgotPassword = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { email } = req.body as { email: string };
    const user = await User.findOne({ email: email.toLowerCase() });

    let devResetToken: string | undefined;
    if (user) {
      const rawToken = crypto.randomBytes(24).toString('hex');
      const hashedToken = crypto.createHash('sha256').update(rawToken).digest('hex');
      user.passwordResetToken = hashedToken;
      user.passwordResetExpires = new Date(Date.now() + 30 * 60 * 1000);
      await user.save();

      if (env.nodeEnv !== 'production') {
        devResetToken = rawToken;
      }
    }

    res.json({
      success: true,
      message:
        'If an account exists for that email address, password reset instructions have been generated.',
      ...(devResetToken ? { devResetToken } : {}),
    });
  } catch (error) {
    next(error);
  }
};

export const resetPassword = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { token, newPassword } = req.body as { token: string; newPassword: string };
    const hashedToken = crypto.createHash('sha256').update(token).digest('hex');

    const user = await User.findOne({
      passwordResetToken: hashedToken,
      passwordResetExpires: { $gt: new Date() },
    });

    if (!user) {
      return next(new AppError('Reset token is invalid or has expired', 400));
    }

    user.passwordHash = await bcrypt.hash(newPassword, 10);
    user.passwordResetToken = undefined;
    user.passwordResetExpires = undefined;
    await user.save();

    await recordAuditLog({
      organizationId: user.organizationId.toString(),
      userId: user._id.toString(),
      userEmail: user.email,
      action: 'PASSWORD_RESET',
      resource: 'User',
      resourceId: user._id.toString(),
      ipAddress: req.ip,
    });

    res.json({
      success: true,
      message: 'Password updated successfully. You may now sign in.',
    });
  } catch (error) {
    next(error);
  }
};

export const getMe = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    if (!req.user) {
      return next(new AppError('Authentication required', 401));
    }

    const user = await User.findById(req.user.userId).select('-passwordHash -passwordResetToken');
    const organization = await Organization.findById(req.user.organizationId);

    if (!user || !organization) {
      return next(new AppError('Account not found', 404));
    }

    res.json({
      success: true,
      data: {
        user: {
          id: user._id,
          name: user.name,
          email: user.email,
          phone: user.phone,
          designation: user.designation,
          territory: user.territory,
          roleName: req.user.roleName,
          permissions: req.user.permissions,
          organizationId: organization._id,
          organizationName: organization.name,
          notificationPreferences: user.notificationPreferences,
          securitySettings: user.securitySettings,
        },
        organization,
      },
    });
  } catch (error) {
    next(error);
  }
};
