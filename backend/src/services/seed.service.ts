import bcrypt from 'bcryptjs';
import {
  ALL_PERMISSIONS,
  DEFAULT_ROLE_PERMISSIONS,
  ROLE_DESCRIPTIONS,
} from '../config/permissions';
import { AuditLog } from '../models/AuditLog';
import { AutomationRule } from '../models/AutomationRule';
import { Booking } from '../models/Booking';
import { Call } from '../models/Call';
import { Expense } from '../models/Expense';
import { FollowUp } from '../models/FollowUp';
import { Income } from '../models/Income';
import { Lead } from '../models/Lead';
import { LeadActivity } from '../models/LeadActivity';
import { LeadSource } from '../models/LeadSource';
import { Message } from '../models/Message';
import { Notification } from '../models/Notification';
import { Organization } from '../models/Organization';
import { Permission } from '../models/Permission';
import { Property } from '../models/Property';
import { IRole, Role } from '../models/Role';
import { Team } from '../models/Team';
import { User } from '../models/User';
import { ROLE_NAMES, RoleName } from '../types';

export const ensureGlobalPermissions = async (): Promise<void> => {
  for (const perm of ALL_PERMISSIONS) {
    await Permission.updateOne(
      { key: perm.key },
      { $setOnInsert: perm },
      { upsert: true }
    );
  }
};

export const createOrganizationDefaults = async (
  organizationId: string
): Promise<Record<RoleName, IRole>> => {
  await ensureGlobalPermissions();

  const rolesMap = {} as Record<RoleName, IRole>;
  for (const roleName of ROLE_NAMES) {
    let role = await Role.findOne({ organizationId, name: roleName });
    if (!role) {
      role = await Role.create({
        organizationId,
        name: roleName,
        description: ROLE_DESCRIPTIONS[roleName],
        permissions: DEFAULT_ROLE_PERMISSIONS[roleName],
        isSystemRole: true,
      });
    }
    rolesMap[roleName] = role;
  }

  const defaultSources: Array<{
    name: string;
    channelType: 'Website' | 'WhatsApp' | 'Meta Ads' | 'Google Ads' | 'Portal' | 'Referral' | 'Walk-in';
  }> = [
    { name: 'Website Demo Forms', channelType: 'Website' },
    { name: 'WhatsApp Business', channelType: 'WhatsApp' },
    { name: 'Meta Ads', channelType: 'Meta Ads' },
    { name: 'Google Ads', channelType: 'Google Ads' },
    { name: '99acres / MagicBricks', channelType: 'Portal' },
    { name: 'Client Referral', channelType: 'Referral' },
    { name: 'Site Walk-in', channelType: 'Walk-in' },
  ];

  for (const src of defaultSources) {
    await LeadSource.updateOne(
      { organizationId, name: src.name },
      { $setOnInsert: { organizationId, ...src, isActive: true, leadsCount: 0 } },
      { upsert: true }
    );
  }

  const existingRules = await AutomationRule.countDocuments({ organizationId });
  if (existingRules === 0) {
    await AutomationRule.insertMany([
      {
        organizationId,
        name: 'Auto-Schedule Initial Follow-up',
        description: 'Creates a follow-up call task 2 hours after a new lead enters the CRM.',
        trigger: 'LeadCreated',
        actionType: 'CreateFollowUpTask',
        delayMinutes: 120,
        isActive: true,
        executionCount: 14,
      },
      {
        organizationId,
        name: 'New Lead Assignment Alert',
        description: 'Sends an immediate in-app notification to the assigned sales representative.',
        trigger: 'LeadCreated',
        actionType: 'SendNotification',
        delayMinutes: 0,
        isActive: true,
        executionCount: 28,
      },
      {
        organizationId,
        name: 'Overdue Follow-up Escalation',
        description: 'Flags overdue follow-up tasks for Sales Manager review after 2 hours.',
        trigger: 'FollowUpOverdue',
        actionType: 'EscalateToManager',
        delayMinutes: 120,
        isActive: true,
        executionCount: 6,
      },
    ]);
  }

  return rolesMap;
};

