/**
 * LangGraph Workflow Orchestration
 * Coordinates: PlannerAgent → CodeGenAgent → PreviewAgent
 * 
 * Simplified workflow runner (sequential execution with error handling)
 */

import { WorkflowState } from '../types';
import { architectGeneration } from '../agents/architect-agent';
import { generateCode } from '../agents/codegen-agent';
import { renderPreviewStep } from '../agents/preview-agent';
import { FileStorage } from '../storage/file-storage';

/**
 * Merge partial state updates into full state
 */
function mergeState(current: WorkflowState, update: Partial<WorkflowState>): WorkflowState {
  return {
    ...current,
    ...update,
    errors: [...(current.errors || []), ...(update.errors || [])],
    metadata: {
      ...current.metadata,
      ...update.metadata,
    },
  };
}

/**
 * Run the complete workflow with all agents
 */
export async function runWorkflow(
  prompt: string,
  sessionId: string,
  storage: FileStorage,
  modelName?: string
): Promise<WorkflowState> {
  console.log(`[Workflow] Starting workflow for session: ${sessionId}`);

  // Initialize state
  let state: WorkflowState = {
    prompt,
    sessionId,
    metadata: {
      timestamp: Date.now(),
      version: 1,
    },
    errors: [],
  };

  try {
    // Step 1: Architecture Planning (using ShopForge Architect Agent)
    console.log('[Workflow] Step 1: Architecture Planning...');
    const architectResult = await architectGeneration(state, modelName);
    state = mergeState(state, architectResult);

    if (state.errors && state.errors.length > 3) {
      console.error('[Workflow] Too many errors in planning, stopping');
      return state;
    }

    // Step 2: Code Generation
    console.log('[Workflow] Step 2: Code Generation...');
    const codegenResult = await generateCode(state, storage, modelName);
    state = mergeState(state, codegenResult);

    if (state.errors && state.errors.length > 3) {
      console.error('[Workflow] Too many errors in code generation, stopping');
      return state;
    }

    // Step 3: Preview
    console.log('[Workflow] Step 3: Preview...');
    const previewResult = await renderPreviewStep(state, storage);
    state = mergeState(state, previewResult);

    console.log(`[Workflow] Completed workflow for session: ${sessionId}`);
    return state;

  } catch (error) {
    const errorMsg = error instanceof Error ? error.message : String(error);
    console.error(`[Workflow] Workflow error: ${errorMsg}`);
    
    return {
      ...state,
      errors: [...(state.errors || []), `Workflow error: ${errorMsg}`],
    };
  }
}

