import { ShopifySessionManager } from './shopify-session';

// Shopify service module for handling API calls

interface ShopifyTheme {
  id: number;
  name: string;
  role: string;
}

interface ShopifyAsset {
  key: string;
  value: string;
  attachment?: string;
}

export class ShopifyService {
  private accessToken: string;
  private shop: string;
  private baseUrl: string;

  constructor(shop: string, accessToken?: string) {
    this.shop = shop.replace('.myshopify.com', '');
    this.baseUrl = `https://${this.shop}.myshopify.com/admin/api/2024-07`;
    
    // If accessToken is not provided, try to get it from session
    if (accessToken) {
      this.accessToken = accessToken;
    } else {
      const session = ShopifySessionManager.getSession(this.shop);
      if (session && session.accessToken) {
        this.accessToken = session.accessToken;
      } else {
        throw new Error('No access token provided and no session found');
      }
    }
  }

  private async makeRequest(endpoint: string, options: RequestInit = {}) {
    const url = `${this.baseUrl}${endpoint}`;
    const headers = {
      'X-Shopify-Access-Token': this.accessToken,
      'Content-Type': 'application/json',
      ...options.headers,
    };

    const response = await fetch(url, {
      ...options,
      headers,
    });

    if (!response.ok) {
      throw new Error(`Shopify API error: ${response.status} ${response.statusText}`);
    }

    return response.json();
  }

  async getThemes(): Promise<ShopifyTheme[]> {
    try {
      const data = await this.makeRequest('/themes.json');
      return data.themes;
    } catch (error) {
      console.error('Error fetching themes:', error);
      throw error;
    }
  }

  async uploadAsset(themeId: number, asset: ShopifyAsset): Promise<any> {
    try {
      const data = await this.makeRequest(`/themes/${themeId}/assets.json`, {
        method: 'PUT',
        body: JSON.stringify({ asset }),
      });
      return data.asset;
    } catch (error) {
      console.error('Error uploading asset:', error);
      throw error;
    }
  }

  async createSection(themeId: number, sectionName: string, liquidContent: string): Promise<any> {
    const assetKey = `sections/${sectionName}.liquid`;
    return this.uploadAsset(themeId, {
      key: assetKey,
      value: liquidContent,
    });
  }

  async createSnippet(themeId: number, snippetName: string, liquidContent: string): Promise<any> {
    const assetKey = `snippets/${snippetName}.liquid`;
    return this.uploadAsset(themeId, {
      key: assetKey,
      value: liquidContent,
    });
  }
}