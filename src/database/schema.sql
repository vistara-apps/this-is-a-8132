-- RemixRights Hub Database Schema
-- This file contains the complete database schema as specified in the PRD

-- Enable necessary extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- Users table
CREATE TABLE users (
    user_id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255),
    subscription_tier VARCHAR(20) DEFAULT 'free' CHECK (subscription_tier IN ('free', 'creator', 'pro')),
    stripe_customer_id VARCHAR(255),
    stripe_subscription_id VARCHAR(255),
    payment_info JSONB,
    profile_data JSONB DEFAULT '{}',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    last_login TIMESTAMP WITH TIME ZONE,
    is_active BOOLEAN DEFAULT true
);

-- Assets table
CREATE TABLE assets (
    asset_id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    title VARCHAR(255) NOT NULL,
    description TEXT,
    type VARCHAR(20) NOT NULL CHECK (type IN ('audio', 'video', 'image')),
    url TEXT NOT NULL,
    preview_url TEXT,
    file_size BIGINT,
    duration INTEGER, -- in seconds for audio/video
    dimensions VARCHAR(20), -- for images/videos (e.g., "1920x1080")
    licensor VARCHAR(255) NOT NULL,
    license_terms TEXT NOT NULL,
    is_cleared_for_remix BOOLEAN DEFAULT false,
    cost DECIMAL(10,2) DEFAULT 0.00,
    currency VARCHAR(3) DEFAULT 'USD',
    tags TEXT[] DEFAULT '{}',
    metadata JSONB DEFAULT '{}',
    ipfs_hash VARCHAR(255), -- for Pinata integration
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    is_active BOOLEAN DEFAULT true
);

