import React from 'react';
import { cn } from '@RoofBros/ui-utils';

interface PageWrapperProps {
  children: React.ReactNode;
  className?: string;
}

/**
 * A wrapper component for entire pages with consistent layout constraints
 */
export const Page: React.FC<PageWrapperProps> = ({ children, className }) => {
  return (
    <main
      className={cn(
        'container mx-auto px-4 py-8 max-w-7xl overflow-x-hidden', // Centered, with horizontal padding and max width
        className
      )}
    >
      {children}
    </main>
  );
};
