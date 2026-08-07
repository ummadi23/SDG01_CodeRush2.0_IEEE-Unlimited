-- GramSeva Production Database Schema
-- Run this in Supabase SQL Editor after creating project

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Enable PostGIS for location data
CREATE EXTENSION IF NOT EXISTS postgis;

-- ============================================
-- DEPARTMENTS & WARDS
-- ============================================

CREATE TABLE public.departments (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL,
  name_hi TEXT, -- Hindi name
  name_te TEXT, -- Telugu name
  category_ids TEXT[], -- Categories this department handles
  sla_hours INTEGER DEFAULT 48, -- Default SLA in hours
  contact_email TEXT,
  contact_phone TEXT,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE public.wards (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  ward_number TEXT NOT NULL UNIQUE,
  ward_name TEXT NOT NULL,
  ward_name_hi TEXT,
  ward_name_te TEXT,
  boundary GEOMETRY(POLYGON, 4326), -- Ward boundary from OSM
  population INTEGER,
  area_sqkm DECIMAL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================
-- USERS & AUTHENTICATION
-- ============================================

-- This follows departments because officers may be linked to one.
CREATE TABLE public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  role TEXT NOT NULL CHECK (role IN ('resident', 'officer', 'dispatcher', 'admin')),
  full_name TEXT,
  phone TEXT,
  language TEXT DEFAULT 'en',
  department_id UUID REFERENCES public.departments(id),
  ward_ids TEXT[], -- Array of ward IDs officer is responsible for
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================
-- COMPLAINTS (Main Table)
-- ============================================

CREATE TABLE public.complaints (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  ticket_number TEXT UNIQUE NOT NULL, -- GS-2024-1234
  
  -- Resident Info (nullable for anonymous)
  resident_id UUID REFERENCES public.profiles(id),
  resident_name TEXT,
  resident_phone TEXT,
  is_anonymous BOOLEAN DEFAULT false,
  
  -- Complaint Content
  description TEXT NOT NULL,
  description_language TEXT DEFAULT 'en',
  category TEXT NOT NULL,
  subcategory TEXT,
  priority TEXT NOT NULL CHECK (priority IN ('low', 'medium', 'high', 'critical')),
  
  -- Location (coarsened for privacy)
  location_lat DECIMAL(10, 8),
  location_lng DECIMAL(11, 8),
  location_address TEXT,
  ward_id UUID REFERENCES public.wards(id),
  
  -- Media
  photo_urls TEXT[], -- Array of Supabase Storage URLs
  audio_url TEXT,
  
  -- Status & Workflow
  status TEXT NOT NULL DEFAULT 'submitted' 
    CHECK (status IN ('submitted', 'triaged', 'assigned', 'in_progress', 'resolved', 'closed', 'escalated', 'rejected')),
  assigned_to UUID REFERENCES public.profiles(id),
  department_id UUID REFERENCES public.departments(id),
  
  -- AI Classification
  ai_category TEXT,
  ai_priority TEXT,
  ai_confidence DECIMAL(5, 2), -- 0-100
  ai_suggested_department UUID REFERENCES public.departments(id),
  human_override BOOLEAN DEFAULT false,
  override_reason TEXT,
  
  -- SLA Tracking
  sla_hours INTEGER,
  sla_deadline TIMESTAMPTZ,
  sla_breached BOOLEAN DEFAULT false,
  resolution_time_hours DECIMAL(10, 2),
  
  -- Resolution
  resolved_at TIMESTAMPTZ,
  resolution_notes TEXT,
  resolution_photos TEXT[],
  resident_verified BOOLEAN,
  resident_verification_photo TEXT,
  resident_verification_note TEXT,
  verified_at TIMESTAMPTZ,
  
  -- Metadata
  channel TEXT DEFAULT 'app' CHECK (channel IN ('app', 'whatsapp', 'sms', 'web')),
  source_ip TEXT,
  device_info TEXT,
  accessibility_needs TEXT[],
  
  -- Timestamps
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Index for fast lookups
CREATE INDEX idx_complaints_ticket ON complaints(ticket_number);
CREATE INDEX idx_complaints_status ON complaints(status);
CREATE INDEX idx_complaints_ward ON complaints(ward_id);
CREATE INDEX idx_complaints_assigned ON complaints(assigned_to);
CREATE INDEX idx_complaints_sla ON complaints(sla_deadline) WHERE status NOT IN ('resolved', 'closed');
CREATE INDEX idx_complaints_location ON complaints USING GIST(ST_MakePoint(location_lng, location_lat));

-- ============================================
-- COMPLAINT HISTORY (Audit Trail)
-- ============================================

CREATE TABLE public.complaint_history (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  complaint_id UUID NOT NULL REFERENCES public.complaints(id) ON DELETE CASCADE,
  actor_id UUID REFERENCES public.profiles(id),
  actor_role TEXT,
  action TEXT NOT NULL, -- 'status_change', 'assignment', 'escalation', 'note_added', etc.
  old_value TEXT,
  new_value TEXT,
  notes TEXT,
  photos TEXT[],
  location_lat DECIMAL(10, 8),
  location_lng DECIMAL(11, 8),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_history_complaint ON complaint_history(complaint_id, created_at DESC);

-- ============================================
-- DUPLICATE CLUSTERS
-- ============================================

CREATE TABLE public.complaint_clusters (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  master_complaint_id UUID NOT NULL REFERENCES public.complaints(id),
  member_complaint_ids UUID[],
  similarity_score DECIMAL(5, 2),
  cluster_reason TEXT,
  created_by UUID REFERENCES public.profiles(id),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================
-- NOTIFICATIONS
-- ============================================

CREATE TABLE public.notifications (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  complaint_id UUID REFERENCES public.complaints(id),
  recipient_id UUID REFERENCES public.profiles(id),
  recipient_phone TEXT,
  channel TEXT NOT NULL CHECK (channel IN ('whatsapp', 'sms', 'email', 'push')),
  template TEXT NOT NULL,
  message TEXT NOT NULL,
  status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'sent', 'delivered', 'failed')),
  sent_at TIMESTAMPTZ,
  delivered_at TIMESTAMPTZ,
  error_message TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_notifications_status ON notifications(status, created_at);

-- ============================================
-- SYSTEM CONFIGURATION
-- ============================================

CREATE TABLE public.system_config (
  key TEXT PRIMARY KEY,
  value JSONB NOT NULL,
  description TEXT,
  updated_by UUID REFERENCES public.profiles(id),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Insert default configs
INSERT INTO system_config (key, value, description) VALUES
  ('sla_hours', '{"default": 48, "critical": 4, "high": 12, "medium": 48, "low": 168}'::jsonb, 'SLA hours by priority'),
  ('ai_confidence_threshold', '{"auto_approve": 80, "human_review": 55}'::jsonb, 'AI confidence thresholds'),
  ('privacy_settings', '{"location_coarsening": 0.01, "retention_days": 365}'::jsonb, 'Privacy configuration'),
  ('notification_templates', '{}'::jsonb, 'Notification message templates');

-- ============================================
-- ROW LEVEL SECURITY (RLS)
-- ============================================

-- Enable RLS on all tables
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.complaints ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.complaint_history ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.departments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.wards ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;

-- Profiles: Users can view their own, staff can view all
CREATE POLICY "Users can view own profile" ON public.profiles
  FOR SELECT USING (auth.uid() = id);

CREATE POLICY "Staff can view all profiles" ON public.profiles
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM public.profiles 
      WHERE id = auth.uid() 
      AND role IN ('officer', 'dispatcher', 'admin')
    )
  );

-- Complaints: Residents see their own, staff see assigned/ward-based
CREATE POLICY "Residents view own complaints" ON public.complaints
  FOR SELECT USING (
    resident_id = auth.uid() 
    OR is_anonymous = true
  );

CREATE POLICY "Officers view assigned complaints" ON public.complaints
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM public.profiles 
      WHERE id = auth.uid() 
      AND (
        role IN ('dispatcher', 'admin')
        OR (role = 'officer' AND (assigned_to = auth.uid() OR ward_id = ANY(ward_ids)))
      )
    )
  );

-- Complaints: Anyone can insert (for anonymous filing)
CREATE POLICY "Anyone can file complaints" ON public.complaints
  FOR INSERT WITH CHECK (true);

-- Complaints: Only staff can update
CREATE POLICY "Staff can update complaints" ON public.complaints
  FOR UPDATE USING (
    EXISTS (
      SELECT 1 FROM public.profiles 
      WHERE id = auth.uid() 
      AND role IN ('officer', 'dispatcher', 'admin')
    )
  );

-- History: Read-only for complaint owners and staff
CREATE POLICY "View complaint history" ON public.complaint_history
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM public.complaints c
      WHERE c.id = complaint_id
      AND (c.resident_id = auth.uid() OR EXISTS (
        SELECT 1 FROM public.profiles 
        WHERE id = auth.uid() 
        AND role IN ('officer', 'dispatcher', 'admin')
      ))
    )
  );

