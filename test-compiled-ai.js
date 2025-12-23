require('dotenv/config');
const { generateCode } = require('./dist/ai');

async function testAiModule() {
  try {
    console.log('Testing AI module with Gemini...');
    const result = await generateCode('Say hello');
    console.log('AI Response:');
    console.log(result);
  } catch (error) {
    console.error('Error testing AI module:', error.message);
    console.error('Stack trace:', error.stack);
  }
}

testAiModule();