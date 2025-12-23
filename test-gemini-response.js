require('dotenv/config');

async function testGeminiResponse() {
  try {
    console.log('Testing Gemini API response structure...');
    
    const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-preview-05-20:generateContent?key=${process.env.GEMINI_API_KEY}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        contents: [{
          parts: [{
            text: "Say hello"
          }]
        }],
        generationConfig: {
          temperature: 0.7,
          maxOutputTokens: 100,
        }
      }),
    });

    const data = await response.json();
    console.log('Gemini API Response:');
    console.log(JSON.stringify(data, null, 2));
    
    // Check the structure
    if (data.candidates && data.candidates.length > 0) {
      console.log('Candidates exist');
      if (data.candidates[0].content && data.candidates[0].content.parts && data.candidates[0].content.parts.length > 0) {
        console.log('Content parts exist');
        console.log('Text:', data.candidates[0].content.parts[0].text);
      }
    }
  } catch (error) {
    console.error('Error testing Gemini API:', error.message);
  }
}

testGeminiResponse();