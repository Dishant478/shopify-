/**
 * Tool: render_preview
 * Renders Liquid templates in a sandbox environment
 */

import { Liquid } from 'liquidjs';
import { FileStorage } from '../storage/file-storage';

export interface RenderPreviewParams {
  sessionId: string;
  storage: FileStorage;
  mainFile?: string; // Path to main liquid file (e.g., sections/hero.liquid)
}

export interface PreviewResult {
  html: string;
  errors: string[];
  warnings: string[];
  valid: boolean;
}

// Mock Shopify data for preview
const MOCK_SHOPIFY_DATA = {
  shop: {
    name: 'Preview Store',
    domain: 'preview-store.myshopify.com',
  },
  product: {
    id: 1,
    title: 'Sample Product',
    description: 'This is a sample product description.',
    price: 2999,
    price_min: 2999,
    price_max: 2999,
    compare_at_price: 3999,
    images: [
      {
        src: 'https://via.placeholder.com/800x800',
        alt: 'Sample Product',
      },
    ],
  },
  section: {
    settings: {
      heading: 'Welcome to Our Store',
      description: 'Shop the latest collection',
      button_text: 'Shop Now',
      image: 'https://via.placeholder.com/1200x600',
    },
  },
  collections: {
    all: [
      {
        id: 1,
        title: 'Featured Collection',
        handle: 'featured',
        image: 'https://via.placeholder.com/400x400',
      },
    ],
  },
};

export async function renderPreview(params: RenderPreviewParams): Promise<PreviewResult> {
  const { sessionId, storage, mainFile } = params;
  const errors: string[] = [];
  const warnings: string[] = [];

  try {
    // Get all files for this session
    const files = await storage.listFiles(sessionId);
    
    if (files.length === 0) {
      return {
        html: '',
        errors: ['No files found for preview'],
        warnings: [],
        valid: false,
      };
    }

    // Find main liquid file
    let liquidFile: string | null = null;
    if (mainFile) {
      liquidFile = await storage.readFile(sessionId, mainFile);
    } else {
      // Auto-detect: find first .liquid file
      const liquidFiles = files.filter(f => f.endsWith('.liquid'));
      if (liquidFiles.length > 0) {
        liquidFile = await storage.readFile(sessionId, liquidFiles[0]);
      }
    }

    if (!liquidFile) {
      return {
        html: '',
        errors: ['No Liquid file found for preview'],
        warnings: [],
        valid: false,
      };
    }

    // Load snippets if they exist
    const snippets: Record<string, string> = {};
    for (const file of files) {
      if (file.startsWith('snippets/') && file.endsWith('.liquid')) {
        const snippetContent = await storage.readFile(sessionId, file);
        if (snippetContent) {
          const snippetName = file.replace('snippets/', '').replace('.liquid', '');
          snippets[snippetName] = snippetContent;
        }
      }
    }

    // Initialize Liquid engine with custom file system for snippets
    const engine = new Liquid({
      root: './',
      extname: '.liquid',
      // Custom file system resolver for snippets
      fs: {
        async readFile(filePath: string): Promise<string> {
          // Check if it's a snippet
          const snippetName = filePath.replace('snippets/', '').replace('.liquid', '');
          if (snippets[snippetName]) {
            return snippets[snippetName];
          }
          throw new Error(`File not found: ${filePath}`);
        },
        async readFileSync(filePath: string): Promise<string> {
          const snippetName = filePath.replace('snippets/', '').replace('.liquid', '');
          if (snippets[snippetName]) {
            return snippets[snippetName];
          }
          throw new Error(`File not found: ${filePath}`);
        },
        async exists(filePath: string): Promise<boolean> {
          const snippetName = filePath.replace('snippets/', '').replace('.liquid', '');
          return !!snippets[snippetName];
        },
        async existsSync(filePath: string): Promise<boolean> {
          const snippetName = filePath.replace('snippets/', '').replace('.liquid', '');
          return !!snippets[snippetName];
        },
        resolve(root: string, file: string, ext: string): string {
          return file;
        },
      },
    });

    // Render the main template
    let html: string;
    try {
      html = await engine.parseAndRender(liquidFile, MOCK_SHOPIFY_DATA);
    } catch (error) {
      const errorMsg = error instanceof Error ? error.message : String(error);
      errors.push(`Rendering error: ${errorMsg}`);
      return {
        html: '',
        errors,
        warnings,
        valid: false,
      };
    }

    // Check for CSS files and inject if needed
    const cssFiles = files.filter(f => f.endsWith('.css'));
    let css = '';
    for (const cssFile of cssFiles) {
      const cssContent = await storage.readFile(sessionId, cssFile);
      if (cssContent) {
        css += `\n<style>\n${cssContent}\n</style>\n`;
      }
    }

    // Wrap in HTML structure
    const fullHtml = `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Shopify Preview</title>
  ${css}
</head>
<body>
  ${html}
</body>
</html>`;

    return {
      html: fullHtml,
      errors,
      warnings,
      valid: errors.length === 0,
    };
  } catch (error) {
    const errorMsg = error instanceof Error ? error.message : String(error);
    errors.push(`Preview error: ${errorMsg}`);
    return {
      html: '',
      errors,
      warnings,
      valid: false,
    };
  }
}

