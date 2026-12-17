import { NextFunction, Request, Response } from 'express';
import { getPricingConfiguration } from '../config/pricing';
import { ContactEnquiry } from '../models/ContactEnquiry';
import { DemoRequest } from '../models/DemoRequest';

export const getPricing = (_req: Request, res: Response): void => {
  res.json({
    success: true,
    data: getPricingConfiguration(),
  });
};

export const submitDemoRequest = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const demo = await DemoRequest.create(req.body);
    res.status(201).json({
      success: true,
      message: 'Your Estate CRM demo request has been scheduled. Our team will confirm your IST slot shortly.',
      data: demo,
    });
  } catch (error) {
    next(error);
  }
};

export const submitContactEnquiry = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const enquiry = await ContactEnquiry.create(req.body);
    res.status(201).json({
      success: true,
      message: 'Thank you for contacting Estate CRM. Our solutions desk will respond shortly.',
      data: enquiry,
    });
  } catch (error) {
    next(error);
  }
};
