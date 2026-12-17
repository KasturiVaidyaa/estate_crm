import { NextFunction, Response } from 'express';
import { AppError } from '../middleware/errorHandler';
import { Booking } from '../models/Booking';
import { LeadActivity } from '../models/LeadActivity';
import { Property } from '../models/Property';
import { recordAuditLog } from '../services/audit.service';
import { AuthRequest } from '../types';

export const getBookingsOverview = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const organizationId = req.user!.organizationId;
    const { status, bookingType } = req.query as { status?: string; bookingType?: string };

    const filter: Record<string, unknown> = { organizationId };
    if (status && status !== 'All') filter.status = status;
    if (bookingType && bookingType !== 'All') filter.bookingType = bookingType;

    const [bookings, properties] = await Promise.all([
      Booking.find(filter)
        .sort({ bookingDate: -1 })
        .populate('leadId', 'name phone email')
        .populate('propertyId', 'title projectName unitNumber location')
        .populate('assignedTo', 'name email'),
      Property.find({ organizationId }).sort({ createdAt: -1 }),
    ]);

    res.json({
      success: true,
      data: { bookings, properties },
    });
  } catch (error) {
    next(error);
  }
};

export const createBooking = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const organizationId = req.user!.organizationId;
    const body = req.body as {
      leadId?: string;
      propertyId?: string;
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
    };

    const count = await Booking.countDocuments({ organizationId });
    const bookingCode = `BK-${new Date().getFullYear()}-${String(101 + count).padStart(3, '0')}`;

    const booking = await Booking.create({
      organizationId,
      bookingCode,
      leadId: body.leadId || undefined,
      propertyId: body.propertyId || undefined,
      assignedTo: req.user!.userId,
      customerName: body.customerName,
      customerEmail: body.customerEmail || undefined,
      customerPhone: body.customerPhone,
      propertyTitle: body.propertyTitle,
      unitDetails: body.unitDetails,
      bookingType: body.bookingType,
      bookingDate: new Date(body.bookingDate),
      viewingSchedule: body.viewingSchedule ? new Date(body.viewingSchedule) : undefined,
      bookingAmount: body.bookingAmount,
      totalDealValue: body.totalDealValue,
      status: body.status,
      notes: body.notes,
      history: [
        {
          action: `${body.bookingType} Created`,
          status: body.status,
          note: body.notes || 'Created via Booking Management',
          updatedBy: req.user!.userId as unknown as undefined,
          timestamp: new Date(),
        },
      ],
    });

    if (body.propertyId && (body.status === 'Confirmed' || body.bookingType === 'Deal Booking')) {
      await Property.updateOne(
        { _id: body.propertyId, organizationId },
        { $set: { status: body.status === 'Completed' ? 'Sold' : 'Booked' } }
      );
    }

    if (body.leadId) {
      await LeadActivity.create({
        organizationId,
        leadId: body.leadId,
        userId: req.user!.userId,
        type: 'Booking',
        title: `${body.bookingType}: ${bookingCode}`,
        description: `${body.propertyTitle} (${body.status})`,
      });
    }

    await recordAuditLog({
      organizationId,
      userId: req.user!.userId,
      userEmail: req.user!.email,
      action: 'CREATE_BOOKING',
      resource: 'Booking',
      resourceId: booking._id.toString(),
      details: { bookingCode, customerName: body.customerName },
    });

    res.status(201).json({
      success: true,
      message: `Booking ${bookingCode} created successfully`,
      data: booking,
    });
  } catch (error) {
    next(error);
  }
};

export const updateBooking = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const organizationId = req.user!.organizationId;
    const existing = await Booking.findOne({ _id: req.params.id, organizationId });
    if (!existing) {
      return next(new AppError('Booking not found', 404));
    }

    const updates = req.body as Record<string, unknown>;
    const previousStatus = existing.status;

    if (typeof updates.status === 'string' && updates.status !== previousStatus) {
      existing.history.push({
        action: 'Status Updated',
        status: updates.status,
        note: typeof updates.notes === 'string' ? updates.notes : `Moved from ${previousStatus}`,
        updatedBy: req.user!.userId as unknown as undefined,
        timestamp: new Date(),
      });
    }

    Object.assign(existing, {
      ...updates,
      bookingDate:
        typeof updates.bookingDate === 'string' && updates.bookingDate
          ? new Date(updates.bookingDate)
          : existing.bookingDate,
      viewingSchedule:
        typeof updates.viewingSchedule === 'string' && updates.viewingSchedule
          ? new Date(updates.viewingSchedule)
          : existing.viewingSchedule,
    });

    await existing.save();

    res.json({
      success: true,
      message: 'Booking updated successfully',
      data: existing,
    });
  } catch (error) {
    next(error);
  }
};

export const createProperty = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const property = await Property.create({
      ...(req.body as Record<string, unknown>),
      organizationId: req.user!.organizationId,
    });

    res.status(201).json({
      success: true,
      message: 'Property added to inventory',
      data: property,
    });
  } catch (error) {
    next(error);
  }
};
