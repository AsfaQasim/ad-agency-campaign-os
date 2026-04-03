-- ============================================================
-- Campaign Management System — PostgreSQL Schema
-- Features: UUID PKs, Soft Delete, Daily Metrics, AI Briefs
-- ============================================================

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ─────────────────────────────────────────────
-- Users (JWT Authentication)
-- ─────────────────────────────────────────────
CREATE TABLE users (
    id            UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    email         VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    full_name     VARCHAR(150) NOT NULL,
    role          VARCHAR(50) DEFAULT 'analyst'
                  CHECK (role IN ('admin', 'manager', 'analyst')),
    created_at    TIMESTAMPTZ DEFAULT NOW(),
    updated_at    TIMESTAMPTZ DEFAULT NOW()
);

-- ─────────────────────────────────────────────
-- Clients
-- ─────────────────────────────────────────────
CREATE TABLE clients (
    id            UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name          VARCHAR(255) NOT NULL,
    industry      VARCHAR(100),
    contact_email VARCHAR(255),
    logo_url      VARCHAR(500),
    created_at    TIMESTAMPTZ DEFAULT NOW(),
    deleted_at    TIMESTAMPTZ DEFAULT NULL          -- soft delete
);

-- ─────────────────────────────────────────────
-- Campaigns  (soft delete via deleted_at)
-- ─────────────────────────────────────────────
CREATE TABLE campaigns (
    id            UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    client_id     UUID REFERENCES clients(id) ON DELETE CASCADE,
    name          VARCHAR(255) NOT NULL,
    status        VARCHAR(50)  DEFAULT 'draft'
                  CHECK (status IN ('draft','active','paused','completed')),
    platform      VARCHAR(50)  NOT NULL
                  CHECK (platform IN ('Google Ads','Meta','TikTok','LinkedIn','Twitter','Programmatic')),
    budget        NUMERIC(12,2) NOT NULL DEFAULT 0,
    spend         NUMERIC(12,2) NOT NULL DEFAULT 0,
    impressions   BIGINT DEFAULT 0,
    clicks        BIGINT DEFAULT 0,
    conversions   INT    DEFAULT 0,
    revenue       NUMERIC(12,2) DEFAULT 0,
    start_date    DATE NOT NULL,
    end_date      DATE,
    created_by    UUID REFERENCES users(id),
    created_at    TIMESTAMPTZ DEFAULT NOW(),
    updated_at    TIMESTAMPTZ DEFAULT NOW(),
    deleted_at    TIMESTAMPTZ DEFAULT NULL           -- soft delete
);

-- ─────────────────────────────────────────────
-- AI Briefs
-- ─────────────────────────────────────────────
CREATE TABLE briefs (
    id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    campaign_id     UUID REFERENCES campaigns(id) ON DELETE SET NULL,
    brand_name      VARCHAR(255) NOT NULL,
    objective       VARCHAR(100) NOT NULL,
    target_audience TEXT,
    tone            VARCHAR(100),
    ai_response     JSONB,
    created_by      UUID REFERENCES users(id),
    created_at      TIMESTAMPTZ DEFAULT NOW()
);

-- ─────────────────────────────────────────────
-- Daily Performance Metrics (time-series)
-- ─────────────────────────────────────────────
CREATE TABLE daily_metrics (
    id            UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    campaign_id   UUID REFERENCES campaigns(id) ON DELETE CASCADE,
    date          DATE NOT NULL,
    impressions   BIGINT       DEFAULT 0,
    clicks        BIGINT       DEFAULT 0,
    spend         NUMERIC(12,2) DEFAULT 0,
    conversions   INT          DEFAULT 0,
    revenue       NUMERIC(12,2) DEFAULT 0,
    UNIQUE(campaign_id, date)
);

-- ─────────────────────────────────────────────
-- Budget Alert Log (tracks notifications sent)
-- ─────────────────────────────────────────────
CREATE TABLE budget_alerts (
    id            UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    campaign_id   UUID REFERENCES campaigns(id) ON DELETE CASCADE,
    threshold     NUMERIC(5,2) NOT NULL,             -- e.g. 90.00
    spend_pct     NUMERIC(5,2) NOT NULL,
    notified_at   TIMESTAMPTZ DEFAULT NOW()
);

-- ─────────────────────────────────────────────
-- Indexes
-- ─────────────────────────────────────────────
CREATE INDEX idx_campaigns_client     ON campaigns(client_id);
CREATE INDEX idx_campaigns_status     ON campaigns(status);
CREATE INDEX idx_campaigns_deleted    ON campaigns(deleted_at);
CREATE INDEX idx_daily_metrics_date   ON daily_metrics(date);
CREATE INDEX idx_daily_metrics_camp   ON daily_metrics(campaign_id);
CREATE INDEX idx_clients_deleted      ON clients(deleted_at);

-- ─────────────────────────────────────────────
-- Seed Data
-- ─────────────────────────────────────────────
-- password: "admin123"
INSERT INTO users (email, password_hash, full_name, role) VALUES
('admin@agency.com',
 '$2b$10$xPBm0jGrMiKMqjqj8VQHNeW5MzGXC0wBAyj8F.YjKMFbhR1Fqxqy2',
 'Admin User', 'admin');
