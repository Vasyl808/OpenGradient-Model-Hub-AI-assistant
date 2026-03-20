# OpenGradient Model Explorer

An AI-powered interface for exploring and understanding models from the [OpenGradient Model Hub](https://hub.opengradient.ai).

## Features

- 🔍 **Smart Search** — search by model name with fuzzy matching
- 🔗 **URL Support** — paste any OpenGradient Hub URL to explore a model
- 🤖 **AI Explanations** — Claude AI explains the model: overview, use cases, key metrics, how to use, technical details, limitations
- 💬 **Follow-up Chat** — ask follow-up questions about any model
- 🎨 **Beautiful UI** — dark cyber design, fully responsive on all devices

## Tech Stack

- React 18 + TypeScript
- Vite (with dev proxy for OpenGradient API)
- Claude API (Anthropic) for AI explanations
- Lucide React for icons
- Google Fonts: Syne + DM Mono

## Setup

### 1. Install dependencies
```bash
npm install
```

### 2. Set your Anthropic API key

Create a `.env.local` file in the project root:
```env
VITE_ANTHROPIC_API_KEY=your_anthropic_api_key_here
```

Then update `src/api/claude.ts` to read the key:
```ts
headers: {
  'Content-Type': 'application/json',
  'anthropic-version': '2023-06-01',
  'x-api-key': import.meta.env.VITE_ANTHROPIC_API_KEY,
  // remove the 'anthropic-dangerous-direct-browser-calls' header
},
```

> **Free tier**: Anthropic offers free API credits for new accounts. Sign up at [console.anthropic.com](https://console.anthropic.com).

### 3. Run the dev server
```bash
npm run dev
```

The Vite dev server proxies `/og-api` → `https://hub-api.opengradient.ai/api/v0` to bypass CORS.

### 4. Build for production
```bash
npm run build
```

> ⚠️ For production deployment, you need a backend proxy for both the OpenGradient API (CORS) and the Anthropic API (key security). Never expose your API key in a production frontend!

## How to Search

- **By name**: `bert-base-uncased`, `yolov8`, `gpt2`
- **By task**: `text-classification`, `object-detection`
- **By URL**: `https://hub.opengradient.ai/models/ModelName`

## Project Structure

```
src/
├── api/
│   ├── opengradient.ts   # OpenGradient Hub API client
│   └── claude.ts         # Claude AI API client
├── components/
│   ├── Header.tsx
│   ├── Footer.tsx
│   ├── SearchBar.tsx
│   ├── ModelCard.tsx
│   └── ModelExplainer.tsx
├── hooks/
│   └── useModelSearch.ts # Main search + AI state logic
├── types/
│   └── model.ts          # TypeScript types
├── App.tsx
├── main.tsx
└── index.css             # Complete design system
```
