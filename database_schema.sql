-- CannaTwin Database Schema Export
-- Generated: July 3, 2025

-- Multi-tenant Accounts Management
CREATE TABLE accounts (
    id SERIAL PRIMARY KEY,
    name TEXT NOT NULL,
    slug TEXT NOT NULL UNIQUE,
    subscription_tier TEXT DEFAULT 'free',
    subscription_status TEXT DEFAULT 'active',
    max_users INTEGER DEFAULT 1,
    max_rooms INTEGER DEFAULT 2,
    max_plants INTEGER DEFAULT 100,
    billing_email TEXT,
    stripe_customer_id TEXT,
    trial_ends_at TIMESTAMP,
    subscription_ends_at TIMESTAMP,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);

-- User Management with Multi-tenant Support
CREATE TABLE users (
    id SERIAL PRIMARY KEY,
    account_id INTEGER NOT NULL REFERENCES accounts(id),
    username VARCHAR(255) NOT NULL UNIQUE,
    email VARCHAR(255) UNIQUE,
    password_hash TEXT NOT NULL,
    role VARCHAR(50) DEFAULT 'member',
    first_name VARCHAR(255),
    last_name VARCHAR(255),
    is_active BOOLEAN DEFAULT true,
    last_login TIMESTAMP,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);

-- Cultivation Management
CREATE TABLE grows (
    id SERIAL PRIMARY KEY,
    account_id INTEGER NOT NULL REFERENCES accounts(id),
    user_id INTEGER NOT NULL REFERENCES users(id),
    name TEXT NOT NULL,
    strain TEXT NOT NULL,
    stage TEXT DEFAULT 'vegetative',
    start_date TIMESTAMP NOT NULL,
    expected_harvest_date TIMESTAMP,
    room TEXT,
    plant_count INTEGER DEFAULT 1,
    notes TEXT,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);

-- Environmental Monitoring
CREATE TABLE environmental_readings (
    id SERIAL PRIMARY KEY,
    grow_id INTEGER NOT NULL REFERENCES grows(id),
    temperature DECIMAL(4,1),
    humidity DECIMAL(4,1),
    co2_level INTEGER,
    light_intensity INTEGER,
    ph DECIMAL(3,1),
    airflow DECIMAL(6,2),
    timestamp TIMESTAMP DEFAULT NOW()
);

-- Harvest Management (Legacy)
CREATE TABLE harvests (
    id SERIAL PRIMARY KEY,
    grow_id INTEGER NOT NULL REFERENCES grows(id),
    strain TEXT NOT NULL,
    harvest_date TIMESTAMP NOT NULL,
    wet_weight DECIMAL(6,2),
    dry_weight DECIMAL(6,2),
    quality TEXT,
    thc_content DECIMAL(4,2),
    cbd_content DECIMAL(4,2),
    wastage DECIMAL(6,2),
    notes TEXT,
    created_at TIMESTAMP DEFAULT NOW()
);

