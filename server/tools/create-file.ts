/**
 * Tool: create_file
 * Creates or modifies files in the storage system
 */

import { FileStorage } from '../storage/file-storage';
import { GeneratedFile } from '../types';

export interface CreateFileParams {
  path: string;
  content: string;
  sessionId: string;
  storage: FileStorage;
}

export async function createFile(params: CreateFileParams): Promise<GeneratedFile> {
  const { path, content, sessionId, storage } = params;

  // Validate path
  if (!path || path.trim() === '') {
    throw new Error('File path is required');
  }

  // Validate content
  if (content === undefined || content === null) {
    throw new Error('File content is required');
  }

  // Determine file type
  const extension = path.split('.').pop()?.toLowerCase() || '';
  let type: 'liquid' | 'json' | 'css' | 'js' = 'liquid';
  
  if (extension === 'liquid') type = 'liquid';
  else if (extension === 'json') type = 'json';
  else if (extension === 'css') type = 'css';
  else if (extension === 'js') type = 'js';

  // Get current version
  const version = await storage.getLatestVersion(sessionId) + 1;

  // Read existing files for this session
  const existingFiles: Record<string, string> = {};
  const fileList = await storage.listFiles(sessionId);
  for (const filePath of fileList) {
    const fileContent = await storage.readFile(sessionId, filePath);
    if (fileContent) {
      existingFiles[filePath] = fileContent;
    }
  }

  // Add/update the new file
  existingFiles[path] = content;

  // Save all files
  await storage.saveFiles(sessionId, existingFiles, {
    prompt: '', // Will be set by workflow
    plan: '',
  });

  return {
    path,
    content,
    type,
    version,
  };
}

