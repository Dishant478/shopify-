import { NextRequest, NextResponse } from 'next/server';
import { renderPreview } from '@/server/tools/render-preview';
import { FileStorage } from '@/server/storage/file-storage';
import { previewCache } from '@/server/cache/preview-cache';

// Initialize storage (singleton pattern)
let storageInstance: FileStorage | null = null;

async function getStorage(): Promise<FileStorage> {
  if (!storageInstance) {
    storageInstance = new FileStorage('./storage');
    await storageInstance.initialize();
  }
  return storageInstance;
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const sessionId = searchParams.get('sessionId');
    const mainFile = searchParams.get('mainFile') || undefined;

    if (!sessionId) {
      return NextResponse.json(
        { success: false, error: 'sessionId is required' },
        { status: 400 }
      );
    }

    const storage = await getStorage();

    // Check for PREVIEW_HTML from architect cache first
    const architectResponse = previewCache.get(sessionId);
    
    if (architectResponse?.previewHtml) {
      console.log('[Preview API] Using PREVIEW_HTML from architect');
      
      // Clean the HTML
      let html = architectResponse.previewHtml.trim();
      html = html.replace(/^```html\s*/i, '').replace(/```\s*$/, '').trim();
      
      // Ensure proper HTML structure
      if (!html.includes('<!DOCTYPE') && !html.includes('<html')) {
        html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Preview</title>
</head>
<body>
${html}
</body>
</html>`;
      }

      // Return HTML if requested as HTML, otherwise JSON
      const acceptHeader = request.headers.get('accept') || '';
      if (acceptHeader.includes('text/html')) {
        return new NextResponse(html, {
          headers: {
            'Content-Type': 'text/html',
          },
        });
      }

      return NextResponse.json({
        success: true,
        preview: {
          html,
          errors: [],
          warnings: [],
          valid: true,
        },
      });
    }

    // Fallback: Render from files
    const preview = await renderPreview({
      sessionId,
      storage,
      mainFile,
    });

    // Return HTML if requested as HTML, otherwise JSON
    const acceptHeader = request.headers.get('accept') || '';
    if (acceptHeader.includes('text/html')) {
      return new NextResponse(preview.html, {
        headers: {
          'Content-Type': 'text/html',
        },
      });
    }

    return NextResponse.json({
      success: preview.valid,
      preview: {
        html: preview.html,
        errors: preview.errors,
        warnings: preview.warnings,
        valid: preview.valid,
      },
    });

  } catch (error) {
    console.error('Preview API Error:', error);
    
    if (error instanceof Error) {
      return NextResponse.json(
        { success: false, error: error.message },
        { status: 500 }
      );
    }

    return NextResponse.json(
      { success: false, error: 'An unexpected error occurred.' },
      { status: 500 }
    );
  }
}

