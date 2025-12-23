require('dotenv/config');

async function testApi() {
  try {
    console.log('Testing Gemini through API...');
    
    const response = await fetch('http://localhost:3003/api/generate', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        prompt: 'Create a hero section with a background image, heading, and CTA button'
      }),
    });

    const data = await response.json();
    console.log('API Response:');
    console.log(JSON.stringify(data, null, 2));
  } catch (error) {
    console.error('Error testing API:', error.message);
  }
}

testApi();