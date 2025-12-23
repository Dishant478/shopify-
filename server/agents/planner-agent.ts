/**
 * PlannerAgent: Analyzes user request and creates a plan
 */

import { callLLM } from './base-agent';
import { WorkflowState, Plan, FileOperation } from '../types';

const PLANNER_SYSTEM_PROMPT = `You are a Shopify development planning expert. Your job is to analyze user requests and create a detailed plan for generating Shopify theme files.

When given a request, you must:
1. Identify what type of Shopify component is needed (section, snippet, template, etc.)
2. List all files that need to be created or modified
3. Describe the structure and purpose of each file
4. Provide step-by-step instructions

Output your response as JSON with this structure:
{
  "description": "Brief description of what will be created",
  "files": [
    {
      "type": "create" | "modify" | "delete",
      "path": "sections/hero.liquid",
      "description": "Main hero section with image and text"
    }
  ],
  "steps": [
    "Step 1: Create section file",
    "Step 2: Add schema",
    ...
  ]
}

Be specific about file paths following Shopify conventions:
- Sections: sections/{name}.liquid
- Snippets: snippets/{name}.liquid
- Templates: templates/{template}.liquid
- Assets: assets/{name}.css or assets/{name}.js
- Config: config/settings_schema.json (if needed)
`;

export async function planGeneration(state: WorkflowState, modelName?: string): Promise<Partial<WorkflowState>> {
  try {
    const content = await callLLM(PLANNER_SYSTEM_PROMPT, state.prompt, modelName);

    // Parse JSON response
    let planData: any;
    try {
      // Extract JSON from markdown code blocks if present
      const jsonMatch = content.match(/```json\s*([\s\S]*?)\s*```/) || 
                       content.match(/```\s*([\s\S]*?)\s*```/);
      const jsonText = jsonMatch ? jsonMatch[1] : content;
      planData = JSON.parse(jsonText);
    } catch (parseError) {
      // Fallback: try to extract JSON from response
      const jsonMatch = content.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        planData = JSON.parse(jsonMatch[0]);
      } else {
        throw new Error('Failed to parse plan JSON from LLM response');
      }
    }

    // Validate and structure plan
    const plan: Plan = {
      description: planData.description || 'Shopify component generation',
      files: (planData.files || []).map((f: any) => ({
        type: f.type || 'create',
        path: f.path,
        description: f.description || '',
      })) as FileOperation[],
      steps: planData.steps || [],
    };

    return {
      plan,
      files: plan.files,
      currentStep: 'planning',
    };
  } catch (error) {
    const errorMsg = error instanceof Error ? error.message : String(error);
    console.error('[PlannerAgent] Error:', errorMsg);
    console.error('[PlannerAgent] Full error:', error);
    return {
      errors: [`Planning failed: ${errorMsg}`],
      currentStep: 'planning',
    };
  }
}

