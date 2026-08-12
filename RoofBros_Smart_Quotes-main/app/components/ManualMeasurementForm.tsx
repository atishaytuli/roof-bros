import React, { useState, useEffect } from 'react';
import Modal from './Modal';
import Input from './Input';
import { Button } from './Button';
import TextArea from './TextArea';
import { Image } from './Image';

interface ManualMeasurementsFormProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: {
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
  }) => void;
}

// Profile data matching QuoteModal
const PROFILE_DATA = {
  Marseille: { type: 'Terracotta', colors: [{ name: 'Titan Gloss', value: '#373939' }, { name: 'Peak', value: '#4e5258' }, { name: 'Comet', value: '#848f99' }, { name: 'Pottery Brown', value: '#4d423f' }, { name: 'Bedrock', value: '#5e565b' }, { name: 'Delta Sands', value: '#D2B48C' }, { name: 'Riverstone', value: '#978d7e' }, { name: 'Earth', value: '#e7774e' }, { name: 'Mars', value: '#d5775e' }, { name: 'Aurora', value: '#d28c78' }, { name: 'Florence Red', value: '#953c24' }, { name: 'Tanbark', value: '#925e53' }, { name: 'Sunset', value: '#a26454' }, { name: 'Cottage Red', value: '#86441e' }] },
  Nouveau: { type: 'Terracotta', colors: [{ name: 'Titan', value: '#373939' }, { name: 'Bedrock', value: '#5e565b' }, { name: 'Peak', value: '#4e5258' }, { name: 'Ravine', value: '#6a6c63' }, { name: 'Comet', value: '#848f99' }, { name: 'Riverstone', value: '#978d7e' }, { name: 'Mars', value: '#d5775e' }, { name: 'Earth', value: '#e7774e' }] },
  Nullarbor: { type: 'Terracotta', colors: [{ name: 'Peru', value: '#CD853F' }, { name: 'Sandy Brown', value: '#F4A460' }, { name: 'Tan', value: '#D2B48C' }] },
  'Urban\\Shingles': { type: 'Terracotta', colors: [{ name: 'Bedrock', value: '#5e565b' }, { name: 'Earth', value: '#e7774e' }, { name: 'Peak', value: '#4e5258' }, { name: 'Ravine', value: '#6a6c63' }, { name: 'Titan', value: '#373939' }] },
  Elabana: { type: 'Concrete', colors: [{ name: 'Sambucca', value: '#171b1c' }, { name: 'Barramundi', value: '#292a27' }, { name: 'Babylon', value: '#716d65' }, { name: 'Aniseed', value: '#64533d' }, { name: 'Wild Rice', value: '#c7c2bc' }, { name: 'Salt Spray', value: '#dce1d6' }, { name: 'Saffron', value: '#b04923' }, { name: 'Chilli', value: '#5d2d1e' }, { name: 'Mist Grey', value: '#5e6468' }, { name: 'Seashell', value: '#e3dbce' }] },
  Centurion: { type: 'Concrete', colors: [{ name: 'Dim Gray', value: '#696969' }, { name: 'Steel Blue', value: '#4682B4' }, { name: 'Navy', value: '#2F4F4F' }] },
  Tudor: { type: 'Concrete', colors: [{ name: 'Dark Slate', value: '#2F4F4F' }, { name: 'Forest Green', value: '#228B22' }, { name: 'Olive', value: '#6B8E23' }] },
  Horizon: { type: 'Concrete', colors: [{ name: 'Salt Spray', value: '#dce1d6' }, { name: 'Wild Rice', value: '#c7c2bc' }, { name: 'Silver Perch', value: '#9c988d' }, { name: 'Babylon', value: '#716d65' }, { name: 'Caraway', value: '#766857' }, { name: 'Aniseed', value: '#64533d' }, { name: 'Chilli', value: '#5d2d1e' }, { name: 'Wollemi', value: '#525346' }, { name: 'Camelot', value: '#343636' }, { name: 'Sambucca', value: '#171b1c' }, { name: 'Barramundi', value: '#292a27' }, { name: 'Seashell', value: '#e3dbce' }, { name: 'Mist Grey', value: '#5e6468' }] },
  Atura: { type: 'Concrete', colors: [{ name: 'Salt Spray', value: '#dce1d6' }, { name: 'Wild Rice', value: '#c7c2bc' }, { name: 'Silver Perch', value: '#9c988d' }, { name: 'Babylon', value: '#716d65' }, { name: 'Caraway', value: '#766857' }, { name: 'Aniseed', value: '#64533d' }, { name: 'Chilli', value: '#5d2d1e' }, { name: 'Wollemi', value: '#525346' }, { name: 'Camelot', value: '#343636' }, { name: 'Barramundi', value: '#292a27' }, { name: 'Sambuca', value: '#171b1c' }, { name: 'Mist Grey', value: '#5e6468' }, { name: 'Seashell', value: '#e3dbce' }] },
  Cambridge: { type: 'Concrete', colors: [{ name: 'Soho Night', value: '#424141' }] },
  Madison: { type: 'Concrete', colors: [{ name: 'Soho Night', value: '#424141' }] },
};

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

