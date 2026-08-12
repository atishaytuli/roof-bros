import React, { useEffect, useRef } from 'react';
import { cn } from '@RoofBros/ui-utils';

interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  children: React.ReactNode;
  className?: string;
}

const Modal: React.FC<ModalProps> = ({ isOpen, onClose, title, subtitle, children, className }) => {
  const modalRef = useRef<HTMLDivElement>(null);

  // Close on escape key and lock body scroll
  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };

    let scrollY = 0;
    let scrollX = 0;

    if (isOpen) {
      document.addEventListener('keydown', handleEscape);
      
      // Save current scroll position
      scrollY = window.scrollY;
      scrollX = window.scrollX;
      
      // Lock body scroll
      document.body.style.position = 'fixed';
      document.body.style.top = `-${scrollY}px`;
      document.body.style.left = `-${scrollX}px`;
      document.body.style.width = '100%';
      document.body.style.overflow = 'hidden';
      document.body.style.overflowX = 'hidden';
      
      // Also lock html element scroll
      document.documentElement.style.overflow = 'hidden';
      document.documentElement.style.overflowX = 'hidden';
    }

    return () => {
      document.removeEventListener('keydown', handleEscape);
      
      // Restore scroll position and unlock body scroll
      document.body.style.position = '';
      document.body.style.top = '';
      document.body.style.left = '';
      document.body.style.width = '';
      document.body.style.overflow = '';
      document.body.style.overflowX = '';
      
      document.documentElement.style.overflow = '';
      document.documentElement.style.overflowX = '';
      
      // Restore scroll position
      window.scrollTo(scrollX, scrollY);
    };
  }, [isOpen, onClose]);

  // Close when clicking outside the modal
  const handleBackdropClick = (e: React.MouseEvent) => {
    if (modalRef.current && !modalRef.current.contains(e.target as Node)) {
      onClose();
    }
  };

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 md:p-6 bg-primary/50"
      role="dialog"
      aria-modal="true"
    >
      <button className="absolute inset-0 bg-transparent" onClick={handleBackdropClick} aria-label="Close modal" />
      <div
        ref={modalRef}
        className={cn(
          'bg-white rounded-lg shadow-xl w-full max-w-4xl h-[100em] max-h-[calc(100vh-0.5rem)] animate-fadeIn relative z-10 flex flex-col overflow-hidden',
          className
        )}
      >
        {/* Header - Fixed */}
        <div className="flex-shrink-0 px-4 pt-4 pb-3 sm:px-6 sm:pt-6 md:px-8 md:pt-8 relative border-b border-gray-200">
          <button
            onClick={onClose}
            className="absolute top-4 right-4 sm:top-6 sm:right-6 md:top-8 md:right-8 p-1 text-gray-400 hover:text-gray-600 transition-colors"
            aria-label="Close modal"
          >
            <svg
              className="w-6 h-6"
              fill="none"
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="2"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
          <h2 className="text-xl sm:text-2xl font-bold text-gray-800 pr-8">{title}</h2>
          {subtitle && <p className="mt-1 text-sm sm:text-base text-gray-600">{subtitle}</p>}
        </div>

        {/* Content - Scrollable */}
        <div className="flex-1 overflow-y-auto overflow-x-hidden min-h-0">
          <div className="px-4 sm:px-6 md:px-8 py-4 sm:py-6 md:py-8">
            {children}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Modal;