-- Enhanced Harvest System
CREATE TABLE harvest_batches (
    id SERIAL PRIMARY KEY,
    account_id INTEGER NOT NULL REFERENCES accounts(id),
    user_id INTEGER NOT NULL REFERENCES users(id),
    grow_id INTEGER REFERENCES grows(id),
    batch_name TEXT NOT NULL,
    strain TEXT NOT NULL,
    harvest_date TIMESTAMP NOT NULL,
    facility TEXT,
    room TEXT,
    total_plants INTEGER DEFAULT 0,
    total_wet_weight DECIMAL(8,2) DEFAULT 0,
    total_dry_weight DECIMAL(8,2) DEFAULT 0,
    average_plant_weight DECIMAL(6,2) DEFAULT 0,
    quality_grade TEXT,
    thc_content DECIMAL(4,2),
    cbd_content DECIMAL(4,2),
    terpene_profile JSONB,
    moisture_content DECIMAL(4,1),
    trim_loss_percentage DECIMAL(4,1),
    waste_weight DECIMAL(6,2) DEFAULT 0,
    notes TEXT,
    status TEXT DEFAULT 'harvested',
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE harvest_plants (
    id SERIAL PRIMARY KEY,
    account_id INTEGER NOT NULL REFERENCES accounts(id),
    user_id INTEGER NOT NULL REFERENCES users(id),
    batch_id INTEGER NOT NULL REFERENCES harvest_batches(id),
    plant_id TEXT NOT NULL,
    plant_type TEXT,
    strain TEXT NOT NULL,
    facility TEXT,
    room TEXT,
    planted_date TIMESTAMP,
    harvest_date TIMESTAMP,
    wet_weight DECIMAL(6,2),
    dry_weight DECIMAL(6,2),
    trim_weight DECIMAL(6,2),
    waste_weight DECIMAL(6,2),
    quality_score INTEGER CHECK (quality_score >= 1 AND quality_score <= 10),
    health_status TEXT,
    notes TEXT,
    created_at TIMESTAMP DEFAULT NOW()
);

-- Lighting Management
CREATE TABLE lighting_schedules (
    id SERIAL PRIMARY KEY,
    grow_id INTEGER NOT NULL REFERENCES grows(id),
    name TEXT NOT NULL,
    schedule JSON,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP DEFAULT NOW()
);

-- Plant Health Monitoring
CREATE TABLE plant_observations (
    id SERIAL PRIMARY KEY,
    grow_id INTEGER NOT NULL REFERENCES grows(id),
    observation_date TIMESTAMP NOT NULL,
    growth_stage TEXT,
    height DECIMAL(5,2),
    leaf_condition TEXT,
    pest_issues TEXT,
    disease_signs TEXT,
    overall_health INTEGER CHECK (overall_health >= 1 AND overall_health <= 10),
    photos JSONB,
    notes TEXT,
    created_at TIMESTAMP DEFAULT NOW()
);

-- System Alerts
CREATE TABLE system_alerts (
    id SERIAL PRIMARY KEY,
    user_id INTEGER NOT NULL REFERENCES users(id),
    alert_type TEXT NOT NULL,
    severity TEXT DEFAULT 'info',
    title TEXT NOT NULL,
    message TEXT NOT NULL,
    grow_id INTEGER REFERENCES grows(id),
    is_read BOOLEAN DEFAULT false,
    read_at TIMESTAMP,
    created_at TIMESTAMP DEFAULT NOW()
);

-- Compliance Management
CREATE TABLE compliance_events (
    id SERIAL PRIMARY KEY,
    user_id INTEGER NOT NULL REFERENCES users(id),
    grow_id INTEGER REFERENCES grows(id),
    event_type TEXT NOT NULL,
    metrc_tag TEXT,
    status TEXT DEFAULT 'pending',
    submitted_at TIMESTAMP,
    completed_at TIMESTAMP,
    notes TEXT,
    created_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE compliance_integrations (
    id SERIAL PRIMARY KEY,
    user_id INTEGER NOT NULL REFERENCES users(id),
    provider TEXT NOT NULL,
    facility_license TEXT NOT NULL,
    api_key TEXT,
    api_secret TEXT,
    base_url TEXT,
    is_active BOOLEAN DEFAULT true,
    last_sync_at TIMESTAMP,
    sync_status TEXT DEFAULT 'pending',
    sync_error TEXT,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);

-- COA Testing
CREATE TABLE coa_tests (
    id SERIAL PRIMARY KEY,
    user_id INTEGER NOT NULL REFERENCES users(id),
    harvest_id INTEGER NOT NULL REFERENCES harvests(id),
    lab_name TEXT NOT NULL,
    sample_submitted_at TIMESTAMP NOT NULL,
    results_received_at TIMESTAMP,
    thc_percent DECIMAL(5,2),
    cbd_percent DECIMAL(5,2),
    moisture_percent DECIMAL(5,2),
    pesticides_pass BOOLEAN,
    microbials_pass BOOLEAN,
    heavy_metals_pass BOOLEAN,
    status TEXT DEFAULT 'pending',
    created_at TIMESTAMP DEFAULT NOW()
);

-- Cultivation Metrics and Analytics
CREATE TABLE cultivation_metrics (
    id SERIAL PRIMARY KEY,
    user_id INTEGER NOT NULL REFERENCES users(id),
    grow_id INTEGER NOT NULL REFERENCES grows(id),
    metric_type TEXT NOT NULL,
    value DECIMAL(10,4) NOT NULL,
    unit TEXT NOT NULL,
    period TEXT,
    recorded_at TIMESTAMP NOT NULL,
    notes TEXT,
    created_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE cultivation_costs (
    id SERIAL PRIMARY KEY,
    user_id INTEGER NOT NULL REFERENCES users(id),
    grow_id INTEGER REFERENCES grows(id),
    cost_category TEXT NOT NULL,
    amount DECIMAL(10,2) NOT NULL,
    description TEXT,
    vendor TEXT,
    invoice_date TIMESTAMP,
    period TEXT DEFAULT 'one-time',
    created_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE batch_financials (
    id SERIAL PRIMARY KEY,
    user_id INTEGER NOT NULL REFERENCES users(id),
    harvest_id INTEGER NOT NULL REFERENCES harvests(id),
    total_cost DECIMAL(10,2) NOT NULL,
    labor_cost DECIMAL(10,2) DEFAULT 0,
    energy_cost DECIMAL(10,2) DEFAULT 0,
    nutrient_cost DECIMAL(10,2) DEFAULT 0,
    testing_cost DECIMAL(10,2) DEFAULT 0,
    other_cost DECIMAL(10,2) DEFAULT 0,
    sale_price DECIMAL(10,2),
    cost_per_gram DECIMAL(8,4),
    gross_margin DECIMAL(5,2),
    created_at TIMESTAMP DEFAULT NOW()
);

-- Photosynthesis Optimization
CREATE TABLE par_readings (
    id SERIAL PRIMARY KEY,
    account_id INTEGER NOT NULL REFERENCES accounts(id),
    user_id INTEGER NOT NULL REFERENCES users(id),
    grow_id INTEGER REFERENCES grows(id),
    room_id TEXT NOT NULL,
    sensor_location TEXT,
    par_value DECIMAL(8,2) NOT NULL,
    timestamp TIMESTAMP DEFAULT NOW(),
    created_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE dli_calculations (
    id SERIAL PRIMARY KEY,
    account_id INTEGER NOT NULL REFERENCES accounts(id),
    user_id INTEGER NOT NULL REFERENCES users(id),
    grow_id INTEGER NOT NULL REFERENCES grows(id),
    room_id TEXT NOT NULL,
    date TIMESTAMP NOT NULL,
    dli_value DECIMAL(6,2) NOT NULL,
    photoperiod DECIMAL(4,2) NOT NULL,
    avg_par DECIMAL(8,2) NOT NULL,
    strain_optimal_dli DECIMAL(6,2),
    efficiency_rating DECIMAL(4,1),
    recommendations TEXT,
    created_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE photosynthesis_metrics (
    id SERIAL PRIMARY KEY,
    account_id INTEGER NOT NULL REFERENCES accounts(id),
    user_id INTEGER NOT NULL REFERENCES users(id),
    grow_id INTEGER REFERENCES grows(id),
    room_id TEXT,
    metric_type TEXT NOT NULL,
    value DECIMAL(8,2) NOT NULL,
    unit TEXT NOT NULL,
    target_value DECIMAL(8,2),
    variance_percentage DECIMAL(5,2),
    timestamp TIMESTAMP DEFAULT NOW(),
    created_at TIMESTAMP DEFAULT NOW()
);

-- BPT (Base Point Temperature) Monitoring
CREATE TABLE bpt_readings (
    id SERIAL PRIMARY KEY,
    account_id INTEGER NOT NULL REFERENCES accounts(id),
    user_id INTEGER NOT NULL REFERENCES users(id),
    batch_id INTEGER NOT NULL REFERENCES harvest_batches(id),
    plant_id INTEGER REFERENCES harvest_plants(id),
    reading_date TIMESTAMP NOT NULL,
    air_temperature DECIMAL(4,1),
    leaf_temperature DECIMAL(4,1),
    vapor_pressure_deficit DECIMAL(4,2),
    bpt_value DECIMAL(4,1),
    light_intensity INTEGER,
    humidity DECIMAL(4,1),
    co2_level INTEGER,
    stress_level TEXT,
    growth_stage TEXT,
    notes TEXT,
    created_at TIMESTAMP DEFAULT NOW()
);

-- Cultivation Inputs Tracking
CREATE TABLE cultivation_inputs (
    id SERIAL PRIMARY KEY,
    account_id INTEGER NOT NULL REFERENCES accounts(id),
    user_id INTEGER NOT NULL REFERENCES users(id),
    batch_id INTEGER NOT NULL REFERENCES harvest_batches(id),
    input_date TIMESTAMP NOT NULL,
    input_type TEXT NOT NULL,
    input_name TEXT NOT NULL,
    quantity DECIMAL(8,2),
    unit TEXT,
    cost DECIMAL(8,2),
    supplier TEXT,
    application_method TEXT,
    concentration DECIMAL(6,2),
    ph_level DECIMAL(3,1),
    ec_level DECIMAL(4,2),
    notes TEXT,
    created_at TIMESTAMP DEFAULT NOW()
);

-- Cure Room Management
CREATE TABLE cure_rooms (
    id SERIAL PRIMARY KEY,
    user_id INTEGER NOT NULL REFERENCES users(id),
    account_id INTEGER NOT NULL REFERENCES accounts(id),
    name VARCHAR(255) NOT NULL,
    location VARCHAR(255),
    capacity INTEGER,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE cure_batches (
    id SERIAL PRIMARY KEY,
    user_id INTEGER NOT NULL REFERENCES users(id),
    account_id INTEGER NOT NULL REFERENCES accounts(id),
    cure_room_id INTEGER NOT NULL REFERENCES cure_rooms(id),
    harvest_id INTEGER REFERENCES harvests(id),
    strain VARCHAR(255) NOT NULL,
    batch_name VARCHAR(255) NOT NULL,
    initial_weight DECIMAL(8,2) NOT NULL,
    current_weight DECIMAL(8,2),
    target_moisture DECIMAL(4,1) DEFAULT 12.0,
    cure_stage VARCHAR(50) DEFAULT 'drying',
    start_date TIMESTAMP DEFAULT NOW(),
    expected_end_date TIMESTAMP,
    actual_end_date TIMESTAMP,
    quality_score DECIMAL(4,1),
    notes TEXT,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);

-- AI Assistant Conversation System
CREATE TABLE conversations (
    id SERIAL PRIMARY KEY,
    account_id INTEGER NOT NULL REFERENCES accounts(id),
    user_id INTEGER NOT NULL REFERENCES users(id),
    title VARCHAR(255),
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE conversation_messages (
    id SERIAL PRIMARY KEY,
    conversation_id INTEGER NOT NULL REFERENCES conversations(id),
    role VARCHAR(20) NOT NULL,
    content TEXT NOT NULL,
    metadata JSONB,
    timestamp TIMESTAMP DEFAULT NOW()
);

-- Activity Logging
CREATE TABLE activity_logs (
    id SERIAL PRIMARY KEY,
    account_id INTEGER NOT NULL REFERENCES accounts(id),
    user_id INTEGER NOT NULL REFERENCES users(id),
    action TEXT NOT NULL,
    entity_type TEXT,
    entity_id INTEGER,
    metadata JSON,
    ip_address TEXT,
    user_agent TEXT,
    created_at TIMESTAMP DEFAULT NOW()
);

-- Virtual Twins (Digital Plant Models)
CREATE TABLE virtual_twins (
    id SERIAL PRIMARY KEY,
    account_id INTEGER NOT NULL REFERENCES accounts(id),
    user_id INTEGER NOT NULL REFERENCES users(id),
    name TEXT NOT NULL,
    strain TEXT NOT NULL,
    phenotype TEXT,
    growth_model JSONB NOT NULL,
    environmental_preferences JSONB,
    genetic_markers JSONB,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);

-- Indexes for Performance
CREATE INDEX idx_grows_account_user ON grows(account_id, user_id);
CREATE INDEX idx_environmental_readings_grow ON environmental_readings(grow_id);
CREATE INDEX idx_harvests_grow ON harvests(grow_id);
CREATE INDEX idx_harvest_batches_account ON harvest_batches(account_id, user_id);
CREATE INDEX idx_harvest_plants_batch ON harvest_plants(batch_id);
CREATE INDEX idx_lighting_schedules_grow ON lighting_schedules(grow_id);
CREATE INDEX idx_system_alerts_user ON system_alerts(user_id);
CREATE INDEX idx_par_readings_account_room ON par_readings(account_id, room_id);
CREATE INDEX idx_dli_calculations_account_grow ON dli_calculations(account_id, grow_id);