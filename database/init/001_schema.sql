-- FamilyGrid PostgreSQL Schema
-- Covers: users, family_members, measurements, brands, sizes, purchases, notes
-- Uses UUID primary keys, strict foreign keys, check constraints, indexes, and automatic updated_at timestamps.

CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- Trigger function to keep updated_at current on every UPDATE
CREATE OR REPLACE FUNCTION set_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- 1. users
CREATE TABLE IF NOT EXISTS users (
    id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    email         VARCHAR(255) NOT NULL,
    password_hash TEXT         NOT NULL,
    full_name     VARCHAR(150) NOT NULL,
    role          VARCHAR(32)  NOT NULL DEFAULT 'member',
    is_active     BOOLEAN      NOT NULL DEFAULT TRUE,
    created_at    TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
    updated_at    TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
    CONSTRAINT uq_users_email UNIQUE (email),
    CONSTRAINT ck_users_email_format CHECK (email = LOWER(TRIM(email)) AND POSITION('@' IN email) > 1),
    CONSTRAINT ck_users_full_name_not_blank CHECK (LENGTH(TRIM(full_name)) > 0),
    CONSTRAINT ck_users_role CHECK (role IN ('owner', 'admin', 'member'))
);

CREATE TRIGGER trg_users_updated_at
    BEFORE UPDATE ON users
    FOR EACH ROW EXECUTE FUNCTION set_updated_at();

-- 2. family_members
CREATE TABLE IF NOT EXISTS family_members (
    id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id       UUID         NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    full_name     VARCHAR(150) NOT NULL,
    relationship  VARCHAR(50)  NOT NULL,
    date_of_birth DATE,
    gender        VARCHAR(32),
    avatar_url    TEXT,
    created_at    TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
    updated_at    TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
    CONSTRAINT ck_family_members_name_not_blank CHECK (LENGTH(TRIM(full_name)) > 0),
    CONSTRAINT ck_family_members_relationship_not_blank CHECK (LENGTH(TRIM(relationship)) > 0),
    CONSTRAINT ck_family_members_dob_past CHECK (date_of_birth IS NULL OR date_of_birth <= CURRENT_DATE)
);

CREATE INDEX IF NOT EXISTS idx_family_members_user_id ON family_members(user_id);

CREATE TRIGGER trg_family_members_updated_at
    BEFORE UPDATE ON family_members
    FOR EACH ROW EXECUTE FUNCTION set_updated_at();

-- 3. measurements
CREATE TABLE IF NOT EXISTS measurements (
    id                UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    family_member_id  UUID           NOT NULL REFERENCES family_members(id) ON DELETE CASCADE,
    category          VARCHAR(64)    NOT NULL,
    measurement_value NUMERIC(10, 2) NOT NULL,
    unit              VARCHAR(16)    NOT NULL,
    measured_at       TIMESTAMPTZ    NOT NULL DEFAULT NOW(),
    created_at        TIMESTAMPTZ    NOT NULL DEFAULT NOW(),
    updated_at        TIMESTAMPTZ    NOT NULL DEFAULT NOW(),
    CONSTRAINT ck_measurements_category_not_blank CHECK (LENGTH(TRIM(category)) > 0),
    CONSTRAINT ck_measurements_value_positive CHECK (measurement_value > 0),
    CONSTRAINT ck_measurements_unit CHECK (unit IN ('cm', 'in', 'mm', 'kg', 'lb', 'eu', 'us', 'uk'))
);

CREATE INDEX IF NOT EXISTS idx_measurements_family_member_id ON measurements(family_member_id);
CREATE INDEX IF NOT EXISTS idx_measurements_measured_at ON measurements(measured_at DESC);

CREATE TRIGGER trg_measurements_updated_at
    BEFORE UPDATE ON measurements
    FOR EACH ROW EXECUTE FUNCTION set_updated_at();

-- 4. brands
CREATE TABLE IF NOT EXISTS brands (
    id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id     UUID         REFERENCES users(id) ON DELETE CASCADE,
    name        VARCHAR(120) NOT NULL,
    category    VARCHAR(64),
    website_url TEXT,
    created_at  TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
    updated_at  TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
    CONSTRAINT ck_brands_name_not_blank CHECK (LENGTH(TRIM(name)) > 0)
);

CREATE UNIQUE INDEX IF NOT EXISTS uq_brands_scope_name
    ON brands (COALESCE(user_id, '00000000-0000-0000-0000-000000000000'::UUID), LOWER(name));
CREATE INDEX IF NOT EXISTS idx_brands_user_id ON brands(user_id);

