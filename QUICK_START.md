# 🚀 Quick Start Guide

Your AI Agent System is **ready to use** with the Gemini API key configured!

## ⚡ Start Now

### 1. Start the Server

```bash
npm run dev
```

Server will run at: `http://localhost:3000`

### 2. Test It Out

**Option 1: Use the Web Interface**
1. Open `http://localhost:3000` in your browser
2. Enter a prompt like: **"Create a hero section with image left, text right"**
3. Click "Generate Theme"
4. See the generated code and preview!

**Option 2: Use the Test Script**
```bash
node test-agent-system.js
```

**Option 3: Use cURL**
```bash
curl -X POST http://localhost:3000/api/generate \
  -H "Content-Type: application/json" \
  -d '{"prompt": "Create a hero section with heading and button"}'
```

## 📋 What You'll Get

When you generate code, you'll receive:

1. **Plan** - What files will be created
2. **Generated Files** - Complete Liquid, CSS, and JSON code
3. **Preview URL** - Live preview of the rendered section
4. **Files Stored** - All files saved with version control

## 🎯 Example Prompts

Try these prompts:

- "Create a hero section with image left, text right"
- "Create a product features section with 3 columns"
- "Create a testimonials section with customer reviews"
- "Create an FAQ accordion section"
- "Create a newsletter signup section with form"

## 📂 Where Files Are Stored

Generated files are saved in:
```
./storage/sessions/{sessionId}/
  ├── sections/
  │   └── your-section.liquid
  ├── assets/
  │   └── your-section.css
  └── snippets/ (if any)
```

## 🔍 View Preview

After generation, use the preview URL:
```
GET /api/preview?sessionId={your-session-id}
```

Or click the preview button in the UI.

## 🚀 Deploy to Shopify

Once you're happy with the preview:

```bash
POST /api/publish
{
  "sessionId": "...",
  "themeId": 123456789,
  "shop": "your-store"
}
```

## ✅ System Status

- ✅ Gemini API Key configured
- ✅ All dependencies installed
- ✅ Agent system ready
- ✅ API endpoints working
- ✅ Preview engine ready
- ✅ Storage system initialized

## 🐛 Troubleshooting

**Server won't start?**
- Make sure port 3000 is available
- Check `npm install` completed successfully

**API Key error?**
- Verify `.env.local` exists with `GEMINI_API_KEY`
- Restart server after adding env vars

**No preview?**
- Check that files were generated
- Verify session ID is correct
- Look at browser console for errors

## 📚 More Info

- `WORKING_DEMO.md` - Detailed usage guide
- `ARCHITECTURE.md` - System design
- `EXAMPLE_FLOW.md` - Complete flow example

---

**Ready! Start the server and generate your first Shopify section! 🎉**

