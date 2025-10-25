# Security Guidelines for Eshet Games

This document outlines security best practices for managing environment variables, secrets, and sensitive data in the Eshet Games project.

## How Environment Variables Work

This project uses a multi-layered approach to handle environment variables securely:

1. **Next.js** - Automatically loads `.env.local` for the application
2. **Prisma CLI** - Uses `dotenv-cli` to load `.env.local` for database commands
3. **Docker** - Uses `.env` or `.env.docker` templates for container configuration

**Important:** All Prisma commands (`yarn db:push`, `yarn db:generate`, `yarn db:studio`) automatically load `.env.local` using `dotenv-cli`. You don't need to manually export environment variables.

## Environment Variables Security

### Files and Git Management

**Safe to Commit (Templates Only):**
- ✅ `.env.example` - Generic template with placeholder values
- ✅ `.env.local.template` - Local development template
- ✅ `.env.docker` - Docker template with dev credentials

**NEVER Commit (Automatically Ignored):**
- ❌ `.env` - Your actual environment file
- ❌ `.env.local` - Local environment overrides
- ❌ `.env.development` - Development environment
- ❌ `.env.production` - Production environment
- ❌ `.env.test` - Test environment

### What's Protected

The `.gitignore` file is configured to:
- Exclude ALL `.env` files except templates
- Keep template files for easy setup
- Prevent accidental commits of secrets

```bash
# View ignored files
git status --ignored

# Check if a file would be ignored
git check-ignore .env
```

## Sensitive Data Checklist

### Database Credentials

**Development (Local Docker):**
- Username: `eshet_user`
- Password: `eshet_password` (dev only - safe in templates)
- Database: `eshet_games`
- **Note:** These are development credentials only and are safe to include in templates

**Production:**
- ⚠️ NEVER use default credentials
- Use strong, randomly generated passwords
- Store in secure secrets management (see below)
- Use managed database services with IAM authentication when possible

### NextAuth Secret

```bash
# Generate a secure secret
openssl rand -base64 32
```

- ⚠️ CRITICAL: Generate a unique secret for each environment
- Never reuse secrets across environments
- Never commit the actual secret
- Store production secrets in secrets management

### OAuth Credentials

**Google OAuth:**
- Get from: https://console.cloud.google.com/
- ⚠️ DO NOT commit `GOOGLE_CLIENT_ID` or `GOOGLE_CLIENT_SECRET`
- Use different credentials for dev/staging/production

**GitHub OAuth:**
- Get from: https://github.com/settings/developers
- ⚠️ DO NOT commit `GITHUB_CLIENT_ID` or `GITHUB_CLIENT_SECRET`
- Configure separate OAuth apps for each environment

## Environment Setup Guide

### Local Development

<details>
<summary><strong>Using Yarn</strong></summary>

```bash
# 1. Copy the appropriate template
cp .env.local.template .env.local

# 2. Generate NextAuth secret
openssl rand -base64 32

# 3. Edit .env.local and paste the secret
nano .env.local  # or use your preferred editor

# 4. Add OAuth credentials (optional)
# Leave empty for development without OAuth

# 5. Install dependencies (includes dotenv-cli for Prisma commands)
yarn install

# 6. Now you can run Prisma commands (they automatically load .env.local)
yarn db:generate
yarn db:push
```

**Note:** All Prisma commands (`db:push`, `db:generate`, `db:studio`) automatically load environment variables from `.env.local` using `dotenv-cli`. You don't need to manually export variables.
</details>

<details>
<summary><strong>Using npm</strong></summary>

```bash
# 1. Copy the appropriate template
cp .env.local.template .env.local

# 2. Generate NextAuth secret
openssl rand -base64 32

# 3. Edit .env.local and paste the secret
nano .env.local  # or use your preferred editor

# 4. Add OAuth credentials (optional)
# Leave empty for development without OAuth

# 5. Install dependencies (includes dotenv-cli for Prisma commands)
npm install

# 6. Now you can run Prisma commands (they automatically load .env.local)
npm run db:generate
npm run db:push
```

**Note:** All Prisma commands (`db:push`, `db:generate`, `db:studio`) automatically load environment variables from `.env.local` using `dotenv-cli`. You don't need to manually export variables.
</details>

### Docker Development (Full Stack)

<details>
<summary><strong>Using Yarn</strong></summary>

```bash
# 1. Copy the Docker template
cp .env.docker .env

# 2. Generate NextAuth secret
openssl rand -base64 32

# 3. Edit .env and paste the secret
nano .env

# 4. Install dependencies
yarn install

# 5. (Optional) Change database password if needed
# Update both .env and docker-compose.yml

# 6. Start Docker services
yarn docker:up
```
</details>

<details>
<summary><strong>Using npm</strong></summary>

```bash
# 1. Copy the Docker template
cp .env.docker .env

# 2. Generate NextAuth secret
openssl rand -base64 32

# 3. Edit .env and paste the secret
nano .env

# 4. Install dependencies
npm install

# 5. (Optional) Change database password if needed
# Update both .env and docker-compose.yml

# 6. Start Docker services
npm run docker:up
```
</details>

## Production Security

### Environment Variables

**DO NOT** hardcode secrets in:
- Docker Compose files
- Dockerfiles
- Application code
- Configuration files committed to git

**DO** use:
- Environment variables from secure sources
- Secrets management services
- Container orchestration secrets (Kubernetes, Docker Swarm)
- Platform-specific secret management (Railway, Vercel, etc.)

### Secrets Management Options

**Cloud Providers:**
- **AWS**: Secrets Manager, Parameter Store, KMS
- **Google Cloud**: Secret Manager
- **Azure**: Key Vault

