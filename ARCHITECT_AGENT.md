# ShopForge Architect Agent

## Overview

The **SHOPFORGE_ARCHITECT_AGENT** is a specialized AI agent that acts as a senior full-stack engineer for Shopify theme development. It follows a strict 4-phase workflow to generate complete, production-ready Shopify themes.

## 4-Phase Workflow

### 1. INTERPRET INTENT
- Restates the user's goal in one short, clear sentence
- Identifies what kind of build it is (section, snippet, template, or full theme)

### 2. ARCHITECTURE PLAN
- Designs the file and folder structure
- Explains how each file relates to others
- Outputs architecture as a file tree with one-line comments per file

### 3. BUILD PHASE
- Generates complete valid code for each file
- Includes full `{% schema %}` blocks for sections
- Wraps code in fenced code blocks with correct language tags

### 4. SUMMARY
- Two to three lines explaining how components work together
- Explains customization options

## Output Format

Every response follows this exact format:

```
INTERPRETATION:
> Short summary of user's intent.

ARCHITECTURE:

```
theme/
├── sections/
│   └── component-name.liquid    # Main section file
├── assets/
│   └── component-name.css       # Styles
└── config/
    └── settings_schema.json     # Global settings (if needed)
```

BUILD:

```liquid
<!-- sections/component-name.liquid -->
[Complete Liquid code with schema]
```

```css
/* assets/component-name.css */
[Complete CSS code]
```

SUMMARY:
> Brief explanation of how components work together.
```

## Integration

The Architect Agent:
1. Replaces the basic PlannerAgent in the workflow
2. Generates structured output with all 4 phases
3. Passes BUILD section to CodeGenAgent for file extraction
4. Displays formatted output in the UI

## Usage

Simply enter a prompt like:
- "Create a hero section with image left, text right"
- "Build a product features section with 3 columns"
- "Make a testimonials carousel section"

The agent will automatically:
1. Interpret your intent
2. Design the architecture
3. Generate complete code
4. Provide a summary

## Benefits

- **Structured Thinking**: Always follows the same logical flow
- **Complete Code**: Generates production-ready files
- **Clear Documentation**: Explains architecture and relationships
- **Easy to Understand**: Developers can follow the reasoning
- **Consistent Output**: Same format every time

