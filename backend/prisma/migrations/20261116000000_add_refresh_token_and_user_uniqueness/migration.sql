-- -----------------------------------------------------------
-- Migration: Add refresh tokens and user-scoped uniqueness
-- -----------------------------------------------------------
-- Changes:
-- 1. Add passwordVersion to User (for JWT invalidation on password change)
-- 2. Remove global unique indexes on Vehicle (plate, renavam, chassis)
-- 3. Add user-scoped unique indexes on Vehicle (userId + plate/renavam/chassis)
-- 4. Create RefreshToken table for HttpOnly cookie-based session rotation
-- -----------------------------------------------------------

-- 1. Add passwordVersion to User
ALTER TABLE "User" ADD COLUMN "passwordVersion" INT NOT NULL DEFAULT 0;

-- 2. Remove global unique indexes (they leak cross-user vehicle existence)
DROP INDEX IF EXISTS "Vehicle_plate_key";
DROP INDEX IF EXISTS "Vehicle_renavam_key";
DROP INDEX IF EXISTS "Vehicle_chassis_key";

-- 3. Add user-scoped unique indexes
CREATE UNIQUE INDEX "Vehicle_userId_plate_key" ON "Vehicle" ("userId", "plate") WHERE "plate" IS NOT NULL;
CREATE UNIQUE INDEX "Vehicle_userId_renavam_key" ON "Vehicle" ("userId", "renavam") WHERE "renavam" IS NOT NULL;
CREATE UNIQUE INDEX "Vehicle_userId_chassis_key" ON "Vehicle" ("userId", "chassis") WHERE "chassis" IS NOT NULL;

-- 4. Create RefreshToken table
CREATE TABLE "RefreshToken" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "tokenHash" TEXT NOT NULL,
    "userId" UUID NOT NULL,
    "expiresAt" TIMESTAMP(3) NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "RefreshToken_pkey" PRIMARY KEY ("id")
);

-- Unique index on tokenHash for fast lookup
CREATE UNIQUE INDEX "RefreshToken_tokenHash_key" ON "RefreshToken" ("tokenHash");

-- Index on userId for cascade delete and invalidation
CREATE INDEX "RefreshToken_userId_idx" ON "RefreshToken" ("userId");

-- Index on expiresAt for cleanup of expired tokens
CREATE INDEX "RefreshToken_expiresAt_idx" ON "RefreshToken" ("expiresAt");

-- Foreign key: cascade delete when user is deleted
ALTER TABLE "RefreshToken" ADD CONSTRAINT "RefreshToken_userId_fkey"
    FOREIGN KEY ("userId") REFERENCES "User" ("id") ON DELETE CASCADE ON UPDATE CASCADE;
