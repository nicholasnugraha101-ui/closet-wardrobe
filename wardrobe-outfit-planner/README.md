# Closet — Wardrobe & Outfit Planner

A responsive wardrobe and outfit planner built with React, TypeScript and Vite. This first version stores your data in your browser using `localStorage`, so you can start experimenting without creating a backend account.

## Features

- Dashboard with wardrobe, outfit and favorite counts
- Wardrobe grid with search and category filters
- Add, edit and delete clothing pieces
- Upload clothing photos from your device
- Create, edit, favorite and delete outfit combinations
- Plan outfits on a calendar and add notes
- Responsive layout for laptop, tablet and mobile screens

## Run the project

1. Install **Node.js (LTS)** from https://nodejs.org/
2. Extract this ZIP file.
3. Open the extracted folder in VS Code.
4. Open the VS Code terminal (`Terminal` → `New Terminal`).
5. Run:

   ```bash
   npm install
   npm run dev
   ```

6. Open the local URL shown in the terminal, usually `http://localhost:5173`.

## Build for production

```bash
npm run build
```

The production-ready website will be created in the `dist` folder.

## Important notes

- Your wardrobe data is stored in the browser on the device you use. It is not synced to another device yet.
- Demo clothing images are loaded from Unsplash and need an internet connection. You can replace them with your own photos.
- The first version does not include user accounts, cloud sync, AI recommendations or live weather integration. Those can be added in later development phases.
- Avoid uploading very large images because browser storage has limits.

## Suggested next steps

1. Learn the component structure in `src/App.tsx`.
2. Add validation and image-size handling.
3. Connect Supabase for authentication, database storage and cloud image uploads.
4. Add outfit recommendation logic and weather-aware suggestions.