const JOB_TYPES = [
  { id: 'restoration', label: 'Roof Restoration/Replacement', description: 'Restore, protect, or replace your existing roof' },
  { id: 'new', label: 'New Roof Installation', description: 'New roof installation for new construction' },
];

const PROFILE_OPTIONS = [
  { value: 'Marseille', label: 'Marseille (Terracotta)', type: 'Terracotta' },
  { value: 'Nouveau', label: 'Nouveau (Terracotta)', type: 'Terracotta' },
  { value: 'Nullarbor', label: 'Nullarbor (Terracotta)', type: 'Terracotta' },
  { value: 'Urban\\Shingles', label: 'Urban Shingles (Terracotta)', type: 'Terracotta' },
  { value: 'Elabana', label: 'Elabana (Concrete)', type: 'Concrete' },
  { value: 'Centurion', label: 'Centurion (Concrete)', type: 'Concrete' },
  { value: 'Tudor', label: 'Tudor (Concrete)', type: 'Concrete' },
  { value: 'Horizon', label: 'Horizon (Concrete)', type: 'Concrete' },
  { value: 'Atura', label: 'Atura (Concrete)', type: 'Concrete' },
  { value: 'Cambridge', label: 'Cambridge (Concrete)', type: 'Concrete' },
  { value: 'Madison', label: 'Madison (Concrete)', type: 'Concrete' },
];

interface MeasurementsData {
  sqm2: string;
  pitch: string;
  description: string;
  isUrgent: boolean;
  jobType: string;
  profileName: string;
  paintBrand: string;
  color: string;
  ridgeLinearMeters: string;
  starters: string;
  threeWays: string;
}

