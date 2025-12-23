import { NextRequest, NextResponse } from 'next/server';
import { deployTheme } from '@/server/tools/deploy-theme';
import { FileStorage } from '@/server/storage/file-storage';
import { ShopifySessionManager } from '@/lib/shopify-session';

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
    const { sessionId, themeId, shop } = body;

    if (!sessionId) {
      return NextResponse.json(
        { success: false, error: 'sessionId is required' },
        { status: 400 }
      );
    }

    if (!themeId) {
      return NextResponse.json(
        { success: false, error: 'themeId is required' },
        { status: 400 }
      );
    }

    if (!shop) {
      return NextResponse.json(
        { success: false, error: 'shop is required' },
        { status: 400 }
      );
    }

    // Get access token from session
    const shopDomain = shop.replace('.myshopify.com', '');
    const session = ShopifySessionManager.getSession(shopDomain);
    
    if (!session || !session.accessToken) {
      return NextResponse.json(
        { success: false, error: 'Shopify session not found. Please reconnect your store.' },
        { status: 401 }
      );
    }

    const storage = await getStorage();

    // Deploy to Shopify
    const deployment = await deployTheme({
      sessionId,
      storage,
      themeId: parseInt(themeId),
      shop: shopDomain,
      accessToken: session.accessToken,
    });

    return NextResponse.json({
      success: deployment.success,
      deployment: {
        themeId: deployment.themeId,
        assetKeys: deployment.assetKeys,
        error: deployment.error,
      },
    });

  } catch (error) {
    console.error('Publish API Error:', error);
    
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

export async function GET() {
  return NextResponse.json(
    { error: 'Method not allowed. Use POST to publish.' },
    { status: 405 }
  );
}

