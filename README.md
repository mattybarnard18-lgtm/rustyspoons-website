# RustySpoons Monorepo

A production-ready gaming website for the Rust server brand **RustySpoons**.

## Tech Stack
- Frontend: Next.js (React), Tailwind CSS
- Backend: Node.js (Express)
- Database: PostgreSQL (via Prisma)
- Auth: Discord OAuth2
- Bots: Discord bot (discord.js)
- Server integration: RCON (GPortal Rust server)
- Payments: Stripe (primary), PayPal optional
- Hosting: Vercel (frontend), Railway/Fly.io (backend)

## Workspace Structure
- apps/web: Next.js frontend
- apps/api: Express backend (Stripe, Discord bot, RCON)
- packages/shared: Shared types

## Quick Start

1. Copy `.env.example` to `.env` and fill values.
2. Install dependencies (requires Node 18+):

```bash
npm install
```

3. Start frontend and backend in separate terminals:

```bash
npm run dev:web
npm run dev:api
```

4. Frontend available at http://localhost:3000, API at http://localhost:4000.

## Environment Variables
See `.env.example` for required keys.

## Notes
- This scaffold includes placeholder pages, routes, and services.
- Replace stubbed implementations as credentials and infrastructure are configured.
