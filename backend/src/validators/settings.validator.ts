import { z } from 'zod';

export const updateProfileSchema = z.object({
  name: z.string().min(2).max(80),
  phone: z.string().max(20).optional(),
  designation: z.string().max(80).optional(),
  territory: z.string().max(80).optional(),
});

export const changePasswordSchema = z.object({
  currentPassword: z.string().min(1, 'Current password is required'),
  newPassword: z.string().min(8, 'New password must be at least 8 characters').max(100),
});

export const updateNotificationPrefsSchema = z.object({
  emailAlerts: z.boolean(),
  followUpReminders: z.boolean(),
  leadAssignmentAlerts: z.boolean(),
  bookingUpdates: z.boolean(),
  dailyDigest: z.boolean(),
});

export const updateOrganizationSchema = z.object({
  name: z.string().min(2).max(120),
  phone: z.string().max(24).optional(),
  email: z.string().email().optional().or(z.literal('')),
  address: z.string().max(240).optional(),
  city: z.string().max(80).optional(),
  country: z.string().max(80).optional(),
  timezone: z.string().max(60).optional(),
  currency: z.string().max(10).optional(),
  website: z.string().max(160).optional(),
  settings: z
    .object({
      autoAssignLeads: z.boolean(),
      duplicateCheckEnabled: z.boolean(),
      defaultFollowUpHours: z.coerce.number().min(1).max(720),
      requireTwoFactorForAdmins: z.boolean(),
      sessionTimeoutMinutes: z.coerce.number().min(15).max(10080),
    })
    .optional(),
});

export const updateSecuritySettingsSchema = z.object({
  twoFactorEnabled: z.boolean(),
  loginAlerts: z.boolean(),
});
