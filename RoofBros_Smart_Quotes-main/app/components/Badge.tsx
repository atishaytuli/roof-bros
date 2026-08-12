import React from 'react';
import { cn } from '@RoofBros/ui-utils';

interface BadgeProps {
  children: React.ReactNode;
  variant?: 'primary' | 'secondary' | 'outline';
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

export const Badge: React.FC<BadgeProps> = ({ children, variant = 'primary', size = 'md', className }) => {
  const variantStyles = {
    primary: 'text-primary border-primary',
    secondary: 'text-secondary border-secondary',
    outline: 'text-text border-text',
  };

  const sizeStyles = {
    sm: 'text-sm py-1 px-3',
    md: 'text-md py-2 px-4',
    lg: 'text-lg py-3 px-6',
  };

  return (
    <div
      className={cn(
        'inline-block border-dashed border-2 rounded-xs font-sans font-normal',
        variantStyles[variant],
        sizeStyles[size],
        className
      )}
    >
      {children}
    </div>
  );
};

export default Badge;
