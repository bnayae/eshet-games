-- Seed data for Eshet Games
-- This script will be executed AFTER Prisma schema is pushed
-- Note: Run this manually after Prisma initializes the schema, or use Prisma seed

-- This file is a placeholder for initial game data
-- You should populate it with actual games after the schema is created
-- Or better yet, use a Prisma seed script (see prisma/seed.ts)

-- Example structure (uncomment and modify after schema is created):
/*
-- Sample Games
INSERT INTO "Game" (id, name, description, category, "minAge", "maxAge", difficulty, "isMultiplayer", "maxPlayers", "minPlayers", "estimatedDuration", "isActive", "createdAt", "updatedAt")
VALUES
  ('game_math_001', 'Number Explorer', 'Learn basic addition and subtraction', 'MATH', 4, 7, 'easy', false, 1, 1, 10, true, NOW(), NOW()),
  ('game_math_002', 'Multiplication Master', 'Practice multiplication tables', 'MATH', 7, 10, 'medium', false, 1, 1, 15, true, NOW(), NOW()),
  ('game_reading_001', 'Word Builder', 'Build words from letters', 'READING', 5, 8, 'easy', false, 1, 1, 10, true, NOW(), NOW()),
  ('game_memory_001', 'Memory Match', 'Classic memory matching game', 'MEMORY', 4, 12, 'easy', true, 4, 1, 10, true, NOW(), NOW()),
  ('game_logic_001', 'Pattern Detective', 'Identify and complete patterns', 'LOGIC', 6, 10, 'medium', false, 1, 1, 15, true, NOW(), NOW())
ON CONFLICT (id) DO NOTHING;
*/

-- Log
DO $$
BEGIN
  RAISE NOTICE 'Seed data script executed (currently empty - populate after Prisma schema is ready)';
END $$;