-- Departments and Wards: Public read access
CREATE POLICY "Public read departments" ON public.departments
  FOR SELECT USING (true);

CREATE POLICY "Public read wards" ON public.wards
  FOR SELECT USING (true);

-- ============================================
-- FUNCTIONS
-- ============================================

-- Auto-update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_profiles_timestamp
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

CREATE TRIGGER update_complaints_timestamp
  BEFORE UPDATE ON public.complaints
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

-- Generate ticket number
CREATE OR REPLACE FUNCTION generate_ticket_number()
RETURNS TEXT AS $$
DECLARE
  year TEXT := TO_CHAR(NOW(), 'YYYY');
  seq INTEGER;
BEGIN
  SELECT COUNT(*) + 1 INTO seq 
  FROM complaints 
  WHERE EXTRACT(YEAR FROM created_at) = EXTRACT(YEAR FROM NOW());
  
  RETURN 'GS-' || year || '-' || LPAD(seq::TEXT, 4, '0');
END;
$$ LANGUAGE plpgsql;

-- Auto-generate ticket number on insert
CREATE OR REPLACE FUNCTION set_ticket_number()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.ticket_number IS NULL THEN
    NEW.ticket_number := generate_ticket_number();
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER generate_ticket_before_insert
  BEFORE INSERT ON public.complaints
  FOR EACH ROW EXECUTE FUNCTION set_ticket_number();

