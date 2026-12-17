import { Router } from 'express';
import { getAnalyticsOverview } from '../controllers/analytics.controller';
import {
  createBooking,
  createProperty,
  getBookingsOverview,
  updateBooking,
} from '../controllers/booking.controller';
import {
  getCommunicationOverview,
  logCall,
  sendMessage,
} from '../controllers/communication.controller';
import { getDashboardSummary } from '../controllers/dashboard.controller';
import {
  addExpense,
  addIncome,
  deleteExpense,
  deleteIncome,
  getFinanceOverview,
} from '../controllers/finance.controller';
import {
  createAutomationRule,
  createFollowUp,
  getFollowUps,
  toggleAutomationRule,
  updateFollowUp,
} from '../controllers/followup.controller';
import {
  addLeadNote,
  assignLead,
  createLead,
  deleteLead,
  getLeadById,
  getLeads,
  getLeadSources,
  updateLead,
} from '../controllers/lead.controller';
import {
  getNotifications,
  markAllNotificationsRead,
  markNotificationRead,
} from '../controllers/notification.controller';
import { exportReportCsv, getReportsOverview } from '../controllers/report.controller';
import {
  changePassword,
  getSettings,
  updateNotificationPreferences,
  updateOrganizationSettings,
  updateProfile,
  updateSecuritySettings,
} from '../controllers/settings.controller';
import {
  createTeam,
  getTeamOverview,
  inviteMember,
  updateMember,
  updateRolePermissions,
} from '../controllers/team.controller';
import { authenticate, requirePermission } from '../middleware/auth';
import { validateBody } from '../middleware/validate';
import {
  createBookingSchema,
  createPropertySchema,
  updateBookingSchema,
} from '../validators/booking.validator';
import { createCallSchema, createMessageSchema } from '../validators/communication.validator';
import { createExpenseSchema, createIncomeSchema } from '../validators/finance.validator';
import {
  createAutomationRuleSchema,
  createFollowUpSchema,
  updateFollowUpSchema,
} from '../validators/followup.validator';
import {
  addLeadNoteSchema,
  assignLeadSchema,
  createLeadSchema,
  updateLeadSchema,
} from '../validators/lead.validator';
import {
  changePasswordSchema,
  updateNotificationPrefsSchema,
  updateOrganizationSchema,
  updateProfileSchema,
  updateSecuritySettingsSchema,
} from '../validators/settings.validator';
import {
  createTeamSchema,
  inviteMemberSchema,
  updateMemberSchema,
  updateRolePermissionsSchema,
} from '../validators/team.validator';

const router = Router();

router.use(authenticate);

// Dashboard
router.get('/dashboard', requirePermission('dashboard:view'), getDashboardSummary);

// Notifications
router.get('/notifications', getNotifications);
router.patch('/notifications/read-all', markAllNotificationsRead);
router.patch('/notifications/:id/read', markNotificationRead);

// Leads
router.get('/leads', requirePermission('leads:view'), getLeads);
router.get('/leads/sources', requirePermission('leads:view'), getLeadSources);
router.get('/leads/:id', requirePermission('leads:view'), getLeadById);
router.post('/leads', requirePermission('leads:create'), validateBody(createLeadSchema), createLead);
router.put('/leads/:id', requirePermission('leads:update'), validateBody(updateLeadSchema), updateLead);
router.delete('/leads/:id', requirePermission('leads:delete'), deleteLead);
router.patch('/leads/:id/assign', requirePermission('leads:assign'), validateBody(assignLeadSchema), assignLead);
router.post('/leads/:id/notes', requirePermission('leads:update'), validateBody(addLeadNoteSchema), addLeadNote);

// Calling & Communication
router.get('/communications', requirePermission('calls:view'), getCommunicationOverview);
router.post('/communications/calls', requirePermission('calls:create'), validateBody(createCallSchema), logCall);
router.post('/communications/messages', requirePermission('messages:create'), validateBody(createMessageSchema), sendMessage);

// Follow-up Automation
router.get('/followups', requirePermission('followups:view'), getFollowUps);
router.post('/followups', requirePermission('followups:manage'), validateBody(createFollowUpSchema), createFollowUp);
router.put('/followups/:id', requirePermission('followups:manage'), validateBody(updateFollowUpSchema), updateFollowUp);
router.post('/automation-rules', requirePermission('automation:manage'), validateBody(createAutomationRuleSchema), createAutomationRule);
router.patch('/automation-rules/:id/toggle', requirePermission('automation:manage'), toggleAutomationRule);

// Team Management & RBAC
router.get('/team', requirePermission('team:view'), getTeamOverview);
router.post('/team/members', requirePermission('team:manage'), validateBody(inviteMemberSchema), inviteMember);
router.put('/team/members/:id', requirePermission('team:manage'), validateBody(updateMemberSchema), updateMember);
router.post('/team/groups', requirePermission('team:manage'), validateBody(createTeamSchema), createTeam);
router.put('/team/roles/:roleId/permissions', requirePermission('roles:manage'), validateBody(updateRolePermissionsSchema), updateRolePermissions);

// Analytics
router.get('/analytics', requirePermission('analytics:view'), getAnalyticsOverview);

// Bookings & Properties
router.get('/bookings', requirePermission('bookings:view'), getBookingsOverview);
router.post('/bookings', requirePermission('bookings:manage'), validateBody(createBookingSchema), createBooking);
router.put('/bookings/:id', requirePermission('bookings:manage'), validateBody(updateBookingSchema), updateBooking);
router.post('/properties', requirePermission('bookings:manage'), validateBody(createPropertySchema), createProperty);

// Income & Expenses
router.get('/finance', requirePermission('finance:view'), getFinanceOverview);
router.post('/finance/income', requirePermission('finance:manage'), validateBody(createIncomeSchema), addIncome);
router.post('/finance/expenses', requirePermission('finance:manage'), validateBody(createExpenseSchema), addExpense);
router.delete('/finance/income/:id', requirePermission('finance:manage'), deleteIncome);
router.delete('/finance/expenses/:id', requirePermission('finance:manage'), deleteExpense);

// Reports & CSV Export
router.get('/reports', requirePermission('reports:view'), getReportsOverview);
router.get('/reports/export/:type', requirePermission('reports:export'), exportReportCsv);

// Settings
router.get('/settings', requirePermission('settings:view'), getSettings);
router.put('/settings/profile', requirePermission('settings:view'), validateBody(updateProfileSchema), updateProfile);
router.put('/settings/password', requirePermission('settings:view'), validateBody(changePasswordSchema), changePassword);
router.put('/settings/notifications', requirePermission('settings:view'), validateBody(updateNotificationPrefsSchema), updateNotificationPreferences);
router.put('/settings/organization', requirePermission('settings:manage'), validateBody(updateOrganizationSchema), updateOrganizationSettings);
router.put('/settings/security', requirePermission('settings:view'), validateBody(updateSecuritySettingsSchema), updateSecuritySettings);

export default router;
