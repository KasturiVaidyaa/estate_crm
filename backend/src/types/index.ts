import { Request } from 'express';
import { Types } from 'mongoose';

export type RoleName =
  | 'Super Admin'
  | 'Sales Manager'
  | 'Sales Executive'
  | 'Marketer'
  | 'Telecaller';

export const ROLE_NAMES: RoleName[] = [
  'Super Admin',
  'Sales Manager',
  'Sales Executive',
  'Marketer',
  'Telecaller',
];

export type PermissionKey =
  | 'dashboard:view'
  | 'leads:view'
  | 'leads:create'
  | 'leads:update'
  | 'leads:delete'
  | 'leads:assign'
  | 'calls:view'
  | 'calls:create'
  | 'messages:view'
  | 'messages:create'
  | 'followups:view'
  | 'followups:manage'
  | 'automation:view'
  | 'automation:manage'
  | 'team:view'
  | 'team:manage'
  | 'roles:manage'
  | 'analytics:view'
  | 'bookings:view'
  | 'bookings:manage'
  | 'finance:view'
  | 'finance:manage'
  | 'reports:view'
  | 'reports:export'
  | 'settings:view'
  | 'settings:manage'
  | 'audit:view';

export interface AuthenticatedUserPayload {
  userId: string;
  organizationId: string;
  roleId: string;
  roleName: RoleName;
  permissions: PermissionKey[];
  email: string;
  name: string;
}

export interface AuthRequest extends Request {
  user?: AuthenticatedUserPayload;
}

export type LeadStatus =
  | 'New'
  | 'Contacted'
  | 'Qualified'
  | 'Negotiation'
  | 'Converted'
  | 'Lost';

export type LeadPriority = 'Low' | 'Medium' | 'High' | 'Hot';

export interface PaginationParams {
  page: number;
  limit: number;
  skip: number;
}

export interface ObjectIdLike {
  _id: Types.ObjectId;
}
