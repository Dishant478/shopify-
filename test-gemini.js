const fs = require('fs');
require('dotenv').config();

async function testGemini() {
  console.log('Testing Gemini API with your key...');
  
  try {
    const apiKey = process.env.GEMINI_API_KEY;
    
    if (!apiKey) {
      console.error('GEMINI_API_KEY not found in environment variables');
      return;
    }
    
    console.log('API Key exists, testing connection...');
    
    const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-preview-05-20:generateContent?key=${apiKey}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        contents: [{
          parts: [{
            text: 'Say "Hello, World!"'
          }]
        }],
        generationConfig: {
          temperature: 0.7,
          maxOutputTokens: 100,
        }
      }),
    });
    
    const data = await response.json();
    console.log('Response Status:', response.status);
    console.log('Response Data:', JSON.stringify(data, null, 2));
    
    if (data.error) {
      console.error('API Error:', data.error);
    } else if (data.candidates && data.candidates.length > 0) {
      console.log('Success! API is working correctly.');
      console.log('Response:', data.candidates[0].content.parts[0].text);
    } else {
      console.log('Unexpected response structure');
    }
  } catch (error) {
    console.error('Test failed with error:', error.message);
  }
}

testGemini();