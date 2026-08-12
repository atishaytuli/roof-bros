import React, { useState } from 'react';
import { useNavigate } from '@remix-run/react';
import Modal from './Modal';
import { Button } from './Button';
import Input from './Input';
import TextArea from './TextArea';
import { Image } from './Image';
import { calculateQuote } from '../../calculator-sdk';
import type { QuoteMaterialsLocationState } from '~/routes/quote-materials';
import { TEMP_QUOTE_FLOW_MATERIALS_ONLY } from '~/config/temporaryQuoteFlow';

interface QuoteModalProps {
  isOpen: boolean;
  onClose: () => void;
  roofData?: {
    area?: number;
    pitch?: number;
    address?: string;
    ridgeLinearMeters?: number;
    isMetalRoof?: boolean;
    metalArea?: number;
    metalConfidence?: number;
    imageUrl?: string;
    roofFeatures?: Array<{
      description?: string;
      geometry?: {
        coordinates?: number[][][];
      };
      areaSqm?: number;
      confidence?: number;
    }>;
    bbox?: string;
  };
  initialData?: {
    jobType?: string;
    profile?: string;
    color?: string;
    paintBrand?: string;
    tileType?: TileType;
    projectDescription?: string;
    isUrgent?: boolean;
    starters?: string;
    threeWays?: string;
  };
}

// Profile data with images and multiple color options
const PROFILE_DATA = {
  // Terracotta profiles
  Marseille: {
    type: 'Terracotta',
    image: '/images/marseille-tile.jpg',
    colors: [
      { name: 'Titan Gloss', value: '#373939' },
      { name: 'Peak', value: '#4e5258' },
      { name: 'Comet', value: '#848f99' },
      { name: 'Pottery Brown', value: '#4d423f' },
      { name: 'Bedrock', value: '#5e565b' },
      { name: 'Delta Sands', value: '#D2B48C' },
      { name: 'Riverstone', value: '#978d7e' },
      { name: 'Earth', value: '#e7774e' },
      { name: 'Mars', value: '#d5775e' },
      { name: 'Aurora', value: '#d28c78' },
      { name: 'Florence Red', value: '#953c24' },
      { name: 'Tanbark', value: '#925e53' },
      { name: 'Sunset', value: '#a26454' },
      { name: 'Cottage Red', value: '#86441e' },
    ],
    label: 'Marseille',
  },
  Nouveau: {
    type: 'Terracotta',
    image: '/images/nouveau-tile.png',
    colors: [
      { name: 'Titan', value: '#373939' },
      { name: 'Bedrock', value: '#5e565b' },
      { name: 'Peak', value: '#4e5258' },
      { name: 'Ravine', value: '#6a6c63' },
      { name: 'Comet', value: '#848f99' },
      { name: 'Riverstone', value: '#978d7e' },
      { name: 'Mars', value: '#d5775e' },
      { name: 'Earth', value: '#e7774e' },
    ],
    label: 'Nouveau',
  },
  Nullarbor: {
    type: 'Terracotta',
    image: '/images/nullarbor-tile.webp',
    colors: [
      { name: 'Peru', value: '#CD853F' },
      { name: 'Sandy Brown', value: '#F4A460' },
      { name: 'Tan', value: '#D2B48C' },
    ],
    label: 'Nullarbor',
  },
  'Urban\\Shingles': {
    type: 'Terracotta',
    image: '/images/urban-shingle-tile.png',
    colors: [
      { name: 'Bedrock', value: '#5e565b' },
      { name: 'Earth', value: '#e7774e' },
      { name: 'Peak', value: '#4e5258' },
      { name: 'Ravine', value: '#6a6c63' },
      { name: 'Titan', value: '#373939' },
    ],
    label: 'Urban Shingles',
  },
  // Concrete profiles
  Elabana: {
    type: 'Concrete',
    image: '/images/tudor-tile.jpeg',
    colors: [
      { name: 'Sambucca', value: '#171b1c' },
      { name: 'Barramundi', value: '#292a27' },
      { name: 'Babylon', value: '#716d65' },
      { name: 'Aniseed', value: '#64533d' },
      { name: 'Wild Rice', value: '#c7c2bc' },
      { name: 'Salt Spray', value: '#dce1d6' },
      { name: 'Saffron', value: '#b04923' },
      { name: 'Chilli', value: '#5d2d1e' },
      { name: 'Mist Grey', value: '#5e6468' },
      { name: 'Seashell', value: '#e3dbce' },
    ],
    label: 'Elabana',
  },
  Centurion: {
    type: 'Concrete',
    image: '/images/tudor-tile.jpeg',
    colors: [
      { name: 'Dim Gray', value: '#696969' },
      { name: 'Steel Blue', value: '#4682B4' },
      { name: 'Navy', value: '#2F4F4F' },
    ],
    label: 'Centurion',
  },
  Tudor: {
    type: 'Concrete',
    image: '/images/tudor-tile.jpeg',
    colors: [
      { name: 'Dark Slate', value: '#2F4F4F' },
      { name: 'Forest Green', value: '#228B22' },
      { name: 'Olive', value: '#6B8E23' },
    ],
    label: 'Tudor',
  },
  Horizon: {
    type: 'Concrete',
    image: '/images/tudor-tile.jpeg',
    colors: [
      { name: 'Salt Spray', value: '#dce1d6' },
      { name: 'Wild Rice', value: '#c7c2bc' },
      { name: 'Silver Perch', value: '#9c988d' },
      { name: 'Babylon', value: '#716d65' },
      { name: 'Caraway', value: '#766857' },
      { name: 'Aniseed', value: '#64533d' },
      { name: 'Chilli', value: '#5d2d1e' },
      { name: 'Wollemi', value: '#525346' },
      { name: 'Camelot', value: '#343636' },
      { name: 'Sambucca', value: '#171b1c' },
      { name: 'Barramundi', value: '#292a27' },
      { name: 'Seashell', value: '#e3dbce' },
      { name: 'Mist Grey', value: '#5e6468' },
    ],
    label: 'Horizon',
  },
  Atura: {
    type: 'Concrete',
    image: '/images/tudor-tile.jpeg',
    colors: [
      { name: 'Salt Spray', value: '#dce1d6' },
      { name: 'Wild Rice', value: '#c7c2bc' },
      { name: 'Silver Perch', value: '#9c988d' },
      { name: 'Babylon', value: '#716d65' },
      { name: 'Caraway', value: '#766857' },
      { name: 'Aniseed', value: '#64533d' },
      { name: 'Chilli', value: '#5d2d1e' },
      { name: 'Wollemi', value: '#525346' },
      { name: 'Camelot', value: '#343636' },
      { name: 'Barramundi', value: '#292a27' },
      { name: 'Sambuca', value: '#171b1c' },
      { name: 'Mist Grey', value: '#5e6468' },
      { name: 'Seashell', value: '#e3dbce' },
    ],
    label: 'Atura',
  },
  Cambridge: {
    type: 'Concrete',
    image: '/images/tudor-tile.jpeg',
    colors: [{ name: 'Soho Night', value: '#424141' }],
    label: 'Cambridge',
  },
  Madison: {
    type: 'Concrete',
    image: '/images/tudor-tile.jpeg',
    colors: [{ name: 'Soho Night', value: '#424141' }],
    label: 'Madison',
  },
};

