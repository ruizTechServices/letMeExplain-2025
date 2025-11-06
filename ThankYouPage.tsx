import React, { useState } from 'react';
import { CustomerContact } from '../types';
import Button from './Button';
import LoadingSpinner from './LoadingSpinner';
import { submitContactInfo } from '../services/apiService';

interface ThankYouPageProps {
  feedbackId: string;
  businessName: string;
}

const ThankYouPage: React.FC<ThankYouPageProps> = ({ feedbackId, businessName }) => {
  const [name, setName] = useState<string>('');
  const [email, setEmail] = useState<string>('');
  const [phone, setPhone] = useState<string>('');
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [isSubmitted, setIsSubmitted] = useState<boolean>(false); // Controls success message for both submit and skip
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!name.trim() && !email.trim() && !phone.trim()) {
      setError('Please provide at least one contact detail to sign up for specials.');
      return;
    }

    setIsSubmitting(true);
    setError(null);
    try {
      const contact: CustomerContact = {
        feedbackId,
        name: name.trim() || undefined,
        email: email.trim() || undefined,
        phone: phone.trim() || undefined,
      };
      await submitContactInfo(contact);
      setIsSubmitted(true);
      // Clear session storage after successful submission
      sessionStorage.removeItem('currentFeedback');
      sessionStorage.removeItem('currentBusiness');
    } catch (err) {
      setError('Failed to submit contact information. Please try again.');
      console.error(err);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-8 p-10 bg-white rounded-lg shadow-xl">
        <div>
          <h2 className="mt-6 text-center text-3xl font-extrabold text-gray-900">
            Thank You!
          </h2>
          <p className="mt-2 text-center text-lg text-gray-600">
            We truly appreciate your feedback for <span className="font-bold text-indigo-600">{businessName}</span>.
          </p>
          <p className="mt-4 text-center text-sm text-gray-500">
            Your input helps us improve!
          </p>
        </div>

        <div className="mt-8 border-t border-gray-200 pt-8">
          <h3 className="text-xl font-bold text-gray-900 text-center mb-4">
            Want to hear about specials and deals?
          </h3>
          {isSubmitted ? (
            <div className="text-center text-green-600 text-lg font-semibold animate-pulse">
              Your contact info has been submitted! We'll be in touch. 🎉
            </div>
          ) : (
            <form className="space-y-4" onSubmit={handleSubmit}>
              <div>
                <label htmlFor="name" className="sr-only">Name</label>
                <input
                  id="name"
                  name="name"
                  type="text"
                  autoComplete="name"
                  className="appearance-none rounded-md relative block w-full px-3 py-2 border border-gray-300 placeholder-gray-500 text-gray-900 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                  placeholder="Your Name (Optional)"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  disabled={isSubmitting}
                />
              </div>
              <div>
                <label htmlFor="email" className="sr-only">Email address</label>
                <input
                  id="email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  className="appearance-none rounded-md relative block w-full px-3 py-2 border border-gray-300 placeholder-gray-500 text-gray-900 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                  placeholder="Email Address (Optional)"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  disabled={isSubmitting}
                />
              </div>
              <div>
                <label htmlFor="phone" className="sr-only">Phone number</label>
                <input
                  id="phone"
                  name="phone"
                  type="tel"
                  autoComplete="tel"
                  className="appearance-none rounded-md relative block w-full px-3 py-2 border border-gray-300 placeholder-gray-500 text-gray-900 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                  placeholder="Phone Number (Optional)"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  disabled={isSubmitting}
                />
              </div>

              {error && <p className="text-red-600 text-sm text-center">{error}</p>}

              <div className="flex flex-col gap-3"> {/* Use flexbox to stack buttons */}
                <Button
                  type="submit"
                  fullWidth
                  disabled={isSubmitting || isSubmitted}
                >
                  {isSubmitting ? <LoadingSpinner /> : 'Sign me up!'}
                </Button>
                <Button 
                  variant="secondary" 
                  onClick={() => {
                    setIsSubmitted(true); // Show success message as if completed
                    sessionStorage.removeItem('currentFeedback'); // Clear session storage even if skipping
                    sessionStorage.removeItem('currentBusiness');
                  }}
                  fullWidth
                  disabled={isSubmitting || isSubmitted}
                >
                  No thanks, I'm all set
                </Button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};

export default ThankYouPage;