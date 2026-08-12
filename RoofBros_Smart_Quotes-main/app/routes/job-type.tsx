// app/routes/job-type.tsx

import { useState } from 'react';
import { useNavigate, useSearchParams } from '@remix-run/react';
import { Page } from '~/components/layouts/Page';
import { JobTypeSection } from '~/sections/JobType';
import Section from '~/components/layouts/Section';
import QuoteModal from '~/components/QuoteModal';

export default function JobType() {
  const navigate = useNavigate();
  const [selectedJobId, setSelectedJobId] = useState<string | undefined>();
  const [isQuoteModalOpen, setIsQuoteModalOpen] = useState(false);
  const [additionalInfo] = useState({
    ridgeLength: '',
    starters: '',
    threeWays: '',
    profileName: '',
    timeline: 'standard',
  });
  const [searchParams] = useSearchParams();

  // Get URL parameters from manual measurements form
  const manualParams = {
    profileName: searchParams.get('profileName'),
    sqMeters: searchParams.get('sqMeters'),
    pitch: searchParams.get('pitch'),
    description: searchParams.get('description'),
    isUrgent: searchParams.get('isUrgent'),
    ridgeLinearMeters: searchParams.get('ridgeLinearMeters'),
    starters: searchParams.get('starters'),
    threeWays: searchParams.get('threeWays'),
  };

  // Get parameters from address lookup flow
  const addressParams = {
    area: searchParams.get('area'),
    address: searchParams.get('address'),
  };

  // NEW: Get Nearmap-specific parameters
  const nearmapParams = {
    pitch: searchParams.get('pitch'),
    confidence: searchParams.get('confidence'),
    metalArea: searchParams.get('metalArea'),
    metalConfidence: searchParams.get('metalConfidence'),
    tileArea: searchParams.get('tileArea'),
    tileConfidence: searchParams.get('tileConfidence'),
    surveyDate: searchParams.get('surveyDate'),
    source: searchParams.get('source'),
  };

  const jobOptions = [
    {
      id: 'new-roof',
      title: 'Reroof/New Roof',
      description: 'Complete roof replacement or new installation',
      imageSrc:
        'https://plus.unsplash.com/premium_photo-1671211307313-685c8fbcf30d?q=80&w=3270&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D',
      href: '#', // Use placeholder href since we're using onClick
    },
    {
      id: 'restoration',
      title: 'Roof Restoration',
      description: 'Restore and protect your existing roof',
      imageSrc:
        'https://images.unsplash.com/photo-1516357456231-cfb2dcb7eb3d?q=80&w=3095&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D',
      href: '#', // Use placeholder href since we're using onClick
    },
  ];

  const handleJobTypeSelect = (jobId: string) => {
    setSelectedJobId(jobId);

    // Map job ID to job type for the calculator
    const jobTypeMap: Record<string, 'restoration' | 'reroof' | 'new'> = {
      restoration: 'restoration',
      'new-roof': 'new',
    };

    const jobType = jobTypeMap[jobId] || 'restoration';

    // Build URL with all parameters
    const params = new URLSearchParams();

    // Add manual measurement parameters if they exist
    Object.entries(manualParams).forEach(([key, value]) => {
      if (value) {
        params.set(key, value);
      }
    });

    // Add address lookup parameters if they exist
    Object.entries(addressParams).forEach(([key, value]) => {
      if (value) {
        params.set(key, value);
      }
    });

    // Add Nearmap specific parameters if they exist
    Object.entries(nearmapParams).forEach(([key, value]) => {
      if (value) {
        params.set(key, value);
      }
    });

    // Add additional information for quote accuracy
    Object.entries(additionalInfo).forEach(([key, value]) => {
      if (value) {
        params.set(key, value);
      }
    });

    // Add job type
    params.set('jobType', jobType);

    // Navigate to the appropriate quote route
    navigate(`/quote/${jobId}?${params.toString()}`);
  };

  // Check if we have data from either manual measurements or address lookup
  const hasManualData = manualParams.profileName && manualParams.sqMeters;
  const hasAddressData = addressParams.area && addressParams.address;

  return (
    <Page>
      <Section>
        {/* Show manual measurement summary if parameters exist */}
        {hasManualData && (
          <div className="mb-8 p-4 bg-blue-50 border border-blue-200 rounded-lg">
            <h3 className="font-semibold text-blue-900 mb-2">Project Summary</h3>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
              <div>
                <span className="text-gray-600">Profile:</span>
                <div className="font-medium">{manualParams.profileName}</div>
              </div>
              <div>
                <span className="text-gray-600">Area:</span>
                <div className="font-medium">{manualParams.sqMeters} m²</div>
              </div>
              {manualParams.pitch && (
                <div>
                  <span className="text-gray-600">Pitch:</span>
                  <div className="font-medium">{manualParams.pitch}°</div>
                </div>
              )}
              {manualParams.ridgeLinearMeters && manualParams.ridgeLinearMeters !== '0' && (
                <div>
                  <span className="text-gray-600">Ridges:</span>
                  <div className="font-medium">{manualParams.ridgeLinearMeters} m</div>
                </div>
              )}
            </div>
            {manualParams.isUrgent === 'true' && (
              <div className="mt-2">
                <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-red-100 text-red-800">
                  ⚡ Urgent Project
                </span>
              </div>
            )}
          </div>
        )}

        <JobTypeSection
          title="Select Your Job Type"
          options={jobOptions}
          selectedJobId={selectedJobId}
          onSelect={handleJobTypeSelect}
        />
      </Section>
    </Page>
  );
}
