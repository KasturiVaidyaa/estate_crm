import { NextFunction, Response } from 'express';
import jwt from 'jsonwebtoken';
import { env } from '../config/env';
import { Role } from '../models/Role';
import { User } from '../models/User';
import { AuthRequest, PermissionKey, RoleName } from '../types';
import { AppError } from './errorHandler';

interface JwtPayloadShape {
  userId: string;
  organizationId: string;
  iat?: number;
  exp?: number;
}

export const authenticate = async (
  req: AuthRequest,
  _res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return next(new AppError('Authentication required', 401));
    }

    const token = authHeader.slice(7).trim();
    if (!token) {
      return next(new AppError('Invalid authentication token', 401));
    }

    let decoded: JwtPayloadShape;
    try {
      decoded = jwt.verify(token, env.jwtSecret) as JwtPayloadShape;
    } catch {
      return next(new AppError('Session expired or invalid token', 401));
    }

    const user = await User.findById(decoded.userId).lean();
    if (!user || !user.isActive) {
      return next(new AppError('User account is inactive or no longer exists', 401));
    }

    const role = await Role.findById(user.roleId).lean();
    if (!role || role.organizationId.toString() !== user.organizationId.toString()) {
      return next(new AppError('Assigned role not found for organization', 403));
    }

    req.user = {
      userId: user._id.toString(),
      organizationId: user.organizationId.toString(),
      roleId: role._id.toString(),
      roleName: role.name as RoleName,
      permissions: role.permissions as PermissionKey[],
      email: user.email,
      name: user.name,
    };

    next();
  } catch (error) {
    next(error);
  }
};

export const requirePermission = (...requiredPermissions: PermissionKey[]) => {
  return (req: AuthRequest, _res: Response, next: NextFunction): void => {
    if (!req.user) {
      return next(new AppError('Authentication required', 401));
    }

    if (req.user.roleName === 'Super Admin') {
      return next();
    }

    const hasAll = requiredPermissions.every((perm) => req.user?.permissions.includes(perm));
    if (!hasAll) {
      return next(
        new AppError(
          `Insufficient permissions. Required: ${requiredPermissions.join(', ')}`,
          403
        )
      );
    }

    next();
  };
};

export const requireRole = (...allowedRoles: RoleName[]) => {
  return (req: AuthRequest, _res: Response, next: NextFunction): void => {
    if (!req.user) {
      return next(new AppError('Authentication required', 401));
    }
    if (!allowedRoles.includes(req.user.roleName)) {
      return next(new AppError('Access denied for your role', 403));
    }
    next();
  };
};
