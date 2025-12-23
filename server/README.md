# AI Agent System for Shopify Development

Multi-agent system using LangGraph orchestration to generate Shopify theme code.

## Architecture

```
User Prompt → PlannerAgent → CodeGenAgent → PreviewAgent → Response
```

## Components

### Agents (`/agents`)

- **PlannerAgent**: Analyzes user requests and creates file structure plans
- **CodeGenAgent**: Generates Shopify code (Liquid, CSS, JSON) using LLM
- **PreviewAgent**: Renders preview and validates output

### Tools (`/tools`)

- **create_file**: Saves files with versioning
- **render_preview**: Renders Liquid templates with mock data
- **lint_code**: Validates Shopify code syntax
- **deploy_theme**: Uploads files to Shopify via API

### Storage (`/storage`)

- **FileStorage**: Git-style versioning system
- Stores files per session
- Tracks versions for rollback

### Workflow (`/workflow`)

- **runWorkflow**: Orchestrates agent execution
- Sequential flow with error handling
- State management across agents

## Usage

### Generate Code

```typescript
import { runWorkflow } from '@/server/workflow/workflow';
import { FileStorage } from '@/server/storage/file-storage';

const storage = new FileStorage('./storage');
await storage.initialize();

const result = await runWorkflow(
  "Create a hero section with image and text",
  "session-id-123",
  storage
);
```

### Preview

```typescript
import { renderPreview } from '@/server/tools/render-preview';

const preview = await renderPreview({
  sessionId: "session-id-123",
  storage,
  mainFile: "sections/hero.liquid"
});
```

### Deploy

```typescript
import { deployTheme } from '@/server/tools/deploy-theme';

const deployment = await deployTheme({
  sessionId: "session-id-123",
  storage,
  themeId: 123456789,
  shop: "my-store",
  accessToken: "token"
});
```

## File Structure

```
server/
├── agents/
│   ├── base-agent.ts      # LLM configuration
│   ├── planner-agent.ts   # Planning logic
│   ├── codegen-agent.ts   # Code generation
│   └── preview-agent.ts   # Preview rendering
├── tools/
│   ├── create-file.ts     # File creation tool
│   ├── render-preview.ts  # Preview tool
│   ├── lint-code.ts       # Validation tool
│   └── deploy-theme.ts    # Deployment tool
├── storage/
│   └── file-storage.ts    # Versioning system
├── workflow/
│   └── workflow.ts        # Orchestration
├── types.ts               # Type definitions
└── index.ts               # Exports
```

## Environment Variables

- `GEMINI_API_KEY`: Google Gemini API key for LLM

## Storage Location

Files are stored in `./storage/`:
- `sessions/{sessionId}/`: Session files
- `versions/{sessionId}-{version}.json`: Version metadata

