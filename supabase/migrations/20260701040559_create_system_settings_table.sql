-- Create settings table for system-wide configuration
CREATE TABLE IF NOT EXISTS system_settings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  key TEXT UNIQUE NOT NULL,
  value TEXT,
  category TEXT DEFAULT 'general',
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- Enable RLS
ALTER TABLE system_settings ENABLE ROW LEVEL SECURITY;

-- RLS policies
CREATE POLICY "select_settings" ON system_settings FOR SELECT
  TO authenticated USING (true);

CREATE POLICY "insert_settings" ON system_settings FOR INSERT
  TO authenticated WITH CHECK (true);

CREATE POLICY "update_settings" ON system_settings FOR UPDATE
  TO authenticated USING (true) WITH CHECK (true);

-- Insert default settings
INSERT INTO system_settings (key, value, category) VALUES
  ('org_name', 'Saylani Welfare International Trust', 'general'),
  ('timezone', 'Asia/Karachi', 'general'),
  ('language', 'English', 'general'),
  ('date_format', 'YYYY-MM-DD', 'general'),
  ('min_attendance', '75', 'attendance'),
  ('late_threshold', '15', 'attendance'),
  ('allow_self_request', 'true', 'attendance'),
  ('smtp_host', 'smtp.gmail.com', 'email'),
  ('smtp_port', '587', 'email'),
  ('from_email', 'noreply@saylani.org', 'email')
ON CONFLICT (key) DO NOTHING;