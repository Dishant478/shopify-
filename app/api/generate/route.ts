import { NextRequest, NextResponse } from 'next/server';
import { runWorkflow } from '@/server/workflow/workflow';
import { FileStorage } from '@/server/storage/file-storage';
import { previewCache } from '@/server/cache/preview-cache';
import { v4 as uuidv4 } from 'uuid';

// Initialize storage (singleton pattern)
let storageInstance: FileStorage | null = null;

async function getStorage(): Promise<FileStorage> {
  if (!storageInstance) {
    storageInstance = new FileStorage('./storage');
    await storageInstance.initialize();
  }
  return storageInstance;
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { prompt, model } = body;

    if (!prompt || typeof prompt !== 'string' || prompt.trim().length === 0) {
      return NextResponse.json(
        { success: false, error: 'Prompt is required and must be a non-empty string' },
        { status: 400 }
      );
    }

    if (prompt.length > 2000) {
      return NextResponse.json(
        { success: false, error: 'Prompt is too long. Please keep it under 2000 characters.' },
        { status: 400 }
      );
    }

    // Generate session ID
    const sessionId = uuidv4();

    // Initialize storage
    const storage = await getStorage();

    // Run workflow with selected model
    const result = await runWorkflow(prompt.trim(), sessionId, storage, model);

    // Log result for debugging
    console.log('[API] Workflow result:', {
      hasPlan: !!result.plan,
      hasFiles: !!(result.generatedFiles && result.generatedFiles.length > 0),
      hasPreview: !!result.preview,
      errors: result.errors?.length || 0,
    });

    // Determine success - consider it successful if we have files or preview, even with minor errors
    const hasFiles = result.generatedFiles && result.generatedFiles.length > 0;
    const hasPreview = result.preview && result.preview.valid;
    const hasPlan = !!result.plan;
    const criticalErrors = result.errors?.filter(e => 
      !e.toLowerCase().includes('warning') && 
      !e.toLowerCase().includes('lint') &&
      !e.includes('may not')
    ) || [];
    
    // Success if we have any results (plan, files, or preview) and no critical errors
    const isSuccess = (hasFiles || hasPreview || hasPlan) && criticalErrors.length === 0;

    // Cache architect response for preview retrieval
    if (result.metadata?.architectResponse) {
      previewCache.set(sessionId, result.metadata.architectResponse);
    }

    // Return result with metadata
    return NextResponse.json({
      success: isSuccess,
      sessionId,
      result: {
        plan: result.plan,
        files: result.generatedFiles,
        previewUrl: result.previewUrl,
        preview: result.preview,
        errors: result.errors || [],
        warnings: result.preview?.warnings || [],
        metadata: result.metadata, // Include architect response
      },
      ...(criticalErrors.length > 0 && { error: criticalErrors.join('; ') }),
    });

  } catch (error) {
    console.error('API Error:', error);
    
    if (error instanceof Error) {
      if (error.message.includes('API key') || error.message.includes('GEMINI_API_KEY')) {
        return NextResponse.json(
          { success: false, error: 'Gemini API key is not configured properly. Please check your .env file.' },
          { status: 500 }
        );
      }
      
      return NextResponse.json(
        { success: false, error: error.message || 'An unexpected error occurred.' },
        { status: 500 }
      );
    }

    return NextResponse.json(
      { success: false, error: 'An unexpected error occurred. Please try again.' },
      { status: 500 }
    );
  }
}

export async function GET() {
  return NextResponse.json(
    { error: 'Method not allowed. Use POST to generate code.' },
    { status: 405 }
  );
}
