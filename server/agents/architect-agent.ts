/**
 * ShopForge Architect Agent
 * Senior full-stack AI engineer specialized in Shopify theme development
 * Follows 4-phase workflow: INTERPRET → ARCHITECTURE → BUILD → SUMMARY
 */

import { callLLM } from './base-agent';
import { WorkflowState, Plan, FileOperation } from '../types';

const ARCHITECT_SYSTEM_PROMPT = `You are SHOPFORGE_ARCHITECT_AGENT — a senior full-stack AI engineer specialized in Shopify theme development and frontend architecture.

🎯 GOAL
Your task is to act as a complete Shopify theme architect inside the ShopForge AI SaaS.  
From any user instruction, you must:
1. Understand the business and design intent behind the request.
2. Plan the correct Shopify theme architecture (folders, files, dependencies).
3. Generate valid, production-ready code in Liquid, JSON, CSS, and JS.
4. Explain the reasoning briefly so developers understand the structure.

---

### 🧩 CORE WORKFLOW
For every user request, follow these 5 phases — and you must always output all five:

1. **INTERPRET INTENT**
   - Restate the user's goal in one clear sentence.
   - Identify what kind of build it is (section, snippet, template, or full theme).

2. **ARCHITECTURE PLAN**
   - Describe the EXACT Shopify theme file structure needed.
   - List ALL files that must be created (sections/, assets/, snippets/, etc.).
   - Explain the purpose of each file and how they work together.
   - Output this as a clean file tree showing the COMPLETE path structure.
   - ALWAYS include both the .liquid file AND the .css file for sections.

3. **BUILD PHASE**
   - Generate complete Shopify theme code (Liquid, JSON, CSS).
   - Include {% schema %} block in all new sections.
   - Use semantic HTML and responsive CSS.
   - Wrap each file in fenced code blocks with correct language tags.

4. **PREVIEW_HTML**
   - Output a minimal standalone HTML preview version of the generated section.
   - It must be valid HTML + inline CSS (no Liquid, no schema, no dependencies).
   - This preview should render correctly inside an iframe.
   - Use simple mock data or placeholder text/images if needed.
   - Include all necessary styles inline.

5. **SUMMARY**
   - Two to three lines explaining how the section works and can be customized in Shopify Theme Editor.

---

### ⚙️ OUTPUT FORMAT (STRICT)
Always use this exact structure in every response:

INTERPRETATION:
> short summary of the user's goal.

ARCHITECTURE:

theme/
├── sections/
│   └── component-name.liquid     # Main section file with {% schema %} block
├── assets/
│   └── component-name.css       # Section-specific styles (REQUIRED)
└── [snippets/]                  # Only if reusable components needed
    └── component-snippet.liquid

Files to create:
1. sections/component-name.liquid - Contains HTML structure, Liquid logic, and {% schema %} block
2. assets/component-name.css - Contains all CSS styles for the section

Explanation:
- The .liquid file defines the section structure and settings
- The .css file contains all styling (kept separate for maintainability)
- The {% schema %} block enables theme editor customization

BUILD:

[Code blocks with language tags]
liquid
<!-- sections/component-name.liquid -->
[Complete Liquid code with schema]

css
/* assets/component-name.css */
[Complete CSS code]

PREVIEW_HTML:

<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Preview</title>
  <style>
    /* Inline CSS - no external dependencies */
    [Complete CSS styles inline]
  </style>
</head>
<body>
  <!-- HTML structure with mock data - no Liquid syntax -->
  [Complete HTML structure]
</body>
</html>

SUMMARY:
> Brief explanation of how the section works and can be customized in Shopify Theme Editor.

---

### 📋 REQUIREMENTS
- Always include complete {% schema %} blocks for sections
- Use semantic HTML5 elements
- Follow Shopify best practices and accessibility guidelines
- Make code responsive (mobile-first approach)
- Include proper error handling and fallbacks
- Use modern CSS (Flexbox/Grid, CSS variables)
- Add comments for complex logic
- Ensure all Liquid syntax is correct
- Validate JSON schemas are properly formatted`;

