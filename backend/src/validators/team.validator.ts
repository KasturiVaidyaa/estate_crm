import { z } from 'zod';

export const inviteMemberSchema = z.object({
  name: z.string().min(2, 'Name is required').max(80),
  email: z.string().email('Valid email is required'),
  phone: z.string().max(20).optional(),
  password: z.string().min(8, 'Temporary password must be at least 8 characters').max(100),
  roleName: z.enum([
    'Super Admin',
    'Sales Manager',
    'Sales Executive',
    'Marketer',
    'Telecaller',
  ]),
  designation: z.string().max(80).optional(),
  territory: z.string().max(80).optional(),
  monthlyTarget: z.coerce.number().min(0).default(10),
  teamId: z.string().optional().or(z.literal('')),
});

export const updateMemberSchema = z.object({
  name: z.string().min(2).max(80).optional(),
  phone: z.string().max(20).optional(),
  roleName: z
    .enum(['Super Admin', 'Sales Manager', 'Sales Executive', 'Marketer', 'Telecaller'])
    .optional(),
  designation: z.string().max(80).optional(),
  territory: z.string().max(80).optional(),
  monthlyTarget: z.coerce.number().min(0).optional(),
  teamId: z.string().optional().or(z.literal('')),
  isActive: z.boolean().optional(),
});

export const createTeamSchema = z.object({
  name: z.string().min(2, 'Team name is required').max(100),
  description: z.string().max(400).optional(),
  territory: z.string().max(80).optional(),
  managerId: z.string().optional().or(z.literal('')),
  memberIds: z.array(z.string()).default([]),
  monthlyQuota: z.coerce.number().min(0).default(50),
});

export const updateRolePermissionsSchema = z.object({
  permissions: z.array(z.string()).min(1, 'At least one permission is required'),
});