-- Projects table
CREATE TABLE projects (
    project_id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES users(user_id) ON DELETE CASCADE,
    project_name VARCHAR(255) NOT NULL,
    description TEXT,
    status VARCHAR(20) DEFAULT 'active' CHECK (status IN ('active', 'archived', 'deleted')),
    metadata JSONB DEFAULT '{}',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- License Agreements table
CREATE TABLE license_agreements (
    agreement_id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    asset_id UUID NOT NULL REFERENCES assets(asset_id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES users(user_id) ON DELETE CASCADE,
    project_id UUID REFERENCES projects(project_id) ON DELETE SET NULL,
    start_date TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    end_date TIMESTAMP WITH TIME ZONE,
    terms TEXT NOT NULL,
    cost DECIMAL(10,2) DEFAULT 0.00,
    currency VARCHAR(3) DEFAULT 'USD',
    status VARCHAR(20) DEFAULT 'active' CHECK (status IN ('pending', 'active', 'expired', 'cancelled')),
    stripe_payment_intent_id VARCHAR(255),
    metadata JSONB DEFAULT '{}',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Project Assets junction table (many-to-many relationship)
CREATE TABLE project_assets (
    project_id UUID NOT NULL REFERENCES projects(project_id) ON DELETE CASCADE,
    asset_id UUID NOT NULL REFERENCES assets(asset_id) ON DELETE CASCADE,
    agreement_id UUID REFERENCES license_agreements(agreement_id) ON DELETE SET NULL,
    added_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    PRIMARY KEY (project_id, asset_id)
);

-- User Sessions table (for authentication)
CREATE TABLE user_sessions (
    session_id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES users(user_id) ON DELETE CASCADE,
    token_hash VARCHAR(255) NOT NULL,
    expires_at TIMESTAMP WITH TIME ZONE NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    last_used TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    user_agent TEXT,
    ip_address INET
);

-- Licensing Requests table (for custom licensing via Automated Licensing Gateway)
CREATE TABLE licensing_requests (
    request_id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES users(user_id) ON DELETE CASCADE,
    asset_title VARCHAR(255) NOT NULL,
    asset_description TEXT,
    asset_url TEXT,
    licensor_contact TEXT,
    requested_terms TEXT,
    status VARCHAR(20) DEFAULT 'pending' CHECK (status IN ('pending', 'in_progress', 'approved', 'rejected', 'cancelled')),
    admin_notes TEXT,
    estimated_cost DECIMAL(10,2),
    currency VARCHAR(3) DEFAULT 'USD',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Attribution Templates table
CREATE TABLE attribution_templates (
    template_id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES users(user_id) ON DELETE CASCADE,
    name VARCHAR(255) NOT NULL,
    platform VARCHAR(50) NOT NULL,
    template_text TEXT NOT NULL,
    is_default BOOLEAN DEFAULT false,
    is_public BOOLEAN DEFAULT false,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Usage Analytics table
CREATE TABLE usage_analytics (
    analytics_id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES users(user_id) ON DELETE CASCADE,
    asset_id UUID REFERENCES assets(asset_id) ON DELETE CASCADE,
    action VARCHAR(50) NOT NULL, -- 'view', 'download', 'license', 'search'
    metadata JSONB DEFAULT '{}',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create indexes for better performance
CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_subscription_tier ON users(subscription_tier);
CREATE INDEX idx_users_stripe_customer_id ON users(stripe_customer_id);

CREATE INDEX idx_assets_type ON assets(type);
CREATE INDEX idx_assets_licensor ON assets(licensor);
CREATE INDEX idx_assets_is_cleared ON assets(is_cleared_for_remix);
CREATE INDEX idx_assets_tags ON assets USING GIN(tags);
CREATE INDEX idx_assets_created_at ON assets(created_at);

CREATE INDEX idx_projects_user_id ON projects(user_id);
CREATE INDEX idx_projects_status ON projects(status);
CREATE INDEX idx_projects_created_at ON projects(created_at);

CREATE INDEX idx_license_agreements_user_id ON license_agreements(user_id);
CREATE INDEX idx_license_agreements_asset_id ON license_agreements(asset_id);
CREATE INDEX idx_license_agreements_status ON license_agreements(status);
CREATE INDEX idx_license_agreements_created_at ON license_agreements(created_at);

CREATE INDEX idx_project_assets_project_id ON project_assets(project_id);
CREATE INDEX idx_project_assets_asset_id ON project_assets(asset_id);

CREATE INDEX idx_user_sessions_user_id ON user_sessions(user_id);
CREATE INDEX idx_user_sessions_expires_at ON user_sessions(expires_at);

CREATE INDEX idx_licensing_requests_user_id ON licensing_requests(user_id);
CREATE INDEX idx_licensing_requests_status ON licensing_requests(status);

CREATE INDEX idx_attribution_templates_user_id ON attribution_templates(user_id);
CREATE INDEX idx_attribution_templates_platform ON attribution_templates(platform);

CREATE INDEX idx_usage_analytics_user_id ON usage_analytics(user_id);
CREATE INDEX idx_usage_analytics_asset_id ON usage_analytics(asset_id);
CREATE INDEX idx_usage_analytics_action ON usage_analytics(action);
CREATE INDEX idx_usage_analytics_created_at ON usage_analytics(created_at);

-- Create updated_at trigger function
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Apply updated_at triggers to relevant tables
CREATE TRIGGER update_users_updated_at BEFORE UPDATE ON users FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_assets_updated_at BEFORE UPDATE ON assets FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_projects_updated_at BEFORE UPDATE ON projects FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_license_agreements_updated_at BEFORE UPDATE ON license_agreements FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_licensing_requests_updated_at BEFORE UPDATE ON licensing_requests FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_attribution_templates_updated_at BEFORE UPDATE ON attribution_templates FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Row Level Security (RLS) policies
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE license_agreements ENABLE ROW LEVEL SECURITY;
ALTER TABLE project_assets ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE licensing_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE attribution_templates ENABLE ROW LEVEL SECURITY;
ALTER TABLE usage_analytics ENABLE ROW LEVEL SECURITY;

-- Users can only see and modify their own data
CREATE POLICY "Users can view own profile" ON users FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can update own profile" ON users FOR UPDATE USING (auth.uid() = user_id);

-- Projects policies
CREATE POLICY "Users can view own projects" ON projects FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can create projects" ON projects FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update own projects" ON projects FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can delete own projects" ON projects FOR DELETE USING (auth.uid() = user_id);

-- License agreements policies
CREATE POLICY "Users can view own agreements" ON license_agreements FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can create agreements" ON license_agreements FOR INSERT WITH CHECK (auth.uid() = user_id);

-- Assets are publicly readable but only admins can modify
CREATE POLICY "Assets are publicly readable" ON assets FOR SELECT TO authenticated USING (true);

-- Insert some sample data
INSERT INTO assets (title, description, type, url, preview_url, licensor, license_terms, is_cleared_for_remix, cost, tags, file_size) VALUES
('Upbeat Electronic Loop', 'Perfect for gaming content and tech reviews', 'audio', '/assets/audio/electronic-loop.mp3', '/previews/electronic-loop-preview.mp3', 'BeatMaker Studios', 'Creative Commons Attribution', true, 0.00, ARRAY['electronic', 'upbeat', 'gaming', 'tech'], 2097152),
('Cinematic Background Music', 'Dramatic orchestral piece for storytelling', 'audio', '/assets/audio/cinematic-bg.mp3', '/previews/cinematic-bg-preview.mp3', 'Epic Sounds Co.', 'Royalty-free commercial license', true, 9.99, ARRAY['cinematic', 'orchestral', 'dramatic', 'storytelling'], 8912896),
('City Skyline Timelapse', '4K footage of urban cityscape transition', 'video', '/assets/video/city-timelapse.mp4', '/previews/city-timelapse-preview.mp4', 'Urban Visuals', 'Standard license', true, 24.99, ARRAY['city', 'timelapse', '4k', 'urban', 'architecture'], 47448064),
('Abstract Geometric Pattern', 'Colorful vector graphics for backgrounds', 'image', '/assets/images/geometric-pattern.svg', '/previews/geometric-pattern-thumb.jpg', 'Design Elements Inc.', 'Extended commercial license', true, 4.99, ARRAY['abstract', 'geometric', 'colorful', 'vector', 'background'], 159744),
('Ambient Nature Sounds', 'Forest ambience with bird calls', 'audio', '/assets/audio/nature-ambient.mp3', '/previews/nature-ambient-preview.mp3', 'Nature Audio', 'Creative Commons Zero', true, 0.00, ARRAY['nature', 'ambient', 'forest', 'birds', 'relaxing'], 23887872),
('Product Showcase Template', 'Professional product presentation video', 'video', '/assets/video/product-showcase.mp4', '/previews/product-showcase-preview.mp4', 'Marketing Visuals Pro', 'Premium license required', false, 49.99, ARRAY['product', 'showcase', 'professional', 'marketing'], 70582272);

-- Insert default attribution templates
INSERT INTO attribution_templates (name, platform, template_text, is_default, is_public) VALUES
('YouTube Standard', 'youtube', 'Music: "{title}" by {licensor}\nLicense: {license}\nSource: {url}', true, true),
('Instagram Story', 'instagram', '🎵 {title} by {licensor} | {license}', true, true),
('TikTok Caption', 'tiktok', '{title} - {licensor} #{license}', true, true),
('Twitter/X Post', 'twitter', '🎵 Using "{title}" by {licensor} under {license}', true, true),
('Farcaster Frame', 'farcaster', 'Track: {title} by {licensor} | {license}', true, true),
('Academic Citation', 'academic', '{licensor}. "{title}." Licensed under {license}. Retrieved from {url}', true, true);
