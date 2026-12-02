# Cheftovers

Cheftovers is an AI powered smart kitchen companion that helps you track your pantry inventory and generate recipes based on what you have.
Your favorite tool in the fight against food waste.


## Features

- Track your pantry inventory with item names and quantities
- Import items from a JSON file or use a default healthy grocery list
- Generate creative recipes based on your available ingredients
- Save your favorite recipes for future reference
- Skip option to avoid repeat recommendations
- Configure and add any OpenAI compatible model

NOTE: It is possible that on occasion the AI can hallucinate and provide strange results. A double-check of results is recommended.
Any gross errors please indicated by creating an issue

## Getting Started

1. Install dependencies:
```bash
pnpm install
```

2. Build the app:
```bash
pnpm run build
```

3. Run the app:
```bash
pnpm run dev
```


## Configuration

Before generating recipes, you'll need to configure your API key in the Settings tab.

## Development

This app uses:
- React with TypeScript
- Vite for bundling
- Tailwind CSS for styling
- shadcn/ui for UI components
- Capacitor for Android packaging
- Electron for Desktop
