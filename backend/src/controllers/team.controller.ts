import { NextFunction, Response } from 'express';
import bcrypt from 'bcryptjs';
import { ALL_PERMISSIONS } from '../config/permissions';
import { AppError } from '../middleware/errorHandler';
import { Booking } from '../models/Booking';
import { Lead } from '../models/Lead';
import { Role } from '../models/Role';
import { Team } from '../models/Team';
import { User } from '../models/User';
import { recordAuditLog } from '../services/audit.service';
import { AuthRequest, PermissionKey, RoleName } from '../types';

export const getTeamOverview = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const organizationId = req.user!.organizationId;

    const [members, teams, roles, leads, bookings] = await Promise.all([
      User.find({ organizationId })
        .select('-passwordHash -passwordResetToken')
        .populate('roleId', 'name description permissions')
        .populate('teamId', 'name territory')
        .sort({ createdAt: 1 }),
      Team.find({ organizationId })
        .populate('managerId', 'name email')
        .populate('memberIds', 'name email designation'),
      Role.find({ organizationId }).sort({ name: 1 }),
      Lead.find({ organizationId }).select('assignedTo status convertedValue'),
      Booking.find({ organizationId }).select('assignedTo status totalDealValue'),
    ]);

    const memberPerformance = members.map((member) => {
      const mId = member._id.toString();
      const memberLeads = leads.filter((l) => l.assignedTo?.toString() === mId);
      const converted = memberLeads.filter((l) => l.status === 'Converted');
      const memberBookings = bookings.filter((b) => b.assignedTo?.toString() === mId);

      return {
        userId: mId,
        assignedLeads: memberLeads.length,
        convertedLeads: converted.length,
        conversionRate:
          memberLeads.length > 0
            ? Number(((converted.length / memberLeads.length) * 100).toFixed(1))
            : 0,
        bookingsCount: memberBookings.length,
        dealValue: converted.reduce((acc, l) => acc + (l.convertedValue ?? 0), 0),
      };
    });

    res.json({
      success: true,
      data: {
        members,
        teams,
        roles,
        allPermissions: ALL_PERMISSIONS,
        memberPerformance,
      },
    });
  } catch (error) {
    next(error);
  }
};

export const inviteMember = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const organizationId = req.user!.organizationId;
    const {
      name,
      email,
      phone,
      password,
      roleName,
      designation,
      territory,
      monthlyTarget,
      teamId,
    } = req.body as {
      name: string;
      email: string;
      phone?: string;
      password: string;
      roleName: RoleName;
      designation?: string;
      territory?: string;
      monthlyTarget: number;
      teamId?: string;
    };

    const existing = await User.findOne({ email: email.toLowerCase() });
    if (existing) {
      return next(new AppError('A user with this email already exists', 409));
    }

    const role = await Role.findOne({ organizationId, name: roleName });
    if (!role) {
      return next(new AppError('Selected role not found in organization', 404));
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const member = await User.create({
      organizationId,
      roleId: role._id,
      teamId: teamId || undefined,
      name,
      email: email.toLowerCase(),
      phone,
      passwordHash,
      designation: designation || roleName,
      territory,
      monthlyTarget,
      isActive: true,
    });

    if (teamId) {
      await Team.updateOne(
        { _id: teamId, organizationId },
        { $addToSet: { memberIds: member._id } }
      );
    }

    await recordAuditLog({
      organizationId,
      userId: req.user!.userId,
      userEmail: req.user!.email,
      action: 'INVITE_MEMBER',
      resource: 'User',
      resourceId: member._id.toString(),
      details: { email: member.email, roleName },
    });

    const populated = await User.findById(member._id)
      .select('-passwordHash -passwordResetToken')
      .populate('roleId', 'name description permissions')
      .populate('teamId', 'name territory');

    res.status(201).json({
      success: true,
      message: `${member.name} added as ${roleName}`,
      data: populated,
    });
  } catch (error) {
    next(error);
  }
};

