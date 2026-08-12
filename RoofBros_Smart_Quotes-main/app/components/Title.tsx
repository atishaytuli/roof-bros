// Title.tsx
import React from 'react';
import { cn } from '@RoofBros/ui-utils';

type TitleLevel = 'h1' | 'h2' | 'h3' | 'h4' | 'h5' | 'h6';
type TitleWeight = 'medium' | 'bold';
type TitleSize = 'xs' | 'sm' | 'base' | 'md' | 'lg' | 'xl' | '2xl' | '3xl';
type TitleColor = 'default' | 'primary' | 'active' | 'muted';

interface TitleProps {
  level?: TitleLevel;
  weight?: TitleWeight;
  size?: TitleSize;
  mobileSize?: TitleSize;
  color?: TitleColor;
  children: React.ReactNode;
  className?: string;
  id?: string;
}

/**
 * A reusable title component with consistent styling
 */
export const Title: React.FC<TitleProps> = ({
  level = 'h2',
  weight,
  size,
  mobileSize = '2xl',
  color = 'default',
  children,
  className,
  id,
}) => {
  // Default weights for each heading level
  const defaultWeights = {
    h1: 'bold',
    h2: 'bold',
    h3: 'bold',
    h4: 'medium',
    h5: 'medium',
    h6: 'medium',
  };

  // Default sizes for each heading level
  const defaultSizes = {
    h1: '3xl', // 54px
    h2: '2xl', // 44px
    h3: 'xl', // 36px
    h4: 'lg', // 24px
    h5: 'md', // 21px
    h6: 'base', // 16px
  };

  // Use provided weight or default for the heading level
  const headingWeight = weight || defaultWeights[level];

  // Use provided size or default for the heading level
  const headingSize = size || defaultSizes[level];

  // Size classes using tokens
  const sizeClasses = {
    xs: 'text-xs', // 13px
    sm: 'text-sm', // 16px
    base: 'text-base', // 16px
    md: 'text-md', // 21px
    lg: 'text-lg', // 24px
    xl: 'text-xl', // 36px
    '2xl': 'text-2xl', // 44px
    '3xl': 'text-3xl', // 54px
  };

  const weightStyles = {
    medium: 'font-medium',
    bold: 'font-bold',
  };

  const colorStyles = {
    default: 'text-text',
    primary: 'text-primary',
    active: 'text-active',
    muted: 'text-neutral-500',
  };

  const Component = level;

  // Build responsive size classes
  const mobileSizeClass = sizeClasses[mobileSize as TitleSize];
  const desktopSizeClass = sizeClasses[headingSize as TitleSize];

  return (
    <Component
      id={id}
      className={cn(
        'font-heading', // Line height will be set responsively
        mobileSizeClass,
        mobileSizeClass !== desktopSizeClass && `md:${desktopSizeClass}`,
        weightStyles[headingWeight as TitleWeight],
        colorStyles[color],
        className
      )}
    >
      {children}
    </Component>
  );
};

export default Title;
