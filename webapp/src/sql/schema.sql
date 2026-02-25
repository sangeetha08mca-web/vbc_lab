-- ============================================================
-- Women's Health Blog — Database Schema
-- Generated: 2026-02-24
-- Run in: Supabase SQL Editor or any PostgreSQL client
-- ============================================================

-- ============================================================
-- ENUMS
-- ============================================================

CREATE TYPE "PostStatus" AS ENUM ('DRAFT', 'PUBLISHED', 'ARCHIVED');
CREATE TYPE "SubscriberStatus" AS ENUM ('ACTIVE', 'UNSUBSCRIBED');

-- ============================================================
-- TABLES
-- ============================================================

-- Author: blog authors (auto-created on first OAuth login)
CREATE TABLE "Author" (
    "id"        UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    "name"      TEXT NOT NULL,
    "email"     TEXT NOT NULL UNIQUE,
    "avatarUrl" TEXT,
    "bio"       TEXT,
    "createdAt" TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    "updatedAt" TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Post: blog posts with markdown content and email tracking
CREATE TABLE "Post" (
    "id"               UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    "slug"             TEXT NOT NULL UNIQUE,
    "title"            TEXT NOT NULL,
    "excerpt"          TEXT,
    "content_markdown" TEXT NOT NULL,
    "coverImage"       TEXT,
    "author_id"        UUID NOT NULL REFERENCES "Author"("id"),
    "is_paid"          BOOLEAN NOT NULL DEFAULT FALSE,
    "status"           "PostStatus" NOT NULL DEFAULT 'DRAFT',
    "emailSentAt"      TIMESTAMPTZ,         -- set when newsletter is sent (idempotency guard)
    "publishedAt"      TIMESTAMPTZ,
    "createdAt"        TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    "updatedAt"        TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Subscriber: newsletter subscribers with optional Stripe billing info
CREATE TABLE "Subscriber" (
    "id"                     UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    "authorId"               UUID NOT NULL REFERENCES "Author"("id"),
    "email"                  TEXT NOT NULL,
    "status"                 "SubscriberStatus" NOT NULL DEFAULT 'ACTIVE',
    "stripeCustomerId"       TEXT,           -- Stripe customer ID for paid subscribers
    "stripeSubscriptionId"   TEXT,           -- active Stripe subscription ID
    "stripePriceId"          TEXT,           -- Stripe price ID purchased
    "stripeCurrentPeriodEnd" TIMESTAMPTZ,    -- subscription renewal date
    "createdAt"              TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    "updatedAt"              TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE ("authorId", "email")             -- one subscription per author per email
);

-- Rating: per-post subscriber ratings (1–5 stars)
CREATE TABLE "Rating" (
    "id"        UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    "postId"    UUID NOT NULL REFERENCES "Post"("id"),
    "email"     TEXT NOT NULL,
    "score"     INTEGER NOT NULL CHECK ("score" BETWEEN 1 AND 5),
    "comment"   TEXT,
    "createdAt" TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE ("postId", "email")               -- one rating per post per email
);

-- ============================================================
-- INDEXES
-- ============================================================

CREATE INDEX IF NOT EXISTS idx_post_author     ON "Post"("author_id");
CREATE INDEX IF NOT EXISTS idx_post_status     ON "Post"("status");
CREATE INDEX IF NOT EXISTS idx_post_slug       ON "Post"("slug");
CREATE INDEX IF NOT EXISTS idx_subscriber_author ON "Subscriber"("authorId");
CREATE INDEX IF NOT EXISTS idx_subscriber_status ON "Subscriber"("status");
CREATE INDEX IF NOT EXISTS idx_rating_post     ON "Rating"("postId");

-- ============================================================
-- TRIGGERS: auto-update updatedAt on row changes
-- ============================================================

CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW."updatedAt" = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE OR REPLACE TRIGGER author_updated_at
    BEFORE UPDATE ON "Author"
    FOR EACH ROW EXECUTE FUNCTION update_updated_at();

CREATE OR REPLACE TRIGGER post_updated_at
    BEFORE UPDATE ON "Post"
    FOR EACH ROW EXECUTE FUNCTION update_updated_at();

CREATE OR REPLACE TRIGGER subscriber_updated_at
    BEFORE UPDATE ON "Subscriber"
    FOR EACH ROW EXECUTE FUNCTION update_updated_at();
