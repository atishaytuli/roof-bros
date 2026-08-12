import Grid from '~/components/layouts/Grid';
import { Button } from '~/components/Button';
import { Title } from '~/components/Title';
import { Text } from '~/components/Text';
import { Badge } from '~/components/Badge';
import AddressLookup from '~/components/AddressLookup';
import MapEditor from '~/components/MapEditor';
import { RoofMap } from '~/components/RoofMap';
import ManualMeasurementsForm from '~/components/ManualMeasurementForm';
import QuoteModal from '~/components/QuoteModal';
import { TEMP_QUOTE_FLOW_MATERIALS_ONLY } from '~/config/temporaryQuoteFlow';
import { useState, useEffect } from 'react';
import { useNavigate, useFetcher } from '@remix-run/react';

type RoofFeature = {
  description?: string;
  geometry?: { coordinates?: number[][][] };
  areaSqm?: number;
  confidence?: number;
};

type RoofMaterials = {
  metal?: { area: number; confidence: number };
  tile?: { area: number; confidence: number };
};

interface HeroProps {
  initialAddress?: string | null;
  initialImageUrl?: string | null;
  roofData?: {
    success?: boolean;
    error?: string;
    roofData?: {
      areaSqm: number;
      areaSqft: number;
      confidence: number;
      features?: RoofFeature[];
      materials?: RoofMaterials;
    };
  };
  isSubmitting?: boolean;
  onAnimationStateChange?: (isAnimating: boolean) => void;
}

