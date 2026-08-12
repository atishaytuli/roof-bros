import React, { useState, useRef, useEffect } from 'react';
import { cn } from '@RoofBros/ui-utils';

interface Point {
  x: number;
  y: number;
}

interface MapEditorProps {
  imageUrl: string;
  onPolygonComplete?: (points: Array<{ lat: number; lng: number }>) => void;
  className?: string;
  cropBox?: {
    x: number;
    y: number;
    width: number;
    height: number;
  };
  fixedSize?: {
    width: number;
    height: number;
  };
  imageFit?: 'fill' | 'cover' | 'contain';
}

const MapEditor: React.FC<MapEditorProps> = ({
  imageUrl,
  onPolygonComplete,
  className,
  cropBox,
  fixedSize,
  imageFit = 'cover',
}) => {
  // State
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [isDrawing, setIsDrawing] = useState(false);
  const [showHelp, setShowHelp] = useState(false);
  const [activeTool, setActiveTool] = useState<'pen' | 'select' | 'erase'>('pen');
  const [points, setPoints] = useState<Point[]>([]);
  const [selectedPointIndex, setSelectedPointIndex] = useState<number | null>(null);

  // Refs
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const imageRef = useRef<HTMLImageElement>(null);

  // Set up canvas and resize handling
  useEffect(() => {
    const handleResize = () => {
      const canvas = canvasRef.current;
      const container = containerRef.current;
      if (canvas && container) {
        canvas.width = container.clientWidth;
        canvas.height = container.clientHeight;
        redrawCanvas();
      }
    };

    handleResize();
    window.addEventListener('resize', handleResize);

    // Fullscreen change listener
    const handleFullscreenChange = () => {
      setIsFullscreen(!!document.fullscreenElement);
      setTimeout(handleResize, 100); // Resize after fullscreen transition
    };

    document.addEventListener('fullscreenchange', handleFullscreenChange);

    return () => {
      window.removeEventListener('resize', handleResize);
      document.removeEventListener('fullscreenchange', handleFullscreenChange);
    };
  }, []);

  // Redraw whenever points change
  useEffect(() => {
    redrawCanvas();
  }, [points, selectedPointIndex]);

  // Toggle fullscreen mode
  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      containerRef.current?.requestFullscreen();
    } else {
      document.exitFullscreen();
    }
  };

  // Toggle drawing mode
  const toggleDrawing = () => {
    setIsDrawing(!isDrawing);
    setActiveTool('pen');
    setSelectedPointIndex(null);
  };

  // Clear the canvas
  const clearCanvas = () => {
    setPoints([]);
    setSelectedPointIndex(null);
  };

  // Transform coordinates based on crop box
  const transformCoordinates = (point: Point): Point => {
    if (!cropBox) return point;

    return {
      x: point.x + cropBox.x,
      y: point.y + cropBox.y,
    };
  };

  // Complete the polygon and send data
  const completePolygon = () => {
    if (points.length < 3) {
      alert('Please draw at least 3 points to form a polygon');
      return;
    }

    // Transform points if cropping is applied
    const transformedPoints = cropBox ? points.map(transformCoordinates) : points;

    // Convert canvas points to lat/lng (in a real implementation, this would use proper conversion)
    // This is just a placeholder that creates fake coordinates
    const latLngPoints = transformedPoints.map((point) => {
      return {
        lat: -33.865143 + (point.y / 1000) * 0.01,
        lng: 151.2099 + (point.x / 1000) * 0.01,
      };
    });

    if (onPolygonComplete) {
      onPolygonComplete(latLngPoints);
    }
  };

  // Handle canvas click for drawing
  const handleCanvasClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    if (activeTool === 'pen' && isDrawing) {
      // Add a new point
      setPoints([...points, { x, y }]);
    } else if (activeTool === 'select') {
      // Try to select a point
      const pointIndex = findNearestPointIndex(x, y);
      setSelectedPointIndex(pointIndex);
    } else if (activeTool === 'erase') {
      // Try to erase a point
      const pointIndex = findNearestPointIndex(x, y);
      if (pointIndex !== null) {
        const newPoints = [...points];
        newPoints.splice(pointIndex, 1);
        setPoints(newPoints);
      }
    }
  };

  // Handle mouse move for dragging points
  const handleMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (activeTool !== 'select' || selectedPointIndex === null) return;

    const canvas = canvasRef.current;
    if (!canvas) return;

    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    const newPoints = [...points];
    newPoints[selectedPointIndex] = { x, y };
    setPoints(newPoints);
  };

  // Find the nearest point to the given coordinates
  const findNearestPointIndex = (x: number, y: number): number | null => {
    const threshold = 10; // Distance in pixels
    let nearestIndex = null;
    let minDistance = threshold;

    points.forEach((point, index) => {
      const distance = Math.sqrt(Math.pow(point.x - x, 2) + Math.pow(point.y - y, 2));
      if (distance < minDistance) {
        minDistance = distance;
        nearestIndex = index;
      }
    });

    return nearestIndex;
  };

  // Draw the polygon on the canvas
  const redrawCanvas = () => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!ctx || !canvas) return;

    // Clear canvas
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // No points to draw
    if (points.length === 0) return;

    // Draw the polygon
    ctx.beginPath();
    ctx.moveTo(points[0].x, points[0].y);

    for (let i = 1; i < points.length; i++) {
      ctx.lineTo(points[i].x, points[i].y);
    }

    // Close the polygon if we have at least 3 points
    if (points.length >= 3) {
      ctx.closePath();
    }

    ctx.strokeStyle = '#7D1017'; // Primary color
    ctx.lineWidth = 2;
    ctx.stroke();

    // Fill with semi-transparent color
    ctx.fillStyle = 'rgba(125, 16, 23, 0.2)'; // Primary color with opacity
    ctx.fill();

    // Draw the points
    points.forEach((point, index) => {
      ctx.beginPath();
      ctx.arc(point.x, point.y, index === selectedPointIndex ? 8 : 5, 0, Math.PI * 2);
      ctx.fillStyle = index === selectedPointIndex ? '#7D1017' : '#ffffff';
      ctx.strokeStyle = '#7D1017';
      ctx.lineWidth = 2;
      ctx.fill();
      ctx.stroke();
    });
  };

  return (
    <div
      ref={containerRef}
      className={cn(
        'relative bg-white rounded-md overflow-hidden',
        isFullscreen ? 'fixed inset-0 z-50' : 'w-full',
        className
      )}
      style={
        fixedSize
          ? {
              width: `${fixedSize.width}px`,
              height: `${fixedSize.height}px`,
            }
          : undefined
      }
    >
      {/* Image and Canvas Container */}
      <div className="relative w-full h-full">
        {/* Base Image */}
        <img
          ref={imageRef}
          src={imageUrl}
          alt="Aerial roof view"
          loading="eager"
          fetchPriority="high"
          className={cn(
            'absolute top-0 left-0 w-full h-full',
            imageFit === 'fill' ? 'object-fill' : imageFit === 'contain' ? 'object-contain' : 'object-cover'
          )}
          style={
            cropBox
              ? {
                  objectPosition: `${-cropBox.x}px ${-cropBox.y}px`,
                  width: `${cropBox.width}px`,
                  height: `${cropBox.height}px`,
                  left: `${cropBox.x}px`,
                  top: `${cropBox.y}px`,
                }
              : undefined
          }
        />

        {/* Drawing Canvas */}
        <canvas
          ref={canvasRef}
          className={cn(
            'absolute top-0 left-0 w-full h-full z-10',
            isDrawing && activeTool === 'pen'
              ? 'cursor-crosshair'
              : activeTool === 'select'
              ? 'cursor-move'
              : activeTool === 'erase'
              ? 'cursor-pointer'
              : 'cursor-default'
          )}
          onClick={handleCanvasClick}
          onMouseMove={handleMouseMove}
          onMouseDown={() => activeTool === 'select' && selectedPointIndex !== null}
          onMouseUp={() => selectedPointIndex !== null && setSelectedPointIndex(null)}
        />
      </div>

      {/* Toolbar */}
      <div className="absolute top-4 left-4 z-20 flex items-center space-x-2 bg-white/90 backdrop-blur-sm rounded-md shadow-md p-2">
        <button
          onClick={toggleDrawing}
          className={cn(
            'p-2 rounded-md transition-colors flex items-center justify-center',
            activeTool === 'pen' && isDrawing ? 'bg-primary text-white' : 'bg-gray-100 hover:bg-gray-200'
          )}
          title="Draw Polygon"
        >
          <PenIcon />
        </button>

        <button
          onClick={() => {
            setActiveTool('select');
            setIsDrawing(false);
          }}
          className={cn(
            'p-2 rounded-md transition-colors flex items-center justify-center',
            activeTool === 'select' ? 'bg-primary text-white' : 'bg-gray-100 hover:bg-gray-200'
          )}
          title="Select Points"
        >
          <SelectIcon />
        </button>

        <button
          onClick={() => {
            setActiveTool('erase');
            setIsDrawing(false);
          }}
          className={cn(
            'p-2 rounded-md transition-colors flex items-center justify-center',
            activeTool === 'erase' ? 'bg-primary text-white' : 'bg-gray-100 hover:bg-gray-200'
          )}
          title="Erase Points"
        >
          <EraseIcon />
        </button>

        <div className="w-px h-6 bg-gray-300 mx-1"></div>

        <button
          onClick={clearCanvas}
          className="p-2 rounded-md bg-gray-100 hover:bg-gray-200 transition-colors flex items-center justify-center"
          title="Clear All"
        >
          <TrashIcon />
        </button>

        <button
          onClick={completePolygon}
          className="p-2 rounded-md bg-primary text-white hover:bg-primary-dark transition-colors flex items-center justify-center"
          title="Complete Polygon"
        >
          <CheckIcon />
        </button>
      </div>

      {/* Fullscreen and Help Controls */}
      <div className="absolute top-4 right-4 z-20 flex items-center space-x-2 bg-white/90 backdrop-blur-sm rounded-md shadow-md p-2">
        <button
          onClick={toggleFullscreen}
          className="p-2 rounded-md bg-gray-100 hover:bg-gray-200 transition-colors flex items-center justify-center"
          title={isFullscreen ? 'Exit Fullscreen' : 'Enter Fullscreen'}
        >
          {isFullscreen ? <ExitFullscreenIcon /> : <FullscreenIcon />}
        </button>

        <div className="relative" onMouseEnter={() => setShowHelp(true)} onMouseLeave={() => setShowHelp(false)}>
          <button
            onClick={() => setShowHelp(!showHelp)}
            className="p-2 rounded-md bg-gray-100 hover:bg-gray-200 transition-colors flex items-center justify-center"
            title="Help"
          >
            <InfoIcon />
          </button>

          {/* Help Tooltip */}
          {showHelp && (
            <div className="absolute right-0 top-full mt-2 w-64 p-3 bg-white rounded-md shadow-lg z-30 text-sm">
              <h4 className="font-bold text-primary mb-2">How to use the roof editor:</h4>
              <ul className="list-disc pl-4 space-y-1">
                <li>
                  Use the <span className="font-medium">pen tool</span> to draw around your roof
                </li>
                <li>Click points to create a polygon outline</li>
                <li>
                  Use <span className="font-medium">select</span> to move existing points
                </li>
                <li>
                  Use <span className="font-medium">erase</span> to remove points
                </li>
                <li>
                  Click the <span className="font-medium">check mark</span> when done
                </li>
              </ul>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

// Fixed Icon Components - now using proper SVG rendering
const PenIcon = () => (
  <svg
    width="20"
    height="20"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d="M12 19l7-7 3 3-7 7-3-3z" />
    <path d="M18 13l-1.5-7.5L2 2l3.5 14.5L13 18l5-5z" />
    <path d="M2 2l7.586 7.586" />
    <circle cx="11" cy="11" r="2" />
  </svg>
);

const SelectIcon = () => (
  <svg
    width="20"
    height="20"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d="M3 3l7.07 16.97 2.51-7.39 7.39-2.51L3 3z" />
    <path d="M13 13l6 6" />
  </svg>
);

const EraseIcon = () => (
  <svg
    width="20"
    height="20"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d="M20 20H7L3 16c-1.5-1.5-1.5-3.5 0-5l9-9c1.5-1.5 3.5-1.5 5 0l5 5c1.5 1.5 1.5 3.5 0 5l-7 7" />
    <path d="M8 16l3.5-3.5" />
    <path d="M14 10l6-6" />
  </svg>
);

const TrashIcon = () => (
  <svg
    width="20"
    height="20"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <polyline points="3 6 5 6 21 6" />
    <path d="M19 6v14a2 2 0 01-2 2H7a2 2 0 01-2-2V6m3 0V4a2 2 0 012-2h4a2 2 0 012 2v2" />
  </svg>
);

const CheckIcon = () => (
  <svg
    width="20"
    height="20"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <polyline points="20 6 9 17 4 12" />
  </svg>
);

const FullscreenIcon = () => (
  <svg
    width="20"
    height="20"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d="M8 3H5a2 2 0 00-2 2v3m18 0V5a2 2 0 00-2-2h-3m0 18h3a2 2 0 002-2v-3M3 16v3a2 2 0 002 2h3" />
  </svg>
);

const ExitFullscreenIcon = () => (
  <svg
    width="20"
    height="20"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d="M4 14h3v3m14-14v3h3m-3 14h3v-3M4 3v3h3" />
  </svg>
);

const InfoIcon = () => (
  <svg
    width="20"
    height="20"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <circle cx="12" cy="12" r="10" />
    <line x1="12" y1="16" x2="12" y2="12" />
    <line x1="12" y1="8" x2="12.01" y2="8" />
  </svg>
);

export default MapEditor;
