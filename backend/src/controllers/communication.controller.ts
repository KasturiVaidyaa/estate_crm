import { NextFunction, Response } from 'express';
import { Call } from '../models/Call';
import { LeadActivity } from '../models/LeadActivity';
import { Message } from '../models/Message';
import { getIntegrationStatus } from '../services/integration.service';
import { AuthRequest } from '../types';

export const getCommunicationOverview = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const organizationId = req.user!.organizationId;
    const [calls, messages] = await Promise.all([
      Call.find({ organizationId })
        .sort({ calledAt: -1 })
        .limit(50)
        .populate('userId', 'name')
        .populate('leadId', 'name'),
      Message.find({ organizationId })
        .sort({ sentAt: -1 })
        .limit(50)
        .populate('userId', 'name')
        .populate('leadId', 'name'),
    ]);

    res.json({
      success: true,
      data: {
        integrations: getIntegrationStatus(),
        calls,
        messages,
      },
    });
  } catch (error) {
    next(error);
  }
};

export const logCall = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const organizationId = req.user!.organizationId;
    const integrationStatus = getIntegrationStatus();
    const body = req.body as {
      leadId?: string;
      contactName: string;
      phoneNumber: string;
      direction: 'Outbound' | 'Inbound';
      channel: 'Browser Dialer' | 'Inbound Call' | 'Manual Log';
      durationSeconds: number;
      outcome:
        | 'Connected'
        | 'Demo Booked'
        | 'Site Visit Scheduled'
        | 'Follow-up'
        | 'No Answer'
        | 'Busy'
        | 'Not Interested';
      notes?: string;
    };

    const providerStatus =
      body.channel === 'Browser Dialer' && !integrationStatus.telephony.configured
        ? 'Provider Not Configured'
        : integrationStatus.telephony.configured
          ? 'Provider Dispatched'
          : 'Logged Locally';

    const call = await Call.create({
      organizationId,
      leadId: body.leadId || undefined,
      userId: req.user!.userId,
      contactName: body.contactName,
      phoneNumber: body.phoneNumber,
      direction: body.direction,
      channel: body.channel,
      durationSeconds: body.durationSeconds,
      outcome: body.outcome,
      notes: body.notes,
      providerStatus,
      calledAt: new Date(),
    });

    if (body.leadId) {
      await LeadActivity.create({
        organizationId,
        leadId: body.leadId,
        userId: req.user!.userId,
        type: 'Call',
        title: `${body.direction} Call (${body.outcome})`,
        description: body.notes || `${body.durationSeconds}s via ${body.channel}`,
      });
    }

    res.status(201).json({
      success: true,
      message:
        providerStatus === 'Provider Not Configured'
          ? 'Call logged to CRM history. Live click-to-call requires Telephony provider credentials in .env.'
          : 'Call recorded successfully.',
      data: {
        call,
        providerConfigured: integrationStatus.telephony.configured,
      },
    });
  } catch (error) {
    next(error);
  }
};

export const sendMessage = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const organizationId = req.user!.organizationId;
    const integrationStatus = getIntegrationStatus();
    const body = req.body as {
      leadId?: string;
      contactName: string;
      phoneNumber: string;
      channel: 'WhatsApp' | 'SMS' | 'Email';
      direction: 'Outbound' | 'Inbound';
      body: string;
    };

    const isWhatsApp = body.channel === 'WhatsApp';
    const providerConfigured = isWhatsApp ? integrationStatus.whatsapp.configured : false;

    const deliveryStatus =
      isWhatsApp && !providerConfigured
        ? 'Provider Not Configured'
        : providerConfigured
          ? 'Sent via Provider'
          : 'Logged Locally';

    const message = await Message.create({
      organizationId,
      leadId: body.leadId || undefined,
      userId: req.user!.userId,
      contactName: body.contactName,
      phoneNumber: body.phoneNumber,
      channel: body.channel,
      direction: body.direction,
      body: body.body,
      deliveryStatus,
      sentAt: new Date(),
    });

    if (body.leadId) {
      await LeadActivity.create({
        organizationId,
        leadId: body.leadId,
        userId: req.user!.userId,
        type: 'Message',
        title: `${body.channel} ${body.direction} Message`,
        description: body.body,
      });
    }

    res.status(201).json({
      success: true,
      message:
        deliveryStatus === 'Provider Not Configured'
          ? 'Message saved to CRM conversation log. Live WhatsApp delivery requires WhatsApp Business Cloud API credentials.'
          : 'Message logged successfully.',
      data: {
        message,
        providerConfigured,
      },
    });
  } catch (error) {
    next(error);
  }
};
