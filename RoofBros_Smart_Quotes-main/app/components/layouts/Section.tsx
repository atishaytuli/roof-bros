import React, { useRef, useEffect, useState } from 'react';
import { cn } from '@RoofBros/ui-utils';

interface SectionWrapperProps {
  children: React.ReactNode;
  className?: string;
  id?: string;
  animationDelay?: number; // Optional delay in milliseconds
}

/**
 * A wrapper component for page sections with consistent padding
 * and fade-in animation when scrolled into view
 */
export default function Section({ children, className, id, animationDelay = 0 }: SectionWrapperProps) {
  const [isVisible, setIsVisible] = useState(false);
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        // When the section enters the viewport
        if (entry.isIntersecting) {
          // Add a small delay before starting the animation if specified
          if (animationDelay > 0) {
            setTimeout(() => setIsVisible(true), animationDelay);
          } else {
            setIsVisible(true);
          }
          // Unobserve after it's been seen
          observer.unobserve(entry.target);
        }
      },
      {
        // Section will start animating when it's 15% visible
        threshold: 0.15,
        // Start animation slightly before it enters the viewport
        rootMargin: '0px 0px -10% 0px',
      }
    );

    if (sectionRef.current) {
      observer.observe(sectionRef.current);
    }

    return () => {
      if (sectionRef.current) {
        observer.unobserve(sectionRef.current);
      }
    };
  }, [animationDelay]);

  return (
    <section
      id={id}
      ref={sectionRef}
      className={cn(
        'w-full pt-10 pb-10 overflow-x-hidden',
        'transition-opacity duration-1000 ease-out',
        isVisible ? 'opacity-100' : 'opacity-0',
        className
      )}
    >
      {children}
    </section>
  );
}
