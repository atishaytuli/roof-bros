import React from 'react';
import { cn } from '@RoofBros/ui-utils';
import { Link } from '@remix-run/react';

interface CardProps {
  title: string;
  description: string;
  imageSrc: string;
  href: string;
  isSelected?: boolean;
  onClick?: () => void;
  className?: string;
}

export const Card: React.FC<CardProps> = ({
  title,
  description,
  imageSrc,
  href,
  isSelected = false,
  onClick,
  className,
}) => {
  return (
    <Link
      to={href}
      className={cn(
        'relative block overflow-hidden rounded-lg group transition-all duration-300',
        isSelected ? 'ring-2 ring-primary' : '',
        className
      )}
      onClick={onClick}
    >
      {/* Background image with slide effect */}
      <div className="absolute inset-0 w-[200%] h-full transition-transform duration-500 ease-in-out transform group-hover:-translate-x-1/2">
        <div className="absolute inset-0 w-full h-full bg-primary" style={{ backgroundPosition: 'center' }} />
        <img src={imageSrc} alt={title} className="absolute inset-0 w-1/2 h-full object-cover" />
      </div>

      {/* Content */}
      <div className="relative w-full h-full p-6 flex flex-col justify-between min-h-[300px]">
        <div>
          <h3 className="text-3xl font-bold text-white mb-1">{title}</h3>
        </div>

        <div>
          <p className="text-white/90 mb-4">{description}</p>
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
    </Link>
  );
};

export default Card;