CREATE TRIGGER trg_brands_updated_at
    BEFORE UPDATE ON brands
    FOR EACH ROW EXECUTE FUNCTION set_updated_at();

-- 5. sizes
CREATE TABLE IF NOT EXISTS sizes (
    id               UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    family_member_id UUID        NOT NULL REFERENCES family_members(id) ON DELETE CASCADE,
    brand_id         UUID        REFERENCES brands(id) ON DELETE SET NULL,
    item_type        VARCHAR(64) NOT NULL,
    size_label       VARCHAR(40) NOT NULL,
    fit_notes        TEXT,
    created_at       TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at       TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT ck_sizes_item_type_not_blank CHECK (LENGTH(TRIM(item_type)) > 0),
    CONSTRAINT ck_sizes_label_not_blank CHECK (LENGTH(TRIM(size_label)) > 0)
);

CREATE INDEX IF NOT EXISTS idx_sizes_family_member_id ON sizes(family_member_id);
CREATE INDEX IF NOT EXISTS idx_sizes_brand_id ON sizes(brand_id);

CREATE TRIGGER trg_sizes_updated_at
    BEFORE UPDATE ON sizes
    FOR EACH ROW EXECUTE FUNCTION set_updated_at();

-- 6. purchases
CREATE TABLE IF NOT EXISTS purchases (
    id               UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    family_member_id UUID           NOT NULL REFERENCES family_members(id) ON DELETE CASCADE,
    brand_id         UUID           REFERENCES brands(id) ON DELETE SET NULL,
    size_id          UUID           REFERENCES sizes(id) ON DELETE SET NULL,
    item_name        VARCHAR(180)   NOT NULL,
    size_purchased   VARCHAR(40),
    price            NUMERIC(12, 2) CHECK (price IS NULL OR price >= 0),
    currency         CHAR(3)        NOT NULL DEFAULT 'USD',
    store_name       VARCHAR(150),
    purchased_at     DATE           NOT NULL DEFAULT CURRENT_DATE,
    created_at       TIMESTAMPTZ    NOT NULL DEFAULT NOW(),
    updated_at       TIMESTAMPTZ    NOT NULL DEFAULT NOW(),
    CONSTRAINT ck_purchases_item_name_not_blank CHECK (LENGTH(TRIM(item_name)) > 0),
    CONSTRAINT ck_purchases_currency_upper CHECK (currency = UPPER(currency))
);

CREATE INDEX IF NOT EXISTS idx_purchases_family_member_id ON purchases(family_member_id);
CREATE INDEX IF NOT EXISTS idx_purchases_brand_id ON purchases(brand_id);
CREATE INDEX IF NOT EXISTS idx_purchases_size_id ON purchases(size_id);
CREATE INDEX IF NOT EXISTS idx_purchases_purchased_at ON purchases(purchased_at DESC);

CREATE TRIGGER trg_purchases_updated_at
    BEFORE UPDATE ON purchases
    FOR EACH ROW EXECUTE FUNCTION set_updated_at();

-- 7. notes
CREATE TABLE IF NOT EXISTS notes (
    id               UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id          UUID         NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    family_member_id UUID         REFERENCES family_members(id) ON DELETE CASCADE,
    brand_id         UUID         REFERENCES brands(id) ON DELETE SET NULL,
    purchase_id      UUID         REFERENCES purchases(id) ON DELETE SET NULL,
    title            VARCHAR(180),
    content          TEXT         NOT NULL,
    created_at       TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
    updated_at       TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
    CONSTRAINT ck_notes_content_not_blank CHECK (LENGTH(TRIM(content)) > 0)
);

CREATE INDEX IF NOT EXISTS idx_notes_user_id ON notes(user_id);
CREATE INDEX IF NOT EXISTS idx_notes_family_member_id ON notes(family_member_id);
CREATE INDEX IF NOT EXISTS idx_notes_brand_id ON notes(brand_id);
CREATE INDEX IF NOT EXISTS idx_notes_purchase_id ON notes(purchase_id);

CREATE TRIGGER trg_notes_updated_at
    BEFORE UPDATE ON notes
    FOR EACH ROW EXECUTE FUNCTION set_updated_at();

-- 8. password_reset_tokens
CREATE TABLE IF NOT EXISTS password_reset_tokens (
    id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id     UUID        NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    token_hash  TEXT        NOT NULL,
    expires_at  TIMESTAMPTZ NOT NULL,
    used_at     TIMESTAMPTZ,
    created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT uq_password_reset_tokens_hash UNIQUE (token_hash)
);

CREATE INDEX IF NOT EXISTS idx_password_reset_tokens_user_id ON password_reset_tokens(user_id);