export const updateMember = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const organizationId = req.user!.organizationId;
    const targetUser = await User.findOne({ _id: req.params.id, organizationId });
    if (!targetUser) {
      return next(new AppError('Team member not found', 404));
    }

    const { name, phone, roleName, designation, territory, monthlyTarget, teamId, isActive } =
      req.body as {
        name?: string;
        phone?: string;
        roleName?: RoleName;
        designation?: string;
        territory?: string;
        monthlyTarget?: number;
        teamId?: string;
        isActive?: boolean;
      };

    if (targetUser._id.toString() === req.user!.userId && isActive === false) {
      return next(new AppError('You cannot deactivate your own active account', 400));
    }

    if (roleName) {
      const role = await Role.findOne({ organizationId, name: roleName });
      if (!role) return next(new AppError('Role not found', 404));
      targetUser.roleId = role._id;
    }

    if (name !== undefined) targetUser.name = name;
    if (phone !== undefined) targetUser.phone = phone;
    if (designation !== undefined) targetUser.designation = designation;
    if (territory !== undefined) targetUser.territory = territory;
    if (monthlyTarget !== undefined) targetUser.monthlyTarget = monthlyTarget;
    if (isActive !== undefined) targetUser.isActive = isActive;
    if (teamId !== undefined) {
      targetUser.teamId = teamId ? (teamId as unknown as typeof targetUser.teamId) : undefined;
    }

    await targetUser.save();

    await recordAuditLog({
      organizationId,
      userId: req.user!.userId,
      userEmail: req.user!.email,
      action: 'UPDATE_MEMBER',
      resource: 'User',
      resourceId: targetUser._id.toString(),
      details: { roleName, isActive },
    });

    const populated = await User.findById(targetUser._id)
      .select('-passwordHash -passwordResetToken')
      .populate('roleId', 'name description permissions')
      .populate('teamId', 'name territory');

    res.json({
      success: true,
      message: 'Team member updated successfully',
      data: populated,
    });
  } catch (error) {
    next(error);
  }
};

export const createTeam = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const organizationId = req.user!.organizationId;
    const body = req.body as {
      name: string;
      description?: string;
      territory?: string;
      managerId?: string;
      memberIds: string[];
      monthlyQuota: number;
    };

    const team = await Team.create({
      organizationId,
      name: body.name,
      description: body.description,
      territory: body.territory,
      managerId: body.managerId || undefined,
      memberIds: body.memberIds,
      monthlyQuota: body.monthlyQuota,
    });

    if (body.memberIds.length > 0) {
      await User.updateMany(
        { _id: { $in: body.memberIds }, organizationId },
        { $set: { teamId: team._id } }
      );
    }

    const populated = await Team.findById(team._id)
      .populate('managerId', 'name email')
      .populate('memberIds', 'name email designation');

    res.status(201).json({
      success: true,
      message: 'Team created successfully',
      data: populated,
    });
  } catch (error) {
    next(error);
  }
};

export const updateRolePermissions = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const organizationId = req.user!.organizationId;
    const { permissions } = req.body as { permissions: PermissionKey[] };

    const role = await Role.findOne({ _id: req.params.roleId, organizationId });
    if (!role) {
      return next(new AppError('Role not found', 404));
    }

    if (role.name === 'Super Admin') {
      return next(new AppError('Super Admin permissions cannot be restricted', 400));
    }

    role.permissions = permissions;
    await role.save();

    await recordAuditLog({
      organizationId,
      userId: req.user!.userId,
      userEmail: req.user!.email,
      action: 'UPDATE_ROLE_PERMISSIONS',
      resource: 'Role',
      resourceId: role._id.toString(),
      details: { roleName: role.name, permissionCount: permissions.length },
    });

    res.json({
      success: true,
      message: `Permissions updated for ${role.name}`,
      data: role,
    });
  } catch (error) {
    next(error);
  }
};
