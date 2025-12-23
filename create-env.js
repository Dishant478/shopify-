const fs = require('fs');

// Write the .env file with UTF-8 encoding
const envContent = 'GEMINI_API_KEY=your_gemini_api_key_here';

fs.writeFileSync('.env', envContent, 'utf8');

console.log('✅ .env file created successfully');