/**
 * CodeGenAgent: Generates Shopify code (Liquid, CSS, JSON) based on plan
 */

import { callLLM } from './base-agent';
import { WorkflowState, GeneratedFile } from '../types';
import { createFile } from '../tools/create-file';
import { lintCode } from '../tools/lint-code';
import { FileStorage } from '../storage/file-storage';

const CODEGEN_SYSTEM_PROMPT = `You are an expert Shopify developer specializing in Liquid templates, JSON schemas, and CSS.

You are working with the ShopForge Architect Agent output. Your job is to extract and format the code from the BUILD section.

When generating code, you MUST:
1. Extract code blocks from the BUILD section of the architect response
2. Parse each code block (markdown code blocks with liquid, css, json, etc.)
3. Generate complete, production-ready code for each file
4. Follow Shopify best practices and conventions
5. Use proper Liquid syntax ({{ }}, {% %}, filters, objects)
6. Include comprehensive JSON schema for theme editor customization
7. Write clean, responsive CSS with mobile-first approach
8. Include proper error handling and fallbacks
9. Use semantic HTML structure
10. Follow accessibility guidelines

Output format:
For each file, output a JSON object with this structure:
{
  "files": [
    {
      "path": "sections/hero.liquid",
      "content": "<!-- Liquid template code -->",
      "type": "liquid"
    },
    {
      "path": "assets/hero.css",
      "content": "/* CSS styles */",
      "type": "css"
    }
  ]
}

Important:
- Extract code from markdown code blocks in BUILD section
- Liquid files must include {% schema %} blocks for sections
- Use Shopify objects (product, collection, shop, cart, etc.) correctly
- Include proper schema settings for customization
- CSS should be scoped and responsive
- All code must be valid and ready to use
- Preserve the exact code from the architect's BUILD section
`;

export async function generateCode(
  state: WorkflowState,
  storage: FileStorage,
  modelName?: string
): Promise<Partial<WorkflowState>> {
  if (!state.plan || !state.files) {
    return {
      errors: ['Plan and files are required for code generation'],
      currentStep: 'codegen',
    };
  }
  
  // Build user prompt with architect output
  const architectResponse = state.metadata?.architectResponse;
  const buildContent = architectResponse?.build || '';
  
  // Build user prompt with plan details
  const planSummary = architectResponse ? `
ARCHITECT RESPONSE:
${architectResponse.interpretation ? `INTERPRETATION: ${architectResponse.interpretation}` : ''}

${architectResponse.architecture ? `ARCHITECTURE:\n${architectResponse.architecture}` : ''}

${buildContent ? `BUILD:\n${buildContent}` : ''}

${architectResponse.summary ? `SUMMARY: ${architectResponse.summary}` : ''}

Extract the code from the BUILD section above and format it as JSON with files array.
` : `
Plan: ${state.plan?.description || 'Generate Shopify code'}

Files to generate:
${state.files?.map(f => `- ${f.path} (${f.type}): ${f.description}`).join('\n') || 'No files specified'}

Original request: ${state.prompt}
`;

  try {
    // If we have architect response with BUILD section, extract directly
    if (architectResponse && architectResponse.build) {
      const files = extractFilesFromArchitectBuild(architectResponse.build);
      const generatedFiles: GeneratedFile[] = [];
      const errors: string[] = [];

      // Ensure CSS files exist for sections
      const sectionFiles = files.filter(f => f.path.includes('sections/') && f.path.endsWith('.liquid'));
      sectionFiles.forEach(sectionFile => {
        const sectionName = sectionFile.path
          .replace('sections/', '')
          .replace('.liquid', '');
        const cssPath = `assets/${sectionName}.css`;
        
        // Check if CSS file already exists
        const hasCss = files.some(f => f.path === cssPath);
        
        if (!hasCss) {
          // Generate CSS content from section file if possible
          const cssContent = extractCSSFromLiquid(sectionFile.content) || `/* Styles for ${sectionName} section */\n\n.${sectionName.replace(/-/g, '_')} {\n  /* Add your styles here */\n}`;
          files.push({
            path: cssPath,
            content: cssContent,
          });
          console.log(`[CodeGenAgent] Generated missing CSS file: ${cssPath}`);
        }
      });

      for (const fileSpec of files) {
        try {
          const file = await createFile({
            path: fileSpec.path,
            content: fileSpec.content,
            sessionId: state.sessionId,
            storage,
          });

          // Lint the code
          const lintResult = await lintCode({
            content: fileSpec.content,
            type: file.type,
            path: fileSpec.path,
          });

          if (!lintResult.valid) {
            errors.push(...lintResult.errors.map(e => `${fileSpec.path}: ${e}`));
          }

          if (lintResult.warnings.length > 0) {
            console.warn(`Warnings for ${fileSpec.path}:`, lintResult.warnings);
          }

          generatedFiles.push(file);
        } catch (error) {
          const errorMsg = error instanceof Error ? error.message : String(error);
          errors.push(`Failed to generate ${fileSpec.path}: ${errorMsg}`);
        }
      }

      return {
        generatedFiles,
        errors: errors.length > 0 ? [...(state.errors || []), ...errors] : state.errors,
        currentStep: 'codegen',
      };
    }

    // Otherwise, use LLM to extract/format
    const content = await callLLM(CODEGEN_SYSTEM_PROMPT, planSummary, modelName);

    // Parse JSON response
    let codeData: any;
    try {
      const jsonMatch = content.match(/```json\s*([\s\S]*?)\s*```/) || 
                       content.match(/```\s*([\s\S]*?)\s*```/);
      const jsonText = jsonMatch ? jsonMatch[1] : content;
      codeData = JSON.parse(jsonText);
    } catch (parseError) {
      const jsonMatch = content.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        codeData = JSON.parse(jsonMatch[0]);
      } else {
        throw new Error('Failed to parse code JSON from LLM response');
      }
    }

    const generatedFiles: GeneratedFile[] = [];
    const errors: string[] = [];

    // Generate and save each file
    for (const fileSpec of codeData.files || []) {
      try {
        // Create file
        const file = await createFile({
          path: fileSpec.path,
          content: fileSpec.content,
          sessionId: state.sessionId,
          storage,
        });

        // Lint the code
        const lintResult = await lintCode({
          content: fileSpec.content,
          type: file.type,
          path: fileSpec.path,
        });

        if (!lintResult.valid) {
          errors.push(...lintResult.errors.map(e => `${fileSpec.path}: ${e}`));
        }

        if (lintResult.warnings.length > 0) {
          console.warn(`Warnings for ${fileSpec.path}:`, lintResult.warnings);
        }

        generatedFiles.push(file);
      } catch (error) {
        const errorMsg = error instanceof Error ? error.message : String(error);
        errors.push(`Failed to generate ${fileSpec.path}: ${errorMsg}`);
      }
    }

    return {
      generatedFiles,
      errors: errors.length > 0 ? [...(state.errors || []), ...errors] : state.errors,
      currentStep: 'codegen',
    };
  } catch (error) {
    const errorMsg = error instanceof Error ? error.message : String(error);
    console.error('[CodeGenAgent] Error:', errorMsg);
    console.error('[CodeGenAgent] Full error:', error);
    return {
      errors: [`Code generation failed: ${errorMsg}`],
      currentStep: 'codegen',
    };
  }
}

