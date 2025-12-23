'use client';

import { useState } from 'react';

interface ThemePreviewProps {
  generatedCode: string;
  onApprove: () => void;
  onReject: () => void;
  isLoading: boolean;
}

export default function ThemePreview({ generatedCode, onApprove, onReject, isLoading }: ThemePreviewProps) {
  const [activeTab, setActiveTab] = useState<'preview' | 'code'>('preview');

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-xl w-full max-w-6xl max-h-[90vh] flex flex-col">
        {/* Header */}
        <div className="border-b border-gray-200 p-4 flex items-center justify-between">
          <div className="flex items-center">
            <div className="flex space-x-2 mr-4">
              <div className="w-3 h-3 rounded-full bg-red-500"></div>
              <div className="w-3 h-3 rounded-full bg-yellow-500"></div>
              <div className="w-3 h-3 rounded-full bg-green-500"></div>
            </div>
            <h3 className="text-lg font-medium">Theme Preview</h3>
          </div>
          <div className="flex space-x-2">
            <button
              className={`px-4 py-2 rounded-t-lg ${
                activeTab === 'preview' ? 'bg-blue-100 text-blue-700' : 'text-gray-600'
              }`}
              onClick={() => setActiveTab('preview')}
            >
              Preview
            </button>
            <button
              className={`px-4 py-2 rounded-t-lg ${
                activeTab === 'code' ? 'bg-blue-100 text-blue-700' : 'text-gray-600'
              }`}
              onClick={() => setActiveTab('code')}
            >
              Code
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-auto">
          {activeTab === 'preview' ? (
            <div className="h-full">
              <iframe
                srcDoc={generatedCode}
                className="w-full h-full border-0"
                title="Theme Preview"
                sandbox="allow-same-origin allow-scripts"
              />
            </div>
          ) : (
            <div className="bg-gray-900 text-gray-200 p-4 h-full overflow-auto">
              <pre className="whitespace-pre-wrap">{generatedCode}</pre>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="border-t border-gray-200 p-4 flex justify-end space-x-3">
          <button
            onClick={onReject}
            className="px-4 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-100 transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={onApprove}
            disabled={isLoading}
            className={`px-4 py-2 rounded-md text-white ${
              isLoading ? 'bg-blue-400 cursor-not-allowed' : 'bg-blue-600 hover:bg-blue-700'
            } transition-colors flex items-center`}
          >
            {isLoading ? (
              <>
                <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                Uploading...
              </>
            ) : (
              'Upload to Shopify'
            )}
          </button>
        </div>
      </div>
    </div>
  );
}