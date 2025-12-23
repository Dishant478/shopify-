/**
 * Base agent configuration with LLM
 * Uses Google Gemini API directly
 */

import { GoogleGenerativeAI } from '@google/generative-ai';

export function createLLM() {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY is not configured');
  }

  return new GoogleGenerativeAI(apiKey);
}

export async function callLLM(
  systemPrompt: string,
  userPrompt: string,
  modelName?: string
): Promise<string> {
  const genAI = createLLM();
  
  // If model is specified, use it; otherwise try defaults
  const modelsToTry = modelName 
    ? [modelName]
    : [
        'gemini-pro',            // Standard model for free API (most reliable)
        'gemini-1.5-flash',      // Try newer model if available
      ];
  
  let lastError: Error | null = null;
  
  for (const model of modelsToTry) {
    try {
      console.log(`[BaseAgent] Trying model: ${model}`);
      const genModel = genAI.getGenerativeModel({
        model: model,
        generationConfig: {
          temperature: 0.7,
          maxOutputTokens: 8192,
        },
      });

      const fullPrompt = `${systemPrompt}\n\n${userPrompt}`;
      const result = await genModel.generateContent(fullPrompt);
      const response = result.response;
      console.log(`[BaseAgent] Successfully used model: ${model}`);
      return response.text();
    } catch (error) {
      lastError = error instanceof Error ? error : new Error(String(error));
      console.log(`[BaseAgent] Model ${model} failed: ${lastError.message}`);
      // Continue to next model only if we have fallbacks
      if (modelsToTry.length > 1) {
        continue;
      }
    }
  }
  
  // If all models failed, throw the last error
  throw new Error(`Model failed: ${lastError?.message || 'Unknown error'}`);
}

