require('dotenv/config');

async function testErrorResponse() {
  try {
    console.log('Testing Gemini API error response...');
    
    const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-preview-05-20:generateContent?key=invalid-key`, {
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

    console.log('Response status:', response.status);
    const data = await response.json();
    console.log('Error Response:');
    console.log(JSON.stringify(data, null, 2));
  } catch (error) {
    console.error('Network error:', error.message);
  }
}

testErrorResponse();