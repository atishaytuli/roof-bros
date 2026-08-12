import React, { forwardRef } from 'react';
import { cn } from '@RoofBros/ui-utils';

interface TextAreaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  error?: string;
  containerClassName?: string;
  label?: string;
}

const TextArea = forwardRef<HTMLTextAreaElement, TextAreaProps>(
  ({ className, containerClassName, error, label, ...props }, ref) => {
    return (
      <div className={cn('w-full', containerClassName)}>
        {label && <label className="block text-xs font-medium text-gray-700 mb-1">{label}</label>}
        <textarea
          ref={ref}
          className={cn(
            'w-full px-4 py-3 border rounded-md resize-none focus:outline-none focus:ring-2 focus:ring-offset-2 transition-colors text-sm',
            error ? 'border-warning focus:ring-warning' : 'border-secondary focus:ring-primary',
            className
          )}
          {...props}
        />

        {error && <p className="mt-1 text-warning text-sm">{error}</p>}
      </div>
    );
  }
);

TextArea.displayName = 'TextArea';

export default TextArea;
