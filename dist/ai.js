"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.generateCode = generateCode;
async function generateWithGemini(prompt) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
        throw new Error('Gemini API key is not configured');
    }
    try {
        const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-preview-05-20:generateContent?key=${apiKey}`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                contents: [{
                        parts: [{
                                text: `You are a Shopify expert developer specializing in creating Liquid templates, JSON schemas, and CSS for Shopify sections. 

When given a prompt, generate complete, production-ready Shopify section code that includes:

1. **Liquid Template** (.liquid file) - The main section template with proper Liquid syntax
2. **JSON Schema** (.json file) - The section settings schema for the Shopify theme editor
3. **CSS Styles** - Clean, responsive CSS using modern practices

Guidelines:
- Use proper Liquid syntax and Shopify best practices
- Include comprehensive schema settings for customization
- Write clean, responsive CSS with mobile-first approach
- Include proper error handling and fallbacks
- Use semantic HTML structure
- Follow Shopify's accessibility guidelines
- Include comments explaining complex logic
- Make sections customizable through the theme editor

Format your response as a complete code block with clear sections separated by comments.

${prompt}`
                            }]
                    }],
                generationConfig: {
                    temperature: 0.7,
                    maxOutputTokens: 4000,
                }
            }),
        });
        const data = await response.json();
        // Check if the response is an error
        if (data.error) {
            throw new Error(`Gemini API error: ${data.error.message || 'Unknown error'}`);
        }
        // Check if the response has the expected structure
        if (!data.candidates || data.candidates.length === 0) {
            throw new Error('No response generated from Gemini API');
        }
        if (!data.candidates[0].content || !data.candidates[0].content.parts || data.candidates[0].content.parts.length === 0) {
            throw new Error('Invalid response structure from Gemini API');
        }
        return data.candidates[0].content.parts[0].text;
    }
    catch (error) {
        console.error('Error generating code with Gemini:', error);
        throw error;
    }
}
async function generateCode(prompt) {
    // Use Gemini as the only provider
    try {
        console.log('Generating code with Google Gemini...');
        return await generateWithGemini(prompt);
    }
    catch (error) {
        console.error('Error with Gemini:', error);
        throw error;
    }
}
