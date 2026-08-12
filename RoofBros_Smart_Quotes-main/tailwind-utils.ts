import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

/**
 * Utility function for merging class names in a Tailwind-friendly way
 */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
