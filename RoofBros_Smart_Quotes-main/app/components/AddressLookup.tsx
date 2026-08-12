import React, { useState, useEffect, useRef } from 'react';
import { useFetcher } from '@remix-run/react';
import Input from './Input';

export interface RoofFeature {
  description?: string;
  geometry?: {
    coordinates?: number[][][];
  };
  areaSqm?: number;
  confidence?: number;
}

export interface RoofMaterials {
  metal?: { area: number; confidence: number };
  tile?: { area: number; confidence: number };
}

export interface RoofData {
  success: boolean;
  error?: string;
  roofData?: {
    areaSqm: number;
    areaSqft: number;
    confidence: number;
    features?: RoofFeature[];
    materials?: RoofMaterials;
  };
  imageUrl?: string;
  address?: string;
}

interface AddressLookupProps {
  onSelectAddress?: (address: string) => void;
  onRoofDataReceived?: (roofData: RoofData) => void;
  placeholder?: string;
  className?: string;
  value?: string;
  isLoading?: boolean;
}

const AddressLookup: React.FC<AddressLookupProps> = ({
  onSelectAddress,
  onRoofDataReceived,
  placeholder = 'Enter Your Address',
  className,
  value: externalValue,
  isLoading = false,
}) => {
  const [query, setQuery] = useState(externalValue || '');
  const [isProcessing, setIsProcessing] = useState(false);
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [selectedIndex, setSelectedIndex] = useState(-1);
  const formRef = useRef<HTMLFormElement>(null);
  const suggestionsRef = useRef<HTMLDivElement>(null);
  const abortControllerRef = useRef<AbortController | null>(null);
  const fetcher = useFetcher();

  // Update internal state when external value changes
  useEffect(() => {
    if (externalValue !== undefined) {
      setQuery(externalValue);
    }
  }, [externalValue]);

  // Debounced address suggestions using Google Places Autocomplete API
  useEffect(() => {
    if (query.length < 3) {
      setSuggestions([]);
      setShowSuggestions(false);
      return;
    }

    // Cancel previous request if it exists
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }

    const timeoutId = setTimeout(async () => {
      try {
        // Create new abort controller for this request
        const abortController = new AbortController();
        abortControllerRef.current = abortController;

        // Use Google Places Autocomplete API via server-side route
        const formData = new FormData();
        formData.append('query', query);

        const response = await fetch('/api/google-places', {
          method: 'POST',
          body: formData,
          signal: abortController.signal,
        });

        // Check if request was aborted
        if (abortController.signal.aborted) {
          return;
        }

        if (!response.ok) {
          throw new Error(`API error: ${response.statusText}`);
        }

        const data = await response.json();

        if (data.error) {
          console.error('Error fetching address suggestions:', data.error);
          setSuggestions([]);
          setShowSuggestions(false);
          return;
        }

        // Format suggestions from Google Places API
        const suggestions = (data.suggestions || []).map((suggestion: any) => {
          // Use the main description from Google Places
          return suggestion.description;
        });

        setSuggestions(suggestions);
        setShowSuggestions(true);
      } catch (error) {
        if (error.name === 'AbortError') {
          // Request was cancelled, ignore
          return;
        }
        console.error('Error fetching address suggestions:', error);
        setSuggestions([]);
        setShowSuggestions(false);
      }
    }, 300); // Slightly longer debounce for API calls

    return () => {
      clearTimeout(timeoutId);
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }
    };
  }, [query]);

  // Search icon SVG
  const SearchIcon = () => (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <circle cx="11" cy="11" r="8" />
      <line x1="21" y1="21" x2="16.65" y2="16.65" />
    </svg>
  );

  // Loading spinner SVG
  const LoadingSpinner = () => <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-600"></div>;

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setQuery(value);
    setSelectedIndex(-1);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (!showSuggestions || suggestions.length === 0) return;

    switch (e.key) {
      case 'ArrowDown':
        e.preventDefault();
        setSelectedIndex((prev) => (prev < suggestions.length - 1 ? prev + 1 : 0));
        break;
      case 'ArrowUp':
        e.preventDefault();
        setSelectedIndex((prev) => (prev > 0 ? prev - 1 : suggestions.length - 1));
        break;
      case 'Enter':
        e.preventDefault();
        if (selectedIndex >= 0) {
          selectSuggestion(suggestions[selectedIndex]);
        } else {
          handleSubmit(e as any);
        }
        break;
      case 'Escape':
        setShowSuggestions(false);
        setSelectedIndex(-1);
        break;
    }
  };

  const selectSuggestion = (suggestion: string) => {
    setQuery(suggestion);
    setShowSuggestions(false);
    setSelectedIndex(-1);

    // Trigger the search automatically when suggestion is selected
    if (onSelectAddress) {
      onSelectAddress(suggestion);
    }

    // Automatically fetch roof data for the selected address
    setIsProcessing(true);
    fetcher.submit(
      {
        intent: 'getRoofData',
        address: suggestion,
      },
      {
        method: 'post',
        action: '/api/nearmap',
      }
    );
  };

  // Handle roof data response
  useEffect(() => {
    if (fetcher.data && fetcher.state === 'idle') {
      setIsProcessing(false);
      const data = fetcher.data as RoofData;
      if (data.success && onRoofDataReceived) {
        onRoofDataReceived(data);
      } else if (data.error && onRoofDataReceived) {
        // Handle error cases (404, imagery not found, etc.)
        onRoofDataReceived({
          success: false,
          error: data.error,
        });
      }
    }
  }, [fetcher.data, fetcher.state, onRoofDataReceived]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (query.trim()) {
      setIsProcessing(true);
      setShowSuggestions(false);

      // Call the original onSelectAddress callback
      if (onSelectAddress) {
        onSelectAddress(query.trim());
      }

      // Fetch roof data from Nearmap API
      fetcher.submit(
        {
          intent: 'getRoofData',
          address: query.trim(),
        },
        {
          method: 'post',
          action: '/api/nearmap',
        }
      );
    }
  };

  // Handle click outside to close suggestions
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (suggestionsRef.current && !suggestionsRef.current.contains(event.target as Node)) {
        setShowSuggestions(false);
        setSelectedIndex(-1);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <div className="relative w-full" ref={suggestionsRef}>
      <form onSubmit={handleSubmit} className="relative w-full" ref={formRef}>
        <Input
          icon={isLoading || isProcessing ? <LoadingSpinner /> : <SearchIcon />}
          iconPosition="left"
          value={query}
          onChange={handleChange}
          onKeyDown={handleKeyDown}
          placeholder={isLoading || isProcessing ? 'Processing...' : placeholder}
          className={className}
          disabled={isLoading || isProcessing}
        />
      </form>

      {/* Address Suggestions Dropdown */}
      {showSuggestions && suggestions.length > 0 && (
        <div className="absolute z-50 w-full mt-1 bg-white border border-gray-200 rounded-md shadow-lg max-h-60 overflow-y-auto">
          {suggestions.map((suggestion, index) => (
            <div
              key={index}
              className={`px-4 py-3 cursor-pointer border-b border-gray-100 last:border-b-0 hover:bg-gray-50 ${
                index === selectedIndex ? 'bg-blue-50 text-blue-600' : 'text-gray-900'
              }`}
              onClick={() => selectSuggestion(suggestion)}
            >
              <div className="flex items-center">
                <svg className="w-4 h-4 mr-3 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"
                  />
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"
                  />
                </svg>
                <span className="text-sm">{suggestion}</span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default AddressLookup;
