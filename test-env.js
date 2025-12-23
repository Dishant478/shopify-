// Simple test script to check if environment variables are loaded
console.log('OPENAI_API_KEY exists:', !!process.env.OPENAI_API_KEY);
console.log('OPENAI_API_KEY length:', process.env.OPENAI_API_KEY?.length || 0);
console.log('OPENAI_API_KEY starts with sk-proj-:', process.env.OPENAI_API_KEY?.startsWith('sk-proj-') || false);