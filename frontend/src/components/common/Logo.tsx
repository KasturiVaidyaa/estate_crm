import React from 'react';
import { Zap } from 'lucide-react';

interface LogoProps {
  dark?: boolean;
  subtitle?: string;
}

export const Logo: React.FC<LogoProps> = ({ dark = false, subtitle = 'By Glory Quick' }) => {
  return (
    <div className="inline-flex items-center gap-2.5">
      <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-brand-600 to-brand-700 text-white shadow-sm">
        <Zap className="h-5 w-5 fill-current" />
      </div>
      <div className="leading-tight">
        <div
          className={`text-base font-bold tracking-tight ${
            dark ? 'text-white' : 'text-slate-900'
          }`}
        >
          Estate CRM
        </div>
        <div className={`text-[11px] font-medium ${dark ? 'text-brand-200' : 'text-slate-500'}`}>
          {subtitle}
        </div>
      </div>
    </div>
  );
};