const JOB_TYPES = [
  {
    id: 'restoration',
    label: 'Roof Restoration',
    description: 'Restore or protect your existing roof',
  },
  { id: 'new', label: 'New Roof Installation', description: 'New roof installation for new construction' },
];

// Paint brand data with colors for restoration jobs
const PAINT_BRANDS = {
  'Industrial roof coatings': {
    label: 'Industrial roof coatings',
    colors: [
      { name: 'Dover White', value: '#F5F5F0' },
      { name: 'Classic Cream', value: '#F5E6D3' },
      { name: 'Paperbark', value: '#D4C4A8' },
      { name: 'Surfmist', value: '#D8D5C7' },
      { name: 'Evening Haze', value: '#A8A68A' },
      { name: 'Dune', value: '#B8A082' },
      { name: 'Cove', value: '#8A9A8B' },
      { name: 'Gully', value: '#6B7A6B' },
      { name: 'Terrain', value: '#8B6F47' },
      { name: 'Southerly', value: '#9FB4C7' },
      { name: 'Bluegum', value: '#6B7D8A' },
      { name: 'Denial', value: '#8A8A8A' },
      { name: 'Shale Grey', value: '#7A7A7A' },
      { name: 'Windspray', value: '#6B6B6B' },
      { name: 'Wallaby', value: '#5A5A5A' },
      { name: 'Basalt', value: '#636363' },
      { name: 'Slate Grey', value: '#3A3A3A' },
      { name: 'Woodland Grey', value: '#4A4A4A' },
      { name: 'Monument', value: '#2A2A2A' },
      { name: 'Charcoal', value: '#2F2F2F' },
      { name: 'Black', value: '#000000' },
      { name: 'Coastal Terracotta', value: '#A0522D' },
      { name: 'Dark Terracotta', value: '#8B4513' },
      { name: 'Homestead', value: '#6B3410' },
      { name: 'Manor Red', value: '#8B0000' },
      { name: 'Brunswick Green', value: '#1B4D3E' },
      { name: 'Heritage Green', value: '#2F4F2F' },
    ],
  },
  'Shield coat': {
    label: 'Shield coat',
    colors: [
      // Reds
      { name: 'Roof Red', value: '#8B1A1A' },
      { name: 'Manor Red®', value: '#7A0F0F' },
      { name: 'Tamborine', value: '#6B0A0A' },
      // Terracottas
      { name: 'Tuscan Red', value: '#A0522D' },
      { name: 'Coast Terracotta', value: '#CD6B3D' },
      { name: 'Mid Terracotta', value: '#D28B5C' },
      { name: 'Tile Terracotta', value: '#B85A3A' },
      { name: 'Tuscany', value: '#E8A87C' },
      { name: 'Pale Terracotta', value: '#F4C2A1' },
      // Creams and Beiges
      { name: 'Classic Cream™', value: '#F5E6D3' },
      { name: 'Paperbark®', value: '#D4C4A8' },
      { name: 'Stone', value: '#8B8680' },
      // Greys and Browns
      { name: 'Dune®', value: '#B8A082' },
      { name: 'Gully™', value: '#6B7A6B' },
      { name: 'Chocolate', value: '#3D2817' },
      { name: 'Wallaby™', value: '#5A5A5A' },
      { name: 'Jasper®', value: '#4A3A2A' },
      { name: 'Mission Brown', value: '#1A0F0A' },
      // Whites and Light Greys
      { name: 'Arctic White', value: '#FFFFFF' },
      { name: 'Silverscreen', value: '#E8E8E8' },
      { name: 'Surfmist®', value: '#D8D5C7' },
      { name: 'Shale Grey™', value: '#7A7A7A' },
      { name: 'Windspray®', value: '#6B6B6B' },
      { name: 'Basalt™', value: '#636363' },
      // Dark Greys
      { name: 'Woodland Grey®', value: '#4A4A4A' },
      { name: 'Slate Grey', value: '#3A3A3A' },
      { name: 'Charcoal', value: '#2F2F2F' },
      { name: 'Monument®', value: '#2A2A2A' },
      { name: 'Dark Charcoal', value: '#1F1F2F' },
      { name: 'Night Sky®', value: '#000000' },
      // Blues
      { name: 'Ironstone®', value: '#4A5A6A' },
      { name: 'Torres Blue', value: '#2E7D8E' },
      { name: 'Deep Ocean®', value: '#1A3A4A' },
      // Greens
      { name: 'Pale Eucalypt®', value: '#9FA88A' },
      { name: 'Mountain Green', value: '#4A6B4A' },
      { name: 'Cottage Green®', value: '#2A4A2A' },
    ],
  },
};

