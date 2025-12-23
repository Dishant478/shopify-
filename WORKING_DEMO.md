# 🚀 Working Demo Guide

Your AI Agent System is now configured and ready to use!

## ✅ Setup Complete

- ✅ Gemini API Key configured
- ✅ All dependencies installed
- ✅ Agent system implemented
- ✅ API endpoints ready

## 🏃 Quick Start

### 1. Start the Development Server

```bash
npm run dev
```

The server will start at `http://localhost:3000`

### 2. Test the System

**Option A: Use the Test Script**
```bash
node test-agent-system.js
```

**Option B: Use cURL**
```bash
curl -X POST http://localhost:3000/api/generate \
  -H "Content-Type: application/json" \
  -d '{"prompt": "Create a hero section with image left, text right"}'
```

**Option C: Use the Frontend**
1. Open `http://localhost:3000` in your browser
2. Enter a prompt like: "Create a hero section with image and CTA button"
3. Click "Generate Theme"

### 3. Example API Calls

#### Generate Code
```bash
POST /api/generate
{
  "prompt": "Create a Shopify section with image left, text right"
}
```

**Response:**
```json
{
  "success": true,
  "sessionId": "550e8400-e29b-41d4-a716-446655440000",
  "result": {
    "plan": {
      "description": "Hero section with image on left and text on right",
      "files": [...],
      "steps": [...]
    },
    "files": [
      {
        "path": "sections/image-text.liquid",
        "content": "...",
        "type": "liquid",
        "version": 1
      }
    ],
    "previewUrl": "/api/preview?sessionId=...",
    "preview": {
      "html": "<!DOCTYPE html>...",
      "valid": true
    }
  }
}
```

#### View Preview
```bash
GET /api/preview?sessionId={sessionId}
```

#### Publish to Shopify
```bash
POST /api/publish
{
  "sessionId": "...",
  "themeId": 123456789,
  "shop": "my-store"
}
```

## 📝 Example Prompts to Try

1. **Simple Section**
   ```
   Create a hero section with heading, description, and CTA button
   ```

2. **Image + Text Layout**
   ```
   Create a Shopify section with image left, text right
   ```

3. **Product Feature**
   ```
   Create a product features section with 3 columns and icons
   ```

4. **Testimonial Section**
   ```
   Create a testimonials section with customer reviews
   ```

5. **FAQ Section**
   ```
   Create an FAQ accordion section
   ```

## 🔍 Monitoring

Check the console output for:
- `[Workflow] Starting workflow...`
- `[Workflow] Step 1: Planning...`
- `[Workflow] Step 2: Code Generation...`
- `[Workflow] Step 3: Preview...`
- `[Workflow] Completed workflow...`

## 📂 Generated Files

Files are stored in `./storage/sessions/{sessionId}/`:
- `sections/*.liquid` - Section templates
- `assets/*.css` - Stylesheets
- `snippets/*.liquid` - Reusable snippets

## 🛠️ Troubleshooting

### API Key Error
- Verify `.env.local` exists and contains `GEMINI_API_KEY`
- Restart the dev server after adding env vars

### Server Not Starting
```bash
npm install
npm run dev
```

### Preview Not Working
- Check that LiquidJS is installed
- Verify files were generated successfully
- Check browser console for errors

### Deployment Issues
- Ensure Shopify store is connected
- Verify theme ID is correct
- Check Shopify API credentials

## 🎯 Next Steps

1. **Customize Agents**: Modify prompts in `server/agents/`
2. **Add Features**: Extend tools in `server/tools/`
3. **Improve UI**: Update frontend components
4. **Add Validation**: Enhance linting rules
5. **Deploy**: Push to production

## 📚 Documentation

- `ARCHITECTURE.md` - System design
- `EXAMPLE_FLOW.md` - Complete flow example
- `AGENT_SYSTEM_SUMMARY.md` - Implementation details
- `server/README.md` - Component docs

---

**Your system is ready! Start the server and try generating some code! 🚀**

