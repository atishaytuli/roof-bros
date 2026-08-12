import React from 'react';
import { cn } from '@RoofBros/ui-utils';

interface DottedDividerProps {
  className?: string;
  orientation?: 'horizontal' | 'vertical';
}

/**
 * A dotted line divider component
 */
export const DottedDivider: React.FC<DottedDividerProps> = ({ className, orientation = 'horizontal' }) => {
  return (
    <div
      className={cn(
        orientation === 'horizontal'
          ? 'w-full border-t-2 border-dashed border-secondary'
          : 'h-full border-l-2 border-dashed border-secondary',
        className
      )}
      role="separator"
      aria-orientation={orientation}
    />
  );
};

export default DottedDivider;
