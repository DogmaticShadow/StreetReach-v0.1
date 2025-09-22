-- Quick fix: Disable RLS for demo purposes
ALTER TABLE hotspots DISABLE ROW LEVEL SECURITY;

-- Alternative: Add demo policy (if you want to keep RLS enabled)
-- CREATE POLICY "Allow demo user" ON hotspots
--     FOR ALL USING (user_id = '00000000-0000-0000-0000-000000000000'::uuid);