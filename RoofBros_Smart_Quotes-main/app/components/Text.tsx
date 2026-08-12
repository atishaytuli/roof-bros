// Text.tsx
import React from 'react';
import { cn } from '@RoofBros/ui-utils';

type TextVariant = 'body' | 'small' | 'large' | 'caption' | 'lead' | 'mono';
type TextWeight = 'normal' | 'medium' | 'bold';
type TextColor = 'default' | 'muted' | 'primary' | 'active' | 'warning';
type TextSize = 'xs' | 'sm' | 'base' | 'md' | 'lg' | 'xl' | '2xl' | '3xl';

interface TextProps {
  variant?: TextVariant;
  weight?: TextWeight;
  color?: TextColor;
  size?: TextSize;
  align?: 'left' | 'center' | 'right';
  children: React.ReactNode;
  className?: string;
  id?: string;
  as?: React.ElementType;
}

/**
 * A reusable text component with consistent styling
 */
export const Text: React.FC<TextProps> = ({
  variant = 'body',
  weight = 'normal',
  color = 'default',
  size,
  align = 'left',
  children,
  className,
  id,
  as: Component = 'p',
}) => {
  // Font family based on variant
  const variantFamilies = {
    body: 'font-sans',
    small: 'font-sans',
    large: 'font-sans',
    caption: 'font-sans',
    lead: 'font-sans',
    mono: 'font-mono',
  };

  // Default sizes for each variant
  const variantSizes = {
    body: 'base', // 16px
    small: 'xs', // 13px
    large: 'md', // 21px
    caption: 'xs', // 13px
    lead: 'lg', // 24px
    mono: 'base', // 16px
  };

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
    normal: 'font-normal',
    medium: 'font-medium',
    bold: 'font-bold',
  };

  const colorStyles = {
    default: 'text-text',
    muted: 'text-neutral-500',
    primary: 'text-primary',
    active: 'text-active',
    warning: 'text-warning',
  };

  const alignStyles = {
    left: 'text-left',
    center: 'text-center',
    right: 'text-right',
  };

  // Use provided size or default for the variant
  const textSize = size || variantSizes[variant];

  return (
    <Component
      id={id}
      className={cn(
        variantFamilies[variant],
        sizeClasses[textSize as TextSize],
        variant === 'mono' ? 'leading-normal' : 'leading-[30px]', // Body text line height of 30px
        weightStyles[weight],
        colorStyles[color],
        alignStyles[align],
        className
      )}
    >
      {children}
    </Component>
  );
};

export default Text;
