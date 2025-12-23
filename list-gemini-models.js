async function listGeminiModels() {
  try {
    console.log('Listing available Gemini models...');
    
    const response = await fetch('https://generativelanguage.googleapis.com/v1beta/models?key=AIzaSyDYsv48SUBhAInLr7VfoFsUndY-SYY8-nM');
    
    const data = await response.json();
    console.log('Available Models:');
    console.log(JSON.stringify(data, null, 2));
  } catch (error) {
    console.error('Error listing models:', error.message);
  }
}

listGeminiModels();