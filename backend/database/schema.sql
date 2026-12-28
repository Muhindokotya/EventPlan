```sql
-- ============================================
-- EventPlan - Schéma relationnel 3NF (11 tables)
-- ============================================

-- Types ENUM
CREATE TYPE user_role AS ENUM ('ADMIN', 'CLIENT', 'PROVIDER');
CREATE TYPE pricing_model_type AS ENUM ('FLAT_FEE', 'PER_GUEST');
CREATE TYPE approval_status_type AS ENUM ('PENDING', 'APPROVED', 'REJECTED');
CREATE TYPE event_environment AS ENUM ('INDOOR', 'OUTDOOR');
CREATE TYPE package_tier_type AS ENUM ('ESSENTIAL', 'COMFORT');

-- 1. users
CREATE TABLE users (
    id SERIAL PRIMARY KEY,
    full_name VARCHAR(150) NOT NULL,
    email VARCHAR(150) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    role user_role NOT NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 2. provider_profiles
CREATE TABLE provider_profiles (
    id SERIAL PRIMARY KEY,
    user_id INT UNIQUE NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    business_name VARCHAR(150) NOT NULL,
    city VARCHAR(100) NOT NULL,
    phone VARCHAR(30) NOT NULL,
    description TEXT,
    logo_url VARCHAR(255),
    is_verified BOOLEAN NOT NULL DEFAULT FALSE,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 3. categories
CREATE TABLE categories (
    id SERIAL PRIMARY KEY,
    name VARCHAR(100) UNIQUE NOT NULL,
    description TEXT,
    is_active BOOLEAN NOT NULL DEFAULT TRUE
);

-- 4. tiers
CREATE TABLE tiers (
    id SERIAL PRIMARY KEY,
    name VARCHAR(50) UNIQUE NOT NULL,
    rank_order INT NOT NULL UNIQUE,
    is_active BOOLEAN NOT NULL DEFAULT TRUE
);

-- 5. services
CREATE TABLE services (
    id SERIAL PRIMARY KEY,
    provider_id INT NOT NULL REFERENCES provider_profiles(id) ON DELETE CASCADE,
    category_id INT NOT NULL REFERENCES categories(id),
    tier_id INT NOT NULL REFERENCES tiers(id),
    name VARCHAR(150) NOT NULL,
    description TEXT NOT NULL,
    min_capacity INT NOT NULL CHECK (min_capacity >= 0),
    max_capacity INT NOT NULL CHECK (max_capacity >= min_capacity),
    is_outdoor_suitable BOOLEAN NOT NULL,
    is_indoor_suitable BOOLEAN NOT NULL DEFAULT TRUE,
    allows_external_catering BOOLEAN NOT NULL,
    pricing_model pricing_model_type NOT NULL,
    reference_price DECIMAL(10, 2) NOT NULL CHECK (reference_price >= 0),
    approval_status approval_status_type NOT NULL DEFAULT 'PENDING',
    is_active BOOLEAN NOT NULL DEFAULT TRUE
);

-- 6. external_links
CREATE TABLE external_links (
    id SERIAL PRIMARY KEY,
    service_id INT NOT NULL REFERENCES services(id) ON DELETE CASCADE,
    label VARCHAR(100) NOT NULL,
    url VARCHAR(500) NOT NULL
);

-- 7. configuration_requests
CREATE TABLE configuration_requests (
    id SERIAL PRIMARY KEY,
    user_id INT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    event_type VARCHAR(100) NOT NULL,
    budget_max DECIMAL(10, 2) NOT NULL CHECK (budget_max > 0),
    guest_count INT NOT NULL CHECK (guest_count >= 1),
    environment event_environment NOT NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 8. recommendation_reports
CREATE TABLE recommendation_reports (
    id SERIAL PRIMARY KEY,
    request_id INT NOT NULL REFERENCES configuration_requests(id) ON DELETE CASCADE,
    package_type package_tier_type NOT NULL,
    total_estimated_cost DECIMAL(10, 2) NOT NULL CHECK (total_estimated_cost >= 0),
    explanation TEXT NOT NULL
);

-- 9. report_items
CREATE TABLE report_items (
    id SERIAL PRIMARY KEY,
    report_id INT NOT NULL REFERENCES recommendation_reports(id) ON DELETE CASCADE,
    service_id INT NOT NULL REFERENCES services(id),
    snapshot_price DECIMAL(10, 2) NOT NULL CHECK (snapshot_price >= 0)
);

-- 10. organizational_plans
CREATE TABLE organizational_plans (
    id SERIAL PRIMARY KEY,
    report_id INT UNIQUE NOT NULL REFERENCES recommendation_reports(id) ON DELETE CASCADE,
    tables_required INT NOT NULL CHECK (tables_required >= 0),
    chairs_required INT NOT NULL CHECK (chairs_required >= 0),
    recommended_staff INT NOT NULL CHECK (recommended_staff >= 0),
    equipment_summary JSONB NOT NULL,
    dday_schedule JSONB NOT NULL
);

-- 11. Données initiales (tiers obligatoires)
INSERT INTO tiers (name, rank_order) VALUES
    ('BUDGET', 1),
    ('STANDARD', 2),
    ('PREMIUM', 3);

INSERT INTO categories (name, description) VALUES
    ('Venue', 'Salles et espaces événementiels'),
    ('Catering', 'Services traiteur et restauration'),
    ('Audio', 'Sonorisation et éclairage'),
    ('Decoration', 'Décoration et scénographie');
```