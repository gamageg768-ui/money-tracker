# MoneyTrack – Setup

## Requirements
- Node.js 18+
- VS Code

## Quick Start
```bash
npm install
npm run dev
```
Open: http://localhost:5173

## Build for Production
```bash
npm run build
npm run preview
```

## Tech Stack
- React 18 + TypeScript + Vite
- Dexie.js (IndexedDB) — all data stored locally, zero cost
- PWA via vite-plugin-pwa
- Recharts for analytics

## Features
- Dashboard with net worth & monthly summary
- Full transaction management (add, filter, delete)
- Budget tracking with progress indicators
- Analytics with area charts & spending breakdown
- Multi-account management
- 100% offline, no backend needed
