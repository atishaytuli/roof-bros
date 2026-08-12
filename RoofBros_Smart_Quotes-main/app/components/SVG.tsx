import React from 'react';
import { cn } from '@RoofBros/ui-utils';

export interface SVGProps extends React.SVGProps<SVGSVGElement> {
  /** The SVG content (paths, circles, etc.) */
  children: React.ReactNode;
  /** Icon size (width and height) - defaults to 24px */
  size?: number | string;
  /** Manually set icon width */
  width?: number | string;
  /** Manually set icon height */
  height?: number | string;
  /** Icon color - will be applied as the 'fill' or 'stroke' based on fillMode */
  color?: string;
  /** Whether the icon should use 'fill' or 'stroke' for color */
  fillMode?: 'fill' | 'stroke' | 'both' | 'none';
  /** Additional CSS classes */
  className?: string;
  /** Optional title for accessibility */
  title?: string;
  /** Optional description for accessibility */
  desc?: string;
  /** Is the icon purely decorative? If true, it will get aria-hidden="true" */
  decorative?: boolean;
  /** Custom viewBox for the SVG */
  viewBox?: string;
}

/**
 * SVG component for rendering icons and graphics
 */
export const SVG: React.FC<SVGProps> = ({
  children,
  size = 24,
  width,
  height,
  color,
  fillMode = 'fill',
  className,
  title,
  desc,
  decorative = false,
  viewBox = '0 0 24 24',
  ...props
}) => {
  const titleId = title;
  const descId = desc;

  // Determine the styling based on fillMode
  const fillStyles = {
    fill: { fill: color || 'currentColor', stroke: 'none' },
    stroke: { stroke: color || 'currentColor', fill: 'none' },
    both: { fill: color || 'currentColor', stroke: color || 'currentColor' },
    none: {},
  };

  const style = fillMode !== 'none' ? fillStyles[fillMode] : {};

  // Determine accessibility attributes
  const a11yProps = decorative
    ? { 'aria-hidden': true }
    : {
        'aria-labelledby': titleId ? (descId ? `${titleId} ${descId}` : titleId) : undefined,
        role: 'img',
      };

  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox={viewBox}
      width={width || size}
      height={height || size}
      className={cn('inline-block flex-shrink-0', className)}
      style={style}
      {...a11yProps}
      {...props}
    >
      {title && <title id={titleId}>{title}</title>}
      {desc && <desc id={descId}>{desc}</desc>}
      {children}
    </svg>
  );
};

export default SVG;
