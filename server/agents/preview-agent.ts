/**
 * PreviewAgent: Renders preview and validates output
 * Uses PREVIEW_HTML from architect if available, otherwise renders from files
 */

import { WorkflowState } from '../types';
import { renderPreview } from '../tools/render-preview';
import { FileStorage } from '../storage/file-storage';

export async function renderPreviewStep(
  state: WorkflowState,
  storage: FileStorage
): Promise<Partial<WorkflowState>> {
  try {
    // Check if we have PREVIEW_HTML from architect agent
    const architectResponse = state.metadata?.architectResponse;
    
    if (architectResponse?.previewHtml) {
      // Use the standalone HTML preview from architect
      console.log('[PreviewAgent] Using PREVIEW_HTML from architect');
      
      // Clean the HTML (remove any markdown formatting)
      let html = architectResponse.previewHtml.trim();
      
      // Remove markdown code block markers if present
      html = html.replace(/^```html\s*/i, '').replace(/```\s*$/, '').trim();
      
      // Validate it's proper HTML
      if (!html.includes('<!DOCTYPE') && !html.includes('<html')) {
        // Wrap in HTML structure if needed
        html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Preview</title>
</head>
<body>
${html}
</body>
</html>`;
      }

      const previewResult = {
        html,
        errors: [],
        warnings: [],
        valid: true,
      };

      // Generate preview URL
      const previewUrl = `/api/preview?sessionId=${state.sessionId}&timestamp=${Date.now()}`;

      return {
        preview: previewResult,
        previewUrl,
        currentStep: 'preview',
        errors: state.errors,
      };
    }

    // Fallback: Render from generated files
    if (!state.generatedFiles || state.generatedFiles.length === 0) {
      return {
        errors: ['No generated files to preview'],
        currentStep: 'preview',
      };
    }

    // Find main section file
    const mainSection = state.generatedFiles.find(
      f => f.path.includes('sections/') && f.type === 'liquid'
    );

    const previewResult = await renderPreview({
      sessionId: state.sessionId,
      storage,
      mainFile: mainSection?.path,
    });

    // Generate preview URL
    const previewUrl = `/api/preview?sessionId=${state.sessionId}&timestamp=${Date.now()}`;

    return {
      preview: previewResult,
      previewUrl,
      currentStep: 'preview',
      errors: previewResult.valid ? state.errors : [...(state.errors || []), ...previewResult.errors],
    };
  } catch (error) {
    const errorMsg = error instanceof Error ? error.message : String(error);
    return {
      errors: [`Preview failed: ${errorMsg}`],
      currentStep: 'preview',
    };
  }
}

