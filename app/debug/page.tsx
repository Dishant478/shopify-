'use client';

import { useEffect, useState } from 'react';

export default function DebugPage() {
  const [envStatus, setEnvStatus] = useState(null);
  
  useEffect(() => {
    fetch('/api/test')
      .then(res => res.json())
      .then(data => setEnvStatus(data));
  }, []);

  return (
    <div className="min-h-screen bg-gray-100 flex items-center justify-center">
      <div className="bg-white p-8 rounded-lg shadow-lg max-w-2xl w-full">
        <h1 className="text-2xl font-bold mb-4">Environment Variable Debug</h1>
        {envStatus ? (
          <div className="space-y-2">
            <p><strong>Has API Key:</strong> {envStatus.hasApiKey ? 'Yes' : 'No'}</p>
            <p><strong>Key Length:</strong> {envStatus.keyLength}</p>
            <p><strong>Starts With:</strong> {envStatus.startsWith}</p>
            <p><strong>Correct Format:</strong> {envStatus.isCorrectFormat ? 'Yes' : 'No'}</p>
            <p><strong>All Env Keys:</strong> {JSON.stringify(envStatus.allEnvKeys)}</p>
          </div>
        ) : (
          <p>Loading...</p>
        )}
      </div>
    </div>
  );
}