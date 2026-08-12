import React, { useEffect, useRef, useState, useMemo } from 'react';

// Calculate distance between two geographic coordinates (lat/lng) in meters using Haversine formula
const haversineDistance = (coord1: number[], coord2: number[]): number => {
  const [lng1, lat1] = coord1;
  const [lng2, lat2] = coord2;
  const R = 6371000; // Earth radius in meters
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLng = ((lng2 - lng1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) * Math.cos((lat2 * Math.PI) / 180) * Math.sin(dLng / 2) * Math.sin(dLng / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
};

interface RoofMapProps {
  imageUrl: string;
  roofFeatures?: Array<{
    description?: string;
    geometry?: {
      coordinates?: number[][][];
    };
    areaSqm?: number;
    confidence?: number;
  }>;
  materials?: {
    metal?: { area: number; confidence: number };
    tile?: { area: number; confidence: number };
  };
  bbox?: string; // Geographic bounds of the image in format "minLng,minLat,maxLng,maxLng"
  className?: string;
  showLoadingState?: boolean; // Whether to show loading state
  isDrawingMode?: boolean; // Whether ridge drawing mode is active
  ridgeData?: {
    lines: Array<{ start: { x: number; y: number }; end: { x: number; y: number }; length: number }>;
  }; // Current ridge data
  tileColor?: string; // Selected tile color for preview
  onRidgeDataUpdate?: (ridgeData: {
    lines: Array<{ start: { x: number; y: number }; end: { x: number; y: number }; length: number }>;
  }) => void; // Callback for ridge data updates
  showMeasurements?: boolean; // Whether to show side length and ridge measurements
}

export const RoofMap: React.FC<RoofMapProps> = ({
  imageUrl,
  roofFeatures,
  materials,
  bbox,
  className = '',
  showLoadingState = true,
  isDrawingMode = false,
  ridgeData = { lines: [] },
  tileColor,
  onRidgeDataUpdate,
  showMeasurements = true, // Default to showing measurements
}) => {
  const mapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const imageRef = useRef<HTMLImageElement>(null);
  const [imageLoaded, setImageLoaded] = useState(false);
  const [animationProgress, setAnimationProgress] = useState(0);
  const [fillOpacity, setFillOpacity] = useState(0);
  const [isAnimating, setIsAnimating] = useState(false);
  const [allowDrawing, setAllowDrawing] = useState(false);
  const [imageOpacity, setImageOpacity] = useState(0);
  const [isTransitioning, setIsTransitioning] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [animationCounter, setAnimationCounter] = useState(0);

  // Ridge drawing state
  const [isDrawingRidge, setIsDrawingRidge] = useState(false);
  const [currentRidgeStart, setCurrentRidgeStart] = useState<{ x: number; y: number } | null>(null);
  const [currentMousePos, setCurrentMousePos] = useState<{ x: number; y: number } | null>(null);
  
  // Hover state for side length labels
  const [hoveredLabelIndex, setHoveredLabelIndex] = useState<number | null>(null);
  const labelPositionsRef = useRef<Array<{ x: number; y: number; width: number; height: number; angle: number; index: number }>>([]);
  const scaledCoordsRef = useRef<Array<{ x: number; y: number }>>([]);

  // Calculate distance between two points
  const calculateDistance = (point1: { x: number; y: number }, point2: { x: number; y: number }): number => {
    return Math.sqrt(Math.pow(point2.x - point1.x, 2) + Math.pow(point2.y - point1.y, 2));
  };


  // Convert pixel coordinates to real-world measurements
  // Uses polygon dimensions (Haversine-based) for consistency with debug display
  const pixelToRealWorld = (pixelDistance: number): number => {
    if (!roofFeatures || roofFeatures.length === 0) return 0;
    if (!roofPolygon || roofPolygon.length < 3) return 0;

    // Calculate the roof polygon area in pixels
    const canvas = canvasRef.current;
    const image = imageRef.current;
    if (!canvas || !image || !imageLoaded) return 0;

    // Get the actual image dimensions and display dimensions (must match drawPolygon exactly)
    const imageRect = image.getBoundingClientRect();
    const naturalWidth = image.naturalWidth;
    const naturalHeight = image.naturalHeight;

    // Transform geographic coordinates to pixel coordinates
    const pixelCoords = transformCoordinates(roofPolygon, naturalWidth, naturalHeight);
    if (pixelCoords.length === 0) return 0;

    // Calculate how the image is positioned within the container (for object-contain)
    // MUST match the exact calculation in drawPolygon
    const containerAspectRatio = imageRect.width / imageRect.height;
    const imageAspectRatio = naturalWidth / naturalHeight;

    let scaleX, scaleY, offsetX = 0, offsetY = 0;
    if (imageAspectRatio > containerAspectRatio) {
      // Image is wider than container - fit to width, center vertically
      scaleX = imageRect.width / naturalWidth;
      scaleY = scaleX; // Maintain aspect ratio
      offsetY = (imageRect.height - naturalHeight * scaleY) / 2;
    } else {
      // Image is taller than container - fit to height, center horizontally
      scaleY = imageRect.height / naturalHeight;
      scaleX = scaleY; // Maintain aspect ratio
      offsetX = (imageRect.width - naturalWidth * scaleX) / 2;
    }

    // Scale and position the coordinates to match the displayed image
    const scaledCoords = pixelCoords.map((coord) => ({
      x: coord.x * scaleX + offsetX,
      y: coord.y * scaleY + offsetY,
    }));

    // Calculate bounding box in pixel coordinates
    const pixelXs = scaledCoords.map((c) => c.x);
    const pixelYs = scaledCoords.map((c) => c.y);
    const minPixelX = Math.min(...pixelXs);
    const maxPixelX = Math.max(...pixelXs);
    const minPixelY = Math.min(...pixelYs);
    const maxPixelY = Math.max(...pixelYs);

    // Get the actual dimensions in meters using Haversine (same as calculatePolygonDimensions)
    const polygonDims = calculatePolygonDimensions;
    if (polygonDims.length === 0 || polygonDims.width === 0) return 0;

    // Calculate pixel dimensions
    const pixelWidth = maxPixelX - minPixelX;
    const pixelHeight = maxPixelY - minPixelY;

    // Calculate meters per pixel using the average of width and height ratios
    // This ensures consistency with the polygon dimensions display
    const metersPerPixelWidth = polygonDims.width / pixelWidth;
    const metersPerPixelHeight = polygonDims.length / pixelHeight;
    const metersPerPixel = (metersPerPixelWidth + metersPerPixelHeight) / 2;

    if (!isFinite(metersPerPixel) || metersPerPixel <= 0) {
      console.warn('⚠️ Invalid metersPerPixel calculation:', {
        polygonDims,
        pixelWidth,
        pixelHeight,
        metersPerPixel,
      });
      return 0;
    }

    const realWorldDistance = pixelDistance * metersPerPixel;

    console.log('🔍 Ridge calculation:', {
      polygonDims,
      pixelWidth,
      pixelHeight,
      metersPerPixelWidth,
      metersPerPixelHeight,
      metersPerPixel,
      pixelDistance,
      realWorldDistance,
    });

    return realWorldDistance;
  };

  // Get coordinates from event (works for both mouse and touch)
  const getEventCoordinates = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return null;

    const rect = canvas.getBoundingClientRect();
    let clientX: number | undefined;
    let clientY: number | undefined;

    if ('touches' in e && e.touches.length > 0) {
      clientX = e.touches[0]?.clientX;
      clientY = e.touches[0]?.clientY;
    } else if ('changedTouches' in e && e.changedTouches.length > 0) {
      // For touch end events, use changedTouches
      clientX = e.changedTouches[0]?.clientX;
      clientY = e.changedTouches[0]?.clientY;
    } else {
      clientX = (e as React.MouseEvent<HTMLCanvasElement>).clientX;
      clientY = (e as React.MouseEvent<HTMLCanvasElement>).clientY;
    }

    if (clientX === undefined || clientY === undefined) return null;

    return {
      x: clientX - rect.left,
      y: clientY - rect.top,
    };
  };

  // Handle click/touch for ridge drawing (click to start, click to end)
  const handleRidgeClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!isDrawingMode) return;

    const coords = getEventCoordinates(e);
    if (!coords) return;

    const { x, y } = coords;

    if (!isDrawingRidge) {
      // First click - start drawing
      setCurrentRidgeStart({ x, y });
      setIsDrawingRidge(true);
    } else {
      // Second click - finish drawing
      if (!currentRidgeStart) return;

      const pixelDistance = calculateDistance(currentRidgeStart, { x, y });
      const realWorldDistance = pixelToRealWorld(pixelDistance);

      const newRidgeLine = {
        start: currentRidgeStart,
        end: { x, y },
        length: realWorldDistance,
      };

      const updatedRidgeLines = [...ridgeData.lines, newRidgeLine];

      // Notify parent component of ridge data update
      if (onRidgeDataUpdate) {
        onRidgeDataUpdate({ lines: updatedRidgeLines });
      }

      setCurrentRidgeStart(null);
      setIsDrawingRidge(false);
      setCurrentMousePos(null);
    }
  };

  // Handle touch start for ridge drawing (only starts drawing)
  const handleRidgeTouchStart = (e: React.TouchEvent<HTMLCanvasElement>) => {
    e.preventDefault(); // Prevent scrolling while drawing
    if (!isDrawingMode) return;

    const coords = getEventCoordinates(e);
    if (!coords) return;

    const { x, y } = coords;

    if (!isDrawingRidge) {
      // First touch - start drawing
      setCurrentRidgeStart({ x, y });
      setIsDrawingRidge(true);
    }
  };

  // Handle touch end for ridge drawing (completes the line)
  const handleRidgeTouchEnd = (e: React.TouchEvent<HTMLCanvasElement>) => {
    e.preventDefault(); // Prevent scrolling while drawing
    if (!isDrawingMode || !isDrawingRidge || !currentRidgeStart) return;

    const coords = getEventCoordinates(e);
    if (!coords) return;

    const { x, y } = coords;

    const pixelDistance = calculateDistance(currentRidgeStart, { x, y });
    const realWorldDistance = pixelToRealWorld(pixelDistance);

    const newRidgeLine = {
      start: currentRidgeStart,
      end: { x, y },
      length: realWorldDistance,
    };

    const updatedRidgeLines = [...ridgeData.lines, newRidgeLine];

    // Notify parent component of ridge data update
    if (onRidgeDataUpdate) {
      onRidgeDataUpdate({ lines: updatedRidgeLines });
    }

    setCurrentRidgeStart(null);
    setIsDrawingRidge(false);
    setCurrentMousePos(null);
  };

  // Handle mouse move for real-time drawing preview and label hover
  const handleRidgeMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const coords = getEventCoordinates(e);
    if (!coords) return;

    // Handle ridge drawing preview
    if (isDrawingMode && isDrawingRidge && currentRidgeStart) {
      setCurrentMousePos(coords);
      return;
    }

    // Handle label hover detection
    if (!isDrawingMode && polygonSideLengths.length > 0 && scaledCoordsRef.current.length === polygonSideLengths.length) {
      const { x, y } = coords;
      let hoveredIndex: number | null = null;

      // Check if mouse is over any label
      for (const labelPos of labelPositionsRef.current) {
        const cos = Math.cos(labelPos.angle);
        const sin = Math.sin(labelPos.angle);
        
        // Transform mouse coordinates to label's local space
        const dx = x - labelPos.x;
        const dy = y - labelPos.y;
        const localX = dx * cos + dy * sin;
        const localY = -dx * sin + dy * cos;

        // Check if within label bounds
        if (
          Math.abs(localX) <= labelPos.width / 2 &&
          Math.abs(localY) <= labelPos.height / 2
        ) {
          hoveredIndex = labelPos.index;
          break;
        }
      }

      if (hoveredIndex !== hoveredLabelIndex) {
        setHoveredLabelIndex(hoveredIndex);
      }
    }
  };

  // Handle touch move for real-time drawing preview
  const handleRidgeTouchMove = (e: React.TouchEvent<HTMLCanvasElement>) => {
    e.preventDefault(); // Prevent scrolling while drawing
    if (!isDrawingMode || !isDrawingRidge || !currentRidgeStart) return;

    const coords = getEventCoordinates(e);
    if (!coords) return;

    setCurrentMousePos(coords);
  };

  // Fade in image when component mounts
  useEffect(() => {
    const fadeInTimeout = setTimeout(() => {
      setImageOpacity(1);
    }, 100); // Small delay to ensure smooth fade-in

    return () => clearTimeout(fadeInTimeout);
  }, []);

  // Handle image transition when imageUrl changes
  useEffect(() => {
    if (imageLoaded) {
      // Start transition out
      setIsTransitioning(true);
      setIsLoading(true);
      setImageOpacity(0);

      // After fade out, reset states and clear canvas
      const transitionTimeout = setTimeout(() => {
        setImageLoaded(false);
        setAnimationProgress(0);
        setFillOpacity(0);
        setIsAnimating(false);
        setAllowDrawing(false);
        setAnimationCounter((prev) => prev + 1); // Force animation restart
        console.log('🔍 States reset for new address lookup');

        // Clear canvas
        if (canvasRef.current) {
          const canvas = canvasRef.current;
          const ctx = canvas.getContext('2d');
          if (ctx) {
            ctx.clearRect(0, 0, canvas.width, canvas.height);
          }
        }

        console.log('🔍 Image URL changed, resetting states after transition');
      }, 300); // 300ms fade out

      return () => clearTimeout(transitionTimeout);
    }
  }, [imageUrl]);

  const roofPolygon = useMemo(() => {
    console.log('🔍 Recalculating roof polygon for new data:', {
      roofFeaturesCount: roofFeatures?.length || 0,
      bbox: bbox,
      imageUrl: imageUrl,
    });

    if (!roofFeatures || roofFeatures.length === 0) return null;

    // Get all roof features
    const roofFeaturesList = roofFeatures.filter((f) => f.description === 'Roof' && f.geometry?.coordinates);

    if (roofFeaturesList.length === 0) return null;

    // If only one roof feature, use it
    if (roofFeaturesList.length === 1) {
      const roof = roofFeaturesList[0];
      if (!roof.geometry?.coordinates?.[0]) return null;
      const polygon = roof.geometry.coordinates[0];
      console.log('🔍 Single roof polygon:', polygon.length, 'points, area:', roof.areaSqm, 'm²');
      return polygon;
    }

    // IMPROVED: Use the same logic as the SDK for selecting main dwelling
    console.log('🔍 Multiple roof features detected in map, selecting main dwelling...');

    const sortedFeatures = roofFeaturesList.sort((a, b) => {
      // 1. First priority: High confidence (most reliable detection)
      const confidenceDiff = (b.confidence || 0) - (a.confidence || 0);
      if (Math.abs(confidenceDiff) > 0.05) {
        return confidenceDiff;
      }

      // 2. Second priority: Reasonable size for a main dwelling (not too small, not too large)
      // Typical Australian house roof areas: 80-300m²
      const aSize = a.areaSqm || 0;
      const bSize = b.areaSqm || 0;

      // Prefer sizes in the typical house range
      const aTypical = aSize >= 80 && aSize <= 300;
      const bTypical = bSize >= 80 && bSize <= 300;

      if (aTypical && !bTypical) return -1;
      if (!aTypical && bTypical) return 1;

      // If both are typical, prefer the smaller one (more likely to be accurate)
      if (aTypical && bTypical) {
        return aSize - bSize;
      }

      // If neither is typical, prefer the larger one (might be a mansion)
      return bSize - aSize;
    });

    console.log(
      '🔍 Map sorted roof features by priority:',
      sortedFeatures.map((f) => ({
        area: f.areaSqm,
        confidence: f.confidence,
        typical: (f.areaSqm || 0) >= 80 && (f.areaSqm || 0) <= 300 ? 'Yes' : 'No',
      }))
    );

    const bestRoof = sortedFeatures[0];

    if (!bestRoof.geometry?.coordinates?.[0]) return null;
    const polygon = bestRoof.geometry.coordinates[0];
    console.log(
      '🔍 Selected roof polygon for map:',
      polygon.length,
      'points, area:',
      bestRoof.areaSqm,
      'm², confidence:',
      bestRoof.confidence
    );

    return polygon;
  }, [roofFeatures, bbox, imageUrl]);

  // Calculate linear length and width in meters from the roof polygon
  const calculatePolygonDimensions = useMemo(() => {
    if (!roofPolygon || roofPolygon.length < 3) return { length: 0, width: 0 };

    // Get bounding box of polygon
    const lngs = roofPolygon.map((coord) => coord[0]);
    const lats = roofPolygon.map((coord) => coord[1]);
    const minLng = Math.min(...lngs);
    const maxLng = Math.max(...lngs);
    const minLat = Math.min(...lats);
    const maxLat = Math.max(...lats);

    // Calculate center point
    const centerLat = (minLat + maxLat) / 2;
    const centerLng = (minLng + maxLng) / 2;

    // Calculate width (east-west dimension) at center latitude
    const widthMeters = haversineDistance([minLng, centerLat], [maxLng, centerLat]);

    // Calculate length (north-south dimension) at center longitude
    const lengthMeters = haversineDistance([centerLng, minLat], [centerLng, maxLat]);

    // Return length (longer dimension) and width (shorter dimension)
    return {
      length: Math.max(lengthMeters, widthMeters),
      width: Math.min(lengthMeters, widthMeters),
    };
  }, [roofPolygon]);

  // Calculate the length of each side of the polygon in meters
  const polygonSideLengths = useMemo(() => {
    if (!roofPolygon || roofPolygon.length < 3) return [];

    const sideLengths: number[] = [];
    
    // Calculate distance between each consecutive pair of points
    for (let i = 0; i < roofPolygon.length; i++) {
      const current = roofPolygon[i];
      const next = roofPolygon[(i + 1) % roofPolygon.length]; // Wrap around to first point for last side
      const distance = haversineDistance(current, next);
      sideLengths.push(distance);
    }

    return sideLengths;
  }, [roofPolygon]);

  const isGoogleMaps = imageUrl.includes('google.com/maps');

  // Transform geographic coordinates to image pixel coordinates
  const transformCoordinates = (geoCoords: number[][], imageWidth: number, imageHeight: number) => {
    if (!geoCoords || geoCoords.length === 0) return [];

    // Use the actual image bounds from the bbox if available
    if (bbox) {
      console.log('🔍 Using bbox for coordinate transformation:', bbox);
      console.log('🔍 Current imageUrl:', imageUrl);
      const bboxParts = bbox.split(',').map(Number);

      if (bboxParts.length !== 4) {
        console.error('❌ Invalid bbox format:', bbox);
        // Fall back to polygon bounds method
      } else {
        const [minLng, minLat, maxLng, maxLat] = bboxParts;
        console.log('🔍 Image bounds from bbox:', { minLng, minLat, maxLng, maxLat });
        console.log('🔍 Bbox area:', (maxLng - minLng) * (maxLat - minLat));

        // Check if polygon coordinates are within the image bounds
        const polygonLngs = geoCoords.map((coord) => coord[0]);
        const polygonLats = geoCoords.map((coord) => coord[1]);
        const polygonMinLng = Math.min(...polygonLngs);
        const polygonMaxLng = Math.max(...polygonLngs);
        const polygonMinLat = Math.min(...polygonLats);
        const polygonMaxLat = Math.max(...polygonLats);

        console.log('🔍 Polygon bounds:', { polygonMinLng, polygonMaxLng, polygonMinLat, polygonMaxLat });

        // Check if polygon is within image bounds (with some tolerance)
        const tolerance = 0.001; // ~100m tolerance
        const withinBounds =
          polygonMinLng >= minLng - tolerance &&
          polygonMaxLng <= maxLng + tolerance &&
          polygonMinLat >= minLat - tolerance &&
          polygonMaxLat <= maxLat + tolerance;

        console.log('🔍 Polygon within image bounds:', withinBounds);

        if (withinBounds) {
          // Transform to pixel coordinates using the actual image bounds
          return geoCoords.map((coord) => {
            const x = ((coord[0] - minLng) / (maxLng - minLng)) * imageWidth;
            const y = ((maxLat - coord[1]) / (maxLat - minLat)) * imageHeight;
            return { x, y };
          });
        } else {
          console.log('⚠️ Polygon outside image bounds, trying alternative approach');

          // Try using the polygon bounds but with the image's aspect ratio
          const imageAspectRatio = (maxLng - minLng) / (maxLat - minLat);
          const polygonAspectRatio = (polygonMaxLng - polygonMinLng) / (polygonMaxLat - polygonMinLat);

          console.log('🔍 Image aspect ratio:', imageAspectRatio);
          console.log('🔍 Polygon aspect ratio:', polygonAspectRatio);

          // If aspect ratios are similar, try using polygon bounds with image scaling
          if (Math.abs(imageAspectRatio - polygonAspectRatio) < 0.5) {
            console.log('🔍 Using polygon bounds with image scaling');
            return geoCoords.map((coord) => {
              const x = ((coord[0] - polygonMinLng) / (polygonMaxLng - polygonMinLng)) * imageWidth;
              const y = ((polygonMaxLat - coord[1]) / (polygonMaxLat - polygonMinLat)) * imageHeight;
              return { x, y };
            });
          }
        }
      }
    }

    // Fallback: use polygon bounds with padding (old method)
    const lngs = geoCoords.map((coord) => coord[0]);
    const lats = geoCoords.map((coord) => coord[1]);

    const minLng = Math.min(...lngs);
    const maxLng = Math.max(...lngs);
    const minLat = Math.min(...lats);
    const maxLat = Math.max(...lats);

    // Add padding around the polygon to ensure it fits within the image
    const lngPadding = (maxLng - minLng) * 0.2; // 20% padding
    const latPadding = (maxLat - minLat) * 0.2; // 20% padding

    const imageMinLng = minLng - lngPadding;
    const imageMaxLng = maxLng + lngPadding;
    const imageMinLat = minLat - latPadding;
    const imageMaxLat = maxLat + latPadding;

    // Transform to pixel coordinates using the expanded image bounds
    return geoCoords.map((coord) => {
      const x = ((coord[0] - imageMinLng) / (imageMaxLng - imageMinLng)) * imageWidth;
      const y = ((imageMaxLat - coord[1]) / (imageMaxLat - imageMinLat)) * imageHeight;
      return { x, y };
    });
  };

  // Draw polygon on canvas with optional animation
  const drawPolygon = (animated = false) => {
    if (!canvasRef.current || !imageRef.current || !roofPolygon || !imageLoaded || !allowDrawing) return;

    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Get the actual image dimensions and display dimensions
    const image = imageRef.current;
    const imageRect = image.getBoundingClientRect();
    const naturalWidth = image.naturalWidth;
    const naturalHeight = image.naturalHeight;

    // Set canvas size to match the image display size
    canvas.width = imageRect.width;
    canvas.height = imageRect.height;

    console.log('🔍 Image natural size:', { width: naturalWidth, height: naturalHeight });
    console.log('🔍 Image display size:', { width: imageRect.width, height: imageRect.height });
    console.log('🔍 Canvas size:', { width: canvas.width, height: canvas.height });
    console.log('🔍 Roof polygon coordinates:', roofPolygon.length, 'points');
    console.log('🔍 Bbox available:', !!bbox, bbox);
    console.log('🔍 First few polygon coords:', roofPolygon.slice(0, 3));

    // Clear canvas aggressively
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = 'transparent';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Transform coordinates using the actual image dimensions
    const pixelCoords = transformCoordinates(roofPolygon, naturalWidth, naturalHeight);

    if (pixelCoords.length === 0) {
      console.log('❌ No pixel coordinates generated');
      return;
    }

    console.log('🔍 Raw pixel coordinates:', pixelCoords.slice(0, 3), '... (showing first 3)');

    // Calculate how the image is positioned within the container (for object-contain)
    const containerAspectRatio = imageRect.width / imageRect.height;
    const imageAspectRatio = naturalWidth / naturalHeight;

    let scaleX,
      scaleY,
      offsetX = 0,
      offsetY = 0;

    if (imageAspectRatio > containerAspectRatio) {
      // Image is wider than container - fit to width, center vertically
      scaleX = imageRect.width / naturalWidth;
      scaleY = scaleX; // Maintain aspect ratio
      offsetY = (imageRect.height - naturalHeight * scaleY) / 2;
    } else {
      // Image is taller than container - fit to height, center horizontally
      scaleY = imageRect.height / naturalHeight;
      scaleX = scaleY; // Maintain aspect ratio
      offsetX = (imageRect.width - naturalWidth * scaleX) / 2;
    }

    console.log('🔍 Image positioning:', {
      containerAspectRatio,
      imageAspectRatio,
      scaleX,
      scaleY,
      offsetX,
      offsetY,
    });

    // Scale and position the coordinates to match the displayed image
    const scaledCoords = pixelCoords.map((coord) => ({
      x: coord.x * scaleX + offsetX,
      y: coord.y * scaleY + offsetY,
    }));

    // Store scaled coords for hover detection
    scaledCoordsRef.current = scaledCoords;

    console.log('🔍 Scaled pixel coordinates:', scaledCoords.slice(0, 3), '... (showing first 3)');

    // Draw fill with animated opacity
    if (fillOpacity > 0) {
      ctx.beginPath();
      ctx.moveTo(scaledCoords[0].x, scaledCoords[0].y);
      for (let i = 1; i < scaledCoords.length; i++) {
        ctx.lineTo(scaledCoords[i].x, scaledCoords[i].y);
      }
      ctx.closePath();
      ctx.fillStyle = `rgba(125, 16, 23, ${fillOpacity * 0.5})`;
      ctx.fill();
    }

    // Draw animated or static stroke
    if (animated) {
      // Calculate total perimeter for animation
      let totalLength = 0;
      for (let i = 0; i < scaledCoords.length; i++) {
        const current = scaledCoords[i];
        const next = scaledCoords[(i + 1) % scaledCoords.length];
        totalLength += Math.sqrt(Math.pow(next.x - current.x, 2) + Math.pow(next.y - current.y, 2));
      }

      const animatedLength = totalLength * animationProgress;
      let currentLength = 0;

      ctx.beginPath();
      ctx.strokeStyle = 'rgb(125, 16, 23)';
      ctx.lineWidth = 3;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';

      for (let i = 0; i < scaledCoords.length; i++) {
        const current = scaledCoords[i];
        const next = scaledCoords[(i + 1) % scaledCoords.length];
        const segmentLength = Math.sqrt(Math.pow(next.x - current.x, 2) + Math.pow(next.y - current.y, 2));

        if (currentLength + segmentLength <= animatedLength) {
          // Draw complete segment
          if (i === 0) {
            ctx.moveTo(current.x, current.y);
          }
          ctx.lineTo(next.x, next.y);
        } else if (currentLength < animatedLength) {
          // Draw partial segment
          const progress = (animatedLength - currentLength) / segmentLength;
          const partialX = current.x + (next.x - current.x) * progress;
          const partialY = current.y + (next.y - current.y) * progress;

          if (i === 0) {
            ctx.moveTo(current.x, current.y);
          }
          ctx.lineTo(partialX, partialY);
          break;
        }
        currentLength += segmentLength;
      }
      ctx.stroke();
    } else {
      // Draw complete stroke
      ctx.beginPath();
      ctx.moveTo(scaledCoords[0].x, scaledCoords[0].y);
      for (let i = 1; i < scaledCoords.length; i++) {
        ctx.lineTo(scaledCoords[i].x, scaledCoords[i].y);
      }
      ctx.closePath();
      ctx.strokeStyle = 'rgb(125, 16, 23)';
      ctx.lineWidth = 3;
      ctx.stroke();
    }

    // Draw side length labels on the polygon with hover effects (only if showMeasurements is true and not in drawing mode)
    if (showMeasurements && !isDrawingMode && polygonSideLengths.length > 0 && scaledCoords.length === polygonSideLengths.length) {
      // Clear and rebuild label positions
      labelPositionsRef.current = [];

      for (let i = 0; i < scaledCoords.length; i++) {
        const current = scaledCoords[i];
        const next = scaledCoords[(i + 1) % scaledCoords.length];
        const sideLength = polygonSideLengths[i];

        if (!isFinite(sideLength) || sideLength <= 0) continue;

        const isHovered = hoveredLabelIndex === i;
        
        // Calculate midpoint of the side
        const midX = (current.x + next.x) / 2;
        const midY = (current.y + next.y) / 2;

        // Calculate angle of the side for text rotation
        const dx = next.x - current.x;
        const dy = next.y - current.y;
        const angle = Math.atan2(dy, dx);

        // Offset the label perpendicular to the side (outside the polygon)
        const offsetDistance = isHovered ? 18 : 12; // Slightly further when hovered
        const perpAngle = angle + Math.PI / 2;
        const labelX = midX + Math.cos(perpAngle) * offsetDistance;
        const labelY = midY + Math.sin(perpAngle) * offsetDistance;

        const lengthText = `${sideLength.toFixed(2)} m`;

        // Dynamic sizing based on hover
        const fontSize = isHovered ? 12 : 9;
        const textHeight = isHovered ? 14 : 10;
        const padding = isHovered ? 4 : 2;
        
        ctx.font = `${fontSize}px sans-serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';

        // Measure text
        const textMetrics = ctx.measureText(lengthText);
        const textWidth = textMetrics.width;

        // Store label position for hover detection
        labelPositionsRef.current.push({
          x: labelX,
          y: labelY,
          width: textWidth + padding * 2,
          height: textHeight + padding * 2,
          angle: angle,
          index: i,
        });

        // Save context
        ctx.save();

        // Translate to label position and rotate
        ctx.translate(labelX, labelY);
        ctx.rotate(angle);

        // Draw background rectangle with opacity based on hover
        ctx.fillStyle = isHovered ? 'rgba(255, 255, 255, 0.95)' : 'rgba(255, 255, 255, 0.6)';
        ctx.fillRect(
          -textWidth / 2 - padding,
          -textHeight / 2 - padding,
          textWidth + padding * 2,
          textHeight + padding * 2
        );

        // Draw border with visibility based on hover
        ctx.strokeStyle = isHovered ? 'rgba(125, 16, 23, 0.4)' : 'rgba(125, 16, 23, 0.1)';
        ctx.lineWidth = isHovered ? 1 : 0.5;
        ctx.strokeRect(
          -textWidth / 2 - padding,
          -textHeight / 2 - padding,
          textWidth + padding * 2,
          textHeight + padding * 2
        );

        // Draw text with color based on hover
        ctx.fillStyle = isHovered ? 'rgba(125, 16, 23, 1)' : 'rgba(125, 16, 23, 0.7)';
        ctx.fillText(lengthText, 0, 0);

        // Restore context
        ctx.restore();
      }
    }

    // Draw ridge lines (always show them if they exist)
    if (ridgeData.lines.length > 0) {
      ctx.strokeStyle = 'rgb(59, 130, 246)'; // Blue color for ridge lines (same as active pencil)
      ctx.lineWidth = 3;
      ctx.setLineDash([8, 4]); // Dashed line for ridge lines

      ridgeData.lines.forEach((line) => {
        ctx.beginPath();
        ctx.moveTo(line.start.x, line.start.y);
        ctx.lineTo(line.end.x, line.end.y);
        ctx.stroke();

        // Draw linear meter label for each completed ridge line
        // Only display if we have a valid measurement, showMeasurements is true, and not in drawing mode
        if (!showMeasurements || isDrawingMode || !isFinite(line.length) || line.length <= 0) {
          return; // Skip drawing text if measurements are hidden, in drawing mode, or measurement is invalid
        }

        const midX = (line.start.x + line.end.x) / 2;
        const midY = (line.start.y + line.end.y) / 2;
        const lengthText = `${line.length.toFixed(2)} m`;

        // Draw background for text (for better visibility)
        ctx.font = 'bold 14px sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        const textMetrics = ctx.measureText(lengthText);
        const textWidth = textMetrics.width;
        const textHeight = 18;
        const padding = 4;

        ctx.fillStyle = 'rgba(255, 255, 255, 0.9)';
        ctx.fillRect(
          midX - textWidth / 2 - padding,
          midY - textHeight / 2 - padding,
          textWidth + padding * 2,
          textHeight + padding * 2
        );

        // Draw text
        ctx.fillStyle = 'rgb(59, 130, 246)';
        ctx.fillText(lengthText, midX, midY);
      });

      ctx.setLineDash([]); // Reset line dash
    }

    // Apply color overlay to show tile color preview (only on roof polygon)
    if (tileColor && scaledCoords.length > 0) {
      ctx.globalCompositeOperation = 'multiply';
      ctx.globalAlpha = 0.3; // Same opacity as default overlay
      ctx.fillStyle = tileColor;
      ctx.beginPath();
      ctx.moveTo(scaledCoords[0].x, scaledCoords[0].y);
      for (let i = 1; i < scaledCoords.length; i++) {
        ctx.lineTo(scaledCoords[i].x, scaledCoords[i].y);
      }
      ctx.closePath();
      ctx.fill();
      ctx.globalAlpha = 1.0; // Reset alpha
      ctx.globalCompositeOperation = 'source-over';
    }

    // Draw current ridge line being drawn (real-time preview)
    if (isDrawingRidge && currentRidgeStart && currentMousePos) {
      ctx.strokeStyle = 'rgb(59, 130, 246)';
      ctx.lineWidth = 3;
      ctx.setLineDash([4, 4]); // Different dash pattern for preview
      ctx.beginPath();
      ctx.moveTo(currentRidgeStart.x, currentRidgeStart.y);
      ctx.lineTo(currentMousePos.x, currentMousePos.y);
      ctx.stroke();
      ctx.setLineDash([]);

      // Calculate and display real-time linear meters for the line being drawn
      // Only show measurement if showMeasurements is true (hidden during drawing on main page)
      if (showMeasurements) {
        const pixelDistance = calculateDistance(currentRidgeStart, currentMousePos);
        const realWorldDistance = pixelToRealWorld(pixelDistance);
        
        // Only display if we have a valid measurement
        if (isFinite(realWorldDistance) && realWorldDistance > 0) {
          const lengthText = `${realWorldDistance.toFixed(2)} m`;

          // Position text at midpoint of the line
          const midX = (currentRidgeStart.x + currentMousePos.x) / 2;
          const midY = (currentRidgeStart.y + currentMousePos.y) / 2;

          // Draw background for text (for better visibility)
          ctx.font = 'bold 14px sans-serif';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          const textMetrics = ctx.measureText(lengthText);
          const textWidth = textMetrics.width;
          const textHeight = 18;
          const padding = 4;

          ctx.fillStyle = 'rgba(255, 255, 255, 0.95)';
          ctx.fillRect(
            midX - textWidth / 2 - padding,
            midY - textHeight / 2 - padding,
            textWidth + padding * 2,
            textHeight + padding * 2
          );

          // Draw text
          ctx.fillStyle = 'rgb(59, 130, 246)';
          ctx.fillText(lengthText, midX, midY);
        }
      }
    }

    console.log('🔍 Polygon drawn on canvas with', scaledCoords.length, 'points', animated ? '(animated)' : '(static)');
  };

  // Handle image load
  const handleImageLoad = () => {
    setImageLoaded(true);
    setIsTransitioning(false);
    setIsLoading(false);
    setImageOpacity(1); // Fade in new image
    console.log('🔍 Nearmap image loaded successfully');

    // Start animation directly after image loads
    if (roofPolygon) {
      console.log('🔍 Starting animation directly from image load');
      setTimeout(() => {
        setAnimationProgress(0);
        setFillOpacity(0);
        setAllowDrawing(true);
        setIsAnimating(true);

        // Start the animation loop
        let animationId: number;
        const startTime = Date.now();
        const borderDuration = 2500; // 2.5 seconds for border
        const fillDuration = 800; // 0.8 seconds for fill fade-in
        const totalDuration = borderDuration + fillDuration;

        const animate = () => {
          const elapsed = Date.now() - startTime;
          const progress = Math.min(elapsed / totalDuration, 1);

          // Border animation (first 2.5 seconds)
          if (elapsed <= borderDuration) {
            const borderProgress = elapsed / borderDuration;
            const easeOutCubic = 1 - Math.pow(1 - borderProgress, 3);
            setAnimationProgress(easeOutCubic);
            setFillOpacity(0); // Keep fill hidden during border animation
          }
          // Fill animation (after border completes)
          else {
            setAnimationProgress(1); // Border is complete
            const fillProgress = (elapsed - borderDuration) / fillDuration;
            const easeOutCubic = 1 - Math.pow(1 - fillProgress, 3);
            setFillOpacity(easeOutCubic * 0.5); // Fade in fill to 50% opacity
          }

          if (progress < 1) {
            animationId = requestAnimationFrame(animate);
          }
        };

        animationId = requestAnimationFrame(animate);
      }, 300); // 300ms delay
    }
  };

  // Clear canvas when data changes (new address)
  useEffect(() => {
    if (canvasRef.current) {
      const canvas = canvasRef.current;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        console.log('🔍 Canvas cleared for new address');
      }
    }
  }, [imageUrl, bbox, roofFeatures]);

  // Redraw canvas when ridge lines change or hover state changes
  useEffect(() => {
    if (imageLoaded && roofPolygon && allowDrawing) {
      drawPolygon(false);
    }
  }, [ridgeData.lines, isDrawingRidge, currentRidgeStart, currentMousePos, tileColor, hoveredLabelIndex]);

  // Draw polygon when image loads, polygon changes, or animation progresses
  useEffect(() => {
    console.log('🔍 Draw effect triggered:', {
      imageLoaded,
      roofPolygon: !!roofPolygon,
      allowDrawing,
      isAnimating,
      animationProgress,
      fillOpacity,
    });

    if (imageLoaded && roofPolygon && allowDrawing && isAnimating) {
      console.log('🔍 Drawing polygon with animation');
      drawPolygon(true); // Only draw when animation has started
    } else {
      console.log('🔍 Drawing skipped - conditions not met');
    }
  }, [imageLoaded, roofPolygon, animationProgress, fillOpacity, isAnimating, allowDrawing]);

  useEffect(() => {
    if (!isGoogleMaps || !mapRef.current || !roofPolygon) return;

    // Initialize Google Maps with polygon overlay
    const initMap = () => {
      if (typeof (window as any).google === 'undefined') {
        console.error('Google Maps API not loaded');
        return;
      }

      const google = (window as any).google;

      // Extract center coordinates from polygon
      const centerLat = roofPolygon.reduce((sum: number, coord: number[]) => sum + coord[1], 0) / roofPolygon.length;
      const centerLng = roofPolygon.reduce((sum: number, coord: number[]) => sum + coord[0], 0) / roofPolygon.length;

      // Create map instance
      const map = new google.maps.Map(mapRef.current!, {
        center: { lat: centerLat, lng: centerLng },
        zoom: 20,
        mapTypeId: google.maps.MapTypeId.SATELLITE,
        mapTypeControl: false,
        streetViewControl: false,
        fullscreenControl: false,
        zoomControl: true,
      });

      // Create polygon overlay
      const polygon = new google.maps.Polygon({
        paths: roofPolygon.map((coord: number[]) => ({ lat: coord[1], lng: coord[0] })),
        strokeColor: '#FF0000',
        strokeOpacity: 0.8,
        strokeWeight: 3,
        fillColor: '#FF0000',
        fillOpacity: 0.2,
      });

      polygon.setMap(map);

      // Fit map to polygon bounds
      const bounds = new google.maps.LatLngBounds();
      roofPolygon.forEach((coord: number[]) => {
        bounds.extend({ lat: coord[1], lng: coord[0] });
      });
      map.fitBounds(bounds);

      // Hide loading indicator
      const loadingElement = document.getElementById('map-loading');
      if (loadingElement) {
        loadingElement.style.display = 'none';
      }
    };

    // Load Google Maps API if not already loaded
    if (typeof (window as any).google === 'undefined') {
      const script = document.createElement('script');
      script.src = `https://maps.googleapis.com/maps/api/js?key=AIzaSyBFw0Qbyq9zTFTd-tUY6dZWTgaQzuU17R8&libraries=geometry`;
      script.async = true;
      script.defer = true;
      script.onload = initMap;
      document.head.appendChild(script);
    } else {
      initMap();
    }
  }, [isGoogleMaps, roofPolygon]);

  if (isGoogleMaps && roofPolygon) {
    return (
      <div className={`relative w-full rounded-lg overflow-hidden ${className}`}>
        {/* Google Maps with polygon overlay */}
        <div ref={mapRef} className="w-full h-full" />

        {/* Loading indicator */}
        <div className="absolute inset-0 bg-gray-100 flex items-center justify-center" id="map-loading">
          <div className="text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-green-600 mx-auto mb-2"></div>
            <p className="text-sm text-gray-600">Loading roof analysis...</p>
          </div>
        </div>
      </div>
    );
  }

  // Nearmap image with polygon overlay
  return (
    <>
      <style>{`
        @keyframes shimmer {
          0% {
            transform: translateX(-100%);
          }
          100% {
            transform: translateX(100%);
          }
        }
        .animate-shimmer {
          animation: shimmer 2s infinite;
        }
      `}</style>
      <div className={`relative w-full rounded-lg overflow-hidden ${className}`}>
        {/* Nearmap Image */}
        <img
          ref={imageRef}
          src={imageUrl}
          alt="Roof Satellite View"
          className="w-full h-full object-contain transition-opacity duration-300 ease-in-out"
          style={{ opacity: imageOpacity }}
          onLoad={handleImageLoad}
          onError={() => console.error('❌ Failed to load Nearmap image')}
        />

      {/* Canvas overlay for polygon rendering */}
      {roofPolygon && (
        <canvas
          ref={canvasRef}
          className={`absolute top-0 left-0 w-full h-full transition-opacity duration-300 ease-in-out ${
            isDrawingMode ? 'pointer-events-auto cursor-crosshair touch-none' : 'pointer-events-auto cursor-default'
          }`}
          style={{ zIndex: 10, opacity: imageOpacity, touchAction: isDrawingMode ? 'none' : 'auto' }}
          onClick={handleRidgeClick}
          onMouseMove={handleRidgeMouseMove}
          onMouseLeave={() => setHoveredLabelIndex(null)}
          onTouchStart={handleRidgeTouchStart}
          onTouchMove={handleRidgeTouchMove}
          onTouchEnd={handleRidgeTouchEnd}
        />
      )}

      {/* Loading indicator */}
      {isLoading && (
        <div className="absolute inset-0 flex items-center justify-center bg-gray-100 bg-opacity-75 z-30">
          <div className="flex items-center space-x-2 text-gray-600">
            <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-600"></div>
            <span className="text-sm font-medium">Loading new image...</span>
          </div>
        </div>
      )}

      {/* Shimmer loading indicator */}
      {showLoadingState && !imageLoaded && (
        <div className="absolute inset-0 z-30 bg-gray-200">
          <div className="relative w-full h-full overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/60 to-transparent animate-shimmer" />
          </div>
        </div>
      )}

      </div>
    </>
  );
};