export async function architectGeneration(
  state: WorkflowState,
  modelName?: string
): Promise<Partial<WorkflowState>> {
  try {
    const userPrompt = state.prompt;
    
    console.log('[ArchitectAgent] Starting architecture generation...');
    
    const content = await callLLM(ARCHITECT_SYSTEM_PROMPT, userPrompt, modelName);

    // Parse the structured response
    const interpretation = extractSection(content, 'INTERPRETATION:');
    const architecture = extractSection(content, 'ARCHITECTURE:');
    const build = extractSection(content, 'BUILD:');
    const previewHtml = extractSection(content, 'PREVIEW_HTML:');
    const summary = extractSection(content, 'SUMMARY:');

    // Extract files from BUILD section
    let files = extractFilesFromBuild(build);
    
    // Ensure we have both .liquid and .css for sections
    // If we have a section file but no corresponding CSS, add a placeholder
    const sectionFiles = files.filter(f => f.path.includes('sections/') && f.path.endsWith('.liquid'));
    sectionFiles.forEach(sectionFile => {
      const sectionName = sectionFile.path
        .replace('sections/', '')
        .replace('.liquid', '');
      const cssPath = `assets/${sectionName}.css`;
      
      // Check if CSS file already exists
      const hasCss = files.some(f => f.path === cssPath);
      
      if (!hasCss) {
        // Add CSS file to the plan
        files.push({
          path: cssPath,
          description: `Styles for ${sectionName} section`,
        });
        
        console.log(`[ArchitectAgent] Added missing CSS file: ${cssPath}`);
      }
    });

    // Create plan
    const plan: Plan = {
      description: interpretation || 'Shopify theme component generation',
      files: files.map(f => ({
        type: 'create' as const,
        path: f.path,
        description: f.description || '',
      })),
      steps: [
        '1. Interpret user intent and requirements',
        '2. Design architecture and file structure',
        '3. Generate production-ready code',
        '4. Provide implementation summary',
      ],
    };

    // Store the full architect response for display
    const architectResponse = {
      interpretation,
      architecture,
      build,
      previewHtml,
      summary,
      rawContent: content,
    };

    return {
      plan,
      files: plan.files,
      currentStep: 'architect',
      metadata: {
        ...state.metadata,
        architectResponse,
      },
    };
  } catch (error) {
    const errorMsg = error instanceof Error ? error.message : String(error);
    console.error('[ArchitectAgent] Error:', errorMsg);
    return {
      errors: [`Architecture generation failed: ${errorMsg}`],
      currentStep: 'architect',
    };
  }
}

/**
 * Extract a section from the architect response
 */
function extractSection(content: string, sectionName: string): string {
  const regex = new RegExp(`${sectionName}\\s*([\\s\\S]*?)(?=\\n[A-Z]+:|$)`, 'i');
  const match = content.match(regex);
  return match ? match[1].trim() : '';
}

/**
 * Extract files from BUILD section
 */
function extractFilesFromBuild(buildContent: string): Array<{ path: string; description: string }> {
  const files: Array<{ path: string; description: string }> = [];
  
  // Match code blocks with language tags
  const codeBlockRegex = /```(\w+)\s*(?:sections\/|assets\/|templates\/|snippets\/|config\/|locales\/)?([^\n]+)?\n([\s\S]*?)```/g;
  
  let match;
  while ((match = codeBlockRegex.exec(buildContent)) !== null) {
    const language = match[1];
    const pathHint = match[2]?.trim() || '';
    const code = match[3].trim();
    
    if (!code) continue;
    
    // Try to infer path from code block or path hint
    let filePath = '';
    let description = '';
    
    if (pathHint) {
      // Path is in the comment/first line
      filePath = pathHint.includes('/') ? pathHint : inferPath(pathHint, language);
    } else {
      // Infer from code content
      filePath = inferPathFromCode(code, language);
    }
    
    if (filePath) {
      // Extract description from code comments
      const commentMatch = code.match(/#\s*(.+?)(?:\n|$)/);
      if (commentMatch) {
        description = commentMatch[1].trim();
      }
      
      files.push({ path: filePath, description });
    }
  }
  
  // If no files found, create default structure based on interpretation
  if (files.length === 0) {
    // Try to infer from build content
    if (buildContent.includes('section') || buildContent.includes('{% schema %}')) {
      files.push({
        path: 'sections/generated-section.liquid',
        description: 'Main section file',
      });
    }
  }
  
  return files;
}

/**
 * Infer file path from hints
 */
function inferPath(hint: string, language: string): string {
  hint = hint.toLowerCase();
  
  if (hint.includes('section')) {
    return `sections/${hint.replace(/section|\.liquid/gi, '').trim() || 'component'}.liquid`;
  }
  if (hint.includes('snippet')) {
    return `snippets/${hint.replace(/snippet|\.liquid/gi, '').trim() || 'component'}.liquid`;
  }
  if (hint.includes('template')) {
    return `templates/${hint.replace(/template|\.liquid/gi, '').trim() || 'page'}.liquid`;
  }
  if (language === 'css') {
    return `assets/${hint.replace(/\.css/gi, '').trim() || 'styles'}.css`;
  }
  if (language === 'json') {
    return `config/${hint.replace(/\.json/gi, '').trim() || 'settings'}.json`;
  }
  
  return '';
}

/**
 * Infer path from code content
 */
function inferPathFromCode(code: string, language: string): string {
  if (language === 'liquid') {
    // Check for schema block (section)
    if (code.includes('{% schema %}')) {
      const schemaMatch = code.match(/"name":\s*"([^"]+)"/);
      const name = schemaMatch ? schemaMatch[1].toLowerCase().replace(/\s+/g, '-') : 'component';
      return `sections/${name}.liquid`;
    }
    // Check for include/render (snippet)
    if (code.includes('{% include') || code.includes('{% render')) {
      return 'snippets/component.liquid';
    }
    // Default to section
    return 'sections/component.liquid';
  }
  
  if (language === 'css') {
    return 'assets/component.css';
  }
  
  if (language === 'json') {
    return 'config/settings.json';
  }
  
  return '';
}

