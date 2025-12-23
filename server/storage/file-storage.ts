/**
 * Git-style file storage with versioning
 */

import fs from 'fs/promises';
import path from 'path';

export interface FileVersion {
  version: number;
  timestamp: number;
  files: Record<string, string>;
  metadata: {
    sessionId: string;
    prompt: string;
    plan?: string;
  };
}

export class FileStorage {
  private baseDir: string;

  constructor(baseDir: string = './storage') {
    this.baseDir = baseDir;
  }

  /**
   * Initialize storage directory
   */
  async initialize(): Promise<void> {
    try {
      await fs.mkdir(this.baseDir, { recursive: true });
      await fs.mkdir(path.join(this.baseDir, 'sessions'), { recursive: true });
      await fs.mkdir(path.join(this.baseDir, 'versions'), { recursive: true });
    } catch (error) {
      console.error('Failed to initialize storage:', error);
      throw error;
    }
  }

  /**
   * Save files for a session
   */
  async saveFiles(sessionId: string, files: Record<string, string>, metadata: any): Promise<number> {
    const sessionDir = path.join(this.baseDir, 'sessions', sessionId);
    await fs.mkdir(sessionDir, { recursive: true });

    // Get current version
    const version = await this.getLatestVersion(sessionId) + 1;

    // Save files
    for (const [filePath, content] of Object.entries(files)) {
      const fullPath = path.join(sessionDir, filePath);
      const dir = path.dirname(fullPath);
      await fs.mkdir(dir, { recursive: true });
      await fs.writeFile(fullPath, content, 'utf-8');
    }

    // Save version metadata
    const versionData: FileVersion = {
      version,
      timestamp: Date.now(),
      files,
      metadata: {
        sessionId,
        prompt: metadata.prompt || '',
        plan: metadata.plan,
      },
    };

    const versionPath = path.join(this.baseDir, 'versions', `${sessionId}-${version}.json`);
    await fs.writeFile(versionPath, JSON.stringify(versionData, null, 2), 'utf-8');

    return version;
  }

  /**
   * Get latest version number for a session
   */
  async getLatestVersion(sessionId: string): Promise<number> {
    try {
      const sessionDir = path.join(this.baseDir, 'sessions', sessionId);
      const files = await fs.readdir(sessionDir);
      return files.length > 0 ? files.length : 0;
    } catch {
      return 0;
    }
  }

  /**
   * Get files for a specific version
   */
  async getVersion(sessionId: string, version: number): Promise<FileVersion | null> {
    try {
      const versionPath = path.join(this.baseDir, 'versions', `${sessionId}-${version}.json`);
      const content = await fs.readFile(versionPath, 'utf-8');
      return JSON.parse(content);
    } catch {
      return null;
    }
  }

  /**
   * Get all versions for a session
   */
  async getVersions(sessionId: string): Promise<FileVersion[]> {
    try {
      const versionsDir = path.join(this.baseDir, 'versions');
      const files = await fs.readdir(versionsDir);
      const sessionVersions = files
        .filter(f => f.startsWith(`${sessionId}-`))
        .map(f => parseInt(f.replace(`${sessionId}-`, '').replace('.json', '')))
        .sort((a, b) => b - a);

      const versions: FileVersion[] = [];
      for (const version of sessionVersions) {
        const versionData = await this.getVersion(sessionId, version);
        if (versionData) versions.push(versionData);
      }
      return versions;
    } catch {
      return [];
    }
  }

  /**
   * Rollback to a specific version
   */
  async rollback(sessionId: string, targetVersion: number): Promise<void> {
    const versionData = await this.getVersion(sessionId, targetVersion);
    if (!versionData) {
      throw new Error(`Version ${targetVersion} not found`);
    }

    // Save as new version
    await this.saveFiles(sessionId, versionData.files, versionData.metadata);
  }

  /**
   * Read a file from storage
   */
  async readFile(sessionId: string, filePath: string): Promise<string | null> {
    try {
      const fullPath = path.join(this.baseDir, 'sessions', sessionId, filePath);
      return await fs.readFile(fullPath, 'utf-8');
    } catch {
      return null;
    }
  }

  /**
   * List all files in a session
   */
  async listFiles(sessionId: string): Promise<string[]> {
    try {
      const sessionDir = path.join(this.baseDir, 'sessions', sessionId);
      const files: string[] = [];
      
      async function walk(dir: string, baseDir: string) {
        const entries = await fs.readdir(dir, { withFileTypes: true });
        for (const entry of entries) {
          const fullPath = path.join(dir, entry.name);
          const relativePath = path.relative(baseDir, fullPath);
          if (entry.isDirectory()) {
            await walk(fullPath, baseDir);
          } else {
            files.push(relativePath);
          }
        }
      }

      await walk(sessionDir, sessionDir);
      return files;
    } catch {
      return [];
    }
  }
}

