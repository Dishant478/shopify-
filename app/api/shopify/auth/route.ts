import { NextRequest, NextResponse } from 'next/server';

// Use environment variables for Shopify app credentials
const SHOPIFY_PUBLIC_APP_CLIENT_ID = process.env.SHOPIFY_PUBLIC_APP_CLIENT_ID || 'd6c8a8514c7f0f7a2c8e9a1b2f3c4d5e';
const HOST = process.env.HOST || 'http://localhost:3000';

export async function GET(request: NextRequest) {
  const shop = request.nextUrl.searchParams.get('shop');
  
  if (!shop) {
    // Redirect to main page with error
    const redirectUrl = new URL(HOST);
    redirectUrl.searchParams.set('error', 'Shop parameter is required. Please enter your Shopify store URL.');
    return NextResponse.redirect(redirectUrl.toString());
  }

  try {
    // Construct the Shopify OAuth URL with proper formatting
    let cleanShopName = shop.replace('.myshopify.com', '').replace('https://', '').replace('http://', '');
    // Ensure we have a clean shop name without any trailing slashes
    cleanShopName = cleanShopName.replace(/\/$/, '');
    
    // Construct the full Shopify URL
    const fullShopUrl = `${cleanShopName}.myshopify.com`;
    
    const redirectUri = `${HOST}/api/shopify/callback`;
    const scopes = 'read_themes,write_themes';
    
    // Construct OAuth URL with configured app
    const oauthUrl = `https://admin.shopify.com/store/${cleanShopName}/oauth/authorize?client_id=${SHOPIFY_PUBLIC_APP_CLIENT_ID}&scope=${scopes}&redirect_uri=${encodeURIComponent(redirectUri)}&state=${cleanShopName}`;
    
    console.log('Redirecting to Shopify OAuth URL:', oauthUrl);
    return NextResponse.redirect(oauthUrl);
  } catch (error: any) {
    console.error('Shopify Auth Error:', error);
    // Redirect to main page with error
    const redirectUrl = new URL(HOST);
    redirectUrl.searchParams.set('error', 'Failed to initiate Shopify authentication: ' + (error.message || 'Unknown error'));
    return NextResponse.redirect(redirectUrl.toString());
  }
}