# Example End-to-End Flow

This document demonstrates a complete flow from user prompt to deployed Shopify section.

## Example Request

**User Prompt**: "Create a Shopify section with image left, text right"

## Flow Execution

### 1. API Call: POST /api/generate

```typescript
// Request
POST /api/generate
{
  "prompt": "Create a Shopify section with image left, text right"
}

// Response
{
  "success": true,
  "sessionId": "550e8400-e29b-41d4-a716-446655440000",
  "result": {
    "plan": {
      "description": "Hero section with image on left and text on right",
      "files": [
        {
          "type": "create",
          "path": "sections/image-text.liquid",
          "description": "Main section file with Liquid template"
        },
        {
          "type": "create",
          "path": "assets/image-text.css",
          "description": "CSS styles for responsive layout"
        }
      ],
      "steps": [
        "Create section file with Liquid template",
        "Add JSON schema for theme editor",
        "Create CSS file for styling",
        "Test preview"
      ]
    },
    "files": [
      {
        "path": "sections/image-text.liquid",
        "content": "<!-- Liquid code -->",
        "type": "liquid",
        "version": 1
      },
      {
        "path": "assets/image-text.css",
        "content": "/* CSS code */",
        "type": "css",
        "version": 1
      }
    ],
    "previewUrl": "/api/preview?sessionId=550e8400-e29b-41d4-a716-446655440000",
    "preview": {
      "html": "<!DOCTYPE html>...",
      "errors": [],
      "warnings": [],
      "valid": true
    },
    "errors": [],
    "warnings": []
  }
}
```

### 2. Internal Workflow Execution

```
[Workflow] Starting workflow for session: 550e8400-e29b-41d4-a716-446655440000
[Workflow] Step 1: Planning...
[PlannerAgent] Analyzing request...
[PlannerAgent] Created plan with 2 files

[Workflow] Step 2: Code Generation...
[CodeGenAgent] Generating Liquid template...
[CodeGenAgent] Generating CSS file...
[create_file] Saved sections/image-text.liquid
[create_file] Saved assets/image-text.css
[lint_code] Validated all files

[Workflow] Step 3: Preview...
[PreviewAgent] Rendering preview...
[render_preview] Liquid rendered successfully
[Workflow] Completed workflow for session: 550e8400-e29b-41d4-a716-446655440000
```

### 3. Preview: GET /api/preview

```typescript
// Request
GET /api/preview?sessionId=550e8400-e29b-41d4-a716-446655440000

// Response (HTML)
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Shopify Preview</title>
  <style>
    /* Generated CSS */
  </style>
</head>
<body>
  <!-- Rendered Liquid template -->
</body>
</html>
```

### 4. Deployment: POST /api/publish

```typescript
// Request
POST /api/publish
{
  "sessionId": "550e8400-e29b-41d4-a716-446655440000",
  "themeId": 123456789,
  "shop": "my-store"
}

// Response
{
  "success": true,
  "deployment": {
    "themeId": 123456789,
    "assetKeys": [
      "sections/image-text.liquid",
      "assets/image-text.css"
    ],
    "error": null
  }
}
```

## Generated Files

### sections/image-text.liquid
```liquid
<div class="image-text-section">
  <div class="image-text-container">
    <div class="image-text-image">
      {% if section.settings.image %}
        <img src="{{ section.settings.image | image_url: width: 1200 }}" 
             alt="{{ section.settings.image.alt | escape }}">
      {% endif %}
    </div>
    <div class="image-text-content">
      <h2>{{ section.settings.heading }}</h2>
      <p>{{ section.settings.description }}</p>
      {% if section.settings.button_text %}
        <a href="{{ section.settings.button_link }}" 
           class="button">{{ section.settings.button_text }}</a>
      {% endif %}
    </div>
  </div>
</div>

{% schema %}
{
  "name": "Image Text",
  "settings": [
    {
      "type": "image_picker",
      "id": "image",
      "label": "Image"
    },
    {
      "type": "text",
      "id": "heading",
      "label": "Heading",
      "default": "Welcome"
    },
    {
      "type": "textarea",
      "id": "description",
      "label": "Description"
    },
    {
      "type": "text",
      "id": "button_text",
      "label": "Button Text"
    },
    {
      "type": "url",
      "id": "button_link",
      "label": "Button Link"
    }
  ],
  "presets": [
    {
      "name": "Image Text"
    }
  ]
}
{% endschema %}
```

### assets/image-text.css
```css
.image-text-section {
  padding: 4rem 2rem;
}

.image-text-container {
  max-width: 1200px;
  margin: 0 auto;
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 4rem;
  align-items: center;
}

.image-text-image img {
  width: 100%;
  height: auto;
  border-radius: 8px;
}

.image-text-content h2 {
  font-size: 2.5rem;
  margin-bottom: 1rem;
}

.image-text-content p {
  font-size: 1.125rem;
  line-height: 1.6;
  margin-bottom: 2rem;
}

.button {
  display: inline-block;
  padding: 1rem 2rem;
  background-color: #000;
  color: #fff;
  text-decoration: none;
  border-radius: 4px;
}

@media (max-width: 768px) {
  .image-text-container {
    grid-template-columns: 1fr;
    gap: 2rem;
  }
  
  .image-text-content h2 {
    font-size: 2rem;
  }
}
```

## Storage Structure

```
storage/
├── sessions/
│   └── 550e8400-e29b-41d4-a716-446655440000/
│       ├── sections/
│       │   └── image-text.liquid
│       └── assets/
│           └── image-text.css
└── versions/
    ├── 550e8400-e29b-41d4-a716-446655440000-1.json
    └── 550e8400-e29b-41d4-a716-446655440000-2.json
```

## Agent Communication

1. **PlannerAgent** receives prompt → Analyzes → Returns plan
2. **CodeGenAgent** receives plan → Generates code → Saves files → Returns file list
3. **PreviewAgent** receives files → Renders preview → Validates → Returns HTML

## Error Handling

If any step fails:
- Errors are collected in `state.errors`
- Workflow continues unless > 3 errors
- User receives detailed error messages
- Files are still saved (partial success)

## Versioning

Each file save creates a new version:
- Version 1: Initial generation
- Version 2: User modifications
- Version 3: Regeneration
- Rollback available via `storage.rollback(sessionId, version)`

