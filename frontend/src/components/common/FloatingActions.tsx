import React from 'react';
import { MessageCircle, Phone } from 'lucide-react';
import { Link } from 'react-router-dom';

interface FloatingActionsProps {
  onOpenBookDemo: () => void;
}

export const FloatingActions: React.FC<FloatingActionsProps> = ({ onOpenBookDemo }) => {
  return (
    <>
      <button
        type="button"
        onClick={onOpenBookDemo}
        title="Schedule a Call / Demo"
        className="fixed bottom-5 left-5 z-30 flex h-12 w-12 items-center justify-center rounded-full bg-brand-600 text-white shadow-lg hover:bg-brand-700 hover:scale-105 transition"
      >
        <Phone className="h-5 w-5" />
      </button>

      <Link
        to="/contact"
        title="Connect with Estate CRM"
        className="fixed bottom-5 right-5 z-30 flex h-12 w-12 items-center justify-center rounded-full bg-emerald-500 text-white shadow-lg hover:bg-emerald-600 hover:scale-105 transition"
      >
        <MessageCircle className="h-5 w-5" />
      </Link>
    </>
  );
};
