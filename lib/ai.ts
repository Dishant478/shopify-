// Google Gemini Response Interface
export interface GeminiResponse {
  candidates?: Array<{
    content?: {
      parts?: Array<{
        text?: string;
      }>;
      role?: string;
    };
    finishReason?: string;
    index?: number;
    safetyRatings?: Array<{
      category: string;
      probability: string;
    }>;
  }>;
  usageMetadata?: {
    promptTokenCount: number;
    candidatesTokenCount: number;
    totalTokenCount: number;
  };
  error?: {
    code?: number;
    message?: string;
    status?: string;
  };
}

async function generateWithGemini(prompt: string): Promise<string> {
  const apiKey = process.env.GEMINI_API_KEY;
  
  if (!apiKey) {
    throw new Error('Gemini API key is not configured');
  }

  try {
    // Try models in order - free API compatible
    const modelsToTry = ['gemini-1.5-flash', 'gemini-pro', 'gemini-1.5-pro'];
    let lastError: Error | null = null;
    
    for (const modelName of modelsToTry) {
      try {
        console.log(`[AI] Trying model: ${modelName}`);
        const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${modelName}:generateContent?key=${apiKey}`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            contents: [{
              parts: [{
                text: `You are a Shopify expert developer specializing in creating Liquid templates, JSON schemas, and CSS for Shopify sections. 

When given a prompt, generate complete, production-ready Shopify section code that includes:

1. **Liquid Template** (.liquid file) - The main section template with proper Liquid syntax
2. **JSON Schema** (.json file) - The section settings schema for the Shopify theme editor
3. **CSS Styles** - Clean, responsive CSS using modern practices

Guidelines:
- Use proper Liquid syntax and Shopify best practices
- Include comprehensive schema settings for customization
- Write clean, responsive CSS with mobile-first approach
- Include proper error handling and fallbacks
- Use semantic HTML structure
- Follow Shopify's accessibility guidelines
- Include comments explaining complex logic
- Make sections customizable through the theme editor

Format your response as a complete code block with clear sections separated by comments.

${prompt}`
              }]
            }],
            generationConfig: {
              temperature: 0.7,
              maxOutputTokens: 8192,
            }
          }),
        });

        const data: GeminiResponse = await response.json();
        
        // Check if the response is an error
        if (data.error) {
          throw new Error(`Gemini API error: ${data.error.message || 'Unknown error'} (Code: ${data.error.code || 'N/A'})`);
        }
        
        // Check if the response has the expected structure
        if (!data.candidates) {
          throw new Error('No candidates in response from Gemini API');
        }
        
        if (data.candidates.length === 0) {
          throw new Error('Empty candidates array in response from Gemini API');
        }
        
        const candidate = data.candidates[0];
        if (!candidate) {
          throw new Error('No candidate found in response from Gemini API');
        }
        
        // Check finishReason for potential issues
        if (candidate.finishReason === 'MAX_TOKENS') {
          console.warn('Warning: Response hit MAX_TOKENS limit. The response may be truncated.');
        }
        
        if (candidate.finishReason === 'SAFETY') {
          throw new Error('Response was blocked due to safety filters. Please try a different prompt.');
        }
        
        if (candidate.finishReason === 'RECITATION') {
          throw new Error('Response was blocked due to recitation policy. Please try a different prompt.');
        }
        
        if (!candidate.content) {
          throw new Error('No content in candidate from Gemini API');
        }
        
        if (!candidate.content.parts || candidate.content.parts.length === 0) {
          if (candidate.finishReason) {
            throw new Error(`No parts in content from Gemini API. Finish reason: ${candidate.finishReason}.`);
          }
          throw new Error('No parts in content from Gemini API');
        }
        
        const part = candidate.content.parts[0];
        if (!part) {
          throw new Error('No part found in parts array from Gemini API');
        }
        
        if (part.text === undefined || part.text === null || part.text === '') {
          if (candidate.finishReason === 'MAX_TOKENS') {
            throw new Error('Response was truncated due to token limit.');
          }
          throw new Error('No text content in part from Gemini API');
        }

        console.log(`[AI] Successfully used model: ${modelName}`);
        return part.text;
      } catch (error) {
        lastError = error instanceof Error ? error : new Error(String(error));
        console.log(`[AI] Model ${modelName} failed: ${lastError.message}`);
        // Continue to next model
      }
    }
    
    // If all models failed, throw the last error
    throw new Error(`All models failed. Last error: ${lastError?.message || 'Unknown error'}`);
  } catch (error) {
    console.error('Error generating code with Gemini:', error);
    throw error;
  }
}

export async function generateCode(prompt: string): Promise<string> {
  // Use Gemini as the only provider
  try {
    console.log('Generating code with Google Gemini...');
    return await generateWithGemini(prompt);
  } catch (error) {
    console.error('Error with Gemini:', error);
    throw error;
  }
}