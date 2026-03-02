# Decent Notes Web App

React 19 + TypeScript frontend with Pip-Boy/Fallout retro theme.

## Quick Start

```bash
cd decent-notes-webapp
pnpm install
pnpm run dev
```

Opens at `http://localhost:5173`

**Note:** Requires the server running on `http://localhost:5050`

## Tech Stack

| Package | Version |
|---------|---------|
| React | 19 |
| TypeScript | 5.x |
| Vite | 6.x |
| TanStack Router | 1.x |
| Tailwind CSS | 4.x |
| Fuse.js | 7.x |

## Commands

```bash
pnpm install          # install dependencies
pnpm run dev          # start dev server (port 5173)
pnpm run build        # production build
pnpm run preview      # preview production build
```

## Configuration

The dev server proxies `/api/*` → `http://localhost:5050` (strips `/api` prefix).

To change the server URL, edit `vite.config.ts`.

## Features

- **Keyboard navigation** — Arrow keys, Enter, Escape, Tab
- **Command palette** — Press `/` to open
- **CRT effects** — Customizable scanlines and glow
- **Sound effects** — Fallout-style typing sounds (toggleable)
- **Custom themes** — 3-color system (background, accent, sub-accent)
- **Dark/Light mode** — Toggle in settings

## Project Structure

```
src/
├── pages/              # Page components
├── routes/             # TanStack file-based routing
├── components/        # Reusable UI components
├── context/            # React contexts (settings, keyboard, etc.)
├── hooks/             # Custom hooks
├── api/               # HTTP client
└── types.ts           # TypeScript types
```
