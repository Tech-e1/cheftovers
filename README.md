<p align="center"><img width="400" height="400" alt="freshbite" src="https://github.com/user-attachments/assets/4409a377-4148-4ac7-ba64-2c04c46d480e"></p>

## Cheftovers

Cheftovers is an AI powered smart kitchen companion that helps you track your pantry inventory and generate recipes based on what you have.
Your favorite tool in the fight against food waste.


## Features

- Track your pantry inventory with item names and quantities
- Import items from a JSON file or use a default healthy grocery list
- Generate creative recipes based on your available ingredients
- Save your favorite recipes for future reference
- Skip option to avoid repeat recommendations
- Configure and add any OpenAI compatible model

<img width="400" height="600" alt="Screenshot from 2026-12-02 13-15-53" src="https://github.com/user-attachments/assets/ed14e5cf-ee68-4102-96ea-2102c9b7a1bf" />
<img width="400" height="600" alt="Screenshot from 2026-12-02 13-16-26" src="https://github.com/user-attachments/assets/917519c6-35e6-482f-94b2-fd1c9a1c6f1f" />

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
