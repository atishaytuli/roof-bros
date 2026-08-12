import React from 'react';
import { cn } from '@RoofBros/ui-utils';

export type ButtonVariant = 'primary' | 'secondary' | 'outline' | 'text' | 'danger';
export type ButtonRadius = 'xs' | 'md' | 'pill' | 'full' | 'none';

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  children: React.ReactNode;
  variant?: ButtonVariant;
  icon?: React.ReactNode;
  iconPosition?: 'start' | 'end';
  fullWidth?: boolean;
  size?: 'sm' | 'md' | 'lg';
  radius?: ButtonRadius;
  isLoading?: boolean;
  disabled?: boolean;
  href?: string;
  className?: string;
}

export const Button: React.FC<ButtonProps> = ({
  children,
  variant = 'primary',
  icon,
  iconPosition = 'start',
  fullWidth = false,
  size = 'md',
  radius = 'md',
  isLoading = false,
  disabled = false,
  href,
  className,
  onClick,
  ...props
}) => {
  // Border radius styles
  const radiusStyles = {
    none: '',
    xs: 'rounded-xs', // 6px
    md: 'rounded-md', // 28px
    pill: 'rounded-pill', // 9999px
    full: 'rounded-full', // 100%
  };

  // Style maps for different button variants
  const variantStyles = {
    primary: 'bg-primary text-white',
    secondary: 'bg-white text-primary border border-primary',
    outline: 'bg-transparent border border-primary text-primary',
    text: 'text-primary bg-transparent',
    danger: 'bg-warning text-white',
  };

  // Size maps - updated with specific font sizes
  const sizeStyles = {
    sm: 'text-sm py-1 px-3 leading-tight',
    md: 'text-md py-2 px-6 leading-[14px]', // 21px font size, 14px line height
    lg: 'text-lg py-3 px-8 leading-snug',
  };

  // Loader component
  const Loader = () => (
    <svg className="animate-spin -ml-1 mr-2 h-4 w-4" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
      <path
        className="opacity-75"
        fill="currentColor"
        d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
      ></path>
    </svg>
  );

  // Common button styles
  const buttonStyles = cn(
    'inline-flex items-center font-normal font-sans focus:outline-none focus:ring-2 focus:ring-offset-2 transition-colors',
    variantStyles[variant],
    variant === 'text' ? 'pl-0' : sizeStyles[size], // Conditional padding
    variant !== 'text' && radiusStyles[radius], // Don't apply radius to text variant
    fullWidth ? 'w-full' : '',
    disabled || isLoading ? 'opacity-50 cursor-not-allowed' : '',
    className
  );

  // Handle click for both button and link
  const handleClick = (e: React.MouseEvent<HTMLButtonElement | HTMLAnchorElement>) => {
    if (disabled || isLoading) {
      e.preventDefault();
      return;
    }

    if (onClick) {
      onClick(e as React.MouseEvent<HTMLButtonElement>);
    }
  };

  // Create button content
  const buttonContent = (
    <>
      {isLoading && <Loader />}
      {icon && iconPosition === 'start' && !isLoading && <span className="mr-2 flex items-center">{icon}</span>}
      <span>{children}</span>
      {icon && iconPosition === 'end' && <span className="ml-2 flex items-center">{icon}</span>}
    </>
  );

  // Render as link if href is provided
  if (href && !disabled) {
    return (
      <a href={href} className={buttonStyles} onClick={handleClick as React.MouseEventHandler<HTMLAnchorElement>}>
        {buttonContent}
      </a>
    );
  }

  // Render as button
  return (
    <button className={buttonStyles} disabled={disabled || isLoading} onClick={handleClick} type="button" {...props}>
      {buttonContent}
    </button>
  );
};

export default Button;
