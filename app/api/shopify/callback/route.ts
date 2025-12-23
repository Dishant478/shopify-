import { NextRequest, NextResponse } from 'next/server';
import { ShopifySessionManager } from '@/lib/shopify-session';

// Use environment variables for Shopify app credentials
const SHOPIFY_PUBLIC_APP_CLIENT_ID = process.env.SHOPIFY_PUBLIC_APP_CLIENT_ID || 'd6c8a8514c7f0f7a2c8e9a1b2f3c4d5e';
const SHOPIFY_PUBLIC_APP_CLIENT_SECRET = process.env.SHOPIFY_PUBLIC_APP_CLIENT_SECRET || 'your_shopify_public_app_client_secret_here';
const HOST = process.env.HOST || 'http://localhost:3000';

export async function GET(request: NextRequest) {
  const code = request.nextUrl.searchParams.get('code');
  const shop = request.nextUrl.searchParams.get('shop') || request.nextUrl.searchParams.get('state');
  
  if (!code || !shop) {
    // Redirect to main page with error
    const redirectUrl = new URL(HOST);
    redirectUrl.searchParams.set('error', 'Invalid callback parameters');
    return NextResponse.redirect(redirectUrl.toString());
  }

  try {
    // Clean shop name
    let cleanShopName = shop.replace('.myshopify.com', '').replace('https://', '').replace('http://', '');
    cleanShopName = cleanShopName.replace(/\/$/, '');
    
    // Construct the full Shopify URL
    const fullShopUrl = `${cleanShopName}.myshopify.com`;
    
    // Exchange the authorization code for an access token
    const tokenUrl = `https://${fullShopUrl}/admin/oauth/access_token`;
    const tokenResponse = await fetch(tokenUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        client_id: SHOPIFY_PUBLIC_APP_CLIENT_ID,
        client_secret: SHOPIFY_PUBLIC_APP_CLIENT_SECRET,
        code,
      }),
    });

    if (!tokenResponse.ok) {
      throw new Error(`Failed to exchange code for token: ${tokenResponse.status} ${tokenResponse.statusText}`);
    }

    const tokenData = await tokenResponse.json();
    const accessToken = tokenData.access_token;

    if (!accessToken) {
      throw new Error('No access token received from Shopify');
    }

    // Store the access token in the session
    ShopifySessionManager.storeSession(cleanShopName, {
      accessToken,
      shop: cleanShopName,
    });

    // Redirect to main page with success
    const redirectUrl = new URL(HOST);
    redirectUrl.searchParams.set('auth', 'success');
    redirectUrl.searchParams.set('shop', cleanShopName);
    return NextResponse.redirect(redirectUrl.toString());
  } catch (error: any) {
    console.error('Shopify Callback Error:', error);
    // Redirect to main page with error
    const redirectUrl = new URL(HOST);
    redirectUrl.searchParams.set('error', 'Failed to complete Shopify authentication: ' + (error.message || 'Unknown error'));
    return NextResponse.redirect(redirectUrl.toString());
  }
}