export const seedSampleWorkspace = async (): Promise<void> => {
  await ensureGlobalPermissions();

  const existingOrg = await Organization.findOne({ slug: 'skyline-estates' });
  if (existingOrg) {
    return;
  }

  const org = await Organization.create({
    name: 'Skyline Estates Pvt Ltd',
    slug: 'skyline-estates',
    industry: 'Real Estate & Property Development',
    phone: '+91 98765 43210',
    email: 'contact@skylineestates.demo',
    address: 'Level 14, Horizon Business Bay, Bandra Kurla Complex',
    city: 'Mumbai',
    country: 'India',
    timezone: 'Asia/Kolkata',
    currency: 'INR',
    website: 'https://skylineestates.demo',
  });

  const rolesMap = await createOrganizationDefaults(org._id.toString());
  const passwordHash = await bcrypt.hash('Estate@123', 10);

  const priya = await User.create({
    organizationId: org._id,
    roleId: rolesMap['Super Admin']._id,
    name: 'Priya Nair',
    email: 'priya@skylineestates.demo',
    phone: '+91 98201 11001',
    passwordHash,
    designation: 'VP of Sales',
    territory: 'Pan-India',
    monthlyTarget: 25,
    isActive: true,
  });

  const ananya = await User.create({
    organizationId: org._id,
    roleId: rolesMap['Sales Manager']._id,
    name: 'Ananya Sharma',
    email: 'ananya@skylineestates.demo',
    phone: '+91 98201 11002',
    passwordHash,
    designation: 'Regional Lead',
    territory: 'West India',
    monthlyTarget: 20,
    isActive: true,
  });

  const rohan = await User.create({
    organizationId: org._id,
    roleId: rolesMap['Sales Executive']._id,
    name: 'Rohan Verma',
    email: 'rohan@skylineestates.demo',
    phone: '+91 98201 11003',
    passwordHash,
    designation: 'Senior Property Advisor',
    territory: 'Mumbai & Pune',
    monthlyTarget: 15,
    isActive: true,
  });

  const meera = await User.create({
    organizationId: org._id,
    roleId: rolesMap.Marketer._id,
    name: 'Meera Krishnan',
    email: 'meera@skylineestates.demo',
    phone: '+91 98201 11004',
    passwordHash,
    designation: 'Growth & Campaign Lead',
    territory: 'Digital Channels',
    monthlyTarget: 40,
    isActive: true,
  });

  const dev = await User.create({
    organizationId: org._id,
    roleId: rolesMap.Telecaller._id,
    name: 'Dev Patel',
    email: 'dev@skylineestates.demo',
    phone: '+91 98201 11005',
    passwordHash,
    designation: 'Inside Sales Specialist',
    territory: 'Bengaluru & Mumbai',
    monthlyTarget: 30,
    isActive: true,
  });

  const westTeam = await Team.create({
    organizationId: org._id,
    name: 'Mumbai & West Luxury Desk',
    description: 'High-value residential and commercial closures across Mumbai and Pune.',
    territory: 'West India',
    managerId: ananya._id,
    memberIds: [ananya._id, rohan._id, dev._id],
    monthlyQuota: 45,
  });

  await User.updateMany(
    { _id: { $in: [ananya._id, rohan._id, dev._id] } },
    { $set: { teamId: westTeam._id } }
  );

  const properties = await Property.insertMany([
    {
      organizationId: org._id,
      title: 'Skyline Crest 3BHK Sea-View Residence',
      projectName: 'Skyline Crest',
      type: 'Apartment',
      location: 'Worli Sea Face',
      city: 'Mumbai',
      price: 42500000,
      areaSqFt: 1850,
      unitNumber: 'A-1904',
      status: 'Available',
    },
    {
      organizationId: org._id,
      title: 'Emerald Courtyard 4BHK Villa',
      projectName: 'Emerald Courtyard',
      type: 'Villa',
      location: 'Whitefield',
      city: 'Bengaluru',
      price: 31000000,
      areaSqFt: 3200,
      unitNumber: 'V-14',
      status: 'Reserved',
    },
    {
      organizationId: org._id,
      title: 'Orion Commercial Grade-A Suite',
      projectName: 'Orion Business Park',
      type: 'Commercial',
      location: 'Bandra Kurla Complex',
      city: 'Mumbai',
      price: 58000000,
      areaSqFt: 2600,
      unitNumber: 'C-802',
      status: 'Available',
    },
  ]);

  const now = Date.now();
  const day = 24 * 60 * 60 * 1000;

  const leads = await Lead.insertMany([
    {
      organizationId: org._id,
      name: 'Sneha Kulkarni',
      email: 'sneha.kulkarni@velocecloud.in',
      phone: '+91 98204 51290',
      company: 'Veloce Cloud',
      source: 'WhatsApp Business',
      propertyInterest: 'Skyline Crest 3BHK',
      budget: 42500000,
      location: 'Worli, Mumbai',
      assignedTo: rohan._id,
      status: 'Qualified',
      priority: 'Hot',
      score: 94,
      followUpDate: new Date(now + day),
      notes: 'Requested floor plan and RERA certificate before site visit.',
      createdBy: priya._id,
    },
    {
      organizationId: org._id,
      name: 'Vikram Desai',
      email: 'vikram@paygridlabs.com',
      phone: '+91 98111 22034',
      company: 'PayGrid Labs',
      source: 'Website Demo Forms',
      propertyInterest: 'Orion Commercial Suite',
      budget: 58000000,
      location: 'BKC, Mumbai',
      assignedTo: rohan._id,
      status: 'Negotiation',
      priority: 'High',
      score: 88,
      followUpDate: new Date(now + 2 * day),
      notes: 'Evaluating payment milestone schedule with finance head.',
      createdBy: ananya._id,
    },
    {
      organizationId: org._id,
      name: 'Kavya Iyer',
      email: 'kavya.iyer@cloudbridge.io',
      phone: '+91 98204 51299',
      company: 'CloudBridge',
      source: 'Meta Ads',
      propertyInterest: 'Emerald Courtyard 4BHK Villa',
      budget: 31000000,
      location: 'Whitefield, Bengaluru',
      assignedTo: dev._id,
      status: 'Contacted',
      priority: 'High',
      score: 85,
      followUpDate: new Date(now + day),
      notes: 'Discovery call positive; interested in weekend family viewing.',
      createdBy: meera._id,
    },
    {
      organizationId: org._id,
      name: 'Arjun Mehta',
      email: 'arjun@finscale.in',
      phone: '+91 98330 44120',
      company: 'FinScale',
      source: 'Client Referral',
      propertyInterest: 'Skyline Crest Penthouse',
      budget: 65000000,
      location: 'Worli, Mumbai',
      assignedTo: ananya._id,
      status: 'Converted',
      priority: 'Hot',
      score: 96,
      convertedValue: 64000000,
      convertedAt: new Date(now - 3 * day),
      notes: 'Booking token confirmed via RTGS.',
      createdBy: priya._id,
    },
    {
      organizationId: org._id,
      name: 'Kabir Malhotra',
      email: 'kabir@apexretail.in',
      phone: '+91 97650 88101',
      company: 'Apex Retail',
      source: 'Google Ads',
      propertyInterest: '2BHK Investment Unit',
      budget: 18500000,
      location: 'Kharadi, Pune',
      assignedTo: dev._id,
      status: 'New',
      priority: 'Medium',
      score: 74,
      followUpDate: new Date(now + 12 * 60 * 60 * 1000),
      notes: 'Submitted inquiry from Google Search campaign.',
      createdBy: meera._id,
    },
    {
      organizationId: org._id,
      name: 'Neha Kapoor',
      email: 'neha.kapoor@example.com',
      phone: '+91 98450 31029',
      company: 'Independent Buyer',
      source: '99acres / MagicBricks',
      propertyInterest: '3BHK Ready-to-Move',
      budget: 24000000,
      location: 'Indiranagar, Bengaluru',
      assignedTo: rohan._id,
      status: 'Lost',
      priority: 'Low',
      score: 42,
      notes: 'Opted for resale apartment closer to school.',
      createdBy: dev._id,
    },
  ]);

  await LeadActivity.insertMany([
    {
      organizationId: org._id,
      leadId: leads[0]._id,
      userId: rohan._id,
      type: 'Call',
      title: 'Discovery Call Completed',
      description: 'Discussed 3BHK sea-facing inventory on 19th floor. Demo & site visit proposed.',
    },
    {
      organizationId: org._id,
      leadId: leads[3]._id,
      userId: ananya._id,
      type: 'Booking',
      title: 'Deal Converted & Token Received',
      description: 'Unit A-1904 reservation finalized with initial token payout.',
    },
  ]);

  await Call.insertMany([
    {
      organizationId: org._id,
      leadId: leads[2]._id,
      userId: dev._id,
      contactName: 'Kavya Iyer',
      phoneNumber: '+91 98204 51299',
      direction: 'Outbound',
      channel: 'Browser Dialer',
      durationSeconds: 252,
      outcome: 'Demo Booked',
      notes: 'Shared Emerald Courtyard brochure and confirmed Saturday 11 AM visit.',
      providerStatus: 'Logged Locally',
      calledAt: new Date(now - 2 * 60 * 60 * 1000),
    },
    {
      organizationId: org._id,
      leadId: leads[0]._id,
      userId: rohan._id,
      contactName: 'Sneha Kulkarni',
      phoneNumber: '+91 98204 51290',
      direction: 'Outbound',
      channel: 'Browser Dialer',
      durationSeconds: 405,
      outcome: 'Site Visit Scheduled',
      notes: 'Confirmed floor plan walkthrough.',
      providerStatus: 'Logged Locally',
      calledAt: new Date(now - 5 * 60 * 60 * 1000),
    },
    {
      organizationId: org._id,
      leadId: leads[1]._id,
      userId: rohan._id,
      contactName: 'Vikram Desai',
      phoneNumber: '+91 98111 22034',
      direction: 'Inbound',
      channel: 'Inbound Call',
      durationSeconds: 198,
      outcome: 'Follow-up',
      notes: 'Asked for revised GST breakup on commercial lease-back.',
      providerStatus: 'Logged Locally',
      calledAt: new Date(now - day),
    },
  ]);

  await Message.insertMany([
    {
      organizationId: org._id,
      leadId: leads[2]._id,
      userId: dev._id,
      contactName: 'Kavya Iyer',
      phoneNumber: '+91 98204 51299',
      channel: 'WhatsApp',
      direction: 'Outbound',
      body: 'Hi Kavya, sharing the pricing sheet and site visit schedule we discussed on our call.',
      deliveryStatus: 'Logged Locally',
      sentAt: new Date(now - 90 * 60 * 1000),
    },
    {
      organizationId: org._id,
      leadId: leads[0]._id,
      userId: rohan._id,
      contactName: 'Sneha Kulkarni',
      phoneNumber: '+91 98204 51290',
      channel: 'WhatsApp',
      direction: 'Inbound',
      body: 'Received the floor plan, thank you! See you on Friday.',
      deliveryStatus: 'Logged Locally',
      sentAt: new Date(now - 4 * 60 * 60 * 1000),
    },
  ]);

  await FollowUp.insertMany([
    {
      organizationId: org._id,
      leadId: leads[0]._id,
      assignedTo: rohan._id,
      createdBy: ananya._id,
      title: 'Confirm Friday Worli site visit',
      description: 'Send Google Maps pin and gate pass to Sneha Kulkarni.',
      type: 'Site Visit',
      dueDate: new Date(now + 18 * 60 * 60 * 1000),
      priority: 'High',
      status: 'Pending',
    },
    {
      organizationId: org._id,
      leadId: leads[1]._id,
      assignedTo: rohan._id,
      createdBy: priya._id,
      title: 'Send revised payment schedule to Vikram Desai',
      description: 'Share 20:80 construction-linked slab proposal.',
      type: 'Email',
      dueDate: new Date(now + 6 * 60 * 60 * 1000),
      priority: 'Urgent',
      status: 'Pending',
    },
    {
      organizationId: org._id,
      leadId: leads[4]._id,
      assignedTo: dev._id,
      createdBy: meera._id,
      title: 'Initial qualification call - Kabir Malhotra',
      description: 'Verify budget range and investment vs self-use preference.',
      type: 'Call',
      dueDate: new Date(now - 2 * 60 * 60 * 1000),
      priority: 'High',
      status: 'Overdue',
    },
  ]);

  const bookings = await Booking.insertMany([
    {
      organizationId: org._id,
      bookingCode: 'BK-2026-101',
      leadId: leads[3]._id,
      propertyId: properties[0]._id,
      assignedTo: ananya._id,
      customerName: 'Arjun Mehta',
      customerEmail: 'arjun@finscale.in',
      customerPhone: '+91 98330 44120',
      propertyTitle: 'Skyline Crest 3BHK Sea-View Residence',
      unitDetails: 'Tower A • Floor 19 • Unit A-1904',
      bookingType: 'Deal Booking',
      bookingDate: new Date(now - 3 * day),
      viewingSchedule: new Date(now - 6 * day),
      bookingAmount: 1500000,
      totalDealValue: 42500000,
      status: 'Confirmed',
      notes: 'Token cheque cleared; allotment letter issued.',
      history: [
        {
          action: 'Booking Created',
          status: 'Confirmed',
          note: 'Initial token amount realized',
          updatedBy: ananya._id,
          timestamp: new Date(now - 3 * day),
        },
      ],
    },
    {
      organizationId: org._id,
      bookingCode: 'BK-2026-102',
      leadId: leads[2]._id,
      propertyId: properties[1]._id,
      assignedTo: rohan._id,
      customerName: 'Kavya Iyer',
      customerEmail: 'kavya.iyer@cloudbridge.io',
      customerPhone: '+91 98204 51299',
      propertyTitle: 'Emerald Courtyard 4BHK Villa',
      unitDetails: 'Villa Row 2 • Unit V-14',
      bookingType: 'Site Visit',
      bookingDate: new Date(now + 2 * day),
      viewingSchedule: new Date(now + 2 * day),
      bookingAmount: 0,
      totalDealValue: 31000000,
      status: 'Scheduled',
      notes: 'Family walkthrough scheduled at 11:00 AM IST.',
      history: [
        {
          action: 'Site Visit Scheduled',
          status: 'Scheduled',
          note: 'Booked via discovery call',
          updatedBy: dev._id,
          timestamp: new Date(now - 2 * 60 * 60 * 1000),
        },
      ],
    },
  ]);

  await Income.insertMany([
    {
      organizationId: org._id,
      title: 'Brokerage Commission - Skyline Crest A-1904',
      category: 'Booking Commission',
      amount: 850000,
      date: new Date(now - 2 * day),
      paymentMethod: 'Bank Transfer',
      referenceNumber: 'UTR-99482104',
      bookingId: bookings[0]._id,
      recordedBy: priya._id,
      notes: '2% initial tranche brokerage payout',
    },
    {
      organizationId: org._id,
      title: 'NRI Portfolio Advisory Retainer',
      category: 'Consultation Fee',
      amount: 125000,
      date: new Date(now - 8 * day),
      paymentMethod: 'UPI',
      referenceNumber: 'UPI-7731209',
      recordedBy: ananya._id,
    },
  ]);

  await Expense.insertMany([
    {
      organizationId: org._id,
      title: 'Meta & Google Performance Lead Gen - December',
      category: 'Marketing & Ads',
      amount: 145000,
      date: new Date(now - 5 * day),
      paymentMethod: 'Card',
      vendor: 'Meta Platforms / Google Ads',
      recordedBy: meera._id,
    },
    {
      organizationId: org._id,
      title: 'BKC Flagship Sales Lounge Lease',
      category: 'Office Rent',
      amount: 210000,
      date: new Date(now - 10 * day),
      paymentMethod: 'Bank Transfer',
      vendor: 'Horizon Commercial Trust',
      recordedBy: priya._id,
    },
  ]);

  await Notification.insertMany([
    {
      organizationId: org._id,
      userId: priya._id,
      title: 'New Booking Confirmed',
      message: 'Arjun Mehta confirmed Unit A-1904 (₹4.25 Cr deal value).',
      type: 'Booking',
      isRead: false,
      link: '/app/bookings',
    },
    {
      organizationId: org._id,
      userId: priya._id,
      title: 'Follow-up Overdue Alert',
      message: 'Kabir Malhotra initial qualification call is overdue by 2 hours.',
      type: 'FollowUp',
      isRead: false,
      link: '/app/followups',
    },
  ]);

  await AuditLog.create({
    organizationId: org._id,
    userId: priya._id,
    userEmail: priya.email,
    action: 'WORKSPACE_INITIALIZED',
    resource: 'Organization',
    resourceId: org._id.toString(),
    details: { organizationName: org.name },
  });
};
