import React, { useState, useEffect, useCallback } from 'react';
import { Business } from '../types';
import { getBusinessById, getAllBusinesses } from '../services/apiService';
import Button from './Button';
import LoadingSpinner from './LoadingSpinner';
import { APP_NAME } from '../constants';

interface BusinessFeedbackFormProps {
  onFeedbackSubmit: (rawComment: string, businessId: string) => void;
  initialBusinessId?: string;
  isSubmittingFeedback: boolean; // Prop to indicate if the App component is handling submission state
}

const BusinessFeedbackForm: React.FC<BusinessFeedbackFormProps> = ({ onFeedbackSubmit, initialBusinessId, isSubmittingFeedback }) => {
  const [business, setBusiness] = useState<Business | undefined>(undefined);
  const [businesses, setBusinesses] = useState<Business[]>([]);
  const [selectedBusinessId, setSelectedBusinessId] = useState<string>(initialBusinessId || '');
  const [comment, setComment] = useState<string>('');
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const MAX_COMMENT_LENGTH = 1000; // Define max length

  const fetchBusinessData = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      if (initialBusinessId) {
        const fetchedBusiness = await getBusinessById(initialBusinessId);
        if (fetchedBusiness) {
          setBusiness(fetchedBusiness);
          setSelectedBusinessId(initialBusinessId);
        } else {
          setError('Business not found for the provided ID. Please select from the list.');
          const allBusinesses = await getAllBusinesses();
          setBusinesses(allBusinesses);
          if (allBusinesses.length > 0) {
            setSelectedBusinessId(allBusinesses[0].id);
            setBusiness(allBusinesses[0]); // Set the first business as default if initial not found
          }
        }
      } else {
        const allBusinesses = await getAllBusinesses();
        setBusinesses(allBusinesses);
        if (allBusinesses.length > 0) {
          setSelectedBusinessId(allBusinesses[0].id);
          setBusiness(allBusinesses[0]);
        } else {
          setError('No businesses available for feedback.');
        }
      }
    } catch (err) {
      setError('Failed to load business information.');
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  }, [initialBusinessId]);

  useEffect(() => {
    fetchBusinessData();
  }, [fetchBusinessData]);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!comment.trim()) {
      setError('Please provide your feedback.');
      return;
    }
    if (!selectedBusinessId) {
      setError('Please select a business.');
      return;
    }
    setError(null);
    onFeedbackSubmit(comment, selectedBusinessId);
  };

  const handleBusinessChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const newSelectedBizId = e.target.value;
    setSelectedBusinessId(newSelectedBizId);
    setBusiness(businesses.find(b => b.id === newSelectedBizId));
  };

  if (isLoading) {
    return <LoadingSpinner />;
  }

  if (error && !initialBusinessId && businesses.length === 0) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-md w-full space-y-8 p-10 bg-white rounded-lg shadow-xl">
          <p className="text-red-600 text-center text-lg">{error}</p>
          <Button onClick={fetchBusinessData} fullWidth>
            Try Reloading Businesses
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-8 p-10 bg-white rounded-lg shadow-xl">
        <div>
          <h2 className="mt-6 text-center text-3xl font-extrabold text-gray-900">
            {APP_NAME}
          </h2>
          <p className="mt-2 text-center text-sm text-gray-600">
            We value your feedback!
          </p>
        </div>

        {(business || (businesses.length > 0 && selectedBusinessId)) && (
          <div className="flex flex-col items-center">
            <img
              className="h-20 w-20 rounded-full object-cover mb-4 shadow-md"
              src={business?.logoUrl || 'https://picsum.photos/100/100?random=0'}
              alt={business?.name || APP_NAME}
            />
            <h3 className="text-xl font-bold text-gray-900 mb-4">
              {business?.name || 'Select a Business'}
            </h3>
          </div>
        )}

        {!initialBusinessId && businesses.length > 0 && (
          <div className="mb-4">
            <label htmlFor="business-select" className="block text-sm font-medium text-gray-700 mb-1">
              Select a Business:
            </label>
            <select
              id="business-select"
              name="business"
              className="relative block w-full px-3 py-2 border border-gray-300 placeholder-gray-500 text-gray-900 rounded-md focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
              value={selectedBusinessId}
              onChange={handleBusinessChange}
              disabled={isSubmittingFeedback}
            >
              {businesses.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.name}
                </option>
              ))}
            </select>
          </div>
        )}

        <form className="mt-8 space-y-6" onSubmit={handleSubmit}>
          <div className="rounded-md shadow-sm -space-y-px">
            <div>
              <label htmlFor="comment" className="sr-only">
                Your Feedback
              </label>
              <textarea
                id="comment"
                name="comment"
                rows={6}
                required
                maxLength={MAX_COMMENT_LENGTH} // Add maxLength attribute
                className="appearance-none rounded-md relative block w-full px-3 py-2 border border-gray-300 placeholder-gray-500 text-gray-900 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 focus:z-10 sm:text-sm"
                placeholder="Vent your issue here... (e.g., 'The cheese on your pizza tastes like plastic!')"
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                disabled={isSubmittingFeedback}
              ></textarea>
              <div className="text-sm text-gray-500 text-right mt-1">
                {comment.length}/{MAX_COMMENT_LENGTH} characters
              </div>
            </div>
          </div>

          {error && <p className="text-red-600 text-sm text-center mt-4">{error}</p>}

          <div>
            <Button
              type="submit"
              fullWidth
              disabled={isSubmittingFeedback || isLoading}
            >
              {isSubmittingFeedback ? 'Submitting...' : 'Submit Feedback'}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default BusinessFeedbackForm;