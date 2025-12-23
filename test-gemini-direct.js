async function testGeminiDirect() {
  try {
    console.log('Testing Gemini API directly...');
    
    const response = await fetch('https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-preview-05-20:generateContent?key=AIzaSyDYsv48SUBhAInLr7VfoFsUndY-SYY8-nM', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        contents: [{
          parts: [{
            text: "Hello, world!"
          }]
        }]
      }),
    });

    const data = await response.json();
    console.log('Gemini API Response:');
    console.log(JSON.stringify(data, null, 2));
  } catch (error) {
    console.error('Error testing Gemini API:', error.message);
  }
}

testGeminiDirect();