const { generateCode } = require('./dist/ai');

async function testDetailedApi() {
  try {
    console.log('Testing generateCode function directly...');
    const result = await generateCode('Say hello');
    console.log('Success! Result:');
    console.log(result);
  } catch (error) {
    console.error('Error in generateCode:');
    console.error(error);
    console.error('Error stack:', error.stack);
  }
}

testDetailedApi();