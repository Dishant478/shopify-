import { NextRequest, NextResponse } from 'next/server';
import { GoogleGenerativeAI } from '@google/generative-ai';

export async function GET(request: NextRequest) {
  try {
    const apiKey = process.env.GEMINI_API_KEY;
    
    if (!apiKey) {
      return NextResponse.json(
        { success: false, error: 'GEMINI_API_KEY is not configured' },
        { status: 500 }
      );
    }

    // Try to list available models
    try {
      const response = await fetch(
        `https://generativelanguage.googleapis.com/v1/models?key=${apiKey}`
      );
      
      const data = await response.json();
      
      if (data.models) {
        // Filter models that support generateContent
        const availableModels = data.models
          .filter((model: any) => 
            model.supportedGenerationMethods?.includes('generateContent')
          )
          .map((model: any) => ({
            name: model.name.replace('models/', ''),
            displayName: model.displayName || model.name,
            description: model.description || '',
          }));
        
        return NextResponse.json({
          success: true,
          models: availableModels,
        });
      }
    } catch (error) {
      console.error('Error fetching models:', error);
    }

    // Fallback: return known working models for free API
    return NextResponse.json({
      success: true,
      models: [
        { name: 'gemini-pro', displayName: 'Gemini Pro', description: 'Standard model for free API' },
        { name: 'gemini-1.5-flash', displayName: 'Gemini 1.5 Flash', description: 'Fast and efficient (if available)' },
      ],
    });

  } catch (error) {
    console.error('Models API Error:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch models' },
      { status: 500 }
    );
  }
}

