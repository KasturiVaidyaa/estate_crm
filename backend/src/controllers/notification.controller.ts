import { NextFunction, Response } from 'express';
import { Notification } from '../models/Notification';
import { AuthRequest } from '../types';

export const getNotifications = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const notifications = await Notification.find({
      organizationId: req.user!.organizationId,
      userId: req.user!.userId,
    })
      .sort({ createdAt: -1 })
      .limit(25);

    const unreadCount = notifications.filter((n) => !n.isRead).length;

    res.json({
      success: true,
      data: { notifications, unreadCount },
    });
  } catch (error) {
    next(error);
  }
};

export const markNotificationRead = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    await Notification.updateOne(
      {
        _id: req.params.id,
        organizationId: req.user!.organizationId,
        userId: req.user!.userId,
      },
      { $set: { isRead: true } }
    );
    res.json({ success: true });
  } catch (error) {
    next(error);
  }
};

export const markAllNotificationsRead = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    await Notification.updateMany(
      {
        organizationId: req.user!.organizationId,
        userId: req.user!.userId,
        isRead: false,
      },
      { $set: { isRead: true } }
    );
    res.json({ success: true });
  } catch (error) {
    next(error);
  }
};
