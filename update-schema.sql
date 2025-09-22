-- Add GeoJSON column to existing hotspots table
ALTER TABLE hotspots ADD COLUMN IF NOT EXISTS geojson JSONB;

-- Create index for GeoJSON queries
CREATE INDEX IF NOT EXISTS idx_hotspots_geojson ON hotspots USING GIN (geojson);

-- Update existing records to have GeoJSON (optional - for existing data)
UPDATE hotspots 
SET geojson = jsonb_build_object(
  'type', 'Feature',
  'geometry', jsonb_build_object(
    'type', 'Point',
    'coordinates', jsonb_build_array(center_lon, center_lat)
  ),
  'properties', jsonb_build_object(
    'radius', radius_m,
    'date', date_local,
    'id', id
  )
)
WHERE geojson IS NULL;