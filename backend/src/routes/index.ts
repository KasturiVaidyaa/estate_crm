import { Router } from 'express';
import authRoutes from './auth.routes';
import crmRoutes from './crm.routes';
import publicRoutes from './public.routes';

const router = Router();

router.get('/health', (_req, res) => {
  res.json({
    success: true,
    service: 'Estate CRM API',
    timestamp: new Date().toISOString(),
  });
});

router.use('/auth', authRoutes);
router.use('/public', publicRoutes);
router.use('/', crmRoutes);

export default router;
