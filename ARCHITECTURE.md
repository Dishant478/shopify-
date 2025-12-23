# System Architecture: AI Agent System for Shopify Development

```
┌─────────────────────────────────────────────────────────────────┐
│                         FRONTEND (Next.js)                       │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐         │
│  │  Prompt UI   │  │  Preview UI   │  │  Deploy UI   │         │
│  └──────┬───────┘  └──────┬───────┘  └──────┬───────┘         │
└─────────┼──────────────────┼──────────────────┼─────────────────┘
          │                  │                  │
          │ POST /generate   │ GET /preview     │ POST /publish
          │                  │                  │
┌─────────▼──────────────────▼──────────────────▼─────────────────┐
│                      API LAYER (Next.js Routes)                  │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐         │
│  │ /api/generate│  │ /api/preview │  │ /api/publish │         │
│  └──────┬───────┘  └──────┬───────┘  └──────┬───────┘         │
└─────────┼──────────────────┼──────────────────┼─────────────────┘
          │                  │                  │
          └──────────────────┼──────────────────┘
                             │
┌────────────────────────────▼────────────────────────────────────┐
│              LANGGRAPH WORKFLOW ORCHESTRATOR                     │
│  ┌────────────────────────────────────────────────────────┐    │
│  │                    Workflow State                      │    │
│  │  { prompt, plan, files, preview, errors, metadata }    │    │
│  └────────────────────────────────────────────────────────┘    │
│                                                                  │
│  ┌─────────────────────────────────────────────────────────┐  │
│  │  State Graph:                                            │  │
│  │  START → PlannerAgent → CodeGenAgent → PreviewAgent → END│  │
│  │         ↑                                                │  │
│  │         └────────────────────────────────────────────────┘  │
│  │                    (Error Recovery Loop)                    │  │
│  └─────────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────────┘
                             │
          ┌──────────────────┼──────────────────┐
          │                  │                  │
┌─────────▼────────┐  ┌──────▼──────┐  ┌──────▼──────┐
│  PlannerAgent    │  │ CodeGenAgent│  │PreviewAgent │
│                  │  │             │  │             │
│  - Analyzes req  │  │ - Generates │  │ - Renders   │
│  - Creates plan  │  │   Liquid    │  │   preview   │
│  - Lists files   │  │ - Writes CSS│  │ - Validates │
└─────────┬────────┘  └──────┬──────┘  └──────┬──────┘
          │                  │                  │
          └──────────────────┼──────────────────┘
                             │
┌────────────────────────────▼────────────────────────────────────┐
│                         TOOLS LAYER                              │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐         │
│  │ create_file  │  │render_preview │  │  lint_code   │         │
│  │              │  │               │  │              │         │
│  │ - Writes to  │  │ - LiquidJS    │  │ - Shopify    │         │
│  │   storage    │  │   renderer    │  │   validator  │         │
│  │ - Versioning │  │ - Mock data   │  │ - ESLint     │         │
│  └──────────────┘  └──────────────┘  └──────────────┘         │
│                                                                  │
│  ┌──────────────┐                                               │
│  │ deploy_theme │                                               │
│  │              │                                               │
│  │ - Shopify API│                                               │
│  │ - Upload     │                                               │
│  │ - Version    │                                               │
│  └──────────────┘                                               │
└─────────────────────────────────────────────────────────────────┘
                             │
          ┌──────────────────┼──────────────────┐
          │                  │                  │
┌─────────▼────────┐  ┌──────▼──────┐  ┌──────▼──────┐
│   LLM (Gemini)   │  │ File Storage │  │ Shopify API │
│                  │  │             │  │             │
│  - Planning      │  │ - Versions  │  │ - Themes    │
│  - Code Gen      │  │ - Rollback  │  │ - Assets    │
│  - Validation    │  │ - Git-style │  │ - Deploy    │
└──────────────────┘  └─────────────┘  └─────────────┘
```

## Data Flow

1. **User Request** → Frontend sends prompt to `/api/generate`
2. **Orchestration** → LangGraph workflow initializes with prompt
3. **Planning** → PlannerAgent analyzes request, creates file structure plan
4. **Code Generation** → CodeGenAgent generates Liquid, CSS, JSON files
5. **Preview** → PreviewAgent renders sandbox preview with mock data
6. **Response** → Frontend displays preview, user can deploy
7. **Deployment** → `/api/publish` uses deploy_theme tool → Shopify

## Components

### Agents
- **PlannerAgent**: Breaks down request into file operations
- **CodeGenAgent**: Generates Shopify code using LLM
- **PreviewAgent**: Renders preview and validates

### Tools
- **create_file**: Writes files with versioning
- **render_preview**: LiquidJS sandbox renderer
- **lint_code**: Validates Shopify code
- **deploy_theme**: Uploads to Shopify via API

### Storage
- File-based versioning (Git-style)
- JSON metadata for each version
- Rollback capability

