import React from 'react';
import { Link } from 'react-router-dom';
import { Logo } from './Logo';

export const PublicFooter: React.FC = () => {
  return (
    <footer className="estate-footer-gradient text-slate-300">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-2 lg:grid-cols-6">
          <div className="lg:col-span-2">
            <Logo dark />
            <p className="mt-4 max-w-xs text-xs leading-relaxed text-slate-300/90">
              Unified CRM platform designed to simplify lead management, automate follow-ups,
              manage site visits &amp; bookings, and accelerate real estate sales conversion.
            </p>
          </div>

          <div>
            <h3 className="text-[11px] font-bold uppercase tracking-wider text-white">Product</h3>
            <ul className="mt-4 space-y-2.5 text-xs">
              <li>
                <Link to="/features" className="hover:text-white transition">
                  Lead Management
                </Link>
              </li>
              <li>
                <Link to="/features" className="hover:text-white transition">
                  Follow-up Automation
                </Link>
              </li>
              <li>
                <Link to="/features" className="hover:text-white transition">
                  Booking Management
                </Link>
              </li>
              <li>
                <Link to="/features" className="hover:text-white transition">
                  Dedicated Reports
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-[11px] font-bold uppercase tracking-wider text-white">Solutions</h3>
            <ul className="mt-4 space-y-2.5 text-xs">
              <li>
                <Link to="/solutions" className="hover:text-white transition">
                  Super Admin
                </Link>
              </li>
              <li>
                <Link to="/solutions" className="hover:text-white transition">
                  Sales Manager
                </Link>
              </li>
              <li>
                <Link to="/solutions" className="hover:text-white transition">
                  Sales Executive
                </Link>
              </li>
              <li>
                <Link to="/solutions" className="hover:text-white transition">
                  Marketer &amp; Telecaller
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-[11px] font-bold uppercase tracking-wider text-white">Company</h3>
            <ul className="mt-4 space-y-2.5 text-xs">
              <li>
                <Link to="/about" className="hover:text-white transition">
                  About Us
                </Link>
              </li>
              <li>
                <Link to="/book-demo" className="hover:text-white transition">
                  Book a Demo
                </Link>
              </li>
              <li>
                <Link to="/contact" className="hover:text-white transition">
                  Contact
                </Link>
              </li>
              <li>
                <Link to="/pricing" className="hover:text-white transition">
                  Pricing
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-[11px] font-bold uppercase tracking-wider text-white">Account &amp; Legal</h3>
            <ul className="mt-4 space-y-2.5 text-xs">
              <li>
                <Link to="/login" className="hover:text-white transition">
                  CRM Login
                </Link>
              </li>
              <li>
                <Link to="/signup" className="hover:text-white transition">
                  Create Workspace
                </Link>
              </li>
              <li>
                <Link to="/integrations" className="hover:text-white transition">
                  Security &amp; Integrations
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-white/10 pt-6 text-[11px] text-slate-400 sm:flex-row">
          <p>&copy; 2026 Estate CRM. All rights reserved.</p>
          <p>Designed and Developed by GloryQuick IT Solutions</p>
        </div>
      </div>
    </footer>
  );
};
