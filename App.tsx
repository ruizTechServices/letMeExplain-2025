import React, { useState, useEffect, useCallback } from 'react';
import BusinessFeedbackForm from './components/BusinessFeedbackForm';
import LLMResponseSelection from './components/LLMResponseSelection';
import ThankYouPage from './components/ThankYouPage';
import BusinessOwnerDashboard from './components/BusinessOwnerDashboard';
import { Feedback, Business } from './types';
import { submitFeedback, getBusinessById } from './services/apiService';
import LoadingSpinner from './components/LoadingSpinner';
import Button from './components/Button';
import { APP_NAME } from './constants';

// Constants for sessionStorage keys
const FEEDBACK_STORAGE_KEY = 'currentFeedback';
const BUSINESS_STORAGE_KEY = 'currentBusiness';

// Helper function to update URL hash
const updateHash = (newHash: string) => {
  window.location.hash = newHash;
};

const App: React.FC = () => {
  const [currentFeedback, setCurrentFeedback] = useState<Feedback | null>(null);
  const [currentBusiness, setCurrentBusiness] = useState<Business | null>(null);
  const [initialBusinessId, setInitialBusinessId] = useState<string | undefined>(undefined);
  const [isLoadingApp, setIsLoadingApp] = useState<boolean>(true);
  const [appError, setAppError] = useState<string | null>(null);
  const [isSubmittingFeedback, setIsSubmittingFeedback] = useState<boolean>(false);
  
  // State derived from URL hash, this will re-render the component when the hash changes
  const getAppStateFromHash = useCallback(() => {
    const hash = window.location.hash.substring(1); // Remove '#'
    if (hash === 'owner') return 'owner_dashboard';
    if (hash === 'llm_selection') return 'llm_selection';
    if (hash === 'thank_you') return 'thank_you';
    return 'form'; // Default state if no hash or unrecognized hash
  }, []);

  const [currentAppState, setCurrentAppState] = useState<
    'form' | 'llm_selection' | 'thank_you' | 'owner_dashboard'
  >(getAppStateFromHash());

  // Effect to synchronize app state with URL hash and load persisted data
  useEffect(() => {
    const syncStateFromHash = async () => {
      setIsLoadingApp(true);
      setAppError(null); // Clear app errors on hash change

      const hash = window.location.hash.substring(1);
      const params = new URLSearchParams(window.location.search);
      const bizIdFromUrl = params.get('businessId');

      const appStateFromHash = getAppStateFromHash();
      setCurrentAppState(appStateFromHash); // Update local state based on hash

      if (appStateFromHash === 'owner_dashboard') {
        setInitialBusinessId(undefined);
        setCurrentBusiness(null);
        setCurrentFeedback(null);
        // We explicitly don't clear feedback-related sessionStorage here,
        // as owner dashboard is a parallel flow.
      } else if (appStateFromHash === 'llm_selection' || appStateFromHash === 'thank_you') {
        const persistedFeedback = JSON.parse(sessionStorage.getItem(FEEDBACK_STORAGE_KEY) || 'null');
        const persistedBusiness = JSON.parse(sessionStorage.getItem(BUSINESS_STORAGE_KEY) || 'null');

        if (persistedFeedback && persistedBusiness) {
          setCurrentFeedback(persistedFeedback);
          setCurrentBusiness(persistedBusiness);
          setInitialBusinessId(undefined); // No initial business ID if we're in a later stage
        } else {
          // Data not found in session storage (e.g., direct URL access or session expired)
          setAppError('Session expired or feedback not found. Please start over.');
          updateHash('form'); // Redirect to form state
          setCurrentAppState('form'); 
          setCurrentFeedback(null);
          setCurrentBusiness(null);
          setInitialBusinessId(bizIdFromUrl || undefined); // Try to retain businessId if available
          // Do NOT clear sessionStorage here, as the redirect will handle state update.
        }
      } else { // 'form' or any unrecognized hash
        // When navigating to 'form', we clear local state but DO NOT clear sessionStorage here
        // to allow browser forward navigation to restore previous state.
        // sessionStorage will be cleared explicitly on new feedback submission
        // or when 'Back to Form' button is clicked.
        setCurrentFeedback(null);
        setCurrentBusiness(null);

        if (bizIdFromUrl) {
          setInitialBusinessId(bizIdFromUrl);
          try {
            const business = await getBusinessById(bizIdFromUrl);
            if (business) {
              setCurrentBusiness(business);
            } else {
              setAppError('Business not found for the provided ID. Please select from the list.');
              setInitialBusinessId(undefined);
            }
          } catch (error) {
            setAppError('Error loading business information. Falling back to general feedback form.');
            setInitialBusinessId(undefined);
            console.error('Error fetching initial business:', error);
          }
        } else {
          setInitialBusinessId(undefined);
        }
      }
      setIsLoadingApp(false);
    };

    // Initial load when component mounts and also listen for hash changes
    syncStateFromHash();
    window.addEventListener('hashchange', syncStateFromHash);

    // Cleanup: Remove event listener when component unmounts
    return () => {
      window.removeEventListener('hashchange', syncStateFromHash);
    };
  }, [getAppStateFromHash]); 


  const handleFeedbackFormSubmit = useCallback(async (rawComment: string, businessId: string) => {
    setIsSubmittingFeedback(true);
    setAppError(null);
    try {
      // Clear session storage explicitly when starting a NEW feedback submission
      sessionStorage.removeItem(FEEDBACK_STORAGE_KEY);
      sessionStorage.removeItem(BUSINESS_STORAGE_KEY);

      const biz = await getBusinessById(businessId);
      if (!biz) {
        throw new Error('Selected business not found.');
      }
      const submittedFeedback = await submitFeedback({
        businessId,
        rawComment,
        constructiveSuggestions: [], // Will be filled by LLM later
        selectedSuggestion: null,
      });
      setCurrentFeedback(submittedFeedback);
      setCurrentBusiness(biz); // Ensure currentBusiness is set

      // Persist feedback and business data to sessionStorage for refreshing/direct access
      sessionStorage.setItem(FEEDBACK_STORAGE_KEY, JSON.stringify(submittedFeedback));
      sessionStorage.setItem(BUSINESS_STORAGE_KEY, JSON.stringify(biz));
      
      updateHash('llm_selection'); // Navigate to the LLM selection step
    } catch (error) {
      setAppError(`Failed to record your feedback: ${(error as Error).message}. Please try again.`);
      console.error('Error submitting raw feedback:', error);
    } finally {
      setIsSubmittingFeedback(false);
    }
  }, []);

  const handleLLMSelectionComplete = useCallback((selectedSuggestion: string) => {
    if (currentFeedback) {
      const updatedFeedback = { ...currentFeedback, selectedSuggestion };
      // In a real app, you'd send this back to the backend to update the feedback entry
      setCurrentFeedback(updatedFeedback);
      // Update sessionStorage as well to keep persisted data fresh
      sessionStorage.setItem(FEEDBACK_STORAGE_KEY, JSON.stringify(updatedFeedback));
      updateHash('thank_you'); // Navigate to the thank you page
    } else {
        // Fallback for an unexpected state, although the useEffect should prevent this
        setAppError("Feedback data missing for selection. Please start over.");
        updateHash('form');
    }
  }, [currentFeedback]);

  const handleBackToForm = useCallback(() => {
      // Clear sessionStorage when going back to form to ensure a fresh start
      sessionStorage.removeItem(FEEDBACK_STORAGE_KEY);
      sessionStorage.removeItem(BUSINESS_STORAGE_KEY);
      updateHash('form'); // Navigate back to the form
  }, []);

  if (isLoadingApp) {
    return (
      <div className="min-h-screen flex flex-col justify-center items-center bg-gray-50 p-4">
        <h1 className="text-4xl font-extrabold text-indigo-600 mb-4">{APP_NAME}</h1>
        <LoadingSpinner />
        <p className="mt-4 text-gray-600">Loading your experience...</p>
      </div>
    );
  }

  // Persistent header for navigation
  const renderHeader = (isOwnerView: boolean) => (
    <div className="fixed top-0 left-0 right-0 bg-white shadow-md p-4 flex justify-between items-center z-50">
      <h1 className="text-2xl font-bold text-indigo-600">{APP_NAME}</h1>
      {isOwnerView ? (
        <Button variant="secondary" onClick={() => updateHash('form')}>
          Leave Feedback
        </Button>
      ) : (
        <Button variant="secondary" onClick={() => updateHash('owner')}>
          Business Owner Login
        </Button>
      )}
    </div>
  );

  return (
    <div className="relative">
      {renderHeader(currentAppState === 'owner_dashboard')}

      {/* Add padding to account for fixed header */}
      <div className="pt-20">
        {appError && (
          <div className="fixed top-20 left-1/2 -translate-x-1/2 bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded z-50 shadow-lg" role="alert">
            <p className="font-bold">Error:</p>
            <p className="text-sm">{appError}</p>
            <button className="absolute top-1 right-2 text-red-700 text-lg font-bold hover:text-red-900" onClick={() => setAppError(null)}>&times;</button>
          </div>
        )}

        {currentAppState === 'form' && (
          <BusinessFeedbackForm
            onFeedbackSubmit={handleFeedbackFormSubmit}
            initialBusinessId={initialBusinessId}
            isSubmittingFeedback={isSubmittingFeedback}
          />
        )}
        {currentAppState === 'llm_selection' && currentFeedback && currentBusiness ? (
          <LLMResponseSelection
            feedback={currentFeedback}
            onSelectionComplete={handleLLMSelectionComplete}
            onBackToForm={handleBackToForm}
          />
        ) : currentAppState === 'llm_selection' && !isLoadingApp ? (
          // This case means appState is 'llm_selection' but feedback/business are null (e.g., direct access without data)
          // The `syncStateFromHash` effect should have redirected, but this provides a fallback UI in case.
          <div className="min-h-screen flex items-center justify-center bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
            <p className="text-red-600 text-lg">Feedback session not found. <Button onClick={() => updateHash('form')}>Start over</Button></p>
          </div>
        ) : null}
        {currentAppState === 'thank_you' && currentFeedback && currentBusiness ? (
          <ThankYouPage
            feedbackId={currentFeedback.id}
            businessName={currentBusiness.name}
          />
        ) : currentAppState === 'thank_you' && !isLoadingApp ? (
          // Fallback for direct access to thank_you without data
          <div className="min-h-screen flex items-center justify-center bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
            <p className="text-red-600 text-lg">No recent feedback to display. <Button onClick={() => updateHash('form')}>Start over</Button></p>
          </div>
        ) : null}
        {currentAppState === 'owner_dashboard' && (
          <BusinessOwnerDashboard />
        )}
      </div>
    </div>
  );
};

export default App;