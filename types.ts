export interface Business {
  id: string;
  name: string;
  logoUrl: string;
}

export interface Feedback {
  id: string;
  businessId: string;
  rawComment: string;
  constructiveSuggestions: string[];
  selectedSuggestion: string | null;
  createdAt: Date;
}

export interface CustomerContact {
  feedbackId: string;
  name?: string;
  email?: string;
  phone?: string;
}

// Minimal type for Gemini GenerateContentResponse, focusing on the .text property
export interface GenerateContentResponse {
  text: string;
  // Other properties like candidates, promptFeedback etc. can be added if needed.
}