type TileType = 'terracotta' | 'concrete' | 'metal';

const QuoteModal: React.FC<QuoteModalProps> = ({ isOpen, onClose, roofData, initialData }) => {
  const navigate = useNavigate();
  const isMetalRoof = roofData?.isMetalRoof ?? false;
  const hasInitializedRef = React.useRef(false);

  // Step 3 = optional starters / three ways + urgent before viewing materials
  const getInitialStep = () => {
    if (isMetalRoof) return 3;
    if (initialData?.jobType && (initialData?.profile || initialData?.paintBrand) && initialData?.color) {
      return 3;
    }
    return 1;
  };

  const [currentStep, setCurrentStep] = useState(getInitialStep());
  const [tileType, setTileType] = useState<TileType>(initialData?.tileType || (isMetalRoof ? 'metal' : 'terracotta'));
  const [selectedProfile, setSelectedProfile] = useState<string>(
    initialData?.profile || (isMetalRoof ? 'Metal Roof' : '')
  );
  const [selectedColor, setSelectedColor] = useState<string>(initialData?.color || (isMetalRoof ? 'N/A' : ''));
  const [selectedJobType, setSelectedJobType] = useState<string>(
    initialData?.jobType || (isMetalRoof ? 'restoration' : '')
  );
  const [selectedPaintBrand, setSelectedPaintBrand] = useState<string>(initialData?.paintBrand || '');
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    businessName: '',
    projectDescription: initialData?.projectDescription || '',
    isUrgent: initialData?.isUrgent || false,
    starters: initialData?.starters || '',
    threeWays: initialData?.threeWays || '',
  });

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  const validateField = (name: string, value: string | boolean) => {
    const newErrors = { ...errors };
    switch (name) {
      case 'email': {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!value || (typeof value === 'string' && !emailRegex.test(value))) {
          newErrors.email = 'Please enter a valid email address';
        } else {
          delete newErrors.email;
        }
        break;
      }
      case 'phone':
        if (!value || (typeof value === 'string' && value.trim().length < 8)) {
          newErrors.phone = 'Please enter a valid phone number';
        } else {
          delete newErrors.phone;
        }
        break;
      default:
        break;
    }
    setErrors(newErrors);
  };

  const validateAllFields = () => {
    const newErrors: Record<string, string> = {};
    if (!formData.email.trim()) {
      newErrors.email = 'Email is required';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      newErrors.email = 'Please enter a valid email address';
    }
    if (!formData.phone.trim()) {
      newErrors.phone = 'Phone number is required';
    } else if (formData.phone.trim().length < 8) {
      newErrors.phone = 'Please enter a valid phone number';
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value, type } = e.target;
    const newValue = type === 'checkbox' ? (e.target as HTMLInputElement).checked : value;

    setFormData((prev) => ({
      ...prev,
      [name]: newValue,
    }));

    if (!TEMP_QUOTE_FLOW_MATERIALS_ONLY) {
      validateField(name, newValue);
    }
  };

  const handleNext = () => {
    if (isMetalRoof) return;
    // Only validate when moving forward, allow navigation if we have initial data
    if (currentStep < 3) {
      if (isStepValid() || initialData) {
        setCurrentStep(currentStep + 1);
      }
    }
  };

  const handlePrevious = () => {
    if (isMetalRoof) return;
    // Always allow going back, regardless of validation state
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    }
  };

  const handleShowMaterials = () => {
    const roofArea = roofData?.area || 100;
    const ridgeLinearMeters = roofData?.ridgeLinearMeters || Math.round(Math.sqrt(roofArea) * 0.6);
    const starters = parseInt(formData.starters, 10) || Math.max(4, Math.round(roofArea / 10));
    const threeWays = parseInt(formData.threeWays, 10) || Math.max(2, Math.round(roofArea / 20));

    let calculationResult = null;
    if (!isMetalRoof) {
      try {
        const profileName = selectedJobType === 'restoration' ? 'Elabana' : selectedProfile;
        calculationResult = calculateQuote({
          profileName,
          sqMeters: roofArea,
          ridgeLinearMeters,
          ridgeType:
            tileType === 'terracotta' ? 'Terracotta Ridges LM' : 'Concrete Ridge LM',
          starters,
          threeWays,
          battenType: 'Battens 38mmx38mm 8 pcs/Bundle',
          jobType: selectedJobType === 'restoration' ? 'restoration' : 'new',
        });
      } catch (calcError) {
        console.warn('Calculation failed:', calcError);
      }
    }

    const state: QuoteMaterialsLocationState = {
      calculationResult,
      isMetalRoof,
      isRestoration: selectedJobType === 'restoration',
      tileType,
      selectedProfile,
      selectedColor,
      selectedPaintBrand: selectedPaintBrand || undefined,
      isUrgent: formData.isUrgent,
      generatedAt: new Date().toISOString(),
    };

    onClose();
    navigate('/quote-materials', { state });
  };

  /** Full quote submission (DB). Disabled while TEMP_QUOTE_FLOW_MATERIALS_ONLY is true. */
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (TEMP_QUOTE_FLOW_MATERIALS_ONLY) return;

    if (!validateAllFields()) return;

    setIsSubmitting(true);
    try {
      let calculationResult = null;
      const roofArea = roofData?.area || 100;
      const ridgeLinearMeters = roofData?.ridgeLinearMeters || Math.round(Math.sqrt(roofArea) * 0.6);
      const starters = parseInt(formData.starters, 10) || Math.max(4, Math.round(roofArea / 10));
      const threeWays = parseInt(formData.threeWays, 10) || Math.max(2, Math.round(roofArea / 20));

      if (!isMetalRoof && selectedJobType === 'new') {
        try {
          calculationResult = calculateQuote({
            profileName: selectedProfile,
            sqMeters: roofArea,
            ridgeLinearMeters,
            ridgeType:
              tileType === 'terracotta'
                ? 'Terracotta Ridges LM'
                : tileType === 'concrete'
                  ? 'Concrete Ridge LM'
                  : 'A-Line LM',
            starters,
            threeWays,
            battenType: 'Battens 38mmx38mm 8 pcs/Bundle',
            jobType: 'new',
          });
        } catch (calcError) {
          console.warn('Calculation failed:', calcError);
        }
      }

      const calculationResultPayload = calculationResult ? { ...calculationResult } : null;

      const apiPayload = {
        ...formData,
        tileType,
        selectedProfile,
        selectedColor,
        selectedJobType,
        selectedPaintBrand,
        roofArea: roofData?.area,
        pitch: roofData?.pitch,
        address: roofData?.address,
        imageUrl: roofData?.imageUrl,
        isUrgent: formData.isUrgent,
        calculationResult: calculationResultPayload,
        ridgeLinearMeters,
        starters,
        threeWays,
        isMetalRoof,
        metalRoofArea: roofData?.metalArea,
        metalRoofConfidence: roofData?.metalConfidence,
        roofFeatures: roofData?.roofFeatures,
        bbox: roofData?.bbox,
      };

      const queryParams = new URLSearchParams();
      if (roofData?.area !== undefined) {
        queryParams.append('roofArea', String(roofData.area));
      }
      if (roofData?.pitch !== undefined) {
        queryParams.append('pitch', String(roofData.pitch));
      }
      if (roofData?.address) {
        queryParams.append('address', roofData.address);
      }

      const response = await fetch(`/api/send-quote?${queryParams.toString()}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(apiPayload),
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        const message = result?.details || result?.error || 'Failed to send quote request.';
        throw new Error(typeof message === 'string' ? message : 'Failed to send quote request.');
      }

      navigate('/quote-success');
    } catch (error) {
      console.error('Error processing quote:', error);
      alert(
        error instanceof Error
          ? `There was an error processing your quote request: ${error.message}`
          : 'There was an error processing your quote request. Please try again.'
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  // Initialize modal state only when it first opens, not on every render
  React.useEffect(() => {
    if (isOpen && !hasInitializedRef.current) {
      hasInitializedRef.current = true;
      setErrors({});
      if (isMetalRoof) {
        setCurrentStep(3);
        setTileType('metal');
        setSelectedProfile('Metal Roof');
        setSelectedColor('N/A');
        setSelectedJobType((prev) => prev || 'restoration');
        setSelectedPaintBrand('');
      } else if (initialData) {
        // If initial data is provided, use it and start at step 3
        setCurrentStep(3);
        if (initialData.tileType) setTileType(initialData.tileType);
        if (initialData.profile) setSelectedProfile(initialData.profile);
        if (initialData.color) setSelectedColor(initialData.color);
        if (initialData.jobType) setSelectedJobType(initialData.jobType);
        if (initialData.paintBrand) setSelectedPaintBrand(initialData.paintBrand);
      } else {
        setCurrentStep(1);
        setTileType((prev) => (prev === 'metal' ? 'terracotta' : prev));
        setSelectedProfile((prev) => (prev === 'Metal Roof' ? '' : prev));
        setSelectedColor((prev) => (prev === 'N/A' ? '' : prev));
        setSelectedJobType('');
        setSelectedPaintBrand('');
      }
    } else if (!isOpen) {
      // Reset initialization flag when modal closes
      hasInitializedRef.current = false;
    }
  }, [isOpen, isMetalRoof, initialData]);

  // Track previous job type to detect actual changes (not just re-renders)
  const prevJobTypeRef = React.useRef<string>('');

  // Reset selections when job type actually changes (only on step 1, and not when we have initial data)
  React.useEffect(() => {
    // Only reset if:
    // 1. We're on step 1 (user is actively selecting)
    // 2. Job type actually changed (not just a re-render)
    // 3. We don't have initial data (which means user came from manual entry)
    if (currentStep === 1 && selectedJobType !== prevJobTypeRef.current && !initialData && selectedJobType) {
      if (selectedJobType === 'restoration') {
        setSelectedProfile('');
        setSelectedColor('');
        setTileType('terracotta');
      } else if (selectedJobType === 'new') {
        setSelectedPaintBrand('');
        setSelectedColor('');
      }
    }
    prevJobTypeRef.current = selectedJobType;
  }, [selectedJobType, currentStep, initialData]);

  const getAvailableProfiles = () => {
    return Object.entries(PROFILE_DATA).filter(
      ([, data]) => data.type === (tileType === 'terracotta' ? 'Terracotta' : 'Concrete')
    );
  };

  const isStepValid = () => {
    switch (currentStep) {
      case 1:
        return selectedJobType !== '';
      case 2:
        if (selectedJobType === 'restoration') {
          return selectedPaintBrand !== '' && selectedColor !== '';
        } else {
          return selectedProfile !== '' && selectedColor !== '';
        }
      case 3:
        if (TEMP_QUOTE_FLOW_MATERIALS_ONLY) {
          return true;
        }
        return (
          formData.email.trim().length > 0 &&
          /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email) &&
          formData.phone.trim().length >= 8 &&
          Object.keys(errors).length === 0
        );
      default:
        return false;
    }
  };

  const renderStep1 = () => (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-semibold mb-4">Select Job Type</h3>
        <div className="space-y-4">
          {JOB_TYPES.map((jobType) => (
            <button
              key={jobType.id}
              type="button"
              onClick={() => {
                setSelectedJobType(jobType.id);
                // Reset step 2 selections when job type changes
                if (jobType.id === 'restoration') {
                  setSelectedProfile('');
                  setSelectedColor('');
                  setTileType('terracotta');
                } else {
                  setSelectedPaintBrand('');
                  setSelectedColor('');
                }
              }}
              className={`w-full p-4 rounded-lg border-2 transition-all text-left ${
                selectedJobType === jobType.id
                  ? 'border-primary bg-primary/10'
                  : 'border-gray-300 hover:border-gray-400'
              }`}
            >
              <h4 className="font-semibold text-gray-800">{jobType.label}</h4>
              <p className="text-sm text-gray-600 mt-1">{jobType.description}</p>
            </button>
          ))}
        </div>
      </div>
    </div>
  );

  const renderStep2 = () => {
    // Show paint brands for restoration jobs
    if (selectedJobType === 'restoration') {
      return (
        <div className="space-y-6">
          <div>
            <h3 className="text-lg font-semibold mb-4">Select Paint Brand</h3>
            <div className="grid grid-cols-1 gap-4">
              {Object.entries(PAINT_BRANDS).map(([key, brand]) => (
                <div key={key} className="relative">
                  <button
                    type="button"
                    onClick={() => {
                      if (selectedPaintBrand === key) {
                        // If already selected, deselect to collapse
                        setSelectedPaintBrand('');
                        setSelectedColor('');
                      } else {
                        setSelectedPaintBrand(key);
                        setSelectedColor('');
                      }
                    }}
                    className={`w-full p-4 rounded-lg border-2 transition-all text-left ${
                      selectedPaintBrand === key
                        ? 'border-primary bg-primary/10'
                        : 'border-gray-300 hover:border-gray-400'
                    }`}
                  >
                    <div className="flex items-center space-x-4">
                      <div className="flex-1">
                        <h4 className="font-semibold text-gray-800">{brand.label}</h4>
                      </div>
                    </div>
                  </button>

                  {/* Color selection popup */}
                  {selectedPaintBrand === key && (
                    <div className="absolute top-full left-0 right-0 mt-2 max-h-[40vh] min-h-[300px] overflow-y-auto bg-white border border-gray-200 rounded-lg shadow-lg p-4 z-50">
                      <h4 className="text-sm font-semibold text-gray-700 mb-3">Select Color</h4>
                      <div className="grid grid-cols-3 gap-2">
                        {brand.colors.map((color, index) => (
                          <button
                            key={index}
                            type="button"
                            onClick={() => setSelectedColor(color.value)}
                            className={`p-2 rounded-lg border-2 transition-all text-center ${
                              selectedColor === color.value
                                ? 'border-primary bg-primary/10'
                                : 'border-gray-300 hover:border-gray-400'
                            }`}
                          >
                            <div
                              className="w-6 h-6 rounded-full border border-gray-300 mx-auto mb-1"
                              style={{ backgroundColor: color.value }}
                            />
                            <span className="text-xs text-gray-700">{color.name}</span>
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      );
    }

    // Show tile type and profile selection for new roof jobs
    return (
      <div className="space-y-6 max-h-96 overflow-y-auto">
        <div>
          <h3 className="text-lg font-semibold mb-4">Select Tile Type</h3>
          <div className="flex space-x-4 mb-6">
            <button
              type="button"
              onClick={() => {
                setTileType('terracotta');
                setSelectedProfile('');
                setSelectedColor('');
              }}
              className={`px-6 py-3 rounded-lg border-2 transition-all ${
                tileType === 'terracotta'
                  ? 'border-primary bg-primary/10 text-primary'
                  : 'border-gray-300 hover:border-gray-400'
              }`}
            >
              Terracotta
            </button>
            <button
              type="button"
              onClick={() => {
                setTileType('concrete');
                setSelectedProfile('');
                setSelectedColor('');
              }}
              className={`px-6 py-3 rounded-lg border-2 transition-all ${
                tileType === 'concrete'
                  ? 'border-primary bg-primary/10 text-primary'
                  : 'border-gray-300 hover:border-gray-400'
              }`}
            >
              Concrete
            </button>
          </div>
        </div>

        <div>
          <h3 className="text-lg font-semibold mb-4">Select Profile</h3>
          <div className="grid grid-cols-1 gap-4">
            {getAvailableProfiles().map(([key, profile]) => (
              <div key={key} className="relative">
                <button
                  type="button"
                  onClick={() => {
                    if (selectedProfile === key) {
                      // If already selected, deselect to collapse
                      setSelectedProfile('');
                      setSelectedColor('');
                    } else {
                      setSelectedProfile(key);
                      setSelectedColor('');
                    }
                  }}
                  className={`w-full p-4 rounded-lg border-2 transition-all text-left ${
                    selectedProfile === key ? 'border-primary bg-primary/10' : 'border-gray-300 hover:border-gray-400'
                  }`}
                >
                  <div className="flex items-center space-x-4">
                    <div className="w-16 h-16 rounded-lg overflow-hidden">
                      <Image src={profile.image} alt={profile.label} className="w-full h-full object-cover" />
                    </div>
                    <div className="flex-1">
                      <h4 className="font-semibold text-gray-800">{profile.label}</h4>
                      <span className="text-sm text-gray-600">{profile.type}</span>
                    </div>
                  </div>
                </button>

                {/* Color selection popup */}
                {selectedProfile === key && (
                  <div className="absolute top-full left-0 right-0 mt-2 max-h-[70vh] min-h-[500px] overflow-y-auto bg-white border border-gray-200 rounded-lg shadow-lg p-4 z-50">
                      <h4 className="text-sm font-semibold text-gray-700 mb-3">Select Color</h4>
                      <div className="grid grid-cols-3 gap-2">
                      {PROFILE_DATA[key as keyof typeof PROFILE_DATA]?.colors.map((color, index) => (
                        <button
                          key={index}
                          type="button"
                          onClick={() => setSelectedColor(color.value)}
                          className={`p-2 rounded-lg border-2 transition-all text-center ${
                            selectedColor === color.value
                              ? 'border-primary bg-primary/10'
                              : 'border-gray-300 hover:border-gray-400'
                          }`}
                        >
                          <div
                            className="w-6 h-6 rounded-full border border-gray-300 mx-auto mb-1"
                            style={{ backgroundColor: color.value }}
                          />
                          <span className="text-xs text-gray-700">{color.name}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  };

  const renderStep3MaterialsOnly = () => (
    <div className="space-y-6 max-h-96 overflow-y-auto">
      <div>
        <h3 className="text-lg font-semibold mb-4">Additional Materials (Optional)</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Input
            name="starters"
            label="Starters (qty)"
            type="number"
            placeholder="e.g., 4"
            value={formData.starters}
            onChange={handleInputChange}
            min="0"
            step="1"
          />
          <Input
            name="threeWays"
            label="Three Ways (qty)"
            type="number"
            placeholder="e.g., 2"
            value={formData.threeWays}
            onChange={handleInputChange}
            min="0"
            step="1"
          />
        </div>
        <p className="text-sm text-gray-600 mt-2">
          Starters are edge tiles around the roof perimeter. Three Ways are special tiles for complex intersections.
        </p>
      </div>

      <div className="flex items-center space-x-2">
        <input
          type="checkbox"
          id="isUrgent"
          name="isUrgent"
          checked={formData.isUrgent}
          onChange={handleInputChange}
          className="w-4 h-4 text-primary border-gray-300 rounded focus:ring-primary"
        />
        <label htmlFor="isUrgent" className="text-sm text-gray-700">
          This is an urgent project (requires faster response)
        </label>
      </div>
    </div>
  );

  /** Original step 3: contact + extras (used when TEMP_QUOTE_FLOW_MATERIALS_ONLY is false). */
  const renderStep3FullQuote = () => (
    <div className="space-y-6 max-h-96 overflow-y-auto">
      <div>
        <h3 className="text-lg font-semibold mb-4">Contact Information</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Input
            name="firstName"
            label="First Name *"
            placeholder="Enter your first name"
            value={formData.firstName}
            onChange={handleInputChange}
            required
          />
          <Input
            name="lastName"
            label="Last Name *"
            placeholder="Enter your last name"
            value={formData.lastName}
            onChange={handleInputChange}
            required
          />
          <Input
            name="email"
            label="Email Address *"
            type="email"
            placeholder="Enter your email address"
            value={formData.email}
            onChange={handleInputChange}
            error={errors.email}
            required
          />
          <Input
            name="phone"
            label="Phone Number *"
            type="tel"
            placeholder="Enter your phone number"
            value={formData.phone}
            onChange={handleInputChange}
            error={errors.phone}
            required
          />
          <Input
            name="businessName"
            label="Business Name (Optional)"
            placeholder="Enter your business name"
            value={formData.businessName}
            onChange={handleInputChange}
            className="md:col-span-2"
          />
        </div>
      </div>

      <div>
        <h3 className="text-lg font-semibold mb-4">Additional Materials (Optional)</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Input
            name="starters"
            label="Starters (qty)"
            type="number"
            placeholder="e.g., 4"
            value={formData.starters}
            onChange={handleInputChange}
            min="0"
            step="1"
          />
          <Input
            name="threeWays"
            label="Three Ways (qty)"
            type="number"
            placeholder="e.g., 2"
            value={formData.threeWays}
            onChange={handleInputChange}
            min="0"
            step="1"
          />
        </div>
        <p className="text-sm text-gray-600 mt-2">
          Starters are edge tiles around the roof perimeter. Three Ways are special tiles for complex intersections.
        </p>
      </div>

      <div>
        <TextArea
          name="projectDescription"
          label="Project Description (Optional)"
          value={formData.projectDescription}
          onChange={handleInputChange}
          rows={4}
          placeholder="Please describe your roofing project in detail..."
        />
      </div>

      <div className="flex items-center space-x-2">
        <input
          type="checkbox"
          id="isUrgent"
          name="isUrgent"
          checked={formData.isUrgent}
          onChange={handleInputChange}
          className="w-4 h-4 text-primary border-gray-300 rounded focus:ring-primary"
        />
        <label htmlFor="isUrgent" className="text-sm text-gray-700">
          This is an urgent project (requires faster response)
        </label>
      </div>
    </div>
  );

  const formRef = React.useRef<HTMLFormElement>(null);

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={TEMP_QUOTE_FLOW_MATERIALS_ONLY ? 'Your materials estimate' : 'Get Your Quote'}
      subtitle={
        TEMP_QUOTE_FLOW_MATERIALS_ONLY
          ? 'Choose your options, then view quantities'
          : 'Tell us about your roofing project'
      }
      className="max-w-4xl"
    >
      <div className="flex flex-col" style={{ height: '100%' }}>
        <form
          ref={formRef}
          onSubmit={(e) => {
            e.preventDefault();
            if (TEMP_QUOTE_FLOW_MATERIALS_ONLY) {
              return;
            }
            void handleSubmit(e);
          }}
          className="flex flex-col flex-1 min-h-0"
        >
          <div className="flex-1 space-y-6 pb-24">
            {isMetalRoof && (
              <div className="rounded-lg border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
                <p className="font-semibold">Metal roof detected.</p>
                {TEMP_QUOTE_FLOW_MATERIALS_ONLY ? (
                  <p>Continue to see a short summary. Tile quantities don&apos;t apply to metal roofs.</p>
                ) : (
                  <p>We only need the customer&apos;s contact details before sending this request to the RoofBros team.</p>
                )}
              </div>
            )}

            {!isMetalRoof && currentStep === 1 && renderStep1()}
            {!isMetalRoof && currentStep === 2 && renderStep2()}
            {currentStep === 3 &&
              (TEMP_QUOTE_FLOW_MATERIALS_ONLY ? renderStep3MaterialsOnly() : renderStep3FullQuote())}
          </div>
        </form>

        <div
          className="flex justify-center gap-3 pt-6 pb-4 border-t border-gray-200 flex-shrink-0 z-[60] bg-white"
          style={{
            position: 'absolute',
            bottom: 0,
            alignSelf: 'center',
            width: '100%',
          }}
        >
          {!isMetalRoof && currentStep > 1 && (
            <Button type="button" variant="outline" size="sm" onClick={handlePrevious}>
              Previous
            </Button>
          )}
          {!isMetalRoof && currentStep < 3 ? (
            <Button type="button" size="sm" onClick={handleNext} disabled={!isStepValid()}>
              Next
            </Button>
          ) : (
            <Button
              type="button"
              size="sm"
              onClick={() => {
                if (TEMP_QUOTE_FLOW_MATERIALS_ONLY) {
                  handleShowMaterials();
                } else {
                  formRef.current?.requestSubmit();
                }
              }}
              disabled={!isStepValid() || isSubmitting}
            >
              {isSubmitting
                ? 'Submitting...'
                : TEMP_QUOTE_FLOW_MATERIALS_ONLY
                  ? 'Show me my materials'
                  : 'Submit'}
            </Button>
          )}
        </div>
      </div>
    </Modal>
  );
};

export default QuoteModal;
