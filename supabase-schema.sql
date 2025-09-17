-- Create hotspots table
CREATE TABLE IF NOT EXISTS hotspots (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    date_local DATE NOT NULL,
    center_lon DOUBLE PRECISION NOT NULL,
    center_lat DOUBLE PRECISION NOT NULL,
    radius_m INTEGER NOT NULL CHECK (radius_m > 0),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Enable Row Level Security
ALTER TABLE hotspots ENABLE ROW LEVEL SECURITY;

-- Create policies for RLS
CREATE POLICY "Users can view their own hotspots" ON hotspots
    FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own hotspots" ON hotspots
    FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own hotspots" ON hotspots
    FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own hotspots" ON hotspots
    FOR DELETE USING (auth.uid() = user_id);

-- Create function to automatically update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Create trigger for updated_at
CREATE TRIGGER update_hotspots_updated_at 
    BEFORE UPDATE ON hotspots 
    FOR EACH ROW 
    EXECUTE FUNCTION update_updated_at_column();

-- Create index for better query performance
CREATE INDEX IF NOT EXISTS idx_hotspots_user_date ON hotspots(user_id, date_local);
CREATE INDEX IF NOT EXISTS idx_hotspots_user_created ON hotspots(user_id, created_at);