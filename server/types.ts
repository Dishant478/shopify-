/**
 * Core types for the AI agent system
 */

export interface WorkflowState {
  // Input
  prompt: string;
  sessionId: string;
  
  // Planning
  plan?: Plan;
  files?: FileOperation[];
  
  // Code generation
  generatedFiles?: GeneratedFile[];
  
  // Preview
  preview?: PreviewResult;
  previewUrl?: string;
  
  // Deployment
  deploymentStatus?: DeploymentStatus;
  
  // Error handling
  errors?: string[];
  currentStep?: string;
  
  // Metadata
  metadata?: {
    timestamp: number;
    version: number;
    themeId?: number;
    shop?: string;
    architectResponse?: {
      interpretation?: string;
      architecture?: string;
      build?: string;
      previewHtml?: string;
      summary?: string;
      rawContent?: string;
    };
  };
}

export interface Plan {
  description: string;
  files: FileOperation[];
  steps: string[];
}

export interface FileOperation {
  type: 'create' | 'modify' | 'delete';
  path: string;
  description: string;
  content?: string;
}

export interface GeneratedFile {
  path: string;
  content: string;
  type: 'liquid' | 'json' | 'css' | 'js';
  version: number;
}

export interface PreviewResult {
  html: string;
  errors: string[];
  warnings: string[];
  valid: boolean;
}

export interface DeploymentStatus {
  success: boolean;
  themeId?: number;
  assetKeys?: string[];
  error?: string;
}

