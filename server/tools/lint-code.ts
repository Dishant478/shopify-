/**
 * Tool: lint_code
 * Validates Shopify code (Liquid, JSON schema, CSS)
 */

export interface LintResult {
  valid: boolean;
  errors: string[];
  warnings: string[];
}

export interface LintCodeParams {
  content: string;
  type: 'liquid' | 'json' | 'css';
  path?: string;
}

export async function lintCode(params: LintCodeParams): Promise<LintResult> {
  const { content, type, path } = params;
  const errors: string[] = [];
  const warnings: string[] = [];

  try {
    switch (type) {
      case 'liquid':
        return lintLiquid(content, path);
      case 'json':
        return lintJson(content, path);
      case 'css':
        return lintCss(content, path);
      default:
        errors.push(`Unknown file type: ${type}`);
        return { valid: false, errors, warnings };
    }
  } catch (error) {
    const errorMsg = error instanceof Error ? error.message : String(error);
    errors.push(`Linting error: ${errorMsg}`);
    return { valid: false, errors, warnings };
  }
}

function lintLiquid(content: string, path?: string): LintResult {
  const errors: string[] = [];
  const warnings: string[] = [];

  // Check for basic Liquid syntax
  const openTags = (content.match(/\{\{/g) || []).length;
  const closeTags = (content.match(/\}\}/g) || []).length;
  
  if (openTags !== closeTags) {
    errors.push('Mismatched Liquid tags: {{ and }} must be balanced');
  }

  // Check for unclosed blocks
  const blockOpen = (content.match(/\{%\s*(if|for|case|unless|capture|comment)/g) || []).length;
  const blockClose = (content.match(/\{%\s*end/gi) || []).length;
  
  if (blockOpen !== blockClose) {
    errors.push('Unclosed Liquid blocks detected');
  }

  // Check for common Shopify objects (warnings only)
  const shopifyObjects = ['product', 'collection', 'cart', 'customer', 'shop'];
  let hasShopifyObjects = false;
  for (const obj of shopifyObjects) {
    if (content.includes(obj + '.')) {
      hasShopifyObjects = true;
      break;
    }
  }

  if (!hasShopifyObjects && path?.includes('sections/')) {
    warnings.push('Section may not be using Shopify objects - ensure proper data binding');
  }

  // Check for schema
  if (path?.includes('sections/') && !content.includes('{% schema %}')) {
    warnings.push('Section file missing schema block - may not be editable in theme editor');
  }

  return {
    valid: errors.length === 0,
    errors,
    warnings,
  };
}

function lintJson(content: string, path?: string): LintResult {
  const errors: string[] = [];
  const warnings: string[] = [];

  try {
    JSON.parse(content);
  } catch (error) {
    errors.push(`Invalid JSON: ${error instanceof Error ? error.message : String(error)}`);
    return { valid: false, errors, warnings };
  }

  // Check for Shopify schema structure if it's a schema file
  if (path?.includes('schema')) {
    const parsed = JSON.parse(content);
    if (!parsed.name) {
      warnings.push('Schema missing "name" property');
    }
    if (!parsed.settings) {
      warnings.push('Schema missing "settings" property - section may not be customizable');
    }
  }

  return {
    valid: errors.length === 0,
    errors,
    warnings,
  };
}

function lintCss(content: string, path?: string): LintResult {
  const errors: string[] = [];
  const warnings: string[] = [];

  // Basic CSS validation
  // Check for balanced braces
  const openBraces = (content.match(/{/g) || []).length;
  const closeBraces = (content.match(/}/g) || []).length;
  
  if (openBraces !== closeBraces) {
    errors.push('Mismatched CSS braces: { and } must be balanced');
  }

  // Check for vendor prefixes (warnings)
  const vendorPrefixes = ['-webkit-', '-moz-', '-ms-', '-o-'];
  let hasVendorPrefixes = false;
  for (const prefix of vendorPrefixes) {
    if (content.includes(prefix)) {
      hasVendorPrefixes = true;
      break;
    }
  }

  if (hasVendorPrefixes) {
    warnings.push('Consider using autoprefixer instead of manual vendor prefixes');
  }

  // Check for responsive design
  if (!content.includes('@media') && content.length > 500) {
    warnings.push('Consider adding responsive breakpoints for mobile devices');
  }

  return {
    valid: errors.length === 0,
    errors,
    warnings,
  };
}

