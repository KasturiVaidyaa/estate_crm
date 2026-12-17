import { NextFunction, Response } from 'express';
import bcrypt from 'bcryptjs';
import { AppError } from '../middleware/errorHandler';
import { AuditLog } from '../models/AuditLog';
import { Organization } from '../models/Organization';
import { User } from '../models/User';
import { recordAuditLog } from '../services/audit.service';
import { getIntegrationStatus } from '../services/integration.service';
import { AuthRequest } from '../types';

export const getSettings = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const organizationId = req.user!.organizationId;
    const [user, organization, auditLogs] = await Promise.all([
      User.findById(req.user!.userId).select('-passwordHash -passwordResetToken'),
      Organization.findById(organizationId),
      req.user!.permissions.includes('audit:view') || req.user!.roleName === 'Super Admin'
        ? AuditLog.find({ organizationId }).sort({ createdAt: -1 }).limit(30)
        : Promise.resolve([]),
    ]);

    if (!user || !organization) {
      return next(new AppError('Settings data not found', 404));
    }

    res.json({
      success: true,
      data: {
        user,
        organization,
        integrations: getIntegrationStatus(),
        auditLogs,
      },
    });
  } catch (error) {
    next(error);
  }
};

export const updateProfile = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const user = await User.findByIdAndUpdate(
      req.user!.userId,
      { $set: req.body },
      { new: true }
    ).select('-passwordHash -passwordResetToken');

    res.json({
      success: true,
      message: 'Profile updated successfully',
      data: user,
    });
  } catch (error) {
    next(error);
  }
};

export const changePassword = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { currentPassword, newPassword } = req.body as {
      currentPassword: string;
      newPassword: string;
    };

    const user = await User.findById(req.user!.userId);
    if (!user) return next(new AppError('User not found', 404));

    const valid = await bcrypt.compare(currentPassword, user.passwordHash);
    if (!valid) {
      return next(new AppError('Current password is incorrect', 400));
    }

    user.passwordHash = await bcrypt.hash(newPassword, 10);
    await user.save();

    await recordAuditLog({
      organizationId: req.user!.organizationId,
      userId: user._id.toString(),
      userEmail: user.email,
      action: 'CHANGE_PASSWORD',
      resource: 'User',
      resourceId: user._id.toString(),
    });

    res.json({
      success: true,
      message: 'Password changed successfully',
    });
  } catch (error) {
    next(error);
  }
};

export const updateNotificationPreferences = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const user = await User.findByIdAndUpdate(
      req.user!.userId,
      { $set: { notificationPreferences: req.body } },
      { new: true }
    ).select('-passwordHash -passwordResetToken');

    res.json({
      success: true,
      message: 'Notification preferences updated',
      data: user,
    });
  } catch (error) {
    next(error);
  }
};

export const updateOrganizationSettings = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const organization = await Organization.findByIdAndUpdate(
      req.user!.organizationId,
      { $set: req.body },
      { new: true }
    );

    await recordAuditLog({
      organizationId: req.user!.organizationId,
      userId: req.user!.userId,
      userEmail: req.user!.email,
      action: 'UPDATE_ORGANIZATION',
      resource: 'Organization',
      resourceId: req.user!.organizationId,
    });

    res.json({
      success: true,
      message: 'Organization settings updated',
      data: organization,
    });
  } catch (error) {
    next(error);
  }
};

export const updateSecuritySettings = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const user = await User.findByIdAndUpdate(
      req.user!.userId,
      { $set: { securitySettings: req.body } },
      { new: true }
    ).select('-passwordHash -passwordResetToken');

    await recordAuditLog({
      organizationId: req.user!.organizationId,
      userId: req.user!.userId,
      userEmail: req.user!.email,
      action: 'UPDATE_SECURITY_SETTINGS',
      resource: 'User',
      resourceId: req.user!.userId,
      details: req.body as Record<string, unknown>,
    });

    res.json({
      success: true,
      message: 'Security settings updated',
      data: user,
    });
  } catch (error) {
    next(error);
  }
};
