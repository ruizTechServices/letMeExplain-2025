import React, { useState, useEffect, useCallback } from 'react';
import { Feedback } from '../types';
import Button from './Button';
import LoadingSpinner from './LoadingSpinner';
import { generateConstructiveFeedback } from '../services/geminiService';

interface LLMResponseSelectionProps {
  feedback: Feedback;
  onSelectionComplete: (selectedSuggestion: string) => void;
  onBackToForm: () => void;
}

const LLMResponseSelection: React.FC<LLMResponseSelectionProps> = ({
  feedback,
  onSelectionComplete,
  onBackToForm,
}) => {
  const [suggestions, setSuggestions] = useState<string[]>(feedback.constructiveSuggestions);
  const [selectedSuggestion, setSelectedSuggestion] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const fetchSuggestions = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const newSuggestions = await generateConstructiveFeedback(feedback.rawComment);
      setSuggestions(newSuggestions);
      setSelectedSuggestion(null); // Reset selection on regeneration
      if (newSuggestions.length === 0) {
        setError('No new suggestions could be generated. Please try again.');
      }
    } catch (err) {
      setError('Failed to generate new suggestions. Please try again or go back.');
      console.error('Error generating new suggestions:', err);
      // Fallback: Provide fixed suggestions if LLM consistently fails
      setSuggestions([
        "We apologize for the inconvenience. Your feedback is important to us and we're addressing the issue.",
        "Thank you for sharing your experience. We are working to improve based on your comments.",
        "We appreciate your honest criticism and are taking it into consideration for future improvements."
      ]);
    } finally {
      setIsLoading(false);
    }
  }, [feedback.rawComment]);


  useEffect(() => {
    // Only fetch if initial suggestions are empty or not enough
    if (!feedback.constructiveSuggestions || feedback.constructiveSuggestions.length < 3) {
      fetchSuggestions();
    }
  }, [feedback.constructiveSuggestions, fetchSuggestions]);

  const handleSelect = (suggestion: string) => {
    setSelectedSuggestion(suggestion);
  };

  const handleConfirmSelection = () => {
    if (selectedSuggestion) {
      onSelectionComplete(selectedSuggestion);
    } else {
      setError('Please select one of the suggestions before confirming.');
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-xl w-full space-y-8 p-10 bg-white rounded-lg shadow-xl">
        <div>
          <h2 className="mt-6 text-center text-3xl font-extrabold text-gray-900">
            Refine Your Feedback
          </h2>
          <p className="mt-2 text-center text-sm text-gray-600">
            We've converted your comment into more constructive suggestions. Please pick the one that best reflects your sentiment.
          </p>
          <p className="mt-4 text-center text-sm text-gray-500 italic px-4">
            Your original comment: "<span className="font-medium text-gray-700">{feedback.rawComment}</span>"
          </p>
        </div>

        {isLoading ? (
          <LoadingSpinner />
        ) : (
          <div className="space-y-4">
            {suggestions.length === 0 ? (
                <p className="text-center text-red-600 text-lg">
                    {error || 'No suggestions could be generated at this time.'}
                </p>
            ) : (
              suggestions.map((suggestion, index) => (
                <div
                  key={index}
                  className={`p-4 border rounded-md cursor-pointer transition duration-150 ease-in-out
                    ${selectedSuggestion === suggestion
                      ? 'border-indigo-600 bg-indigo-50 shadow-md ring-2 ring-indigo-500'
                      : 'border-gray-300 hover:border-indigo-400 hover:bg-gray-50'
                    }`}
                  onClick={() => handleSelect(suggestion)}
                >
                  <p className="text-gray-800">{suggestion}</p>
                </div>
              ))
            )}
            {error && suggestions.length > 0 && <p className="text-red-600 text-sm text-center mt-4">{error}</p>}
          </div>
        )}

        <div className="flex flex-col sm:flex-row gap-4 justify-center mt-6">
          <Button
            variant="secondary"
            onClick={fetchSuggestions}
            disabled={isLoading}
            size="md"
            className="flex-grow"
          >
            {isLoading ? 'Regenerating...' : 'Regenerate Suggestions'}
          </Button>
          <Button
            onClick={handleConfirmSelection}
            disabled={isLoading || !selectedSuggestion}
            size="md"
            className="flex-grow"
          >
            Confirm Selection
          </Button>
        </div>
        <div className="mt-4 text-center">
            <Button variant="secondary" onClick={onBackToForm} disabled={isLoading}>
                Back to Form
            </Button>
        </div>
      </div>
    </div>
  );
};

export default LLMResponseSelection;
