const fs = require('fs');

// Read the .env file
const envContent = fs.readFileSync('.env', 'utf8');
console.log('Env file content:');
console.log(JSON.stringify(envContent));

// Check if it contains the API key
if (envContent.includes('OPENAI_API_KEY')) {
  console.log('✅ OPENAI_API_KEY found in .env file');
  const lines = envContent.split('\n');
  const apiKeyLine = lines.find(line => line.includes('OPENAI_API_KEY='));
  if (apiKeyLine) {
    const apiKey = apiKeyLine.split('=')[1];
    console.log('API Key length:', apiKey.length);
    console.log('Starts with sk-proj-:', apiKey.startsWith('sk-proj-'));
  }
} else {
  console.log('❌ OPENAI_API_KEY not found in .env file');
}