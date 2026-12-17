import React, { useEffect, useState } from 'react';
import { CheckCircle2, Info, Loader2, Sparkles } from 'lucide-react';
import { apiClient, extractApiError } from '../../api/client';
import { PricingConfig } from '../../types';

interface PricingPageProps {
  onOpenBookDemo: () => void;
}

export const PricingPage: React.FC<PricingPageProps> = ({ onOpenBookDemo }) => {
  const [config, setConfig] = useState<PricingConfig | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const loadPricing = async () => {
      try {
        const res = await apiClient.get<{ success: boolean; data: PricingConfig }>('/public/pricing');
        setConfig(res.data.data);
      } catch (err) {
        setError(extractApiError(err, 'Failed to load pricing configuration'));
      } finally {
        setLoading(false);
      }
    };
    void loadPricing();
  }, []);

  return (
    <div className="bg-white py-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="text-center">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-50 px-3.5 py-1 text-xs font-semibold text-brand-700 border border-brand-100">
            <Sparkles className="h-3.5 w-3.5" />
            Configurable Licensing
          </span>
          <h1 className="mt-4 text-4xl font-extrabold tracking-tight text-slate-900">
            Flexible Plans Built Around <span className="text-brand-600">Your Team Size</span>
          </h1>
          <p className="mx-auto mt-3 max-w-2xl text-sm text-slate-600">
            Pricing is dynamically configured per organization based on active seats, project
            count, and external telephony or WhatsApp Business connectors.
          </p>
        </div>

        {loading && (
          <div className="mt-16 flex justify-center">
            <Loader2 className="h-8 w-8 animate-spin text-brand-600" />
          </div>
        )}

        {error && (
          <div className="mx-auto mt-8 max-w-xl rounded-xl border border-rose-200 bg-rose-50 p-4 text-center text-xs text-rose-700">
            {error}
          </div>
        )}

        {config && (
          <>
            <div className="mx-auto mt-8 flex max-w-3xl items-start gap-2.5 rounded-xl border border-brand-100 bg-brand-50/70 px-4 py-3 text-xs text-brand-900">
              <Info className="mt-0.5 h-4 w-4 shrink-0 text-brand-600" />
              <span>{config.currencyNote}</span>
            </div>

            <div className="mt-10 grid grid-cols-1 gap-6 lg:grid-cols-3">
              {config.tiers.map((tier) => (
                <div
                  key={tier.id}
                  className={`flex flex-col justify-between rounded-2xl border p-7 transition ${
                    tier.highlighted
                      ? 'border-brand-600 bg-white shadow-soft ring-2 ring-brand-100'
                      : 'border-slate-200 bg-white shadow-card'
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between">
                      <h2 className="text-lg font-bold text-slate-900">{tier.name}</h2>
                      {tier.badge && (
                        <span className="rounded-full bg-brand-600 px-3 py-0.5 text-[10px] font-bold text-white">
                          {tier.badge}
                        </span>
                      )}
                    </div>
                    <p className="mt-2 text-xs text-slate-500">{tier.tagline}</p>

                    <div className="mt-6 border-y border-slate-100 py-5">
                      <div className="text-2xl font-extrabold text-slate-900">{tier.priceLabel}</div>
                      <div className="mt-1 text-xs text-slate-500">{tier.billingCycleLabel}</div>
                      <div className="mt-2 inline-block rounded-md bg-brand-50 px-2.5 py-1 text-[11px] font-semibold text-brand-700">
                        {tier.seatLimitLabel}
                      </div>
                    </div>

                    <ul className="mt-6 space-y-3">
                      {tier.features.map((feat) => (
                        <li key={feat} className="flex items-start gap-2.5 text-xs text-slate-600">
                          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-brand-600" />
                          <span>{feat}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <button
                    type="button"
                    onClick={onOpenBookDemo}
                    className={`mt-8 w-full rounded-xl px-4 py-3 text-xs font-semibold transition ${
                      tier.highlighted
                        ? 'bg-brand-600 text-white hover:bg-brand-700'
                        : 'border border-slate-200 bg-slate-50 text-slate-800 hover:border-brand-300 hover:bg-brand-50'
                    }`}
                  >
                    {tier.ctaLabel}
                  </button>
                </div>
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
};
