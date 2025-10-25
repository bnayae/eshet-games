# Docker Setup for Eshet Games

This guide explains how to set up and run Eshet Games using Docker and Docker Compose.

## Prerequisites

- [Docker](https://docs.docker.com/get-docker/) (version 20.10 or later)
- [Docker Compose](https://docs.docker.com/compose/install/) (version 2.0 or later)
- [Node.js](https://nodejs.org/) and [Yarn](https://yarnpkg.com/) or npm (for local development mode)

## Important Notes

⚠️ **Environment Variables**:
- All Prisma commands (`yarn db:push`, `yarn db:generate`, `yarn db:studio`) automatically load `.env.local` using `dotenv-cli`
- You MUST create `.env.local` from the template BEFORE running any Prisma commands
- The scripts handle environment loading automatically - you don't need to export variables manually
- See [How Environment Variables Work](#how-environment-variables-work) for details

## Quick Start

### Option 1: Local Development with Docker Dependencies (Recommended)

This is the **recommended setup for development** - run dependencies (PostgreSQL, pgAdmin) in Docker while running the Next.js app locally for fast debugging and hot reload.

<details open>
<summary><strong>Using Yarn (Click to expand/collapse)</strong></summary>

```bash
# 1. Copy the local development environment template
cp .env.local.template .env.local

# 2. Edit .env.local and set your NEXTAUTH_SECRET
# Generate one with: openssl rand -base64 32
# The DATABASE_URL is already configured for localhost
nano .env.local  # or use your preferred editor

# 3. Install dependencies (if not already done)
yarn install

# 4. Start Docker dependencies (PostgreSQL + pgAdmin)
docker-compose -f docker-compose.dev.yml up -d
# Or use the shortcut:
yarn docker:dev:up

# 5. Generate Prisma Client (requires .env.local from step 2)
yarn db:generate

# 6. Push database schema (requires .env.local from step 2)
yarn db:push

# 7. Run the Next.js app locally (with debugging support)
yarn dev
```

</details>

<details>
<summary><strong>Using npm (Click to expand/collapse)</strong></summary>

```bash
# 1. Copy the local development environment template
cp .env.local.template .env.local

# 2. Edit .env.local and set your NEXTAUTH_SECRET
# Generate one with: openssl rand -base64 32
# The DATABASE_URL is already configured for localhost
nano .env.local  # or use your preferred editor

# 3. Install dependencies (if not already done)
npm install

# 4. Start Docker dependencies (PostgreSQL + pgAdmin)
docker-compose -f docker-compose.dev.yml up -d
# Or use the shortcut:
npm run docker:dev:up

# 5. Generate Prisma Client (requires .env.local from step 2)
npm run db:generate

# 6. Push database schema (requires .env.local from step 2)
npm run db:push

# 7. Run the Next.js app locally (with debugging support)
npm run dev
```

</details>

Your application will be available at:

- **Application**: http://localhost:3000 (running locally)
- **Socket.io**: http://localhost:3001 (running locally)
- **Database**: localhost:5432 (Docker)
- **pgAdmin**: http://localhost:5050 (Docker)

**Benefits of this setup:**

- Full debugging support in your IDE
- Fast hot reload
- Easy breakpoint debugging
- Access to all Node.js dev tools
- Persistent database in Docker
- Visual database management with pgAdmin

### Option 2: Database Only (Using Main Compose)

Run only the PostgreSQL database using the main docker-compose file:

<details>
<summary><strong>Using Yarn (Click to expand/collapse)</strong></summary>

```bash
# 1. Copy environment file
cp .env.local.template .env.local

# 2. Edit .env.local and set your NEXTAUTH_SECRET
# Generate one with: openssl rand -base64 32
nano .env.local  # or use your preferred editor

# 3. Install dependencies
yarn install

# 4. Start only the database service
yarn docker:db

# 5. Generate Prisma Client and push schema (requires .env.local from step 2)
yarn db:generate
yarn db:push

# 6. Run the Next.js app locally
yarn dev
```

</details>

<details>
<summary><strong>Using npm (Click to expand/collapse)</strong></summary>

```bash
# 1. Copy environment file
cp .env.local.template .env.local

# 2. Edit .env.local and set your NEXTAUTH_SECRET
# Generate one with: openssl rand -base64 32
nano .env.local  # or use your preferred editor

# 3. Install dependencies
npm install

# 4. Start only the database service
npm run docker:db

# 5. Generate Prisma Client and push schema (requires .env.local from step 2)
npm run db:generate
npm run db:push

# 6. Run the Next.js app locally
npm run dev
```

</details>

### Option 3: Full Stack with Docker

Run both the database and the Next.js application in Docker:

<details>
<summary><strong>Using Yarn (Click to expand/collapse)</strong></summary>

```bash
# 1. Copy the Docker environment file
cp .env.docker .env

# 2. Edit .env and set your NEXTAUTH_SECRET
# Generate one with: openssl rand -base64 32

# 3. Make sure DATABASE_URL uses 'postgres' as hostname:
# DATABASE_URL="postgresql://eshet_user:eshet_password@postgres:5432/eshet_games?schema=public"

# 4. Build and start all services
yarn docker:up

# 5. View logs
yarn docker:logs
```

</details>

<details>
<summary><strong>Using npm (Click to expand/collapse)</strong></summary>

```bash
# 1. Copy the Docker environment file
cp .env.docker .env

# 2. Edit .env and set your NEXTAUTH_SECRET
# Generate one with: openssl rand -base64 32

# 3. Make sure DATABASE_URL uses 'postgres' as hostname:
# DATABASE_URL="postgresql://eshet_user:eshet_password@postgres:5432/eshet_games?schema=public"

# 4. Build and start all services
npm run docker:up

# 5. View logs
npm run docker:logs
```

</details>

Your application will be available at:

- **Application**: http://localhost:3000
- **Socket.io**: http://localhost:3001
- **Database**: localhost:5432

## Services Included

### PostgreSQL Database

- **Image**: postgres:16-alpine
- **Port**: 5432
- __Database__: eshet_games
- __Username__: eshet_user
- __Password__: eshet_password
- **Volume**: Persistent data storage

### Next.js Application (Optional)

- **Port**: 3000 (HTTP), 3001 (Socket.io)
- **Hot Reload**: Enabled with volume mounting
- **Auto-initialization**: Runs Prisma migrations on startup

### pgAdmin (Optional)

A web-based PostgreSQL management interface:

```bash
# Start pgAdmin
yarn docker:pgadmin

# Access at: http://localhost:5050
# Email: admin@eshetgames.local
# Password: admin
```

To connect to the database in pgAdmin:

- **Host**: postgres (or localhost if accessing from host)
- **Port**: 5432
- __Database__: eshet_games
- __Username__: eshet_user
- __Password__: eshet_password

## Available Docker Commands

### Development Mode (Dependencies Only)

These commands use `docker-compose.dev.yml` for local development:

<details open>
<summary><strong>Using Yarn</strong></summary>

```bash
# Start dependencies (PostgreSQL + pgAdmin)
yarn docker:dev:up

# Stop dependencies
yarn docker:dev:down

# View logs (follow mode)
yarn docker:dev:logs

# Stop and remove all data (including volumes)
yarn docker:dev:clean
```

</details>

<details>
<summary><strong>Using npm</strong></summary>

```bash
# Start dependencies (PostgreSQL + pgAdmin)
npm run docker:dev:up

# Stop dependencies
npm run docker:dev:down

# View logs (follow mode)
npm run docker:dev:logs

# Stop and remove all data (including volumes)
npm run docker:dev:clean
```

</details>

### Full Stack Mode

These commands use the main `docker-compose.yml`:

<details>
<summary><strong>Using Yarn</strong></summary>

```bash
# Start all services in detached mode
yarn docker:up

# Start only the database
yarn docker:db

# Stop all services
yarn docker:down

# View logs (follow mode)
yarn docker:logs

# Rebuild containers
yarn docker:build

# Restart services
yarn docker:restart

# Stop and remove all data (including volumes)
yarn docker:clean

# Start pgAdmin
yarn docker:pgadmin
```

</details>

<details>
<summary><strong>Using npm</strong></summary>

```bash
# Start all services in detached mode
npm run docker:up

# Start only the database
npm run docker:db

# Stop all services
npm run docker:down

# View logs (follow mode)
npm run docker:logs

# Rebuild containers
npm run docker:build

# Restart services
npm run docker:restart

# Stop and remove all data (including volumes)
npm run docker:clean

# Start pgAdmin
npm run docker:pgadmin
```

</details>

### Using Docker Compose Directly

For development mode (dependencies only):

```bash
# Start dependencies
docker-compose -f docker-compose.dev.yml up -d

# Stop dependencies
docker-compose -f docker-compose.dev.yml down

# View logs
docker-compose -f docker-compose.dev.yml logs -f
```

For full stack mode:

```bash
# Start all services
docker-compose up -d

# Start specific service
docker-compose up -d postgres

# Stop all services
docker-compose down

# View logs
docker-compose logs -f

# Execute commands in running container
docker-compose exec app yarn db:studio
docker-compose exec postgres psql -U eshet_user -d eshet_games
```

## Environment Variables

### Required Variables

- `DATABASE_URL`: PostgreSQL connection string
- `NEXTAUTH_SECRET`: Secret key for NextAuth (generate with `openssl rand -base64 32`)

### Optional Variables

- `GOOGLE_CLIENT_ID`: Google OAuth client ID
- `GOOGLE_CLIENT_SECRET`: Google OAuth client secret
- `GITHUB_CLIENT_ID`: GitHub OAuth client ID
- `GITHUB_CLIENT_SECRET`: GitHub OAuth client secret
- `SOCKET_SERVER_URL`: Socket.io server URL (default: http://localhost:3001)

### Configuration Files

- `.env.local.template`: Template for local development with Docker dependencies (recommended)
- `.env.docker`: Template environment file for full Docker stack
- `.env`: Your actual environment file (copy from appropriate template)
- `.env.example`: Original template for local development without Docker

**Which environment file to use?**

- **Local dev with Docker deps**: Copy `.env.local.template` to `.env.local`
- **Full Docker stack**: Copy `.env.docker` to `.env`
- **No Docker**: Copy `.env.example` to `.env`

### Security Notes

⚠️ **IMPORTANT**: Environment files with actual secrets are in `.gitignore` and will NOT be committed:

- `.env`, `.env.local`, `.env.development`, `.env.production`, `.env.test`

✅ **Safe to commit** (templates with placeholder values only):

- `.env.example`, `.env.local.template`, `.env.docker`

**Development credentials** in templates:

- Username: `eshet_user`, Password: `eshet_password`
- These are for **local development only**
- **DO NOT use in production** - change before deploying

📖 See [SECURITY.md](SECURITY.md) for comprehensive security guidelines.

## Database Management

### Accessing the Database

**Via psql in Docker:**

```bash
docker-compose exec postgres psql -U eshet_user -d eshet_games
```

**Via local psql:**

```bash
psql postgresql://eshet_user:eshet_password@localhost:5432/eshet_games
```

**Via Prisma Studio:**

```bash
# If running app locally
yarn db:studio

# If running app in Docker
docker-compose exec app yarn db:studio
```

### Database Schema Management

The Prisma schema is automatically pushed to the database when the application starts. To manually manage the schema:

<details open>
<summary><strong>Using Yarn</strong></summary>

```bash
# Generate Prisma Client
yarn db:generate

# Push schema changes
yarn db:push

# Open Prisma Studio
yarn db:studio
```

</details>

<details>
<summary><strong>Using npm</strong></summary>

```bash
# Generate Prisma Client
npm run db:generate

# Push schema changes
npm run db:push

# Open Prisma Studio
npm run db:studio
```

</details>

### Seed Data

To add initial game data, you have two options:

**Option 1: Use Prisma Studio**

```bash
yarn db:studio
# Manually add games through the UI
```

**Option 2: Create a seed script**

```bash
# Create prisma/seed.ts and run:
npx prisma db seed
```

**Option 3: SQL Script**
Edit `docker/init-db/02-seed-data.sql` and uncomment the sample INSERT statements.

## Troubleshooting

### Environment Variable Not Found Error

If you see `Error: Environment variable not found: DATABASE_URL` when running Prisma commands:

**Problem:**
```
Error: Prisma schema validation - (get-config wasm)
Error code: P1012
error: Environment variable not found: DATABASE_URL.
```

**Solution:**

<details>
<summary><strong>Using Yarn</strong></summary>

```bash
# 1. Make sure .env.local exists and has DATABASE_URL set
cp .env.local.template .env.local
nano .env.local  # Edit and set your values

# 2. Verify the file exists
cat .env.local | grep DATABASE_URL

# 3. The scripts automatically use dotenv-cli to load .env.local
yarn db:generate
yarn db:push
```
</details>

<details>
<summary><strong>Using npm</strong></summary>

```bash
# 1. Make sure .env.local exists and has DATABASE_URL set
cp .env.local.template .env.local
nano .env.local  # Edit and set your values

# 2. Verify the file exists
cat .env.local | grep DATABASE_URL

# 3. The scripts automatically use dotenv-cli to load .env.local
npm run db:generate
npm run db:push
```
</details>

**Why this happens:**
- Prisma CLI doesn't automatically load `.env.local` files (unlike Next.js)
- The project uses `dotenv-cli` to load environment variables before running Prisma commands
- Make sure you've created `.env.local` from the template and set your `DATABASE_URL`

### Port Already in Use

If port 5432, 3000, or 3001 is already in use:

```bash
# Check what's using the port
lsof -i :5432
lsof -i :3000
lsof -i :3001

# Stop the conflicting service or change ports in docker-compose.yml
```

### Database Connection Issues

```bash
# Check if database is running
docker-compose ps

# Check database logs
docker-compose logs postgres

# Verify database is healthy
docker-compose exec postgres pg_isready -U eshet_user
```

### Prisma Schema Issues

```bash
# Regenerate Prisma Client
yarn db:generate

# Reset and push schema
yarn db:push --force-reset
```

### Container Issues

```bash
# Restart all services
yarn docker:restart

# Rebuild containers
yarn docker:build

# Complete cleanup and restart
yarn docker:clean
yarn docker:up
```

### View Container Logs

```bash
# All services
docker-compose logs -f

# Specific service
docker-compose logs -f postgres
docker-compose logs -f app
```

## Production Deployment

For production deployments:

1. **Update environment variables:**

   - Generate a strong `NEXTAUTH_SECRET`
   - Set `NEXTAUTH_URL` to your production domain
   - Configure OAuth credentials for production
   - Use a managed PostgreSQL service (Supabase, Neon, Railway, AWS RDS)

2. **Use production build:**

```bash
# Update Dockerfile to use production stage
# Build with production environment
docker-compose -f docker-compose.prod.yml up -d
```

3. **Security considerations:**

   - Never commit `.env` files
   - Use secrets management (Docker Swarm secrets, Kubernetes secrets)
   - Enable SSL/TLS for database connections
   - Use strong passwords for database users
   - Configure proper firewall rules

4. **Database backups:**

```bash
# Create backup
docker-compose exec postgres pg_dump -U eshet_user eshet_games > backup.sql

# Restore backup
docker-compose exec -T postgres psql -U eshet_user eshet_games < backup.sql
```

## Development Workflow

### Recommended Setup (Local App + Docker Dependencies)

This is the **best setup for active development and debugging**:

<details open>
<summary><strong>Using Yarn</strong></summary>

1. **Start Docker dependencies**:

```bash
yarn docker:dev:up
```

2. **Set up your environment**:

```bash
cp .env.local.template .env.local
# Edit .env.local and set NEXTAUTH_SECRET
```

3. **Initialize the database**:

```bash
yarn install
yarn db:generate
yarn db:push
```

4. **Run the app locally**:

```bash
yarn dev
```

5. **Access your services**:

   - Application: http://localhost:3000 (with full debugging)
   - pgAdmin: http://localhost:5050 (database UI)
   - Prisma Studio: `yarn db:studio`

</details>

<details>
<summary><strong>Using npm</strong></summary>

1. **Start Docker dependencies**:

```bash
npm run docker:dev:up
```

2. **Set up your environment**:

```bash
cp .env.local.template .env.local
# Edit .env.local and set NEXTAUTH_SECRET
```

3. **Initialize the database**:

```bash
npm install
npm run db:generate
npm run db:push
```

4. **Run the app locally**:

```bash
npm run dev
```

5. **Access your services**:

   - Application: http://localhost:3000 (with full debugging)
   - pgAdmin: http://localhost:5050 (database UI)
   - Prisma Studio: `npm run db:studio`

</details>

**Benefits:**

- Full IDE debugging support (breakpoints, step-through, etc.)
- Fastest hot reload
- Direct access to console logs
- Easy inspection of variables and state
- Persistent database in Docker
- Visual database management

### Alternative: Database Only Setup

Using the main compose file with just the database:

<details>
<summary><strong>Using Yarn</strong></summary>

1. Run PostgreSQL in Docker: `yarn docker:db`
2. Run Next.js locally: `yarn dev`
3. Optionally start pgAdmin: `yarn docker:pgadmin`

</details>

<details>
<summary><strong>Using npm</strong></summary>

1. Run PostgreSQL in Docker: `npm run docker:db`
2. Run Next.js locally: `npm run dev`
3. Optionally start pgAdmin: `npm run docker:pgadmin`

</details>

### Full Docker Setup

If you prefer everything in Docker (not recommended for active development):

<details>
<summary><strong>Using Yarn</strong></summary>

1. Start all services: `yarn docker:up`
2. Make code changes
3. Changes are reflected via volume mounting
4. Next.js hot reload works inside Docker
5. View logs: `yarn docker:logs`

</details>

<details>
<summary><strong>Using npm</strong></summary>

1. Start all services: `npm run docker:up`
2. Make code changes
3. Changes are reflected via volume mounting
4. Next.js hot reload works inside Docker
5. View logs: `npm run docker:logs`

</details>

## Data Persistence

Docker volumes ensure your data persists across container restarts:

- `postgres_data`: Database files
- `pgadmin_data`: pgAdmin configuration

To completely remove all data:

```bash
yarn docker:clean
```

## Network Architecture

All services run in a custom bridge network (`eshet-network`), allowing:

- Service discovery by name (e.g., `postgres`, `app`)
- Isolated network environment
- Easy inter-service communication

## How Environment Variables Work

This project uses `dotenv-cli` to ensure Prisma commands can access environment variables:

### Why dotenv-cli?

- **Next.js** automatically loads `.env.local` for the application
- **Prisma CLI** does NOT automatically load `.env.local`
- **Solution**: All Prisma scripts use `dotenv-cli` to load `.env.local` before running

### What This Means for You

✅ **Just works** - Run `yarn db:push`, `yarn db:generate`, `yarn db:studio` normally
✅ **No manual exports** - Don't need to `export DATABASE_URL=...`
✅ **Secure** - `.env.local` is in `.gitignore` and never committed
✅ **Consistent** - Same environment variables for Next.js and Prisma

### Behind the Scenes

<details>
<summary>How the scripts work (Click to expand)</summary>

All Prisma commands in [package.json](package.json:10-12) use this pattern:

```json
"db:push": "dotenv -e .env.local -- prisma db push"
```

This:
1. Loads variables from `.env.local`
2. Passes them to Prisma
3. Runs the Prisma command

**You don't need to do anything special** - just run the scripts normally!
</details>

## Next Steps

After setup:

1. Access the application at http://localhost:3000
2. Create your first parent account
3. Add child profiles
4. Use Prisma Studio to add games: `yarn db:studio` or `npm run db:studio`
5. Configure OAuth providers in `.env.local` (optional)
6. Start building and playing games!

## Additional Resources

- [Docker Documentation](https://docs.docker.com/)
- [Docker Compose Documentation](https://docs.docker.com/compose/)
- [Prisma Documentation](https://www.prisma.io/docs/)
- [Next.js Documentation](https://nextjs.org/docs)
- [PostgreSQL Documentation](https://www.postgresql.org/docs/)

## Support

For issues or questions:

1. Check the troubleshooting section above
2. Review Docker logs: `yarn docker:logs`
3. Verify environment variables in `.env`
4. Ensure Docker and Docker Compose are up to date
