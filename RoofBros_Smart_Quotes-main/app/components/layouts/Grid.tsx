import React from 'react';
import { cn } from '@RoofBros/ui-utils';

// Types for the Grid components
interface GridContextType {
  gapSize: 'none' | 'xs' | 'sm' | 'md' | 'lg' | 'xl';
}

interface GridProps {
  children: React.ReactNode;
  className?: string;
  gapSize?: 'none' | 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  alignItems?: 'start' | 'center' | 'end' | 'stretch' | 'baseline';
  justifyItems?: 'start' | 'center' | 'end' | 'stretch';
  container?: boolean;
  containerClassName?: string;
}

interface GridItemProps {
  children: React.ReactNode;
  className?: string;
  colSpan?: '1' | '2' | '3' | '4' | '5' | '6' | '7' | '8' | '9' | '10' | '11' | '12' | 'full';
  mdColSpan?: '1' | '2' | '3' | '4' | '5' | '6' | '7' | '8' | '9' | '10' | '11' | '12' | 'full';
  lgColSpan?: '1' | '2' | '3' | '4' | '5' | '6' | '7' | '8' | '9' | '10' | '11' | '12' | 'full';
  order?: '1' | '2' | '3' | '4' | '5' | 'first' | 'last';
  mdOrder?: '1' | '2' | '3' | '4' | '5' | 'first' | 'last';
  lgOrder?: '1' | '2' | '3' | '4' | '5' | 'first' | 'last';
}

// Create a context to share properties between components
const GridContext = React.createContext<GridContextType>({
  gapSize: 'md',
});

// Main Grid component
const GridRoot: React.FC<GridProps> = ({
  children,
  className,
  gapSize = 'md',
  alignItems,
  justifyItems,
  container = false,
  containerClassName,
}) => {
  // Map props to Tailwind classes using explicit classes
  const gapClasses = {
    none: 'gap-0',
    xs: 'gap-1',
    sm: 'gap-2',
    md: 'gap-4',
    lg: 'gap-6',
    xl: 'gap-8',
  };

  const alignClasses = {
    start: 'items-start',
    center: 'items-center',
    end: 'items-end',
    stretch: 'items-stretch',
    baseline: 'items-baseline',
  };

  const justifyClasses = {
    start: 'justify-items-start',
    center: 'justify-items-center',
    end: 'justify-items-end',
    stretch: 'justify-items-stretch',
  };

  // Build the grid classes
  const gridClasses = cn(
    'grid grid-cols-12',
    gapClasses[gapSize],
    alignItems && alignClasses[alignItems],
    justifyItems && justifyClasses[justifyItems],
    className
  );

  const content = (
    <div className={gridClasses}>
      <GridContext.Provider value={{ gapSize }}>{children}</GridContext.Provider>
    </div>
  );

  if (container) {
    return <div className={cn('max-w-7xl mx-auto px-4 sm:px-6 lg:px-8', containerClassName)}>{content}</div>;
  }

  return content;
};

// Grid Item Component
const Item: React.FC<GridItemProps> = ({
  children,
  className,
  colSpan = 'full',
  mdColSpan,
  lgColSpan,
  order,
  mdOrder,
  lgOrder,
}) => {
  // Map colSpan props to Tailwind classes
  const colSpanClasses = {
    '1': 'col-span-1',
    '2': 'col-span-2',
    '3': 'col-span-3',
    '4': 'col-span-4',
    '5': 'col-span-5',
    '6': 'col-span-6',
    '7': 'col-span-7',
    '8': 'col-span-8',
    '9': 'col-span-9',
    '10': 'col-span-10',
    '11': 'col-span-11',
    '12': 'col-span-12',
    full: 'col-span-12',
  };

  const mdColSpanClasses = mdColSpan
    ? {
        '1': 'md:col-span-1',
        '2': 'md:col-span-2',
        '3': 'md:col-span-3',
        '4': 'md:col-span-4',
        '5': 'md:col-span-5',
        '6': 'md:col-span-6',
        '7': 'md:col-span-7',
        '8': 'md:col-span-8',
        '9': 'md:col-span-9',
        '10': 'md:col-span-10',
        '11': 'md:col-span-11',
        '12': 'md:col-span-12',
        full: 'md:col-span-12',
      }[mdColSpan]
    : '';

  const lgColSpanClasses = lgColSpan
    ? {
        '1': 'lg:col-span-1',
        '2': 'lg:col-span-2',
        '3': 'lg:col-span-3',
        '4': 'lg:col-span-4',
        '5': 'lg:col-span-5',
        '6': 'lg:col-span-6',
        '7': 'lg:col-span-7',
        '8': 'lg:col-span-8',
        '9': 'lg:col-span-9',
        '10': 'lg:col-span-10',
        '11': 'lg:col-span-11',
        '12': 'lg:col-span-12',
        full: 'lg:col-span-12',
      }[lgColSpan]
    : '';

  // Map order props to Tailwind classes
  const orderClasses = order
    ? {
        '1': 'order-1',
        '2': 'order-2',
        '3': 'order-3',
        '4': 'order-4',
        '5': 'order-5',
        first: 'order-first',
        last: 'order-last',
      }[order]
    : '';

  const mdOrderClasses = mdOrder
    ? {
        '1': 'md:order-1',
        '2': 'md:order-2',
        '3': 'md:order-3',
        '4': 'md:order-4',
        '5': 'md:order-5',
        first: 'md:order-first',
        last: 'md:order-last',
      }[mdOrder]
    : '';

  const lgOrderClasses = lgOrder
    ? {
        '1': 'lg:order-1',
        '2': 'lg:order-2',
        '3': 'lg:order-3',
        '4': 'lg:order-4',
        '5': 'lg:order-5',
        first: 'lg:order-first',
        last: 'lg:order-last',
      }[lgOrder]
    : '';

  return (
    <div
      className={cn(
        colSpanClasses[colSpan],
        mdColSpanClasses,
        lgColSpanClasses,
        orderClasses,
        mdOrderClasses,
        lgOrderClasses,
        className
      )}
    >
      {children}
    </div>
  );
};

// Row Component - Convenience wrapper for grid
const Row: React.FC<GridProps> = ({
  children,
  gapSize = 'md',
  alignItems = 'center',
  container = true,
  containerClassName,
  className,
  ...rest
}) => {
  return (
    <GridRoot
      gapSize={gapSize}
      alignItems={alignItems}
      container={container}
      containerClassName={containerClassName}
      className={className}
      {...rest}
    >
      {children}
    </GridRoot>
  );
};

// Left Column Component
const Left: React.FC<Omit<GridItemProps, 'colSpan' | 'mdColSpan'>> = ({ children, className, mdOrder, ...rest }) => {
  return (
    <Item colSpan="full" mdColSpan="6" mdOrder={mdOrder || '1'} className={cn('md:pr-4', className)} {...rest}>
      {children}
    </Item>
  );
};

// Right Column Component
const Right: React.FC<Omit<GridItemProps, 'colSpan' | 'mdColSpan'>> = ({ children, className, mdOrder, ...rest }) => {
  return (
    <Item colSpan="full" mdColSpan="6" mdOrder={mdOrder || '2'} className={className} {...rest}>
      {children}
    </Item>
  );
};

// Main Grid component that contains the subcomponents
const Grid = Object.assign(GridRoot, {
  Item,
  Row,
  Left,
  Right,
});

export default Grid;
