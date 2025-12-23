/**
 * Tool: deploy_theme
 * Deploys generated files to Shopify store via API
 */

import { ShopifyService } from '@/lib/shopify';
import { FileStorage } from '../storage/file-storage';
import { DeploymentStatus } from '../types';

export interface DeployThemeParams {
  sessionId: string;
  storage: FileStorage;
  themeId: number;
  shop: string;
  accessToken: string;
}

export async function deployTheme(params: DeployThemeParams): Promise<DeploymentStatus> {
  const { sessionId, storage, themeId, shop, accessToken } = params;

  try {
    // Initialize Shopify service
    const shopify = new ShopifyService(shop, accessToken);

    // Get all files for this session
    const files = await storage.listFiles(sessionId);
    
    if (files.length === 0) {
      return {
        success: false,
        error: 'No files to deploy',
      };
    }

    const assetKeys: string[] = [];
    const errors: string[] = [];

    // Deploy each file
    for (const filePath of files) {
      try {
        const content = await storage.readFile(sessionId, filePath);
        if (!content) {
          errors.push(`Failed to read file: ${filePath}`);
          continue;
        }

        // Upload to Shopify
        await shopify.uploadAsset(themeId, {
          key: filePath,
          value: content,
        });

        assetKeys.push(filePath);
      } catch (error) {
        const errorMsg = error instanceof Error ? error.message : String(error);
        errors.push(`Failed to deploy ${filePath}: ${errorMsg}`);
      }
    }

    if (errors.length > 0 && assetKeys.length === 0) {
      return {
        success: false,
        error: `Deployment failed: ${errors.join('; ')}`,
      };
    }

    return {
      success: true,
      themeId,
      assetKeys,
      error: errors.length > 0 ? `Some files failed: ${errors.join('; ')}` : undefined,
    };
  } catch (error) {
    const errorMsg = error instanceof Error ? error.message : String(error);
    return {
      success: false,
      error: `Deployment error: ${errorMsg}`,
    };
  }
}

