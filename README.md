# LibertAI Chat

A modern, feature-rich web interface for [LibertAI](https://libertai.io) with text and image generation support. Built with SvelteKit.

![LibertAI Chat](https://libertai.io/og-image.png)

## Features

### Chat Interface
- **Streaming responses** with real-time updates
- **Multiple models** - Choose from LibertAI's available models
- **Reasoning content** - Support for models with thinking/reasoning blocks
- **Dark/light theme** with system preference detection
- **Responsive design** for desktop and mobile

### Image Generation
- **Automatic tool calls** - Models can generate images via `generate_image` tool
- **Manual trigger** - Generate images from any assistant message
- **Multiple models** - Support for different image generation models (z-image-turbo, etc.)

### File Attachments
- **Images** - JPEG, PNG, GIF, WebP, SVG
- **Documents** - PDF (text extraction or image conversion for vision models)
- **Text files** - Source code, markdown, and other text formats
- **Drag-and-drop** and paste support

### Conversation Management
- **Branching** - Branch conversations at any point
- **Regeneration** - Regenerate responses with different models
- **Import/Export** - JSON format for backup and sharing
- **Search** - Find conversations by title or content

### Advanced Rendering
- **Syntax highlighting** - Code blocks with language detection
- **Math formulas** - KaTeX rendering for LaTeX expressions
- **Markdown** - Full GFM support with tables, lists, and more

## Getting Started

### 1. Get a LibertAI API Key

Visit [libertai.io](https://libertai.io) to get your API key.

### 2. Install Dependencies

```bash
npm install
```

### 3. Start Development Server

```bash
npm run dev
```

Open http://localhost:5173 in your browser.

### 4. Configure API Key

Open Settings (gear icon) and enter your LibertAI API key.

## Configuration

### Settings

| Setting | Description |
|---------|-------------|
| LibertAI API Key | Your API key from libertai.io |
| LibertAI Base URL | API endpoint (default: https://api.libertai.io/v1) |
| Image Gen Enabled | Enable/disable image generation |
| Image Gen Model | Model for image generation (default: z-image-turbo) |

### Image Generation

The chat supports two image generation modes:

1. **Tool Calls**: When a model outputs a `generate_image` tool call with a prompt, the image is automatically generated and displayed.

2. **Manual Trigger**: Click the "Generate Image" button on any assistant message to ask the model to describe the current scene and generate an image.

## Development

### Tech Stack

- **Framework**: SvelteKit + Svelte 5
- **UI**: shadcn-svelte + TailwindCSS 4
- **Storage**: IndexedDB (Dexie)
- **Markdown**: remark + rehype

### Scripts

```bash
npm run dev          # Start development server
npm run build        # Build for production
npm run preview      # Preview production build
npm run check        # TypeScript type checking
npm run lint         # Lint and format check
npm run format       # Auto-format with Prettier
```

### Project Structure

```
src/
├── lib/
│   ├── components/   # UI components
│   ├── services/     # API services
│   ├── stores/       # State management
│   └── utils/        # Utility functions
├── routes/           # SvelteKit routes
└── styles/           # Global styles
```

## Deployment

### Static Hosting

Build the project and deploy the `build` directory to any static host:

```bash
npm run build
# Deploy contents of `build/` directory
```

Works with: Vercel, Netlify, Cloudflare Pages, GitHub Pages, etc.

### Docker

```dockerfile
FROM node:20-alpine AS builder
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

FROM nginx:alpine
COPY --from=builder /app/build /usr/share/nginx/html
EXPOSE 80
```

## API Reference

### LibertAI Text Generation
- Endpoint: `POST /v1/chat/completions`
- Compatible with OpenAI API format
- [Documentation](https://docs.libertai.io/apis/text/)

### LibertAI Image Generation
- Endpoint: `POST /v1/images/generations`
- Compatible with OpenAI API format
- [Documentation](https://docs.libertai.io/apis/image/)

## Credits

Based on the llama.cpp WebUI. Forked and adapted for LibertAI.

## License

MIT License - see [LICENSE](LICENSE) for details.
