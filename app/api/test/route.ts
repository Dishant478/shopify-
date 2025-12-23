import { NextRequest, NextResponse } from 'next/server';

export async function GET(request: NextRequest) {
  // Log all environment variables for debugging
  console.log('All env vars:', Object.keys(process.env));
  console.log('OPENAI_API_KEY exists:', 'OPENAI_API_KEY' in process.env);
  console.log('OPENAI_API_KEY value:', process.env.OPENAI_API_KEY);
  
  const apiKey = process.env.OPENAI_API_KEY;
  
  return NextResponse.json({
    hasApiKey: !!apiKey,
    keyLength: apiKey?.length || 0,
    startsWith: apiKey?.substring(0, 8) || '',
    isCorrectFormat: apiKey?.startsWith('sk-proj-') || false,
    allEnvKeys: Object.keys(process.env).filter(key => key.includes('OPENAI') || key.includes('KEY'))
  });
}