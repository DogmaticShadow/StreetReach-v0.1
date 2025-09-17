# StreetReach

A mapping tool for logging and visualizing hotspots with dark navy branding and neon green/purple accents.

## Features

- **Simple Landing Page**: Clean landing with StreetReach logo and lime green "Try StreetReach" button
- **Interactive Map**: Mapbox-powered map centered on MacArthur Park, Los Angeles
- **Hotspot Logging**: Click "Log Hotspot" and then click on the map to mark circular areas with custom radius
- **Date Controls**: Calendar picker in top-right for date-specific viewing and logging
- **General Mode**: Rolling 14-day window for situational awareness (default view)
- **Data Storage**: All hotspot data stored in Supabase with lat/long, radius, and date

## Setup

1. **Install dependencies**:
   ```bash
   npm install
   ```

2. **Configure Mapbox**:
   - Get a Mapbox access token from [https://account.mapbox.com/access-tokens/](https://account.mapbox.com/access-tokens/)
   - Add it to `.env.local`:
     ```
     NEXT_PUBLIC_MAPBOX_ACCESS_TOKEN=your_mapbox_token_here
     ```

3. **Configure Supabase**:
   - The Supabase URL and anon key are already configured in `.env.local`
   - Run the SQL schema in `supabase-schema.sql` to create the hotspots table
   - For demo purposes, the app uses a fixed demo user UUID

4. **Run the development server**:
   ```bash
   npm run dev
   ```

5. **Open [http://localhost:3000](http://localhost:3000)** in your browser

## Usage

### Landing Page
- Simple page with StreetReach logo centered
- Click "Try StreetReach" to access the tool

### Map Tool
- **Log Hotspot**: Click the lime green button in top-left, then click anywhere on the map
- **Date Selection**: Use the calendar in top-right to view/log hotspots for specific dates
- **General Mode**: Click "General" button to return to 14-day rolling window view
- **View Modes**: 
  - General: Shows hotspots from last 14 days, new hotspots save to today
  - Date: Shows hotspots from selected date, new hotspots save to that date

### Data Structure
Each hotspot stores:
- Latitude/longitude coordinates
- Radius in meters
- Date (local)
- Creation timestamp

## Color Scheme
- **Navy Blue**: `#000b3d` (primary background)
- **Lime Green**: `#9eff1f` (primary accent, buttons)
- **Purple**: `#6b1fad` (secondary accent, active states)
- **Light Gray**: `#d9d9d9` (borders, subtle elements)

## Tech Stack
- Next.js 14 with TypeScript
- Tailwind CSS for styling
- Mapbox GL JS for mapping
- Supabase for data storage
- React hooks for state management