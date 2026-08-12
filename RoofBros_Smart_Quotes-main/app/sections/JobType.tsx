import React from 'react';
import { cn } from '@RoofBros/ui-utils';

interface JobOption {
  id: string;
  title: string;
  description: string;
  imageSrc: string;
  href: string;
}

interface JobTypeSectionProps {
  title: string;
  options: JobOption[];
  selectedJobId?: string;
  onSelect?: (jobId: string) => void;
  className?: string;
}

// Custom Job Type Card component that doesn't use Link
const JobTypeCard: React.FC<{
  option: JobOption;
  isSelected: boolean;
  onClick: () => void;
}> = ({ option, isSelected, onClick }) => {
  return (
    <div
      className={cn(
        'relative block overflow-hidden rounded-lg group transition-all duration-300 cursor-pointer',
        isSelected ? 'ring-2 ring-primary' : ''
      )}
      onClick={onClick}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onClick();
        }
      }}
      role="button"
      tabIndex={0}
    >
      {/* Background image with slide effect */}
      <div className="absolute inset-0 w-[200%] h-full transition-transform duration-500 ease-in-out transform group-hover:-translate-x-1/2">
        <div className="absolute inset-0 w-full h-full bg-primary" style={{ backgroundPosition: 'center' }} />
        <img src={option.imageSrc} alt={option.title} className="absolute inset-0 w-1/2 h-full object-cover" />
      </div>

      {/* Content */}
      <div className="relative w-full h-full p-6 flex flex-col justify-between min-h-[300px]">
        <div>
          <h3 className="text-3xl font-bold text-white mb-1">{option.title}</h3>
        </div>

        <div>
          <p className="text-white/90 mb-4">{option.description}</p>
        </div>

        {/* Arrow button */}
        <div className="absolute top-6 right-6">
          <div className="w-12 h-12 bg-white rounded-md flex items-center justify-center transition-transform duration-300 group-hover:rotate-45">
            <svg
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              className="text-gray-700"
            >
              <path
                d="M7 17L17 7M17 7H8M17 7V16"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </div>
        </div>
      </div>
    </div>
  );
};

export const JobTypeSection: React.FC<JobTypeSectionProps> = ({
  title,
  options,
  selectedJobId,
  onSelect,
  className,
}) => {
  return (
    <section className={cn('py-12', className)}>
      <h2 className="text-4xl font-bold text-gray-800 mb-10">{title}</h2>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {options.map((option) => (
          <JobTypeCard
            key={option.id}
            option={option}
            isSelected={selectedJobId === option.id}
            onClick={() => onSelect && onSelect(option.id)}
          />
        ))}
      </div>
    </section>
  );
};

export default JobTypeSection;
