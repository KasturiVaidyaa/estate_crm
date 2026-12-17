import dotenv from 'dotenv';
import path from 'path';

dotenv.config({ path: path.resolve(process.cwd(), '.env') });
dotenv.config({ path: path.resolve(process.cwd(), '..', '.env') });

export interface EnvConfig {
  port: number;
  nodeEnv: string;
  clientUrl: string;
  mongodbUri: string;
  jwtSecret: string;
  jwtExpiresIn: string;
  rateLimitWindowMs: number;
  rateLimitMaxRequests: number;
  telephonyProvider: string;
  telephonyApiKey: string;
  telephonyApiSecret: string;
  telephonyFromNumber: string;
  whatsappApiUrl: string;
  whatsappPhoneNumberId: string;
  whatsappAccessToken: string;
  smtpHost: string;
  smtpPort: number;
  smtpUser: string;
  smtpPass: string;
  smtpFrom: string;
  pricingConfigJson: string;
}

const getNumber = (val: string | undefined, fallback: number): number => {
  if (!val) return fallback;
  const parsed = Number(val);
  return Number.isFinite(parsed) ? parsed : fallback;
};

export const env: EnvConfig = {
  port: getNumber(process.env.PORT, 5000),
  nodeEnv: process.env.NODE_ENV ?? 'development',
  clientUrl: process.env.CLIENT_URL ?? 'http://localhost:5173',
  mongodbUri: process.env.MONGODB_URI ?? 'mongodb://127.0.0.1:27017/estate_crm',
  jwtSecret:
    process.env.JWT_SECRET ??
    (process.env.NODE_ENV === 'production'
      ? ''
      : 'dev-only-estate-crm-secret-change-in-production-min-32-chars'),
  jwtExpiresIn: process.env.JWT_EXPIRES_IN ?? '7d',
  rateLimitWindowMs: getNumber(process.env.RATE_LIMIT_WINDOW_MS, 15 * 60 * 1000),
  rateLimitMaxRequests: getNumber(process.env.RATE_LIMIT_MAX_REQUESTS, 300),
  telephonyProvider: process.env.TELEPHONY_PROVIDER ?? '',
  telephonyApiKey: process.env.TELEPHONY_API_KEY ?? '',
  telephonyApiSecret: process.env.TELEPHONY_API_SECRET ?? '',
  telephonyFromNumber: process.env.TELEPHONY_FROM_NUMBER ?? '',
  whatsappApiUrl: process.env.WHATSAPP_API_URL ?? '',
  whatsappPhoneNumberId: process.env.WHATSAPP_PHONE_NUMBER_ID ?? '',
  whatsappAccessToken: process.env.WHATSAPP_ACCESS_TOKEN ?? '',
  smtpHost: process.env.SMTP_HOST ?? '',
  smtpPort: getNumber(process.env.SMTP_PORT, 587),
  smtpUser: process.env.SMTP_USER ?? '',
  smtpPass: process.env.SMTP_PASS ?? '',
  smtpFrom: process.env.SMTP_FROM ?? 'noreply@estatecrm.local',
  pricingConfigJson: process.env.PRICING_CONFIG_JSON ?? '',
};

if (!env.jwtSecret) {
  throw new Error('JWT_SECRET must be defined in production environment');
}
