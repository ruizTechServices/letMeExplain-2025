import { GoogleGenAI, Type } from "@google/genai";
import { GenerateContentResponse } from '../types';

const getGeminiInstance = () => {
  if (!process.env.API_KEY) {
    console.error("API_KEY is not set.");
    throw new Error("API_KEY is not set. Please ensure it's configured in your environment.");
  }
  return new GoogleGenAI({ apiKey: process.env.API_KEY });
};

export async function generateConstructiveFeedback(rawComment: string): Promise<string[]> {
  try {
    const ai = getGeminiInstance();
    const prompt = `Convert the following customer feedback into three distinct, constructive, and polite suggestions for the business owner. Respond strictly as a JSON array of strings, where each string is a suggestion. Do not include any preambles, explanations, or markdown formatting outside the JSON array.

    Customer feedback: "${rawComment}"`;

    const response: GenerateContentResponse = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.STRING,
            description: 'A constructive feedback suggestion.'
          },
        },
      },
    });

    const textOutput = response.text.trim();
    console.log("Raw LLM output:", textOutput);

    try {
      const suggestions: string[] = JSON.parse(textOutput);
      if (!Array.isArray(suggestions) || !suggestions.every(s => typeof s === 'string')) {
        throw new Error("Invalid JSON format from LLM, expected array of strings.");
      }
      return suggestions.slice(0, 3); // Ensure a maximum of 3 suggestions
    } catch (parseError) {
      console.error("Failed to parse LLM response as JSON. Attempting fallback extraction:", parseError);
      // Fallback: If JSON parsing fails, attempt to extract sentences/paragraphs
      const fallbackSuggestions = textOutput
        .split(/[\n.!?]+/) // Split by newline or common sentence endings
        .map(s => s.trim())
        .filter(s => s.length > 10) // Filter out very short or empty strings
        .slice(0, 3);
      if (fallbackSuggestions.length > 0) {
        return fallbackSuggestions;
      }
      throw new Error("LLM response was not valid JSON and fallback extraction failed.");
    }

  } catch (error) {
    console.error("Error generating constructive feedback with Gemini API:", error);
    // Provide general fallback suggestions in case of API or parsing errors
    return [
      "We are currently unable to process your request. Please try again later.",
      "Your feedback is valuable, and we apologize for the technical issue.",
      "Thank you for your patience as we work to resolve this problem."
    ];
  }
}
