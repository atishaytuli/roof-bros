import React, { useState, useEffect } from 'react';
import { useNavigate } from '@remix-run/react';
import { cn } from '@RoofBros/ui-utils';

interface Step {
  id: number;
  label?: string;
  completed: boolean;
  current: boolean;
  url?: string; // URL to navigate to when clicking this step
}

interface ProgressTrackerProps {
  steps: Step[];
  orientation?: 'vertical' | 'horizontal';
  className?: string;
  position?: 'left' | 'right';
  offset?: string;
  onStepClick?: (stepId: number) => void; // Callback for when a step is clicked
}

export const ProgressTracker: React.FC<ProgressTrackerProps> = ({
  steps,
  orientation = 'vertical',
  className,
  position = 'right',
  offset = '120px',
  onStepClick,
}) => {
  const navigate = useNavigate();
  // Find the current step index
  const currentStepIndex = steps.findIndex((step) => step.current) !== -1 ? steps.findIndex((step) => step.current) : 0;

  const [scrolled, setScrolled] = useState(false);
  const [hoveredStep, setHoveredStep] = useState<number | null>(null);

  // Add scroll event listener
  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 100);
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Handle step click
  const handleStepClick = (step: Step) => {
    // Only allow clicking on completed steps or the current step
    if (step.completed || step.current) {
      if (onStepClick) {
        onStepClick(step.id);
      } else if (step.url) {
        navigate(step.url);
      }
    }
  };

  return (
    <div
      className={cn(
        'fixed z-40 transition-all duration-300',
        orientation === 'vertical' ? 'flex flex-col items-center' : 'hidden',
        position === 'left' ? 'left-4 md:left-8' : 'right-4 md:right-8',
        scrolled ? 'opacity-70 hover:opacity-100' : 'opacity-100',
        className
      )}
      style={{ top: offset }}
    >
      {/* The connector line */}
      <div className="absolute w-[2px] bg-secondary left-1/2 transform -translate-x-1/2 h-full"></div>

      {/* Progress fill */}
      <div
        className="absolute w-[2px] bg-primary left-1/2 transform -translate-x-1/2 top-0 transition-all duration-500 ease-in-out"
        style={{
          height: `${(currentStepIndex / (steps.length - 1)) * 100}%`,
        }}
      ></div>

      {/* Step markers */}
      {steps.map((step, index) => (
        <div
          key={step.id}
          className={cn(
            'relative flex items-center justify-center mb-16 last:mb-0 group',
            step.completed || step.current ? 'cursor-pointer' : 'cursor-not-allowed'
          )}
          onMouseEnter={() => setHoveredStep(step.id)}
          onMouseLeave={() => setHoveredStep(null)}
          onClick={() => handleStepClick(step)}
        >
          {/* Step circle */}
          <div
            className={cn(
              'z-10 flex items-center justify-center w-8 h-8 rounded-full transition-all duration-300',
              step.current ? 'bg-primary text-white' : '',
              step.completed && !step.current ? 'bg-primary text-white' : '',
              !step.completed && !step.current ? 'bg-gray-200 text-gray-700' : '',
              (step.completed || step.current) && 'hover:scale-110' // Scale effect on hover for clickable steps
            )}
          >
            {step.completed && !step.current ? <CheckIcon className="w-4 h-4" /> : <span>{step.id}</span>}
          </div>

          {/* Step label - Only visible on hover */}
          {step.label && (
            <div
              className={cn(
                'absolute whitespace-nowrap font-medium text-sm bg-white px-2 py-1 rounded-md shadow-sm transition-all duration-200',
                position === 'left' ? 'left-10' : 'right-10',
                'top-1/2 transform -translate-y-1/2',
                step.current ? 'text-primary' : 'text-gray-700',
                // Show only when hovered
                hoveredStep === step.id ? 'opacity-100 scale-100' : 'opacity-0 scale-95 pointer-events-none'
              )}
            >
              {step.label}

              {/* Show additional info for clickable steps */}
              {(step.completed || step.current) && (
                <span className="block text-xs italic text-gray-500 mt-1">Click to return</span>
              )}
            </div>
          )}
        </div>
      ))}
    </div>
  );
};

// Check icon for completed steps
const CheckIcon = ({ className }: { className?: string }) => (
  <svg xmlns="http://www.w3.org/2000/svg" className={className} viewBox="0 0 20 20" fill="currentColor">
    <path
      fillRule="evenodd"
      d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
      clipRule="evenodd"
    />
  </svg>
);

export default ProgressTracker;
