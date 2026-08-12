import React from 'react';
import { cn } from '@RoofBros/ui-utils';

export type ImageFit = 'cover' | 'contain' | 'fill' | 'none' | 'scale-down';
export type ImagePosition = 'center' | 'top' | 'right' | 'bottom' | 'left';
export type ImageRadius = 'none' | 'xs' | 'md' | 'pill' | 'full';

interface ImageProps extends React.ImgHTMLAttributes<HTMLImageElement> {
  src: string;
  alt: string;
  className?: string;
  width?: string | number;
  height?: string | number;
  fit?: ImageFit;
  position?: ImagePosition;
  radius?: ImageRadius;
  aspectRatio?: '1:1' | '4:3' | '16:9' | '21:9';
  overlay?: boolean;
  overlayColor?: string;
  overlayOpacity?: '10' | '20' | '30' | '40' | '50' | '60' | '70' | '80' | '90';
  caption?: string;
  loading?: 'eager' | 'lazy';
  placeholder?: boolean;
  borderColor?: string;
}

export const Image: React.FC<ImageProps> = ({
  src,
  alt,
  className,
  width,
  height,
  fit = 'cover',
  position = 'center',
  radius = 'none',
  aspectRatio,
  overlay = false,
  overlayColor = 'black',
  overlayOpacity = '50',
  caption,
  loading = 'lazy',
  placeholder = false,
  borderColor,
  ...props
}) => {
  // Map props to Tailwind classes
  const fitClasses = {
    cover: 'object-cover',
    contain: 'object-contain',
    fill: 'object-fill',
    none: 'object-none',
    'scale-down': 'object-scale-down',
  };

  const positionClasses = {
    center: 'object-center',
    top: 'object-top',
    right: 'object-right',
    bottom: 'object-bottom',
    left: 'object-left',
  };

  // Updated to use the new border radius values from your config
  const radiusClasses = {
    none: '',
    xs: 'rounded-xs', // 6px
    md: 'rounded-md', // 28px
    pill: 'rounded-pill', // 9999px
    full: 'rounded-full', // 100%
  };

  const aspectRatioClasses = aspectRatio
    ? {
        '1:1': 'aspect-square',
        '4:3': 'aspect-[4/3]',
        '16:9': 'aspect-[16/9]',
        '21:9': 'aspect-[21/9]',
      }[aspectRatio]
    : '';

  // Border class if borderColor is provided
  const borderClass = borderColor ? `border border-${borderColor}` : '';

  // For placeholder URLs when src is not available
  const placeholderUrl =
    placeholder && (!src || src === '') ? `https://placehold.co/${width || 400}x${height || 300}` : src;

  // Build the image classes
  const imageClasses = cn(
    fitClasses[fit],
    positionClasses[position],
    radiusClasses[radius],
    aspectRatioClasses,
    borderClass,
    className
  );

  // If we need to add overlay or caption, wrap the image
  if (overlay || caption) {
    return (
      <figure className="relative">
        {/* The image */}
        <img
          src={placeholderUrl}
          alt={alt}
          width={width}
          height={height}
          loading={loading}
          className={imageClasses}
          {...props}
        />

        {/* Overlay if needed */}
        {overlay && (
          <div className={`absolute inset-0 bg-${overlayColor} bg-opacity-${overlayOpacity}`} aria-hidden="true"></div>
        )}

        {/* Caption if provided */}
        {caption && <figcaption className="mt-2 text-sm text-text">{caption}</figcaption>}
      </figure>
    );
  }

  // Simple image without overlay or caption
  return (
    <img
      src={placeholderUrl}
      alt={alt}
      width={width}
      height={height}
      loading={loading}
      className={imageClasses}
      {...props}
    />
  );
};

export default Image;