-- Calculate SLA deadline
CREATE OR REPLACE FUNCTION set_sla_deadline()
RETURNS TRIGGER AS $$
DECLARE
  sla_config JSONB;
BEGIN
  -- Get SLA hours from config or department
  SELECT value INTO sla_config FROM system_config WHERE key = 'sla_hours';
  
  NEW.sla_hours := COALESCE(
    NEW.sla_hours,
    (sla_config->>NEW.priority)::INTEGER,
    48
  );
  
  NEW.sla_deadline := NEW.created_at + (NEW.sla_hours || ' hours')::INTERVAL;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER set_sla_before_insert
  BEFORE INSERT ON public.complaints
  FOR EACH ROW EXECUTE FUNCTION set_sla_deadline();

-- Log status changes to history
CREATE OR REPLACE FUNCTION log_complaint_change()
RETURNS TRIGGER AS $$
BEGIN
  -- Log status change
  IF OLD.status IS DISTINCT FROM NEW.status THEN
    INSERT INTO complaint_history (
      complaint_id, actor_id, action, old_value, new_value
    ) VALUES (
      NEW.id, 
      auth.uid(), 
      'status_change', 
      OLD.status, 
      NEW.status
    );
  END IF;
  
  -- Log assignment
  IF OLD.assigned_to IS DISTINCT FROM NEW.assigned_to THEN
    INSERT INTO complaint_history (
      complaint_id, actor_id, action, old_value, new_value
    ) VALUES (
      NEW.id, 
      auth.uid(), 
      'assignment', 
      OLD.assigned_to::TEXT, 
      NEW.assigned_to::TEXT
    );
  END IF;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER log_changes_after_update
  AFTER UPDATE ON public.complaints
  FOR EACH ROW EXECUTE FUNCTION log_complaint_change();

-- ============================================
-- SEED DATA
-- ============================================

-- Insert sample departments
INSERT INTO departments (name, name_hi, name_te, category_ids, sla_hours) VALUES
  ('Water Supply', 'जल आपूर्ति', 'నీటి సరఫరా', ARRAY['water_supply', 'water_leak', 'no_water'], 12),
  ('Roads & Infrastructure', 'सड़क और बुनियादी ढांचा', 'రోడ్లు మరియు మౌలిక సదుపాయాలు', ARRAY['pothole', 'road_damage', 'streetlight'], 48),
  ('Sanitation & Waste', 'स्वच्छता और कचरा', 'పరిశుభ్రత మరియు వ్యర్థాలు', ARRAY['garbage', 'drainage', 'sewage'], 24),
  ('Electricity', 'बिजली', 'విద్యుత్', ARRAY['power_outage', 'wire_damage', 'streetlight_electric'], 4),
  ('Public Health', 'सार्वजनिक स्वास्थ्य', 'ప్రజారోగ్యం', ARRAY['mosquito', 'stray_animals', 'pollution'], 72);

-- Insert sample wards (you'll add real boundaries from OSM later)
INSERT INTO wards (ward_number, ward_name, ward_name_hi, ward_name_te) VALUES
  ('W001', 'Madhapur', 'मधापुर', 'మాధాపూర్'),
  ('W002', 'Jubilee Hills', 'जुबली हिल्स', 'జూబ్లీ హిల్స్'),
  ('W003', 'Banjara Hills', 'बंजारा हिल्स', 'బంజారా హిల్స్'),
  ('W004', 'Gachibowli', 'गाचीबोवली', 'గాచిబౌలి'),
  ('W005', 'Kondapur', 'कोंडापुर', 'కొండాపూర్');

-- Grant necessary permissions
GRANT USAGE ON SCHEMA public TO anon, authenticated;
GRANT ALL ON ALL TABLES IN SCHEMA public TO authenticated;
GRANT SELECT ON ALL TABLES IN SCHEMA public TO anon;

-- ============================================
-- REALTIME SUBSCRIPTIONS
-- ============================================

-- Enable realtime for live updates
ALTER PUBLICATION supabase_realtime ADD TABLE public.complaints;
ALTER PUBLICATION supabase_realtime ADD TABLE public.complaint_history;
ALTER PUBLICATION supabase_realtime ADD TABLE public.notifications;
