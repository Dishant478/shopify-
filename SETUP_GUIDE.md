# 🤖 AI Agent Setup Guide for ShopForge AI SaaS

This guide will help you set up your AI agent (Google Gemini) and Shopify integration for your SaaS application.

## 📋 Prerequisites

- Node.js 18+ installed
- A Google account (for Gemini API)
- A Shopify Partners account (for Shopify app setup)

---

## 🔑 Step 1: Set Up Google Gemini AI Agent

Your AI agent uses **Google Gemini 1.5 Flash** to generate Shopify theme code.

### 1.1 Get Your Gemini API Key

1. **Visit Google AI Studio**
   - Go to: https://aistudio.google.com/apikey
   - Sign in with your Google account

2. **Create a New API Key**
   - Click "Create API Key" or "Get API Key"
   - Select or create a Google Cloud project
   - Copy the generated API key (starts with `AIza...`)

3. **Enable Gemini API** (if needed)
   - Go to: https://console.cloud.google.com/apis/library
   - Search for "Generative Language API"
   - Click "Enable" if not already enabled

### 1.2 Configure Gemini in Your App

The AI agent is configured in `lib/ai.ts`. Current settings:
- **Model**: `gemini-1.5-flash` (fast and efficient)
- **Temperature**: 0.7 (balanced creativity)
- **Max Tokens**: 8192 (allows longer responses)

---

## 🛍️ Step 2: Set Up Shopify Integration

To allow users to connect their Shopify stores, you need to create a Shopify app.

### 2.1 Create a Shopify Partner Account

1. **Sign up for Shopify Partners**
   - Go to: https://partners.shopify.com/
   - Click "Sign up" or "Join now"
   - Complete the registration

2. **Create a New App**
   - Go to your Partners Dashboard
   - Click "Apps" → "Create app"
   - Choose "Create app manually"
   - Give your app a name (e.g., "ShopForge AI")

### 2.2 Configure App Settings

1. **App Setup**
   - **App Name**: ShopForge AI (or your preferred name)
   - **App URL**: Your deployment URL (e.g., `https://your-app.vercel.app`)
   - **Allowed redirection URL(s)**: 
     - Development: `http://localhost:3000/api/shopify/callback`
     - Production: `https://your-app.vercel.app/api/shopify/callback`

2. **Configure Scopes** (API Permissions)
   - Go to "Configuration" → "Scopes"
   - Add the following scopes:
     - ✅ `read_themes` - Read theme files
     - ✅ `write_themes` - Write/modify theme files

3. **Get Your Credentials**
   - Go to "Overview" tab
   - Copy your **Client ID** (also called API Key)
   - Click "Show" to reveal your **Client Secret**

### 2.3 Install and Test

1. **Install the app to your test store**
   - Click "Install app" on your app page
   - Select a development store
   - Authorize the app

2. **Test the connection**
   - Your app should redirect successfully
   - Check that themes are accessible

---

## ⚙️ Step 3: Configure Environment Variables

Create a `.env.local` file in your project root with the following:

```env
# Google Gemini AI API Key
GEMINI_API_KEY=your_gemini_api_key_here

# Shopify App Credentials
SHOPIFY_PUBLIC_APP_CLIENT_ID=your_shopify_client_id_here
SHOPIFY_PUBLIC_APP_CLIENT_SECRET=your_shopify_client_secret_here

# Application Host (for OAuth callbacks)
HOST=http://localhost:3000
```

### For Production (Vercel):

```env
GEMINI_API_KEY=your_gemini_api_key_here
SHOPIFY_PUBLIC_APP_CLIENT_ID=your_shopify_client_id_here
SHOPIFY_PUBLIC_APP_CLIENT_SECRET=your_shopify_client_secret_here
HOST=https://your-app.vercel.app
```

**Important**: 
- Never commit `.env.local` to Git
- Add `.env.local` to your `.gitignore`
- Set environment variables in Vercel dashboard for production

---

## 🚀 Step 4: Test Your Setup

### 4.1 Test the AI Agent

1. **Start the development server**
   ```bash
   npm run dev
   ```

2. **Test AI generation**
   - Open http://localhost:3000
   - Enter a prompt like: "Create a hero section with image and CTA button"
   - Click "Generate Theme"
   - Verify you get code output

### 4.2 Test Shopify Connection

1. **Connect a test store**
   - Click "Connect Shopify Store"
   - Enter your test store URL (e.g., `your-test-store`)
   - Authorize the app
   - Verify themes are listed

2. **Test theme upload**
   - Generate a section
   - Select a theme
   - Upload to Shopify
   - Verify the section appears in your theme editor

---

## 🔧 Step 5: Customize Your AI Agent (Optional)

You can enhance your AI agent by modifying `lib/ai.ts`:

### 5.1 Change the AI Model

```typescript
// For faster responses (current)
const model = 'gemini-1.5-flash';

// For more accurate responses (slower)
const model = 'gemini-1.5-pro';

// For latest features (preview)
const model = 'gemini-2.0-flash-exp';
```

### 5.2 Adjust Response Length

```typescript
generationConfig: {
  temperature: 0.7,        // 0.0-1.0 (creativity level)
  maxOutputTokens: 8192,    // Maximum response length
}
```

### 5.3 Enhance the System Prompt

Modify the prompt in `lib/ai.ts` to customize the AI's behavior:
- Add specific Shopify guidelines
- Include your brand voice
- Add custom instructions

---

## 📊 Step 6: Monitor Usage

### Gemini API Usage

1. **Check API usage**
   - Visit: https://aistudio.google.com/app/apikey
   - View usage statistics and quotas

2. **Set up billing** (if needed)
   - Google Cloud Console
   - Enable billing for higher quotas

### Shopify App Usage

1. **Monitor installations**
   - Shopify Partners Dashboard
   - View app analytics

2. **Track API calls**
   - Check Shopify API rate limits
   - Monitor for errors

---

## 🐛 Troubleshooting

### AI Agent Issues

**Problem**: "Gemini API key is not configured"
- ✅ Check `.env.local` exists
- ✅ Verify `GEMINI_API_KEY` is set correctly
- ✅ Restart the dev server after adding env vars

**Problem**: "No parts in content from Gemini API"
- ✅ The model might be hitting token limits
- ✅ Try simplifying your prompt
- ✅ Check API quota limits

**Problem**: Rate limit errors
- ✅ Gemini has usage quotas
- ✅ Wait or upgrade your plan

### Shopify Integration Issues

**Problem**: OAuth redirect fails
- ✅ Verify `HOST` matches your actual URL
- ✅ Check redirect URL in Shopify app settings
- ✅ Ensure scopes are correct

**Problem**: "No access token"
- ✅ Complete the OAuth flow
- ✅ Check session storage
- ✅ Verify app credentials

---

## 🎯 Next Steps

Once your AI agent is set up:

1. **Deploy to Production**
   - Push to GitHub
   - Deploy on Vercel
   - Update Shopify app redirect URLs

2. **Add Features**
   - Multi-language support
   - Custom templates
   - Code validation
   - Preview functionality

3. **Scale**
   - Add user authentication
   - Implement usage tracking
   - Add subscription tiers
   - Monitor performance

---

## 📚 Additional Resources

- [Google Gemini API Docs](https://ai.google.dev/docs)
- [Shopify App Development](https://shopify.dev/docs/apps)
- [Next.js Documentation](https://nextjs.org/docs)
- [Vercel Deployment Guide](https://vercel.com/docs)

---

**Need Help?** Check the main README.md or open an issue on GitHub.

