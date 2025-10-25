# Eshet Games - Educational Games Suite for Children

A comprehensive Next.js application for children's educational games with distributed storage, multiplayer support, and comprehensive progress tracking.

## Features

- **Authentication & Authorization**: Multi-provider auth (Google, GitHub) with NextAuth.js v5
- **Role-Based Access**: Separate dashboards for parents and children
- **Distributed Storage**: PostgreSQL database with Prisma ORM
- **Progress Tracking**: Achievements, trophies, game history, and learning progress
- **Multiplayer Support**: Real-time multiplayer games using Socket.io
- **Child Profiles**: Multiple child profiles per parent account
- **Modern UI**: Built with Tailwind CSS and Radix UI components

## Database Schema

The application includes comprehensive data models for:

- **User Management**: Users, accounts, sessions with parent/child roles
- **Child Profiles**: Individual profiles with preferences and settings
- **Games Catalog**: Categorized games with multiplayer support
- **Progress Tracking**: Game sessions, learning progress by skill
- **Achievements System**: Unlockable achievements with points
- **Trophy System**: Collectible trophies with rarity levels
- **Multiplayer**: Real-time game rooms with participant tracking

## Tech Stack

- **Framework**: Next.js 15 (App Router)
- **Language**: TypeScript
- **Database**: PostgreSQL with Prisma ORM
- **Authentication**: NextAuth.js v5
- **Real-time**: Socket.io for multiplayer
- **UI Components**: Radix UI + Tailwind CSS
- **State Management**: Zustand (ready to use)
- **Validation**: Zod

## Getting Started

### Prerequisites

- Node.js 18+ and npm
- PostgreSQL database (local or hosted like Supabase)

### Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd eshet-games
```

2. Install dependencies:
```bash
npm install
```

3. Set up environment variables:
```bash
cp .env.example .env
```

Edit `.env` and configure:
- `DATABASE_URL`: Your PostgreSQL connection string
- `NEXTAUTH_SECRET`: Generate with `openssl rand -base64 32`
- `NEXTAUTH_URL`: Your app URL (http://localhost:3000 for development)
- OAuth provider credentials (optional):
  - `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET`
  - `GITHUB_CLIENT_ID` and `GITHUB_CLIENT_SECRET`

### Database Setup

1. Push the Prisma schema to your database:
```bash
npm run db:push
```

2. (Optional) Open Prisma Studio to manage data:
```bash
npm run db:studio
```

### Running the Application

Start the development server:
```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Project Structure

```
eshet-games/
├── app/                          # Next.js app router pages
│   ├── api/auth/                # NextAuth API routes
│   ├── auth/                    # Authentication pages
│   ├── dashboard/               # User dashboards
│   │   ├── parent/             # Parent dashboard
│   │   └── child/              # Child dashboard
│   ├── games/                   # Game pages
│   └── page.tsx                 # Landing page
├── components/                   # React components
│   ├── ui/                      # Reusable UI components
│   └── providers/               # Context providers
├── lib/                         # Utility libraries
│   ├── auth.ts                  # NextAuth configuration
│   ├── auth-utils.ts            # Auth helper functions
│   ├── db.ts                    # Prisma client
│   ├── utils.ts                 # General utilities
│   └── socket/                  # Socket.io setup
│       ├── client.ts            # Client-side socket
│       └── server.ts            # Server-side socket
├── prisma/
│   └── schema.prisma            # Database schema
└── public/                      # Static assets
```

## Adding New Games

To add a new game:

1. Create a game entry in the database (use Prisma Studio or create a seed script)
2. Create game-specific components in `app/games/[gameId]/`
3. Implement game logic with:
   - Progress tracking
   - Achievement triggers
   - Trophy awards
   - Multiplayer support (if applicable)

Example game structure:
```typescript
// app/games/[gameId]/components/GameComponent.tsx
"use client";

export const MyGame = ({ gameId, childProfileId }) => {
  // Game implementation
  // - Track game session
  // - Update progress
  // - Award achievements/trophies
  // - Handle multiplayer state
};
```

## Multiplayer Implementation

The Socket.io foundation is set up for real-time multiplayer:

```typescript
// Client-side
import { connectSocket } from "@/lib/socket/client";

const socket = connectSocket();
socket.emit("join-game", { roomCode, childProfileId });
socket.on("game-start", () => { /* Start game */ });
```

## Role-Based Access

The application supports three user roles:

- **PARENT**: Full access to parent dashboard, can manage children
- **CHILD**: Access to child dashboard and games
- **ADMIN**: Full system access (for future admin features)

Use auth utilities to protect routes:

```typescript
import { requireRole } from "@/lib/auth-utils";
import { UserRole } from "@prisma/client";

const session = await requireRole([UserRole.PARENT]);
```

## API Routes

Create API routes in `app/api/` for:
- Game state management
- Progress updates
- Achievement unlocking
- Trophy awarding
- Leaderboards

Example:
```typescript
// app/api/games/[gameId]/progress/route.ts
export const POST = async (req: Request) => {
  // Update learning progress
};
```

## Deployment

### Database

1. Set up a production PostgreSQL database (Supabase, Neon, Railway, etc.)
2. Update `DATABASE_URL` in production environment
3. Run `npm run db:push` in production or set up migrations

### Application

Deploy to Vercel, Netlify, or any Next.js-compatible platform:

```bash
npm run build
npm run start
```

### Environment Variables

Ensure all environment variables are configured in your deployment platform.

## Development Roadmap

- [ ] Add sample games (math, reading, puzzles)
- [ ] Implement parent child management UI
- [ ] Create admin dashboard
- [ ] Add analytics and reporting
- [ ] Implement notifications
- [ ] Add social features (friends, messaging)
- [ ] Create mobile app version
- [ ] Add internationalization (i18n)

## Contributing

When adding games or features:

1. Follow the existing code structure
2. Use TypeScript for type safety
3. Follow the coding guidelines in `.github/claude-instructions.md`
4. Test thoroughly with both parent and child roles
5. Document new features in this README

## License

[Add your license here]

## Support

For questions or issues, please [create an issue](https://github.com/your-repo/issues) on GitHub.
