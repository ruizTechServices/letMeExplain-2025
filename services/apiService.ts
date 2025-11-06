import { Business, Feedback, CustomerContact } from '../types';
import { MOCK_BUSINESSES } from '../constants';

// Simulates network latency
const delay = (ms: number) => new Promise(res => setTimeout(res, ms));

export const getBusinessById = async (id: string): Promise<Business | undefined> => {
  await delay(300); // Simulate network latency
  return MOCK_BUSINESSES.find(b => b.id === id);
};

export const getAllBusinesses = async (): Promise<Business[]> => {
  await delay(300); // Simulate network latency
  return MOCK_BUSINESSES;
};

export const submitFeedback = async (feedback: Omit<Feedback, 'id' | 'createdAt' | 'constructiveSuggestions'> & { constructiveSuggestions?: string[] }): Promise<Feedback> => {
  await delay(500);
  const newFeedback: Feedback = {
    ...feedback,
    id: `fb${Date.now()}`,
    createdAt: new Date(),
    constructiveSuggestions: feedback.constructiveSuggestions || [],
  };
  console.log('Mock Feedback submitted:', newFeedback);
  return newFeedback;
};

export const submitContactInfo = async (contact: CustomerContact): Promise<void> => {
  await delay(500);
  console.log('Mock Contact info submitted:', contact);
  return;
};

// Mock function for business owner side: returns all mock businesses for demonstration
export const getOwnerBusinesses = async (): Promise<Business[]> => {
  await delay(500);
  return MOCK_BUSINESSES;
};
