/**
 * Test script for the AI Agent System
 * Run with: node test-agent-system.js
 */

require('dotenv').config({ path: '.env.local' });

async function testAgentSystem() {
  console.log('🧪 Testing AI Agent System...\n');

  // Test 1: Check API Key
  console.log('1️⃣ Checking Gemini API Key...');
  if (!process.env.GEMINI_API_KEY || process.env.GEMINI_API_KEY === 'your_gemini_api_key_here') {
    console.error('❌ GEMINI_API_KEY not set in .env.local');
    return;
  }
  console.log('✅ API Key configured\n');

  // Test 2: Test API Endpoint
  console.log('2️⃣ Testing /api/generate endpoint...');
  const testPrompt = 'Create a simple hero section with a heading and a button';
  
  try {
    const response = await fetch('http://localhost:3000/api/generate', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ prompt: testPrompt }),
    });

    if (!response.ok) {
      const error = await response.text();
      console.error(`❌ API Error: ${response.status} - ${error}`);
      return;
    }

    const result = await response.json();
    
    if (result.success) {
      console.log('✅ API call successful!');
      console.log(`📦 Session ID: ${result.sessionId}`);
      console.log(`📋 Plan: ${result.result.plan?.description || 'N/A'}`);
      console.log(`📁 Files Generated: ${result.result.files?.length || 0}`);
      console.log(`🔍 Preview URL: ${result.result.previewUrl || 'N/A'}`);
      
      if (result.result.errors && result.result.errors.length > 0) {
        console.log(`⚠️  Errors: ${result.result.errors.length}`);
        result.result.errors.forEach((err, i) => {
          console.log(`   ${i + 1}. ${err}`);
        });
      }
      
      if (result.result.warnings && result.result.warnings.length > 0) {
        console.log(`⚠️  Warnings: ${result.result.warnings.length}`);
      }
      
      console.log('\n✅ All tests passed! System is working.');
    } else {
      console.error(`❌ API returned success: false`);
      console.error(`Error: ${result.error}`);
    }
  } catch (error) {
    console.error('❌ Failed to connect to API:', error.message);
    console.log('\n💡 Make sure the Next.js server is running:');
    console.log('   npm run dev');
  }
}

// Run test
testAgentSystem().catch(console.error);

