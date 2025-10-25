#!/usr/bin/env node

/**
 * Pre-commit hook to check for accidentally committed secrets
 * This script checks staged files for common secret patterns
 */

const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

// Patterns that might indicate secrets
const SECRET_PATTERNS = [
  {
    pattern: /NEXTAUTH_SECRET\s*=\s*["'][^"']{20,}["']/,
    message: 'Found potential NextAuth secret',
    exclude: ['.env.example', '.env.local.template', '.env.docker', 'SECURITY.md', 'README-DOCKER.md']
  },
  {
    pattern: /GOOGLE_CLIENT_SECRET\s*=\s*["'][^"']{10,}["']/,
    message: 'Found potential Google OAuth secret',
    exclude: ['.env.example', '.env.local.template', '.env.docker']
  },
  {
    pattern: /GITHUB_CLIENT_SECRET\s*=\s*["'][^"']{10,}["']/,
    message: 'Found potential GitHub OAuth secret',
    exclude: ['.env.example', '.env.local.template', '.env.docker']
  },
  {
    pattern: /postgres:\/\/[^:]+:[^@]{8,}@/,
    message: 'Found potential database connection string with password',
    exclude: ['.env.example', '.env.local.template', '.env.docker', 'docker-compose.yml', 'docker-compose.dev.yml', 'README-DOCKER.md', 'SECURITY.md', 'Dockerfile']
  },
  {
    pattern: /-----BEGIN (RSA |EC |OPENSSH |DSA )?PRIVATE KEY-----/,
    message: 'Found potential private key',
    exclude: []
  },
  {
    pattern: /sk_live_[0-9a-zA-Z]{24,}/,
    message: 'Found potential Stripe secret key',
    exclude: []
  },
  {
    pattern: /api[_-]?key\s*[:=]\s*["'][^"']{16,}["']/i,
    message: 'Found potential API key',
    exclude: ['.env.example', '.env.local.template', '.env.docker']
  }
];

// Files that should never be committed with real values
const FORBIDDEN_FILES = [
  '.env',
  '.env.local',
  '.env.development',
  '.env.production',
  '.env.test'
];

function getStagedFiles() {
  try {
    const output = execSync('git diff --cached --name-only --diff-filter=ACM', {
      encoding: 'utf8',
      stdio: ['pipe', 'pipe', 'ignore']
    });
    return output.trim().split('\n').filter(Boolean);
  } catch (error) {
    // Not a git repo or no staged files
    return [];
  }
}

function checkFile(filePath) {
  const fileName = path.basename(filePath);
  const errors = [];

  // Check if this is a forbidden file
  if (FORBIDDEN_FILES.includes(fileName)) {
    errors.push({
      file: filePath,
      line: 0,
      message: `❌ FORBIDDEN: ${fileName} should never be committed (contains secrets)`
    });
    return errors;
  }

  // Don't check binary files, node_modules, etc.
  if (
    filePath.includes('node_modules/') ||
    filePath.includes('.git/') ||
    filePath.match(/\.(jpg|jpeg|png|gif|ico|pdf|zip|tar|gz|exe|dll|so|dylib)$/i)
  ) {
    return errors;
  }

  try {
    const content = fs.readFileSync(filePath, 'utf8');
    const lines = content.split('\n');

    SECRET_PATTERNS.forEach(({ pattern, message, exclude }) => {
      // Skip if file is in exclude list
      if (exclude.some(excludeFile => filePath.includes(excludeFile))) {
        return;
      }

      lines.forEach((line, index) => {
        if (pattern.test(line)) {
          // Additional check: skip if it's a placeholder value
          if (
            line.includes('your-secret-key-here') ||
            line.includes('CHANGE_ME') ||
            line.includes('generate-with-openssl') ||
            line.includes('eshet_password') || // Dev password in templates
            line.includes('user:password@') // Generic placeholder
          ) {
            return;
          }

          errors.push({
            file: filePath,
            line: index + 1,
            message: `⚠️  ${message}`,
            content: line.trim()
          });
        }
      });
    });
  } catch (error) {
    // Skip files that can't be read
  }

  return errors;
}

function main() {
  console.log('🔍 Checking for accidentally committed secrets...\n');

  const stagedFiles = getStagedFiles();

  if (stagedFiles.length === 0) {
    console.log('ℹ️  No staged files to check (not a git repo or no files staged)');
    process.exit(0);
  }

  let allErrors = [];

  stagedFiles.forEach(file => {
    const errors = checkFile(file);
    allErrors = allErrors.concat(errors);
  });

  if (allErrors.length > 0) {
    console.error('❌ COMMIT BLOCKED: Potential secrets detected!\n');

    allErrors.forEach(error => {
      console.error(`${error.message}`);
      console.error(`   File: ${error.file}:${error.line}`);
      if (error.content) {
        console.error(`   Content: ${error.content.substring(0, 100)}...`);
      }
      console.error('');
    });

    console.error('📖 To fix this:');
    console.error('   1. Remove the secret from the file');
    console.error('   2. Use environment variables instead');
    console.error('   3. Never commit .env files (use .env.example templates)');
    console.error('   4. See SECURITY.md for more information\n');

    process.exit(1);
  }

  console.log('✅ No secrets detected in staged files');
  console.log('');
  process.exit(0);
}

main();
