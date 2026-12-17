import { NextFunction, Response } from 'express';
import { AppError } from '../middleware/errorHandler';
import { Expense } from '../models/Expense';
import { Income } from '../models/Income';
import { recordAuditLog } from '../services/audit.service';
import { AuthRequest } from '../types';

export const getFinanceOverview = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const organizationId = req.user!.organizationId;

    const [incomes, expenses] = await Promise.all([
      Income.find({ organizationId })
        .sort({ date: -1 })
        .populate('recordedBy', 'name')
        .populate('bookingId', 'bookingCode customerName'),
      Expense.find({ organizationId })
        .sort({ date: -1 })
        .populate('recordedBy', 'name'),
    ]);

    const totalIncome = incomes.reduce((sum, item) => sum + item.amount, 0);
    const totalExpenses = expenses.reduce((sum, item) => sum + item.amount, 0);

    res.json({
      success: true,
      data: {
        summary: {
          totalIncome,
          totalExpenses,
          netBalance: totalIncome - totalExpenses,
        },
        incomes,
        expenses,
      },
    });
  } catch (error) {
    next(error);
  }
};

export const addIncome = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const organizationId = req.user!.organizationId;
    const body = req.body as Record<string, unknown>;

    const income = await Income.create({
      ...body,
      organizationId,
      bookingId: body.bookingId || undefined,
      date: new Date(String(body.date)),
      recordedBy: req.user!.userId,
    });

    await recordAuditLog({
      organizationId,
      userId: req.user!.userId,
      userEmail: req.user!.email,
      action: 'ADD_INCOME',
      resource: 'Income',
      resourceId: income._id.toString(),
      details: { title: income.title, amount: income.amount },
    });

    res.status(201).json({
      success: true,
      message: 'Income record added',
      data: income,
    });
  } catch (error) {
    next(error);
  }
};

export const addExpense = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const organizationId = req.user!.organizationId;
    const body = req.body as Record<string, unknown>;

    const expense = await Expense.create({
      ...body,
      organizationId,
      date: new Date(String(body.date)),
      recordedBy: req.user!.userId,
    });

    await recordAuditLog({
      organizationId,
      userId: req.user!.userId,
      userEmail: req.user!.email,
      action: 'ADD_EXPENSE',
      resource: 'Expense',
      resourceId: expense._id.toString(),
      details: { title: expense.title, amount: expense.amount },
    });

    res.status(201).json({
      success: true,
      message: 'Expense record added',
      data: expense,
    });
  } catch (error) {
    next(error);
  }
};

export const deleteIncome = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const deleted = await Income.findOneAndDelete({
      _id: req.params.id,
      organizationId: req.user!.organizationId,
    });
    if (!deleted) return next(new AppError('Income record not found', 404));
    res.json({ success: true, message: 'Income record deleted' });
  } catch (error) {
    next(error);
  }
};

export const deleteExpense = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const deleted = await Expense.findOneAndDelete({
      _id: req.params.id,
      organizationId: req.user!.organizationId,
    });
    if (!deleted) return next(new AppError('Expense record not found', 404));
    res.json({ success: true, message: 'Expense record deleted' });
  } catch (error) {
    next(error);
  }
};
