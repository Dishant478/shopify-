import { NextRequest, NextResponse } from 'next/server';
import { ShopifyService } from '@/lib/shopify';
import { ShopifySessionManager } from '@/lib/shopify-session';

export async function GET(request: NextRequest) {
  const shop = request.nextUrl.searchParams.get('shop');
  
  if (!shop) {
    return NextResponse.json(
      { success: false, error: 'Shop parameter is required' },
      { status: 400 }
    );
  }

  try {
    // Try to get access token from session
    const session = ShopifySessionManager.getSession(shop);
    if (!session || !session.accessToken) {
      return NextResponse.json(
        { success: false, error: 'Not authenticated with Shopify. Please connect first.' },
        { status: 401 }
      );
    }

    const shopify = new ShopifyService(shop, session.accessToken);
    const themes = await shopify.getThemes();

    return NextResponse.json({
      success: true,
      themes: themes
    });
  } catch (error: any) {
    console.error('Error fetching themes:', error);
    return NextResponse.json(
      { success: false, error: error.message || 'Failed to fetch themes' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { shop, themeId, fileName, fileContent, fileType } = body;

    if (!shop || !themeId || !fileName || !fileContent || !fileType) {
      return NextResponse.json(
        { success: false, error: 'Missing required parameters' },
        { status: 400 }
      );
    }

    // Try to get access token from session
    const session = ShopifySessionManager.getSession(shop);
    if (!session || !session.accessToken) {
      return NextResponse.json(
        { success: false, error: 'Not authenticated with Shopify. Please connect first.' },
        { status: 401 }
      );
    }

    const shopify = new ShopifyService(shop, session.accessToken);
    
    let result;
    if (fileType === 'section') {
      result = await shopify.createSection(themeId, fileName, fileContent);
    } else if (fileType === 'snippet') {
      result = await shopify.createSnippet(themeId, fileName, fileContent);
    } else {
      return NextResponse.json(
        { success: false, error: 'Invalid file type. Must be "section" or "snippet"' },
        { status: 400 }
      );
    }

    return NextResponse.json({
      success: true,
      message: `Successfully uploaded ${fileName} to theme ${themeId}`,
      asset: result,
      url: `https://${shop}/admin/themes/${themeId}/editor`
    });
  } catch (error: any) {
    console.error('Error uploading file:', error);
    return NextResponse.json(
      { success: false, error: error.message || 'Failed to upload file to Shopify' },
      { status: 500 }
    );
  }
}