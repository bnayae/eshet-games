-- PostgreSQL initialization script for Eshet Games
-- This script runs automatically when the database is first created

-- Enable required extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Create additional indexes for performance (beyond what Prisma creates)
-- Note: Prisma will create the main schema, this is just for any additional setup

-- Set timezone to UTC for consistency
SET timezone = 'UTC';

-- Grant necessary permissions
GRANT ALL PRIVILEGES ON DATABASE eshet_games TO eshet_user;

-- Log initialization
DO $$
BEGIN
  RAISE NOTICE 'Eshet Games database initialized successfully';
  RAISE NOTICE 'Database: eshet_games';
  RAISE NOTICE 'User: eshet_user';
  RAISE NOTICE 'Timestamp: %', NOW();
END $$;
