'use client';

import { useState } from 'react';
import ShopifyThemeStructure from './ShopifyThemeStructure';

interface FileNode {
  name: string;
  path: string;
  type: 'file' | 'folder';
  children?: FileNode[];
  content?: string;
  fileType?: string;
}

interface FileExplorerProps {
  files: Array<{
    path: string;
    content: string;
    type: string;
  }>;
  onFileSelect?: (file: { path: string; content: string; type: string }) => void;
  selectedFile?: string;
}

export default function FileExplorer({ files, onFileSelect, selectedFile }: FileExplorerProps) {
  const [expandedFolders, setExpandedFolders] = useState<Set<string>>(new Set(['sections', 'assets', 'snippets', 'templates', 'config']));

  // Build file tree structure
  const buildFileTree = (): FileNode[] => {
    const tree: { [key: string]: FileNode } = {};

    files.forEach(file => {
      const parts = file.path.split('/').filter(p => p);
      let current: { [key: string]: FileNode } = tree;

      parts.forEach((part, index) => {
        const isLast = index === parts.length - 1;
        const fullPath = parts.slice(0, index + 1).join('/');

        if (!current[part]) {
          current[part] = {
            name: part,
            path: fullPath,
            type: isLast ? 'file' : 'folder',
            children: isLast ? undefined : {},
            ...(isLast && {
              content: file.content,
              fileType: file.type,
            }),
          };
        }

        if (!isLast) {
          if (!current[part].children) {
            current[part].children = {};
          }
          current = current[part].children as { [key: string]: FileNode };
        }
      });
    });

    // Convert to array and sort
    const convertToArray = (obj: { [key: string]: FileNode }): FileNode[] => {
      return Object.values(obj)
        .map(node => ({
          ...node,
          children: node.children && typeof node.children === 'object' && !Array.isArray(node.children)
            ? convertToArray(node.children as { [key: string]: FileNode })
            : undefined,
        }))
        .sort((a, b) => {
          // Folders first, then files
          if (a.type !== b.type) {
            return a.type === 'folder' ? -1 : 1;
          }
          return a.name.localeCompare(b.name);
        });
    };

    return convertToArray(tree);
  };

  const fileTree = buildFileTree();

  const toggleFolder = (path: string) => {
    setExpandedFolders(prev => {
      const next = new Set(prev);
      if (next.has(path)) {
        next.delete(path);
      } else {
        next.add(path);
      }
      return next;
    });
  };

  const getFileIcon = (node: FileNode) => {
    if (node.type === 'folder') {
      return (
        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-6l-2-2H5a2 2 0 00-2 2z" />
        </svg>
      );
    }

    const ext = node.name.split('.').pop()?.toLowerCase();
    switch (ext) {
      case 'liquid':
        return (
          <svg className="w-4 h-4 text-purple-400" fill="currentColor" viewBox="0 0 24 24">
            <path d="M12.5 2C8.46 2 5 5.46 5 9.5c0 4 3.5 7.5 7.5 7.5 1.5 0 2.9-.5 4-1.4l.5-.3.5.3c1.1.9 2.5 1.4 4 1.4 4.04 0 7.5-3.5 7.5-7.5S16.54 2 12.5 2z"/>
          </svg>
        );
      case 'css':
        return (
          <svg className="w-4 h-4 text-blue-400" fill="currentColor" viewBox="0 0 24 24">
            <path d="M5 3l-.65 3.34h13.99L20 3H5zm7.33 12.33H4.67l-.66 3.33h13.32l-.66-3.33zm-2.67-8l-.67 3.34h8.67l-.67-3.34H9.66z"/>
          </svg>
        );
      case 'json':
        return (
          <svg className="w-4 h-4 text-yellow-400" fill="currentColor" viewBox="0 0 24 24">
            <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z"/>
          </svg>
        );
      case 'js':
      case 'javascript':
        return (
          <svg className="w-4 h-4 text-yellow-400" fill="currentColor" viewBox="0 0 24 24">
            <path d="M3 3h18v18H3V3zm16 16V5H5v14h14zM7 7h2v2H7V7zm4 0h2v2h-2V7zm4 0h2v2h-2V7zm-8 4h2v2H7v-2zm4 0h2v2h-2v-2zm4 0h2v2h-2v-2z"/>
          </svg>
        );
      default:
        return (
          <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
          </svg>
        );
    }
  };

  const renderNode = (node: FileNode, level: number = 0): JSX.Element => {
    const isExpanded = expandedFolders.has(node.path);
    const isSelected = selectedFile === node.path;

    if (node.type === 'folder') {
      return (
        <div key={node.path}>
          <div
            className={`flex items-center gap-1.5 px-2 py-1.5 cursor-pointer hover:bg-gray-100 text-sm transition-colors ${
              isSelected ? 'bg-blue-50 text-blue-700' : 'text-gray-700'
            }`}
            style={{ paddingLeft: `${level * 16 + 8}px` }}
            onClick={() => toggleFolder(node.path)}
          >
            <svg
              className={`w-3 h-3 transition-transform flex-shrink-0 ${isExpanded ? 'rotate-90' : ''}`}
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
            </svg>
            <span className="flex-shrink-0">{getFileIcon(node)}</span>
            <span className="font-medium truncate">{node.name}</span>
          </div>
          {isExpanded && node.children && (
            <div>
              {node.children.map(child => renderNode(child, level + 1))}
            </div>
          )}
        </div>
      );
    }

    // Find file content from files array if not in node
    const fileData = files.find(f => f.path === node.path);

    return (
      <div
        key={node.path}
        className={`flex items-center gap-1.5 px-2 py-1.5 cursor-pointer hover:bg-gray-100 text-sm transition-colors ${
          isSelected ? 'bg-blue-50 text-blue-700 font-medium border-l-2 border-blue-600' : 'text-gray-700 hover:bg-blue-50'
        }`}
        style={{ paddingLeft: `${level * 16 + 8}px` }}
        onClick={() => {
          const content = node.content || fileData?.content || '';
          const fileType = node.fileType || fileData?.type || 'text';
          
          if (content && onFileSelect) {
            onFileSelect({
              path: node.path,
              content: content,
              type: fileType,
            });
          }
        }}
      >
        <span className="flex-shrink-0">{getFileIcon(node)}</span>
        <span className="truncate flex-1">{node.name}</span>
        {isSelected && (
          <svg className="w-3 h-3 text-blue-600 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
          </svg>
        )}
      </div>
    );
  };

  return (
    <div className="h-full flex flex-col bg-white border-r border-gray-200">
      {/* Header */}
      <div className="px-4 py-3 border-b border-gray-200 bg-white flex-shrink-0">
        <div className="flex items-center justify-between mb-2">
          <h3 className="text-sm font-semibold text-gray-900">Theme Structure</h3>
        </div>
        <input
          type="text"
          placeholder="Search files..."
          className="w-full text-xs px-2 py-1.5 border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-blue-500"
        />
      </div>

      {/* Shopify Theme Structure Info */}
      {files.length > 0 && (
        <div className="px-4 py-2 border-b border-gray-200">
          <ShopifyThemeStructure files={files} />
        </div>
      )}

      {/* File Tree */}
      <div className="flex-1 overflow-y-auto">
        {fileTree.length > 0 ? (
          <div className="py-1">
            {fileTree.map(node => renderNode(node, 0))}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center h-full text-center px-4 py-8">
            <svg className="w-12 h-12 text-gray-300 mb-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-6l-2-2H5a2 2 0 00-2 2z" />
            </svg>
            <p className="text-sm text-gray-500 mb-1">No files generated yet</p>
            <p className="text-xs text-gray-400">Generate a section to see files here</p>
          </div>
        )}
      </div>
    </div>
  );
}

