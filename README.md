# ShopForge AI

🚀 **Generate Shopify sections with AI** – Create Liquid templates, JSON schemas, and CSS with simple text prompts.

![ShopForge AI](https://img.shields.io/badge/Next.js-14-black?style=for-the-badge&logo=next.js)
![TypeScript](https://img.shields.io/badge/TypeScript-5-blue?style=for-the-badge&logo=typescript)
![TailwindCSS](https://img.shields.io/badge/TailwindCSS-3-38B2AC?style=for-the-badge&logo=tailwind-css)

## ✨ Features

- **AI-Powered Generation**: Uses Google Gemini for intelligent code generation
- **Complete Shopify Sections**: Generates Liquid templates, JSON schemas, and CSS
- **Responsive Design**: Mobile-first approach with modern CSS
- **Copy & Download**: Easy code export functionality
- **Shopify Integration**: Upload generated sections directly to your Shopify store
- **One-Click OAuth**: Simple Shopify authentication with OAuth flow
- **No API Key Required**: Users don't need to create their own Shopify app
- **Production Ready**: Built with Next.js 14, TypeScript, and TailwindCSS
- **Free Deployment**: Ready for Vercel deployment

## 🛠️ Tech Stack

- **Framework**: Next.js 14 (App Router)
- **Language**: TypeScript
- **Styling**: TailwindCSS
- **AI Service**: Google Gemini API
- **Shopify Integration**: Shopify Admin API with OAuth
- **Deployment**: Vercel-ready

## 🚀 Quick Start

### Prerequisites

- Node.js 18+ 
- npm or yarn
- Google Gemini API key (get it at [ai.google.dev](https://ai.google.dev))

### Installation

1. **Clone the repository**
   ```bash
   git clone <your-repo-url>
   cd shopforge-ai
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up environment variables**
   ```bash
   cp env.example .env.local
   ```
   
   Edit `.env.local` and add your API keys:
   ```env
   GEMINI_API_KEY=your_gemini_api_key_here
   SHOPIFY_PUBLIC_APP_CLIENT_ID=your_shopify_public_app_client_id_here
   SHOPIFY_PUBLIC_APP_CLIENT_SECRET=your_shopify_public_app_client_secret_here
   HOST=http://localhost:3004
   ```

4. **Run the development server**
   ```bash
   npm run dev
   ```

5. **Open your browser**
   Navigate to [http://localhost:3004](http://localhost:3004)

## 📝 Usage

### Example Prompts

Try these example prompts to get started:

- **Hero Section**: "Create a Shopify hero section with image, title, description, and Buy Now button"
- **Product Showcase**: "Create a product showcase section with image gallery, title, price, and add to cart button"
- **Testimonials**: "Create a testimonials section with customer photos, quotes, and star ratings"
- **Newsletter**: "Create a newsletter signup section with email input and subscribe button"
- **Features**: "Create a features section with icons, titles, and descriptions in a grid layout"

### What You Get

Each generated section includes:

- ✅ **Liquid Template** (.liquid file) - Complete Shopify section template
- ✅ **JSON Schema** (.json file) - Theme editor settings configuration
- ✅ **CSS Styles** - Responsive, mobile-first styling
- ✅ **Accessibility** - WCAG compliant markup
- ✅ **Error Handling** - Proper fallbacks and validation
- ✅ **Comments** - Well-documented code

## 🛍️ Shopify Integration

### Connecting Your Store

1. In the app, enter your Shopify store URL (e.g., `your-store.myshopify.com` or just `your-store`)
2. Click "Connect to Shopify"
3. You'll be redirected to Shopify to authorize the connection
4. After authorization, you'll be redirected back to the app
5. Select the theme you want to upload sections to

### Uploading Sections

1. Generate a section using the AI
2. Select your connected Shopify store and theme
3. Click "Upload to Shopify"
4. The section will be added to your theme's sections folder

### For App Administrators (Setting up the Public App)

As the app owner, you need to create a Shopify partner account and public app:

1. Go to [Shopify Partners](https://partners.shopify.com/)
2. Create a new app
3. Add the following scopes:
   - `read_themes`
   - `write_themes`
4. Set the callback URL to: `http://localhost:3004/api/shopify/callback` (or your deployed URL)
5. Copy the API Key and Secret to your `.env` file as `SHOPIFY_PUBLIC_APP_CLIENT_ID` and `SHOPIFY_PUBLIC_APP_CLIENT_SECRET`

This approach allows users to connect their stores without needing to create their own apps.

### For End Users (Connecting Your Store)

As an end user, you simply need to:

1. Enter your Shopify store URL in the input field (e.g., `japtap` or `japtap.myshopify.com`)
2. Click "Connect to Shopify"
3. You'll be redirected to Shopify to authorize our public app
4. After authorization, you'll be redirected back to the app
5. Select your theme and start generating sections!

## 🏗️ Project Structure

```
shopforge-ai/
├── app/
│   ├── api/
│   │   ├── generate/
│   │   │   └── route.ts          # AI code generation endpoint
│   │   └── shopify/
│   │       ├── auth/
│   │       │   └── route.ts      # Shopify OAuth initiation
│   │       ├── callback/
│   │       │   └── route.ts      # Shopify OAuth callback
│   │       └── themes/
│   │           └── route.ts      # Shopify theme management
│   ├── globals.css               # Global styles and TailwindCSS
│   ├── layout.tsx                # Root layout component
│   └── page.tsx                  # Main application page
├── lib/
│   ├── ai.ts                     # Google Gemini API integration
│   ├── shopify.ts                # Shopify API integration
│   └── shopify-session.ts        # Shopify session management
├── env.example                   # Environment variables template
├── package.json                  # Dependencies and scripts
├── tailwind.config.ts            # TailwindCSS configuration
├── tsconfig.json                 # TypeScript configuration
└── README.md                     # This file
```

## 🔧 API Reference

### POST /api/generate

Generates Shopify section code from a text prompt.

**Request Body:**
```json
{
  "prompt": "Create a Shopify hero section with image, title, description, and Buy Now button"
}
```

**Response:**
```json
{
  "success": true,
  "result": "<!-- Generated Liquid template, JSON schema, and CSS -->"
}
```

**Error Response:**
```json
{
  "success": false,
  "error": "Error message"
}
```

### GET /api/shopify/auth

Initiates the Shopify OAuth flow.

**Query Parameters:**
- `shop`: Your Shopify store URL

### GET /api/shopify/callback

Handles the Shopify OAuth callback.

### GET /api/shopify/themes

Fetches themes from a Shopify store (requires OAuth authentication).

**Query Parameters:**
- `shop`: Your Shopify store URL

**Response:**
```json
{
  "success": true,
  "themes": [
    {
      "id": 123456789,
      "name": "Dawn",
      "role": "main"
    }
  ]
}
```

### POST /api/shopify/themes

Uploads a section or snippet to a Shopify theme (requires OAuth authentication).

**Request Body:**
```json
{
  "shop": "your-store.myshopify.com",
  "themeId": 123456789,
  "fileName": "hero-section",
  "fileContent": "<!-- Liquid template content -->",
  "fileType": "section"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Successfully uploaded hero-section to theme 123456789",
  "asset": { /* Shopify asset object */ },
  "url": "https://your-store.myshopify.com/admin/themes/123456789/editor"
}
```

## 🚀 Deployment

### Deploy to Vercel

1. **Push to GitHub**
   ```bash
   git add .
   git commit -m "Initial commit"
   git push origin main
   ```

2. **Deploy on Vercel**
   - Go to [vercel.com](https://vercel.com)
   - Import your GitHub repository
   - Add environment variables: `GEMINI_API_KEY`, `SHOPIFY_PUBLIC_APP_CLIENT_ID`, `SHOPIFY_PUBLIC_APP_CLIENT_SECRET`, `HOST`
   - Update the Shopify app callback URL to match your deployed URL
   - Deploy!

### Environment Variables

Required for production:

```env
GEMINI_API_KEY=your_gemini_api_key
SHOPIFY_PUBLIC_APP_CLIENT_ID=your_shopify_public_app_client_id
SHOPIFY_PUBLIC_APP_CLIENT_SECRET=your_shopify_public_app_client_secret
HOST=https://your-deployed-app.vercel.app
```

## 🧪 Development

### Available Scripts

```bash
npm run dev      # Start development server
npm run build    # Build for production
npm run start    # Start production server
npm run lint     # Run ESLint
```

### Adding Features

The codebase is structured for easy extension:

- **New AI Models**: Modify `lib/ai.ts` to use different Gemini models
- **Additional Output Formats**: Extend the API route in `app/api/generate/route.ts`
- **UI Components**: Add new components in the `app/` directory
- **Styling**: Customize TailwindCSS in `tailwind.config.ts`
- **Shopify Features**: Extend the Shopify integration in `lib/shopify.ts`

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch: `git checkout -b feature/amazing-feature`
3. Commit your changes: `git commit -m 'Add amazing feature'`
4. Push to the branch: `git push origin feature/amazing-feature`
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- [Google](https://ai.google.dev) for Gemini models
- [Shopify](https://shopify.dev) for the Admin API
- [Next.js](https://nextjs.org) for the amazing framework
- [TailwindCSS](https://tailwindcss.com) for utility-first styling
- [Vercel](https://vercel.com) for seamless deployment

## 📞 Support

If you encounter any issues or have questions:

1. Check the [Issues](https://github.com/your-username/shopforge-ai/issues) page
2. Create a new issue with detailed information
3. Include your prompt, expected behavior, and actual behavior

---

**Happy coding! 🎉**

Built with ❤️ for the Shopify developer community.