/**
 * Extract files directly from architect BUILD section
 */
function extractFilesFromArchitectBuild(buildContent: string): Array<{ path: string; content: string }> {
  const files: Array<{ path: string; content: string }> = [];
  
  // Match code blocks with language tags
  // Format: ```liquid sections/file.liquid\n[code]\n```
  const codeBlockRegex = /```(\w+)(?:\s+(?:sections\/|assets\/|templates\/|snippets\/|config\/|locales\/)?([^\n]+))?\n([\s\S]*?)```/g;
  
  let match;
  while ((match = codeBlockRegex.exec(buildContent)) !== null) {
    const language = match[1];
    const pathHint = match[2]?.trim() || '';
    let code = match[3].trim();
    
    // Remove leading comments that might be part of the code block
    code = code.replace(/^#\s*[^\n]+\n?/gm, '').trim();
    
    if (!code) continue;
    
    // Determine file path
    let filePath = '';
    
    if (pathHint && pathHint.includes('/')) {
      // Path is explicitly provided
      filePath = pathHint;
      // Ensure proper extension
      if (!filePath.endsWith('.liquid') && !filePath.endsWith('.css') && !filePath.endsWith('.js') && !filePath.endsWith('.json')) {
        if (language === 'liquid') filePath += '.liquid';
        else if (language === 'css') filePath += '.css';
        else if (language === 'javascript' || language === 'js') filePath += '.js';
        else if (language === 'json') filePath += '.json';
      }
    } else {
      // Infer from code or language
      if (language === 'liquid') {
        if (code.includes('{% schema %}')) {
          const schemaMatch = code.match(/"name":\s*"([^"]+)"/);
          const name = schemaMatch ? schemaMatch[1].toLowerCase().replace(/\s+/g, '-') : 'component';
          filePath = `sections/${name}.liquid`;
        } else {
          filePath = 'sections/component.liquid';
        }
      } else if (language === 'css') {
        filePath = 'assets/component.css';
      } else if (language === 'json') {
        filePath = 'config/settings.json';
      } else if (language === 'javascript' || language === 'js') {
        filePath = 'assets/component.js';
      }
    }
    
    if (filePath && code) {
      files.push({ path: filePath, content: code });
    }
  }
  
  return files;
}

/**
 * Extract CSS from Liquid file if it contains style tags
 */
function extractCSSFromLiquid(liquidContent: string): string | null {
  // Look for <style> tags in Liquid file
  const styleMatch = liquidContent.match(/<style[^>]*>([\s\S]*?)<\/style>/i);
  if (styleMatch && styleMatch[1]) {
    return styleMatch[1].trim();
  }
  return null;
}