const ManualMeasurementsForm: React.FC<ManualMeasurementsFormProps> = ({
  isOpen,
  onClose,
  onSubmit,
}) => {
  const [formData, setFormData] = useState<MeasurementsData>({
    sqm2: '',
    pitch: '',
    description: '',
    isUrgent: false,
    jobType: 'restoration',
    profileName: PROFILE_OPTIONS[0].value,
    paintBrand: '',
    color: '',
    ridgeLinearMeters: '',
    starters: '',
    threeWays: '',
  });

  const [errors, setErrors] = useState<Partial<MeasurementsData>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Reset form when modal opens
  useEffect(() => {
    if (isOpen) {
      setFormData({
        sqm2: '',
        pitch: '',
        description: '',
        isUrgent: false,
        jobType: 'restoration',
        profileName: PROFILE_OPTIONS[0].value,
        paintBrand: '',
        color: '',
        ridgeLinearMeters: '',
        starters: '',
        threeWays: '',
      });
      setErrors({});
      setIsSubmitting(false);
    }
  }, [isOpen]);

  // Reset color when profile or paint brand changes (but not on initial mount)
  const prevProfileRef = React.useRef<string>('');
  const prevPaintBrandRef = React.useRef<string>('');
  const prevJobTypeRef = React.useRef<string>('');
  
  useEffect(() => {
    // Only reset color if the values actually changed (not on initial mount)
    if (prevProfileRef.current && formData.profileName !== prevProfileRef.current) {
      setFormData((prev) => ({ ...prev, color: '' }));
    }
    if (prevPaintBrandRef.current && formData.paintBrand !== prevPaintBrandRef.current) {
      setFormData((prev) => ({ ...prev, color: '' }));
    }
    if (prevJobTypeRef.current && formData.jobType !== prevJobTypeRef.current) {
      setFormData((prev) => ({ ...prev, color: '' }));
    }
    
    prevProfileRef.current = formData.profileName;
    prevPaintBrandRef.current = formData.paintBrand;
    prevJobTypeRef.current = formData.jobType;
  }, [formData.profileName, formData.paintBrand, formData.jobType]);

  const validateForm = (): boolean => {
    const newErrors: Partial<MeasurementsData> = {};

    // Validate area input
    if (!formData.sqm2 || parseFloat(formData.sqm2) <= 0) {
      newErrors.sqm2 = 'Area must be greater than 0';
    }

    // Validate pitch
    if (!formData.pitch || parseFloat(formData.pitch) < 0 || parseFloat(formData.pitch) > 90) {
      newErrors.pitch = 'Pitch must be between 0 and 90 degrees';
    }

    // Validate job type
    if (!formData.jobType) {
      newErrors.jobType = 'Job type is required';
    }

    // Validate profile or paint brand based on job type
    if (formData.jobType === 'restoration') {
      if (!formData.paintBrand) {
        newErrors.paintBrand = 'Paint brand is required';
      }
      if (!formData.color) {
        newErrors.color = 'Color is required';
      }
    } else {
      if (!formData.profileName) {
        newErrors.profileName = 'Profile is required';
      }
      if (!formData.color) {
        newErrors.color = 'Color is required';
      }
    }

    // Validate ridge length (optional but if provided, must be valid)
    if (formData.ridgeLinearMeters && parseFloat(formData.ridgeLinearMeters) < 0) {
      newErrors.ridgeLinearMeters = 'Ridge length must be 0 or greater';
    }

    // Validate starters (optional but if provided, must be valid)
    if (formData.starters && parseFloat(formData.starters) < 0) {
      newErrors.starters = 'Starters must be 0 or greater';
    }

    // Validate three ways (optional but if provided, must be valid)
    if (formData.threeWays && parseFloat(formData.threeWays) < 0) {
      newErrors.threeWays = 'Three ways must be 0 or greater';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target as HTMLInputElement;
    setFormData({
      ...formData,
      [name]: type === 'checkbox' ? (e.target as HTMLInputElement).checked : value,
    });

    // Clear error when user starts typing
    if (errors[name as keyof MeasurementsData]) {
      setErrors({
        ...errors,
        [name]: undefined,
      });
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    setIsSubmitting(true);

    try {
      const sqMeters = Math.round(parseFloat(formData.sqm2) || 0);
      const profile = PROFILE_DATA[formData.profileName as keyof typeof PROFILE_DATA];
      const tileType = profile?.type === 'Terracotta' ? 'terracotta' : 'concrete';

      onSubmit({
        jobType: formData.jobType,
        profile: formData.jobType === 'new' ? formData.profileName : undefined,
        paintBrand: formData.jobType === 'restoration' ? formData.paintBrand : undefined,
        color: formData.color,
        tileType: formData.jobType === 'new' ? tileType : undefined,
        area: sqMeters,
        pitch: parseFloat(formData.pitch) || 0,
        ridgeLinearMeters: parseFloat(formData.ridgeLinearMeters) || 0,
        starters: formData.starters || '',
        threeWays: formData.threeWays || '',
        projectDescription: formData.description,
        isUrgent: formData.isUrgent,
      });

      onClose();
    } catch (error) {
      console.error('Error submitting form:', error);
      setErrors({ description: 'An error occurred. Please try again.' });
    } finally {
      setIsSubmitting(false);
    }
  };

  const getAvailableColors = () => {
    if (formData.jobType === 'restoration' && formData.paintBrand) {
      return PAINT_BRANDS[formData.paintBrand as keyof typeof PAINT_BRANDS]?.colors || [];
    } else if (formData.profileName) {
      return PROFILE_DATA[formData.profileName as keyof typeof PROFILE_DATA]?.colors || [];
    }
    return [];
  };

  const getSelectedProfileType = () => {
    const profile = PROFILE_OPTIONS.find((p) => p.value === formData.profileName);
    return profile?.type || 'Unknown';
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Enter Roof Measurements"
      subtitle="Provide your roof details to get an accurate quote"
    >
      <form onSubmit={handleSubmit} className="space-y-4 max-h-[80vh] overflow-y-auto">
        {/* Job Type Selection */}
        <div>
          <label className="block font-semibold mb-2 text-gray-700 text-base">
            Job Type <span className="text-red-500">*</span>
          </label>
          <div className="space-y-2">
            {JOB_TYPES.map((jobType) => (
              <button
                key={jobType.id}
                type="button"
                onClick={() => {
                  setFormData({ ...formData, jobType: jobType.id, profileName: '', paintBrand: '', color: '' });
                }}
                className={`w-full p-3 rounded-lg border-2 transition-all text-left ${
                  formData.jobType === jobType.id
                    ? 'border-primary bg-primary/10'
                    : 'border-gray-300 hover:border-gray-400'
                }`}
              >
                <h4 className="font-semibold text-gray-800">{jobType.label}</h4>
                <p className="text-sm text-gray-600 mt-1">{jobType.description}</p>
              </button>
            ))}
          </div>
          {errors.jobType && <p className="text-sm text-red-500 mt-1">{errors.jobType}</p>}
        </div>

        {/* Profile or Paint Brand Selection */}
        {formData.jobType === 'restoration' ? (
          <div>
            <label className="block font-semibold mb-2 text-gray-700 text-base">
              Paint Brand <span className="text-red-500">*</span>
            </label>
            <div className="space-y-2">
              {Object.entries(PAINT_BRANDS).map(([key, brand]) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => {
                    setFormData({ ...formData, paintBrand: key, color: '' });
                  }}
                  className={`w-full p-3 rounded-lg border-2 transition-all text-left ${
                    formData.paintBrand === key
                      ? 'border-primary bg-primary/10'
                      : 'border-gray-300 hover:border-gray-400'
                  }`}
                >
                  <h4 className="font-semibold text-gray-800">{brand.label || key}</h4>
                </button>
              ))}
            </div>
            {errors.paintBrand && <p className="text-sm text-red-500 mt-1">{errors.paintBrand}</p>}
          </div>
        ) : (
          <div>
            <label htmlFor="profileName" className="block font-semibold mb-2 text-gray-700 text-base">
              Tile Profile <span className="text-red-500">*</span>
            </label>
            <select
              id="profileName"
              name="profileName"
              value={formData.profileName}
              onChange={handleChange}
              className="w-full border border-gray-300 rounded-lg p-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-base"
            >
              <optgroup label="Terracotta Profiles">
                {PROFILE_OPTIONS.filter((p) => p.type === 'Terracotta').map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </optgroup>
              <optgroup label="Concrete Profiles">
                {PROFILE_OPTIONS.filter((p) => p.type === 'Concrete').map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </optgroup>
            </select>
            {errors.profileName && <p className="text-sm text-red-500 mt-1">{errors.profileName}</p>}
          </div>
        )}

        {/* Color Selection */}
        {getAvailableColors().length > 0 && (
          <div>
            <label className="block font-semibold mb-2 text-gray-700 text-base">
              Color <span className="text-red-500">*</span>
            </label>
            <div className="grid grid-cols-3 gap-2">
              {getAvailableColors().map((color, index) => (
                <button
                  key={index}
                  type="button"
                  onClick={() => setFormData({ ...formData, color: color.value })}
                  className={`p-3 rounded-lg border-2 transition-all text-center ${
                    formData.color === color.value
                      ? 'border-primary bg-primary/10'
                      : 'border-gray-300 hover:border-gray-400'
                  }`}
                >
                  <div
                    className="w-8 h-8 rounded-full border border-gray-300 mx-auto mb-2"
                    style={{ backgroundColor: color.value }}
                  />
                  <span className="text-xs text-gray-700">{color.name}</span>
                </button>
              ))}
            </div>
            {errors.color && <p className="text-sm text-red-500 mt-1">{errors.color}</p>}
          </div>
        )}

        {/* Area Input Fields */}
        <div className="bg-gray-50 p-3 rounded-lg">
          <h3 className="font-semibold text-gray-700 text-base mb-2">Roof Dimensions</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label htmlFor="sqm2" className="block text-sm font-medium text-gray-700 mb-2">
                Total Area (m²)
              </label>
              <Input
                type="number"
                name="sqm2"
                id="sqm2"
                placeholder="e.g., 150"
                value={formData.sqm2}
                onChange={handleChange}
                error={errors.sqm2}
                step="0.1"
                min="0"
                required
                className="text-base p-2"
              />
            </div>
            <div>
              <label htmlFor="pitch" className="block text-sm font-medium text-gray-700 mb-2">
                Pitch (degrees)
              </label>
              <Input
                type="number"
                name="pitch"
                id="pitch"
                placeholder="e.g., 25"
                value={formData.pitch}
                onChange={handleChange}
                error={errors.pitch}
                step="1"
                min="0"
                max="90"
                required
                className="text-base p-2"
              />
            </div>
          </div>
        </div>

        {/* Additional Items */}
        <div className="space-y-2">
          <h3 className="font-semibold text-gray-700 text-base">Additional Items (Optional)</h3>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label htmlFor="ridgeLinearMeters" className="block text-sm font-medium text-gray-700 mb-2">
                Ridge Length (m)
              </label>
              <Input
                type="number"
                name="ridgeLinearMeters"
                id="ridgeLinearMeters"
                placeholder="e.g., 20"
                value={formData.ridgeLinearMeters}
                onChange={handleChange}
                error={errors.ridgeLinearMeters}
                step="0.1"
                min="0"
                className="text-base p-2"
              />
            </div>
            <div>
              <label htmlFor="starters" className="block text-sm font-medium text-gray-700 mb-2">
                Starters (qty)
              </label>
              <Input
                type="number"
                name="starters"
                id="starters"
                placeholder="e.g., 10"
                value={formData.starters}
                onChange={handleChange}
                error={errors.starters}
                step="1"
                min="0"
                className="text-base p-2"
              />
            </div>
            <div>
              <label htmlFor="threeWays" className="block text-sm font-medium text-gray-700 mb-2">
                Three Ways (qty)
              </label>
              <Input
                type="number"
                name="threeWays"
                id="threeWays"
                placeholder="e.g., 5"
                value={formData.threeWays}
                onChange={handleChange}
                error={errors.threeWays}
                step="1"
                min="0"
                className="text-base p-2"
              />
            </div>
          </div>
        </div>

        {/* Additional Details */}
        <div>
          <TextArea
            name="description"
            placeholder="Additional details about your project (optional)"
            value={formData.description}
            onChange={handleChange}
            className="h-16"
            error={errors.description}
          />
        </div>

        {/* Urgency Checkbox */}
        <div className="flex items-center">
          <input
            type="checkbox"
            id="isUrgent"
            name="isUrgent"
            checked={formData.isUrgent}
            onChange={handleChange}
            className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
          />
          <label htmlFor="isUrgent" className="ml-2 text-gray-700">
            This project is urgent
          </label>
        </div>

        {/* Submit Button */}
        <Button variant="primary" type="submit" className="w-full py-2" radius="pill" disabled={isSubmitting}>
          {isSubmitting ? 'Processing...' : 'Continue to Contact Details'}
        </Button>
      </form>
    </Modal>
  );
};

export default ManualMeasurementsForm;
