import { Router } from 'express';
import {
  getPricing,
  submitContactEnquiry,
  submitDemoRequest,
} from '../controllers/public.controller';
import { validateBody } from '../middleware/validate';
import { contactEnquirySchema, demoRequestSchema } from '../validators/public.validator';

const router = Router();

router.get('/pricing', getPricing);
router.post('/demo-requests', validateBody(demoRequestSchema), submitDemoRequest);
router.post('/contact', validateBody(contactEnquirySchema), submitContactEnquiry);

export default router;
