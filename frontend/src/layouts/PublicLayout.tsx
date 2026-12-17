import React, { useState } from 'react';
import { BookDemoModal } from '../components/common/BookDemoModal';
import { FloatingActions } from '../components/common/FloatingActions';
import { PublicFooter } from '../components/common/PublicFooter';
import { PublicNavbar } from '../components/common/PublicNavbar';

interface PublicLayoutProps {
  children: (openBookDemo: () => void) => React.ReactNode;
}

export const PublicLayout: React.FC<PublicLayoutProps> = ({ children }) => {
  const [demoModalOpen, setDemoModalOpen] = useState(false);

  return (
    <div className="flex min-h-screen flex-col bg-white">
      <PublicNavbar onOpenBookDemo={() => setDemoModalOpen(true)} />
      <main className="flex-1">{children(() => setDemoModalOpen(true))}</main>
      <PublicFooter />
      <FloatingActions onOpenBookDemo={() => setDemoModalOpen(true)} />
      <BookDemoModal isOpen={demoModalOpen} onClose={() => setDemoModalOpen(false)} />
    </div>
  );
};
