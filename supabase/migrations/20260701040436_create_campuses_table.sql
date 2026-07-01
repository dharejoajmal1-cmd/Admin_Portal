-- Create campuses table
CREATE TABLE IF NOT EXISTS campuses (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  city TEXT NOT NULL,
  address TEXT,
  phone TEXT,
  email TEXT,
  status TEXT DEFAULT 'active',
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- Enable RLS
ALTER TABLE campuses ENABLE ROW LEVEL SECURITY;

-- RLS policies for campuses
CREATE POLICY "select_campuses" ON campuses FOR SELECT
  TO authenticated USING (true);

CREATE POLICY "insert_campuses" ON campuses FOR INSERT
  TO authenticated WITH CHECK (true);

CREATE POLICY "update_campuses" ON campuses FOR UPDATE
  TO authenticated USING (true) WITH CHECK (true);

CREATE POLICY "delete_campuses" ON campuses FOR DELETE
  TO authenticated USING (true);

-- Insert sample campuses
INSERT INTO campuses (name, city, address, phone, email, status) VALUES
  ('Saylani SITE Campus', 'Karachi', 'SITE Area, Karachi', '021-34567890', 'site@saylani.org', 'active'),
  ('Saylani Johar Campus', 'Karachi', 'Johar Town, Karachi', '021-34123456', 'johar@saylani.org', 'active'),
  ('Saylani Blue Area Campus', 'Islamabad', 'Blue Area, Islamabad', '051-1234567', 'islamabad@saylani.org', 'active'),
  ('Saylani TITAN Sukkur Campus', 'Sukkur', 'TITAN Center, Sukkur', '071-5678901', 'sukkur@saylani.org', 'active');