export default function Hero({ initialAddress, initialImageUrl, roofData, onAnimationStateChange }: HeroProps) {
  const [openModal, setOpenModal] = useState(false);
  const [openQuoteModal, setOpenQuoteModal] = useState(false);
  const [quoteModalInitialData, setQuoteModalInitialData] = useState<{
    jobType?: string;
    profile?: string;
    paintBrand?: string;
    color?: string;
    tileType?: 'terracotta' | 'concrete';
    projectDescription?: string;
    isUrgent?: boolean;
    starters?: string;
    threeWays?: string;
  } | null>(null);
  const [selectedAddress, setSelectedAddress] = useState(initialAddress || '');
  const [isLoadingAddress, setIsLoadingAddress] = useState(false);

  const [imageUrl, setImageUrl] = useState(
    initialImageUrl || 'https://a-us.storyblok.com/f/1018982/8662x4873/86ea0fc015/nearmap-au-product-vertical.jpg'
  );
  const [roofArea, setRoofArea] = useState<number | null>(null);
  const [nearmapRoofData, setNearmapRoofData] = useState<{
    success?: boolean;
    error?: string;
    address?: string;
    imageUrl?: string;
    roofData?: {
      areaSqm: number;
      areaSqft: number;
      confidence: number;
      pitch?: number;
      features?: RoofFeature[];
      materials?: RoofMaterials;
    };
    bbox?: string;
    surveyDate?: string;
  } | null>(null);
  const [showRoofMap, setShowRoofMap] = useState(false);
  const [animationComplete, setAnimationComplete] = useState(false);
  const [showWidget, setShowWidget] = useState(false);
  const [isDrawingMode, setIsDrawingMode] = useState(false);
  const [ridgeData, setRidgeData] = useState<{
    lines: Array<{ start: { x: number; y: number }; end: { x: number; y: number }; length: number }>;
  }>({ lines: [] });

  const navigate = useNavigate();
  const polygonFetcher = useFetcher();
  const metalArea = nearmapRoofData?.roofData?.materials?.metal?.area ?? 0;
  const tileArea = nearmapRoofData?.roofData?.materials?.tile?.area ?? 0;
  const metalConfidence = nearmapRoofData?.roofData?.materials?.metal?.confidence ?? 0;
  const isHighConfidenceMetal = metalArea > 0 && (metalArea >= tileArea || tileArea === 0) && metalConfidence >= 0.7;
  const [isWaitingForRoofData, setIsWaitingForRoofData] = useState(false);

  // Update state when props change
  useEffect(() => {
    if (initialAddress) setSelectedAddress(initialAddress);
    if (initialImageUrl) setImageUrl(initialImageUrl);
    // Reset loading state when we get new data
    if (initialAddress || initialImageUrl) {
      setIsLoadingAddress(false);
    }
  }, [initialAddress, initialImageUrl]);

  // Handle roof data from API
  useEffect(() => {
    if (roofData?.success && roofData.roofData) {
      setRoofArea(roofData.roofData.areaSqm);
    }
  }, [roofData]);

  // Notify parent when animation state changes
  useEffect(() => {
    onAnimationStateChange?.(!!nearmapRoofData?.success);
  }, [nearmapRoofData?.success, onAnimationStateChange]);

  // Control RoofMap appearance timing
  useEffect(() => {
    if (nearmapRoofData?.success || isWaitingForRoofData) {
      // Delay showing RoofMap to allow MapEditor to fade out first
      const showTimeout = setTimeout(() => {
        setShowRoofMap(true);
      }, 200); // Show RoofMap after MapEditor has started fading

      // Show widget with a delay to animate in from the right after form starts sliding
      const widgetTimeout = setTimeout(() => {
        setShowWidget(true);
      }, 495); // Show widget at the absolute end of animation

      // Set animation complete after the full transition duration
      const completeTimeout = setTimeout(() => {
        setAnimationComplete(true);
      }, 500); // Match the transition duration

      return () => {
        clearTimeout(showTimeout);
        clearTimeout(widgetTimeout);
        clearTimeout(completeTimeout);
      };
    } else {
      setShowRoofMap(false);
      setAnimationComplete(false);
      setShowWidget(false);
    }
  }, [nearmapRoofData?.success, nearmapRoofData?.imageUrl, isWaitingForRoofData]);

  const handleManualMeasurementsClick = (): void => {
    setOpenModal(!openModal);
  };

  const handleManualFormSubmit = (data: {
    jobType: string;
    profile?: string;
    paintBrand?: string;
    color: string;
    tileType?: 'terracotta' | 'concrete';
    area: number;
    pitch: number;
    address?: string;
    ridgeLinearMeters: number;
    starters: string;
    threeWays: string;
    projectDescription: string;
    isUrgent: boolean;
  }) => {
    setQuoteModalInitialData({
      jobType: data.jobType,
      profile: data.profile,
      paintBrand: data.paintBrand,
      color: data.color,
      tileType: data.tileType,
      projectDescription: data.projectDescription,
      isUrgent: data.isUrgent,
      starters: data.starters,
      threeWays: data.threeWays,
    });
    // Update roof data with manual measurements
    setRoofArea(data.area);
    if (data.address) {
      setSelectedAddress(data.address);
    }
    setOpenQuoteModal(true);
  };

  const handleAddressSelect = (address: string) => {
    setSelectedAddress(address);
    setIsLoadingAddress(true);
    // Navigate to the same page with the address parameter
    const params = new URLSearchParams();
    params.set('address', address);
    navigate(`/?${params.toString()}`);
  };

  const handleRoofDataReceived = (roofData: {
    success?: boolean;
    error?: string;
    address?: string;
    imageUrl?: string;
    roofData?: {
      areaSqm: number;
      areaSqft: number;
      confidence: number;
      pitch?: number;
      features?: RoofFeature[];
      materials?: RoofMaterials;
    };
    bbox?: string;
    surveyDate?: string;
  }) => {
    if (roofData.success && roofData.roofData) {
      setRoofArea(roofData.roofData.areaSqm);
      setNearmapRoofData(roofData);
    } else if (roofData.error) {
      setNearmapRoofData({
        success: false,
        error: roofData.error,
        address: roofData.address,
      });
    }
    if (roofData.imageUrl) {
      setImageUrl(roofData.imageUrl);
    }
    setIsLoadingAddress(false);
  };

  const handlePolygonComplete = (points: Array<{ lat: number; lng: number }>) => {
    // Convert points to polygon string format for Nearmap API
    const polygonString = points.map((point) => `${point.lng},${point.lat}`).join(',');

    // Trigger animation immediately - set both states to ensure animation starts right away
    setNearmapRoofData({
      success: true,
      imageUrl: imageUrl, // Use current image URL as placeholder
      address: selectedAddress,
    });
    setIsWaitingForRoofData(true);

    // Submit via fetcher to avoid page reload
    polygonFetcher.submit(
      {
        intent: 'getRoofData',
        address: selectedAddress,
        polygon: polygonString,
      },
      {
        method: 'post',
        action: '/api/nearmap',
      }
    );
  };

  // Handle polygon fetcher response
  useEffect(() => {
    if (polygonFetcher.data && polygonFetcher.state === 'idle') {
      setIsWaitingForRoofData(false);
      const data = polygonFetcher.data as {
        success?: boolean;
        error?: string;
        address?: string;
        imageUrl?: string;
        roofData?: {
          areaSqm: number;
          areaSqft: number;
          confidence: number;
          pitch?: number;
          features?: RoofFeature[];
          materials?: RoofMaterials;
        };
        bbox?: string;
        surveyDate?: string;
      };
      if (data.success) {
        handleRoofDataReceived(data);
      } else if (data.error) {
        handleRoofDataReceived({
          success: false,
          error: data.error,
          address: selectedAddress,
        });
      }
    }
  }, [polygonFetcher.data, polygonFetcher.state, selectedAddress]);

  // Function to reverse animation and bring form back
  const handleReverseAnimation = () => {
    setNearmapRoofData(null);
    setIsWaitingForRoofData(false);
    setShowRoofMap(false);
    setAnimationComplete(false);
    setShowWidget(false);
    setIsDrawingMode(false);
    setRidgeData({ lines: [] });
  };

  // Handle ridge data updates
  const handleRidgeDataUpdate = (newRidgeData: {
    lines: Array<{ start: { x: number; y: number }; end: { x: number; y: number }; length: number }>;
  }) => {
    setRidgeData(newRidgeData);
    console.log('Ridge data updated:', newRidgeData);
  };

  // Handle quote navigation with collected data
  const handleContinueToQuote = () => {
    setOpenQuoteModal(true);
  };

  return (
    <>
      <style>{`
        @keyframes gradientShift {
          0% { background-position: 0% 50%; }
          50% { background-position: 100% 50%; }
          100% { background-position: 0% 50%; }
        }
      `}</style>
      <div className="relative overflow-x-hidden w-full max-w-full">
        {/* Show initial form layout when animation hasn't started or is in progress */}
        {!animationComplete && (
          <div className="overflow-x-hidden w-full max-w-full">
            <Grid.Row gapSize="lg" alignItems="start" className="overflow-x-hidden w-full max-w-full">
              <Grid.Item
                colSpan="12"
                mdColSpan="5"
                className={`transition-all duration-500 ease-in-out overflow-hidden ${
                  nearmapRoofData?.success || isWaitingForRoofData ? 'md:-translate-x-[200%]' : 'translate-x-0'
                }`}
              >
                <Title level="h1" size="3xl" className="pt-8 mb-6 leading-none">
                  Easy Roof Quotes Australia Wide
                </Title>

                <div className="mb-8">
                  <Badge variant="primary" size="md">
                    3 Minutes To Your Quote
                  </Badge>
                </div>

                <div className="mb-8">
                  <AddressLookup
                    onSelectAddress={handleAddressSelect}
                    onRoofDataReceived={handleRoofDataReceived}
                    value={selectedAddress}
                    isLoading={isLoadingAddress}
                  />
                </div>

                {/* Loading indicator for address lookup */}
                {isLoadingAddress && (
                  <div className="mb-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
                    <div className="flex items-center space-x-2">
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-600"></div>
                      <Text size="sm" className="text-blue-800">
                        Loading aerial imagery for {selectedAddress}...
                      </Text>
                    </div>
                  </div>
                )}

                {(roofData?.error || nearmapRoofData?.error) && (
                  <div className="mb-6 p-3 bg-amber-50 border border-amber-200 rounded-lg">
                    <Text size="sm" className="text-amber-800">
                      Aerial imagery not available for this address. You can proceed with manual measurements.
                    </Text>
                  </div>
                )}
              </Grid.Item>

              {/* MapEditor - hidden on mobile/tablet, shown on desktop */}
              <Grid.Item
                colSpan="12"
                mdColSpan="7"
                className={`hidden md:block transition-all duration-500 ease-in-out overflow-hidden ${
                  nearmapRoofData?.success || isWaitingForRoofData
                    ? 'transform scale-100 -translate-x-1/2 translate-y-8 origin-left z-20'
                    : 'transform scale-100 translate-x-0 translate-y-0'
                }`}
              >
                <div className="relative">
                  {/* MapEditor - fades out when animation triggers */}
                  <div
                    className={`my-6 h-[450px] rounded-lg overflow-hidden transition-opacity duration-500 ease-in-out ${
                      nearmapRoofData?.success || isWaitingForRoofData ? 'opacity-0' : 'opacity-100'
                    }`}
                  >
                    <MapEditor
                      imageUrl={imageUrl}
                      onPolygonComplete={handlePolygonComplete}
                      className="w-full h-full [&_.absolute.top-4.right-4]:hidden [&_.absolute.top-4.left-4]:hidden [&_button]:hidden"
                    />
                  </div>

                  {/* RoofMap - fades in when animation triggers (desktop only) */}
                  {showRoofMap && (
                    <div
                      className={`absolute inset-0 my-6 transition-opacity duration-500 ease-in-out ${
                        showRoofMap ? 'opacity-100' : 'opacity-0'
                      }`}
                    >
                      <RoofMap
                        imageUrl={nearmapRoofData?.imageUrl ?? imageUrl}
                        roofFeatures={nearmapRoofData?.roofData?.features}
                        materials={nearmapRoofData?.roofData?.materials}
                        bbox={nearmapRoofData?.bbox}
                        className="h-[450px] rounded-lg overflow-hidden border border-gray-200"
                        showLoadingState={isWaitingForRoofData || !nearmapRoofData?.roofData}
                        showMeasurements={false}
                      />
                    </div>
                  )}
                </div>
              </Grid.Item>

              {/* RoofMap for mobile/tablet - shows full width when data arrives */}
              {showRoofMap && (
                <Grid.Item colSpan="12" className="md:hidden my-6">
                  <RoofMap
                    imageUrl={nearmapRoofData?.imageUrl ?? imageUrl}
                    roofFeatures={nearmapRoofData?.roofData?.features}
                    materials={nearmapRoofData?.roofData?.materials}
                    bbox={nearmapRoofData?.bbox}
                    className="h-[400px] rounded-lg overflow-hidden border border-gray-200"
                    showLoadingState={isWaitingForRoofData || !nearmapRoofData?.roofData}
                    showMeasurements={false}
                  />
                </Grid.Item>
              )}

              {/* Widget toolbar area - animates in from the right (desktop only) */}
              {showWidget && (
                <Grid.Item
                  colSpan="12"
                  mdColSpan="2"
                  className="hidden md:block transition-all duration-500 ease-in-out transform translate-x-0 translate-y-8 opacity-100 z-10"
                >
                  <div className="bg-white rounded-lg border border-gray-200 p-6 h-[600px] flex flex-col">
                    <Title level="h3" size="lg" className="mb-4">
                      Roof Analysis
                    </Title>

                    {roofArea && (
                      <div className="mb-4">
                        <Text size="sm" className="text-gray-600 mb-1">
                          Total Roof Area
                        </Text>
                        <Text size="xl" className="font-semibold">
                          {roofArea.toFixed(1)} m²
                        </Text>
                      </div>
                    )}

                    {nearmapRoofData?.roofData?.confidence && (
                      <div className="mb-4">
                        <Text size="sm" className="text-gray-600 mb-1">
                          AI Confidence
                        </Text>
                        <div className="flex items-center space-x-2">
                          <div className="flex-1 bg-gray-200 rounded-full h-2">
                            <div
                              className="bg-blue-500 h-2 rounded-full transition-all duration-500"
                              style={{ width: `${nearmapRoofData.roofData.confidence * 100}%` }}
                            />
                          </div>
                          <Text size="sm" className="font-medium">
                            {Math.round(nearmapRoofData.roofData.confidence * 100)}%
                          </Text>
                        </div>
                      </div>
                    )}

                    {nearmapRoofData?.roofData?.materials && (
                      <div className="mb-4">
                        <Text size="sm" className="text-gray-600 mb-2">
                          Detected Materials
                        </Text>
                        <div className="space-y-2">
                          {nearmapRoofData?.roofData?.materials?.metal && (
                            <div className="flex justify-between items-center">
                              <Text size="sm">Metal</Text>
                              <Text size="sm" className="font-medium">
                                {nearmapRoofData?.roofData?.materials?.metal?.area.toFixed(1)} m²
                              </Text>
                            </div>
                          )}
                          {nearmapRoofData?.roofData?.materials?.tile && (
                            <div className="flex justify-between items-center">
                              <Text size="sm">Tile</Text>
                              <Text size="sm" className="font-medium">
                                {nearmapRoofData?.roofData?.materials?.tile?.area.toFixed(1)} m²
                              </Text>
                            </div>
                          )}
                        </div>
                      </div>
                    )}

                    <div className="pt-4 border-t border-gray-200 mt-auto">
                      <Button variant="secondary" size="sm" onClick={handleReverseAnimation} className="w-full">
                        Back to Form
                      </Button>
                    </div>
                  </div>
                </Grid.Item>
              )}
            </Grid.Row>
          </div>
        )}

        {/* Clean 80/20 flex layout when animation is complete */}
        {animationComplete && (
          <div className="flex flex-col md:flex-row gap-6 items-start min-h-[600px] overflow-x-hidden">
            {/* Roof Image - 80% width on desktop, full width on mobile */}
            <div className="w-full md:flex-[0_0_70%]">
              <div className="relative">
                {showRoofMap && (
                  <div className="my-6">
                    <RoofMap
                      imageUrl={nearmapRoofData?.imageUrl ?? imageUrl}
                      roofFeatures={nearmapRoofData?.roofData?.features}
                      materials={nearmapRoofData?.roofData?.materials}
                      bbox={nearmapRoofData?.bbox}
                      className="h-[600px] rounded-lg overflow-hidden border border-gray-200"
                      showLoadingState={isWaitingForRoofData || !nearmapRoofData?.roofData}
                      isDrawingMode={isDrawingMode}
                      showMeasurements={false}
                      ridgeData={ridgeData}
                      onRidgeDataUpdate={handleRidgeDataUpdate}
                    />

                    {/* Ridge drawing tool - positioned in top right on desktop, bottom center on mobile */}
                    <div className="absolute bottom-4 left-1/2 -translate-x-1/2 md:top-6 md:right-4 md:bottom-auto md:left-auto md:translate-x-0 z-30 flex flex-row md:flex-col space-x-2 md:space-x-0 md:space-y-2">
                      <button
                        onClick={() => {
                          setIsDrawingMode(!isDrawingMode);
                          console.log('Ridge drawing mode:', !isDrawingMode ? 'activated' : 'deactivated');
                        }}
                        className={`${
                          isDrawingMode
                            ? 'bg-white border-blue-500 shadow-lg'
                            : 'bg-white active:bg-gray-50 border-gray-200'
                        } border-2 rounded-lg p-3 md:p-3 shadow-lg transition-all duration-200 active:shadow-xl group min-w-[120px] md:min-w-0`}
                        title={isDrawingMode ? 'Exit ridge drawing mode' : 'Draw ridge lines on your roof'}
                      >
                        <div className="flex flex-row md:flex-col items-center justify-center space-x-2 md:space-x-0 md:space-y-1">
                          <svg
                            width="20"
                            height="20"
                            viewBox="0 0 528.899 528.899"
                            fill="currentColor"
                            className={`${
                              isDrawingMode ? 'text-blue-500' : 'text-gray-700'
                            } transition-colors duration-200`}
                          >
                            <path d="M328.883,89.125l107.59,107.589l-272.34,272.34L56.604,361.465L328.883,89.125z M518.113,63.177l-47.981-47.981c-18.543-18.543-48.653-18.543-67.259,0l-45.961,45.961l107.59,107.59l53.611-53.611C532.495,100.753,532.495,77.559,518.113,63.177z M0.3,512.69c-1.958,8.812,5.998,16.708,14.811,14.565l119.891-29.069L27.473,390.597L0.3,512.69z" />
                          </svg>
                          <span
                            className={`text-sm md:text-xs font-medium ${
                              isDrawingMode ? 'text-blue-500' : 'text-gray-600'
                            } transition-colors duration-200`}
                          >
                            {isDrawingMode ? 'Drawing' : 'Draw Ridges'}
                          </span>
                        </div>
                      </button>

                      {/* Clear ridge drawings button */}
                      {ridgeData.lines.length > 0 && (
                        <button
                          onClick={() => {
                            setRidgeData({ lines: [] });
                            // Notify RoofMap component to clear the lines
                            handleRidgeDataUpdate({ lines: [] });
                            console.log('Ridge drawings cleared');
                          }}
                          className="bg-white active:bg-red-50 border-2 border-gray-200 active:border-red-300 rounded-lg p-3 md:p-3 shadow-lg transition-all duration-200 active:shadow-xl group min-w-[100px] md:min-w-0"
                          title="Clear all ridge measurements"
                        >
                          <div className="flex flex-row md:flex-col items-center justify-center space-x-2 md:space-x-0 md:space-y-1">
                            <svg
                              width="20"
                              height="20"
                              viewBox="0 0 24 24"
                              fill="currentColor"
                              className="text-gray-700 transition-colors duration-200"
                            >
                              <path d="M19 7h-1V6a2 2 0 0 0-2-2H8a2 2 0 0 0-2 2v1H5a1 1 0 0 0 0 2h1v9a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2V9h1a1 1 0 0 0 0-2zM9 6h6v1H9V6zm6 11H9v-6h6v6z" />
                            </svg>
                            <span className="text-sm md:text-xs font-medium text-gray-600 transition-colors duration-200">
                              Clear
                            </span>
                          </div>
                        </button>
                      )}
                    </div>
                  </div>
                )}
              </div>

              {/* Get Quote button - visible on mobile only */}
              <div className="md:hidden mt-6">
                <button
                  onClick={handleContinueToQuote}
                  className="w-full bg-primary text-white px-6 py-3 rounded-md font-medium text-base flex items-center justify-between hover:bg-primary/90 transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-primary/50 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <span>
                    {TEMP_QUOTE_FLOW_MATERIALS_ONLY ? 'Show me my materials' : 'Get Your Quote'}
                  </span>
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path
                      d="M9 18L15 12L9 6"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </button>
              </div>
            </div>

            {/* Widget toolbar - 20% width on desktop, full width on mobile */}
            <div className="hidden md:block w-full md:flex-[0_0_30%] mt-6">
              <div className="bg-white rounded-lg border border-gray-200 p-6 h-[600px] flex flex-col">
                {/* Smart header based on detected material */}
                <Title level="h3" size="lg" className="mb-1">
                  Roof Analysis
                </Title>
                <Text size="sm" className="text-gray-600 mb-4">
                  <a
                    href="https://roofbros.com.au/my-account/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-primary underline hover:text-primary/80 transition-colors"
                  >
                    Sign up
                  </a>{' '}
                  to gain AI insights about your roof
                </Text>

                {/* Roof Insights Display */}
                <div className="mb-6">
                  {/* Roof Area */}
                  {nearmapRoofData?.roofData?.areaSqm && (
                    <div className="bg-gray-50 rounded-lg p-4 mb-4">
                      <div className="flex items-center justify-between">
                        <div>
                          <Text size="sm" className="text-gray-600 mb-1">
                            Roof Area
                          </Text>
                          <div className="inline-flex items-baseline space-x-1">
                            <span className="font-bold text-gray-900">
                              {nearmapRoofData.roofData.areaSqm.toFixed(1)}
                            </span>
                            <span className="font-bold text-gray-900">m²</span>
                          </div>
                          {nearmapRoofData.roofData.confidence !== undefined && (
                            <span className="inline-flex items-baseline ml-2 space-x-1 text-blue-600">
                              <span>{Math.round(nearmapRoofData.roofData.confidence * 100)}%</span>
                              <span>confidence</span>
                            </span>
                          )}
                        </div>
                        <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                          <svg className="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth={2}
                              d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4"
                            />
                          </svg>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Material Detection */}
                  {nearmapRoofData?.roofData?.materials && (
                    <div className="bg-gray-50 rounded-lg p-4 mb-4">
                      <Text size="sm" className="text-gray-600 mb-3">
                        Detected Materials
                      </Text>
                      <div className="space-y-2">
                        {nearmapRoofData.roofData.materials.metal &&
                          nearmapRoofData.roofData.materials.metal.area > 0 && (
                            <div className="flex items-center justify-between">
                              <div className="flex items-center space-x-2">
                                <div className="w-3 h-3 bg-gray-600 rounded-full"></div>
                                <Text size="sm">Metal</Text>
                              </div>
                              <div className="inline-flex items-baseline space-x-1 text-gray-600">
                                <span>{nearmapRoofData.roofData.materials.metal.area.toFixed(1)}</span>
                                <span>m²</span>
                                {nearmapRoofData.roofData.materials.metal.confidence !== undefined && (
                                  <span className="ml-1 text-blue-600">
                                    ({Math.round(nearmapRoofData.roofData.materials.metal.confidence * 100)}%)
                                  </span>
                                )}
                              </div>
                            </div>
                          )}
                        {nearmapRoofData.roofData.materials.tile &&
                          nearmapRoofData.roofData.materials.tile.area > 0 && (
                            <div className="flex items-center justify-between">
                              <div className="flex items-center space-x-2">
                                <div className="w-3 h-3 bg-red-600 rounded-full"></div>
                                <Text size="sm">Tile</Text>
                              </div>
                              <div className="inline-flex items-baseline space-x-1 text-gray-600">
                                <span>{nearmapRoofData.roofData.materials.tile.area.toFixed(1)}</span>
                                <span>m²</span>
                                {nearmapRoofData.roofData.materials.tile.confidence !== undefined && (
                                  <span className="ml-1 text-blue-600">
                                    ({Math.round(nearmapRoofData.roofData.materials.tile.confidence * 100)}%)
                                  </span>
                                )}
                              </div>
                            </div>
                          )}
                      </div>
                    </div>
                  )}

                  {/* Roof Pitch */}
                  {nearmapRoofData?.roofData?.pitch && (
                    <div className="bg-gray-50 rounded-lg p-4 mb-4">
                      <div className="flex items-center justify-between">
                        <div>
                          <Text size="sm" className="text-gray-600 mb-1">
                            Roof Pitch
                          </Text>
                          <div className="inline-flex items-baseline space-x-1">
                            <span className="font-bold text-gray-900">{nearmapRoofData.roofData.pitch}</span>
                            <span className="font-bold text-gray-900">°</span>
                          </div>
                        </div>
                        <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
                          <svg className="w-6 h-6 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth={2}
                              d="M7 16l-4-4m0 0l4-4m-4 4h18"
                            />
                          </svg>
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                <div className="flex-1 flex items-center justify-center">
                  <button
                    onClick={handleContinueToQuote}
                    className="w-full bg-primary text-white px-6 py-3 rounded-md font-medium text-base flex items-center justify-between hover:bg-primary/90 transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-primary/50 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    <span>
                      {TEMP_QUOTE_FLOW_MATERIALS_ONLY ? 'Show me my materials' : 'Get Your Quote'}
                    </span>
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                      <path
                        d="M9 18L15 12L9 6"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Manual measurements option - only show when animation is not complete */}
        {!animationComplete && (
          <div className="flex w-full overflow-x-hidden">
            <div className="hidden md:block w-[43%]" />
            <div className="flex justify-start mt-4 w-full md:w-[55%]">
              <Text
                variant="mono"
                size="sm"
                className={`text-center transition-all duration-500 ease-in-out ${
                  nearmapRoofData?.success || isWaitingForRoofData
                    ? 'translate-y-16 opacity-0'
                    : 'translate-y-0 opacity-100'
                }`}
              >
                Already have your measurements? Enter them{' '}
                <Button variant="text" className="underline" onClick={handleManualMeasurementsClick}>
                  here
                </Button>
              </Text>
            </div>
          </div>
        )}
        <ManualMeasurementsForm
          isOpen={openModal}
          onClose={handleManualMeasurementsClick}
          onSubmit={handleManualFormSubmit}
        />
        <QuoteModal
          isOpen={openQuoteModal}
          onClose={() => {
            setOpenQuoteModal(false);
            setQuoteModalInitialData(null);
          }}
          roofData={{
            area: roofArea ?? undefined,
            pitch: nearmapRoofData?.roofData?.pitch,
            address: selectedAddress,
            imageUrl: nearmapRoofData?.imageUrl ?? imageUrl,
            ridgeLinearMeters: (() => {
              const totalRidgeLength = ridgeData.lines.reduce((total, line) => total + line.length, 0);
              return totalRidgeLength;
            })(),
            isMetalRoof: isHighConfidenceMetal,
            metalArea,
            metalConfidence,
            roofFeatures: nearmapRoofData?.roofData?.features,
            bbox: nearmapRoofData?.bbox,
          }}
          initialData={quoteModalInitialData || undefined}
        />
      </div>
    </>
  );
}