**Container Orchestration:**
- **Kubernetes**: Kubernetes Secrets, External Secrets Operator
- **Docker Swarm**: Docker Secrets
- **Nomad**: Vault Integration

**Platform Services:**
- **Vercel**: Environment Variables (encrypted at rest)
- **Railway**: Environment Variables
- **Render**: Environment Variables
- **Heroku**: Config Vars

**Self-Hosted:**
- **HashiCorp Vault**: Enterprise-grade secrets management
- **Doppler**: Centralized secrets management
- **Infisical**: Open-source secrets management

### Production Checklist

- [ ] Generate unique `NEXTAUTH_SECRET` for production
- [ ] Use strong database credentials (20+ characters, random)
- [ ] Store all secrets in secrets management service
- [ ] Configure OAuth apps specifically for production URLs
- [ ] Enable SSL/TLS for all connections
- [ ] Use managed database services with encryption
- [ ] Enable database connection pooling
- [ ] Set up database backups
- [ ] Configure proper CORS settings
- [ ] Enable rate limiting
- [ ] Set up monitoring and alerts
- [ ] Review and rotate secrets regularly
- [ ] Use read-only database users where possible
- [ ] Enable audit logging

## Docker Security

### Development

The development credentials in templates are:
- Only for local development
- Not secure for production
- Should be changed if exposed publicly

### Production

For production Docker deployments:

**Docker Secrets (Swarm Mode):**
```yaml
secrets:
  db_password:
    external: true
  nextauth_secret:
    external: true

services:
  app:
    secrets:
      - db_password
      - nextauth_secret
    environment:
      - NEXTAUTH_SECRET_FILE=/run/secrets/nextauth_secret
```

**Environment Variables from Files:**
```yaml
services:
  app:
    env_file:
      - .env.production  # Not committed to git
```

**Build-time vs Runtime:**
- ⚠️ Never use `ARG` for secrets (visible in image layers)
- ✅ Use `ENV` with runtime injection
- ✅ Use multi-stage builds to exclude secrets from final image

## Monitoring and Detection

### Pre-commit Hooks

Pre-commit hooks are **already configured** in this project to prevent accidental commits of secrets.

**How it works:**
- Husky is installed and configured automatically when you run `yarn install` or `npm install`
- Before each commit, the `check-secrets` script scans staged files for potential secrets
- If secrets are detected, the commit is blocked with detailed error messages

**What's checked:**
- ✅ `.env`, `.env.local` and similar files are blocked completely
- ✅ NextAuth secrets (excluding placeholders in templates)
- ✅ OAuth client secrets (Google, GitHub)
- ✅ Database connection strings with real passwords
- ✅ Private keys (RSA, EC, OpenSSH)
- ✅ API keys and tokens

**Testing the hook:**

<details>
<summary>Yarn (Click to expand)</summary>

```bash
# Test the secret checker manually
yarn check-secrets

# The hook runs automatically on git commit
# To bypass (NOT recommended):
git commit --no-verify
```
</details>

<details>
<summary>npm (Click to expand)</summary>

```bash
# Test the secret checker manually
npm run check-secrets

# The hook runs automatically on git commit
# To bypass (NOT recommended):
git commit --no-verify
```
</details>

### Secret Scanning Tools

Additional tools to scan for committed secrets:

- **git-secrets**: https://github.com/awslabs/git-secrets
- **gitleaks**: https://github.com/gitleaks/gitleaks
- **truffleHog**: https://github.com/trufflesecurity/trufflehog

<details>
<summary>Example with gitleaks (Click to expand)</summary>

```bash
# Using Docker
docker run -v ${PWD}:/path ghcr.io/gitleaks/gitleaks:latest detect --source="/path" -v

# Or install locally
brew install gitleaks  # macOS
gitleaks detect -v
```
</details>

### GitHub Security

Enable on your repository:
- Dependabot alerts
- Secret scanning
- Code scanning (CodeQL)
- Branch protection rules

## What to Do If Secrets Are Leaked

### Immediate Actions

1. **Rotate the compromised secret immediately**
   ```bash
   # Generate new secret
   openssl rand -base64 32

   # Update in all environments
   # Restart all services
   ```

2. **Revoke OAuth credentials**
   - Google Cloud Console → Delete OAuth client
   - GitHub Settings → Revoke OAuth app
   - Create new credentials

3. **Change database passwords**
   ```sql
   ALTER USER eshet_user WITH PASSWORD 'new_secure_password';
   ```

4. **Review access logs**
   - Check for unauthorized access
   - Monitor for suspicious activity

5. **Remove from Git history** (if committed)
   ```bash
   # Use BFG Repo Cleaner or git-filter-repo
   git filter-repo --path .env --invert-paths

   # Force push (coordinate with team!)
   git push origin --force --all
   ```

### Prevention

- Use `.env.local` for local secrets (already in `.gitignore`)
- Never `git add -A` without reviewing changes
- Use `git diff --staged` before committing
- Enable secret scanning in your CI/CD
- Regularly audit environment files

## Additional Resources

- [OWASP Secrets Management Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Secrets_Management_Cheat_Sheet.html)
- [12-Factor App: Config](https://12factor.net/config)
- [Next.js Environment Variables](https://nextjs.org/docs/basic-features/environment-variables)
- [Prisma Connection Management](https://www.prisma.io/docs/guides/performance-and-optimization/connection-management)
- [NextAuth.js Security](https://next-auth.js.org/security)

## Questions?

If you're unsure whether something is safe to commit:
1. Check if it's a template file (`.example`, `.template`, or `.docker`)
2. Verify it contains only placeholder values
3. Ensure no real credentials, API keys, or secrets are present
4. When in doubt, **don't commit it**

Remember: **It's always safer to regenerate a secret than to risk a security breach.**
