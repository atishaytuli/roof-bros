import React, { forwardRef } from 'react';
import { cn } from '@RoofBros/ui-utils';

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  icon?: React.ReactNode;
  iconPosition?: 'left' | 'right';
  className?: string;
  containerClassName?: string;
  error?: string;
  label?: string;
}

const Input = forwardRef<HTMLInputElement, InputProps>(
  (
    { icon, iconPosition = 'left', className, containerClassName, error, placeholder, type = 'text', label, ...props },
    ref
  ) => {
    return (
      <div className="w-full">
        {label && <label className="block text-xs font-medium text-gray-700 mb-1">{label}</label>}
        <div
          className={cn(
            'relative flex items-center w-full border border-secondary rounded-pill bg-white',
            error ? 'border-warning' : 'border-secondary',
            containerClassName
          )}
        >
          {icon && iconPosition === 'left' && (
            <div className="absolute left-3 flex items-center justify-center text-neutral-500">{icon}</div>
          )}

          <input
            ref={ref}
            type={type}
            className={cn(
              'w-full py-3 px-4 rounded-pill text-sm focus:outline-none',
              icon && iconPosition === 'left' ? 'pl-10' : '',
              icon && iconPosition === 'right' ? 'pr-10' : '',
              className
            )}
            placeholder={placeholder}
            {...props}
          />

          {icon && iconPosition === 'right' && (
            <div className="absolute right-3 flex items-center justify-center text-neutral-500">{icon}</div>
          )}
        </div>

        {error && <p className="mt-1 text-warning text-sm">{error}</p>}
      </div>
    );
  }
);

Input.displayName = 'Input';

export default Input;
