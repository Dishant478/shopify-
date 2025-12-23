require('dotenv/config');
const { generateCode } = require('./lib/ai');

async function testAiModule() {
  try {
    console.log('Testing AI module with Gemini...');
    const result = await generateCode('Create a simple hero section with a heading and button');
    console.log('AI Response:');
    console.log(result);
  } catch (error) {
    console.error('Error testing AI module:', error.message);
    console.error('Stack trace:', error.stack);
  }
}

testAiModule();