export type RoleName =
  | 'Super Admin'
  | 'Sales Manager'
  | 'Sales Executive'
  | 'Marketer'
  | 'Telecaller';

export type LeadStatus =
  | 'New'
  | 'Contacted'
  | 'Qualified'
  | 'Negotiation'
  | 'Converted'
  | 'Lost';

export type LeadPriority = 'Low' | 'Medium' | 'High' | 'Hot';

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  phone?: string;
  designation?: string;
  territory?: string;
  roleName: RoleName;
  permissions: string[];
  organizationId: string;
  organizationName: string;
  notificationPreferences?: {
    emailAlerts: boolean;
    followUpReminders: boolean;
    leadAssignmentAlerts: boolean;
    bookingUpdates: boolean;
    dailyDigest: boolean;
  };
  securitySettings?: {
    twoFactorEnabled: boolean;
    loginAlerts: boolean;
  };
}

export interface OrganizationInfo {
  _id: string;
  name: string;
  slug: string;
  industry: string;
  phone?: string;
  email?: string;
  address?: string;
  city?: string;
  country: string;
  timezone: string;
  currency: string;
  website?: string;
  settings: {
    autoAssignLeads: boolean;
    duplicateCheckEnabled: boolean;
    defaultFollowUpHours: number;
    requireTwoFactorForAdmins: boolean;
    sessionTimeoutMinutes: number;
  };
}

export interface PricingTier {
  id: string;
  name: string;
  badge?: string;
  tagline: string;
  pricingMode: 'custom_quote' | 'configured';
  priceLabel: string;
  billingCycleLabel: string;
  seatLimitLabel: string;
  highlighted: boolean;
  ctaLabel: string;
  features: string[];
}

export interface PricingConfig {
  configured: boolean;
  currencyNote: string;
  tiers: PricingTier[];
}

export interface LeadItem {
  _id: string;
  name: string;
  email?: string;
  phone: string;
  company?: string;
  source: string;
  propertyInterest: string;
  budget: number;
  location: string;
  assignedTo?: {
    _id: string;
    name: string;
    email?: string;
    designation?: string;
  } | null;
  status: LeadStatus;
  priority: LeadPriority;
  score: number;
  followUpDate?: string;
  notes?: string;
  convertedValue?: number;
  createdAt: string;
  updatedAt: string;
}

export interface LeadActivityItem {
  _id: string;
  type: string;
  title: string;
  description: string;
  userId?: { _id: string; name: string; email?: string };
  createdAt: string;
}

export interface CallItem {
  _id: string;
  contactName: string;
  phoneNumber: string;
  direction: 'Outbound' | 'Inbound';
  channel: 'Browser Dialer' | 'Inbound Call' | 'Manual Log';
  durationSeconds: number;
  outcome: string;
  notes?: string;
  providerStatus: string;
  calledAt: string;
  userId?: { _id: string; name: string };
  leadId?: { _id: string; name: string };
}

export interface MessageItem {
  _id: string;
  contactName: string;
  phoneNumber: string;
  channel: 'WhatsApp' | 'SMS' | 'Email';
  direction: 'Outbound' | 'Inbound';
  body: string;
  deliveryStatus: string;
  sentAt: string;
  userId?: { _id: string; name: string };
  leadId?: { _id: string; name: string };
}

export interface FollowUpItem {
  _id: string;
  leadId: {
    _id: string;
    name: string;
    phone: string;
    email?: string;
    propertyInterest: string;
    status: string;
  };
  assignedTo: {
    _id: string;
    name: string;
    email: string;
    designation?: string;
  };
  title: string;
  description?: string;
  type: 'Call' | 'WhatsApp' | 'Email' | 'Site Visit' | 'Meeting' | 'Task';
  dueDate: string;
  priority: 'Low' | 'Medium' | 'High' | 'Urgent';
  status: 'Pending' | 'Completed' | 'Overdue' | 'Cancelled';
  completionNotes?: string;
  createdAt: string;
}

export interface AutomationRuleItem {
  _id: string;
  name: string;
  description: string;
  trigger: 'LeadCreated' | 'LeadStatusChanged' | 'FollowUpOverdue' | 'BookingCreated';
  actionType: 'AssignRoundRobin' | 'CreateFollowUpTask' | 'SendNotification' | 'EscalateToManager';
  delayMinutes: number;
  isActive: boolean;
  executionCount: number;
  lastExecutedAt?: string;
}

export interface TeamMemberItem {
  _id: string;
  name: string;
  email: string;
  phone?: string;
  designation?: string;
  territory?: string;
  monthlyTarget: number;
  isActive: boolean;
  lastLoginAt?: string;
  roleId: {
    _id: string;
    name: RoleName;
    description: string;
    permissions: string[];
  };
  teamId?: {
    _id: string;
    name: string;
    territory?: string;
  };
}

export interface RoleItem {
  _id: string;
  name: RoleName;
  description: string;
  permissions: string[];
  isSystemRole: boolean;
}

export interface PermissionDefinition {
  key: string;
  module: string;
  description: string;
}

export interface TeamGroupItem {
  _id: string;
  name: string;
  description?: string;
  territory?: string;
  monthlyQuota: number;
  managerId?: { _id: string; name: string; email: string };
  memberIds: Array<{ _id: string; name: string; email: string; designation?: string }>;
}

export interface PropertyItem {
  _id: string;
  title: string;
  projectName: string;
  type: 'Apartment' | 'Villa' | 'Commercial' | 'Plot' | 'Penthouse' | 'Studio';
  location: string;
  city: string;
  price: number;
  areaSqFt: number;
  unitNumber?: string;
  status: 'Available' | 'Reserved' | 'Booked' | 'Sold';
}

export interface BookingItem {
  _id: string;
  bookingCode: string;
  customerName: string;
  customerEmail?: string;
  customerPhone: string;
  propertyTitle: string;
  unitDetails?: string;
  bookingType: 'Site Visit' | 'Unit Reservation' | 'Deal Booking';
  bookingDate: string;
  viewingSchedule?: string;
  bookingAmount: number;
  totalDealValue: number;
  status: 'Scheduled' | 'Confirmed' | 'Pending Payment' | 'Completed' | 'Cancelled';
  notes?: string;
  history: Array<{
    action: string;
    status: string;
    note?: string;
    timestamp: string;
  }>;
  assignedTo?: { _id: string; name: string; email: string };
}

export interface IncomeItem {
  _id: string;
  title: string;
  category: string;
  amount: number;
  date: string;
  paymentMethod: string;
  referenceNumber?: string;
  notes?: string;
  recordedBy?: { _id: string; name: string };
}

export interface ExpenseItem {
  _id: string;
  title: string;
  category: string;
  amount: number;
  date: string;
  paymentMethod: string;
  vendor?: string;
  referenceNumber?: string;
  notes?: string;
  recordedBy?: { _id: string; name: string };
}

export interface NotificationItem {
  _id: string;
  title: string;
  message: string;
  type: string;
  isRead: boolean;
  link?: string;
  createdAt: string;
}

export interface IntegrationStatusData {
  telephony: {
    configured: boolean;
    provider: string | null;
    fromNumber: string | null;
    requiredEnvVars: string[];
    statusMessage: string;
  };
  whatsapp: {
    configured: boolean;
    phoneNumberIdConfigured: boolean;
    requiredEnvVars: string[];
    statusMessage: string;
  };
  smtp: {
    configured: boolean;
    host: string | null;
    requiredEnvVars: string[];
    statusMessage: string;
  };
}
