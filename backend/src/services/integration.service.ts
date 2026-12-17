import { env } from '../config/env';

export interface IntegrationStatus {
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

export const getIntegrationStatus = (): IntegrationStatus => {
  const telephonyConfigured = Boolean(
    env.telephonyProvider && env.telephonyApiKey && env.telephonyApiSecret && env.telephonyFromNumber
  );
  const whatsappConfigured = Boolean(
    env.whatsappApiUrl && env.whatsappPhoneNumberId && env.whatsappAccessToken
  );
  const smtpConfigured = Boolean(env.smtpHost && env.smtpUser && env.smtpPass);

  return {
    telephony: {
      configured: telephonyConfigured,
      provider: env.telephonyProvider || null,
      fromNumber: env.telephonyFromNumber || null,
      requiredEnvVars: [
        'TELEPHONY_PROVIDER',
        'TELEPHONY_API_KEY',
        'TELEPHONY_API_SECRET',
        'TELEPHONY_FROM_NUMBER',
      ],
      statusMessage: telephonyConfigured
        ? `Connected to ${env.telephonyProvider} (${env.telephonyFromNumber})`
        : 'Live telephony dialer is not connected. Calls are logged to your CRM audit history until provider credentials are configured.',
    },
    whatsapp: {
      configured: whatsappConfigured,
      phoneNumberIdConfigured: Boolean(env.whatsappPhoneNumberId),
      requiredEnvVars: [
        'WHATSAPP_API_URL',
        'WHATSAPP_PHONE_NUMBER_ID',
        'WHATSAPP_ACCESS_TOKEN',
      ],
      statusMessage: whatsappConfigured
        ? 'WhatsApp Business Cloud API credentials configured.'
        : 'Live WhatsApp Business Cloud API is not connected. Messages are stored in your CRM inbox history until Meta/BSP credentials are configured.',
    },
    smtp: {
      configured: smtpConfigured,
      host: env.smtpHost || null,
      requiredEnvVars: ['SMTP_HOST', 'SMTP_PORT', 'SMTP_USER', 'SMTP_PASS', 'SMTP_FROM'],
      statusMessage: smtpConfigured
        ? `SMTP configured via ${env.smtpHost}`
        : 'SMTP email server is not configured. Password reset links are returned securely in local dev responses.',
    },
  };
};
