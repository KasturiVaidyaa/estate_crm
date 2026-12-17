import { env } from './env';

export interface PricingTierConfig {
  id: string;
  name: string;
  badge?: string;
  tagline: string;
  pricingMode: 'custom_quote' | 'configured';
  priceLabel: string;
  billingCycleLabel: string;
  seatLimitLabel: string;
  highlighted: boolean;
  ctaLabel: string;
  features: string[];
}

export interface PricingConfiguration {
  configured: boolean;
  currencyNote: string;
  tiers: PricingTierConfig[];
}

const DEFAULT_CONFIGURABLE_PLANS: PricingTierConfig[] = [
  {
    id: 'starter',
    name: 'Growth Workspace',
    tagline: 'For boutique real estate agencies and brokerage teams',
    pricingMode: 'custom_quote',
    priceLabel: 'Request Quote',
    billingCycleLabel: 'Configurable per seat / billing cycle',
    seatLimitLabel: 'Configurable team seats',
    highlighted: false,
    ctaLabel: 'Book Demo for Quote',
    features: [
      'Centralized Lead Management & Source Sync',
      'Automated Follow-up Reminders & Task Queues',
      'Booking & Site Visit Scheduling',
      'Role-Based Access Control (5 Built-in Roles)',
      'CSV Report Exports',
    ],
  },
  {
    id: 'professional',
    name: 'Scale Operations',
    badge: 'Most Popular',
    tagline: 'For multi-project developers and high-velocity sales desks',
    pricingMode: 'custom_quote',
    priceLabel: 'Custom Plan',
    billingCycleLabel: 'Tailored to lead volume & integrations',
    seatLimitLabel: 'Multi-team & territory routing',
    highlighted: true,
    ctaLabel: 'Get Custom Pricing',
    features: [
      'Everything in Growth Workspace',
      'Automated Round-Robin & Territory Routing',
      'Telephony & WhatsApp Business API Connectors',
      'Income, Expense & Commission Tracking',
      'Conversion Funnel & Source ROI Analytics',
    ],
  },
  {
    id: 'enterprise',
    name: 'Enterprise Suite',
    tagline: 'For large real estate enterprises with multi-city operations',
    pricingMode: 'custom_quote',
    priceLabel: 'Contact Sales',
    billingCycleLabel: 'Annual enterprise licensing',
    seatLimitLabel: 'Unlimited seats & custom SLA',
    highlighted: false,
    ctaLabel: 'Schedule Consultation',
    features: [
      'Everything in Scale Operations',
      'Dedicated Onboarding & Migration Support',
      'Custom Permission Matrices & Audit Logs',
      'Priority API & Webhook Access',
      'Dedicated Account Success Manager',
    ],
  },
];

export const getPricingConfiguration = (): PricingConfiguration => {
  if (env.pricingConfigJson) {
    try {
      const parsed = JSON.parse(env.pricingConfigJson) as Partial<PricingConfiguration>;
      if (Array.isArray(parsed.tiers) && parsed.tiers.length > 0) {
        return {
          configured: true,
          currencyNote:
            parsed.currencyNote ?? 'Pricing loaded from organization billing configuration.',
          tiers: parsed.tiers,
        };
      }
    } catch {
      // Fall back to configurable quote mode if env JSON is malformed
    }
  }

  return {
    configured: false,
    currencyNote:
      'Pricing is configurable per organization size, active seats, and external telephony/WhatsApp integrations. Set PRICING_CONFIG_JSON in environment variables to publish fixed rates.',
    tiers: DEFAULT_CONFIGURABLE_PLANS,
  };
};
