'use client';

import React from 'react';

interface ShopifyThemeStructureProps {
  files: Array<{
    path: string;
    content: string;
    type: string;
  }>;
}

export default function ShopifyThemeStructure({ files }: ShopifyThemeStructureProps) {
  // Shopify theme standard folders
  const standardFolders = [
    { name: 'sections', icon: '📄', description: 'Section files (.liquid)', required: false },
    { name: 'snippets', icon: '🧩', description: 'Reusable snippets (.liquid)', required: false },
    { name: 'templates', icon: '📑', description: 'Page templates (.liquid)', required: false },
    { name: 'assets', icon: '🎨', description: 'CSS, JS, images (.css, .js, .png)', required: false },
    { name: 'config', icon: '⚙️', description: 'Theme settings (settings_schema.json)', required: false },
    { name: 'locales', icon: '🌐', description: 'Translation files (.json)', required: false },
  ];

  // Analyze which folders have files
  const foldersWithFiles = standardFolders.map(folder => {
    const folderFiles = files.filter(f => f.path.startsWith(folder.name + '/'));
    return {
      ...folder,
      hasFiles: folderFiles.length > 0,
      files: folderFiles,
    };
  });

  // Check if structure is complete for a section
  const hasSectionFiles = files.some(f => f.path.startsWith('sections/'));
  const hasAssetFiles = files.some(f => f.path.startsWith('assets/') && f.path.endsWith('.css'));
  const isCompleteSection = hasSectionFiles && hasAssetFiles;

  return (
    <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-4">
      <div className="flex items-start gap-3">
        <div className="flex-shrink-0">
          <svg className="w-5 h-5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
          </svg>
        </div>
        <div className="flex-1">
          <h3 className="text-sm font-semibold text-blue-900 mb-2">Shopify Theme Structure</h3>
          
          {/* Structure Status */}
          {isCompleteSection ? (
            <div className="flex items-center gap-2 mb-3">
              <svg className="w-4 h-4 text-green-600" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
              </svg>
              <span className="text-xs text-green-700 font-medium">Complete section structure</span>
            </div>
          ) : (
            <div className="flex items-center gap-2 mb-3">
              <svg className="w-4 h-4 text-yellow-600" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
              </svg>
              <span className="text-xs text-yellow-700 font-medium">Missing required files for section</span>
            </div>
          )}

          {/* Folder Structure */}
          <div className="space-y-1.5">
            {foldersWithFiles.map((folder) => (
              <div
                key={folder.name}
                className={`text-xs p-2 rounded ${
                  folder.hasFiles
                    ? 'bg-white border border-blue-200'
                    : 'bg-gray-50 border border-gray-200 opacity-60'
                }`}
              >
                <div className="flex items-center gap-2">
                  <span>{folder.icon}</span>
                  <span className="font-medium text-gray-900">{folder.name}/</span>
                  {folder.hasFiles && (
                    <span className="text-green-600 font-medium">
                      ({folder.files.length} file{folder.files.length > 1 ? 's' : ''})
                    </span>
                  )}
                </div>
                <div className="text-gray-600 ml-6 mt-0.5">{folder.description}</div>
                {folder.hasFiles && (
                  <div className="ml-6 mt-1 space-y-0.5">
                    {folder.files.map((file, idx) => (
                      <div key={idx} className="text-gray-700 font-mono text-xs">
                        └─ {file.path.split('/').pop()}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>

          {/* Requirements for Section */}
          {hasSectionFiles && (
            <div className="mt-3 pt-3 border-t border-blue-200">
              <p className="text-xs font-medium text-blue-900 mb-1">Required for a complete section:</p>
              <ul className="text-xs text-blue-700 space-y-0.5 ml-4">
                <li className={hasSectionFiles ? 'line-through text-gray-500' : ''}>
                  ✓ sections/[name].liquid (with {'{% schema %}'})
                </li>
                <li className={hasAssetFiles ? 'line-through text-gray-500' : ''}>
                  ✓ assets/[name].css (styles)
                </li>
              </ul>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

