"use client";

import { useEffect, useRef, useState } from 'react';
import { supabase } from '@/lib/supabase';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

// Fix for default markers in Leaflet
delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

interface Hotspot {
  id: string;
  center_lat: number;
  center_lon: number;
  radius_m: number;
  date_local: string;
  created_at: string;
  geojson?: any;
}

export default function Map() {
  const mapRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);
  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  const [hotspots, setHotspots] = useState<Hotspot[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isDrawingMode, setIsDrawingMode] = useState(false);
  const [isDeleteMode, setIsDeleteMode] = useState(false);
  const [isDrawing, setIsDrawing] = useState(false);
  const [drawingCenter, setDrawingCenter] = useState<L.LatLng | null>(null);
  const [tempCircle, setTempCircle] = useState<L.Circle | null>(null);
  const hotspotsLayerRef = useRef<L.LayerGroup | null>(null);

  // Get today's date in YYYY-MM-DD format (Los Angeles time)
  const getTodayString = () => {
    const now = new Date();
    // Convert to Los Angeles time
    const laTime = new Date(now.toLocaleString("en-US", { timeZone: "America/Los_Angeles" }));
    return laTime.toISOString().split('T')[0];
  };

  // Get date 14 days ago

  // Initialize map
  useEffect(() => {
    if (!mapRef.current || mapInstanceRef.current) return;

    // Create map
    mapInstanceRef.current = L.map(mapRef.current, {
      maxZoom: 20
    }).setView([34.0575, -118.2777], 15);

    // Add OpenStreetMap tiles
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '© OpenStreetMap contributors',
      maxZoom: 20
    }).addTo(mapInstanceRef.current);

    // Create layer group for hotspots
    hotspotsLayerRef.current = L.layerGroup().addTo(mapInstanceRef.current);

    // Load initial hotspots
    loadHotspots();

    return () => {
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
      }
    };
  }, []);

  // Handle drawing mode changes
  useEffect(() => {
    if (!mapInstanceRef.current) return;

    const handleMapClick = (e: L.LeafletMouseEvent) => {
      console.log('Map clicked, drawing mode:', isDrawingMode, 'drawing:', isDrawing, 'selectedDate:', selectedDate);

      // Only allow drawing if a date is selected
      if (!isDrawingMode || !selectedDate) return;

      if (!isDrawing) {
        // Start drawing
        console.log('Starting to draw circle at:', e.latlng);
        setIsDrawing(true);
        setDrawingCenter(e.latlng);

        // Create initial small circle
        const circle = L.circle(e.latlng, {
          radius: 50,
          color: '#ffff00',
          fillColor: '#ffff00',
          fillOpacity: 0.4,
          weight: 3
        }).addTo(mapInstanceRef.current!);

        setTempCircle(circle);
        console.log('Created temp circle');
      } else {
        // Finish drawing
        console.log('Finishing circle drawing');
        if (drawingCenter && tempCircle) {
          const radius = tempCircle.getRadius();
          console.log('Saving hotspot with radius:', radius);
          saveHotspot(drawingCenter.lat, drawingCenter.lng, Math.round(radius));
        }

        // Clean up
        if (tempCircle) {
          mapInstanceRef.current?.removeLayer(tempCircle);
          setTempCircle(null);
        }
        setIsDrawing(false);
        setDrawingCenter(null);
        setIsDrawingMode(false);
      }
    };

    const handleMouseMove = (e: L.LeafletMouseEvent) => {
      if (!isDrawingMode || !isDrawing || !drawingCenter || !tempCircle) return;

      const distance = drawingCenter.distanceTo(e.latlng);
      const radius = Math.max(5, distance);
      tempCircle.setRadius(radius);
    };

    // Add event listeners
    mapInstanceRef.current.on('click', handleMapClick);
    mapInstanceRef.current.on('mousemove', handleMouseMove);

    // Change cursor when in drawing mode
    if (isDrawingMode) {
      mapInstanceRef.current.getContainer().style.cursor = 'crosshair';
    } else {
      mapInstanceRef.current.getContainer().style.cursor = '';
    }

    // Cleanup function
    return () => {
      if (mapInstanceRef.current) {
        mapInstanceRef.current.off('click', handleMapClick);
        mapInstanceRef.current.off('mousemove', handleMouseMove);
        mapInstanceRef.current.getContainer().style.cursor = '';
      }
    };
  }, [isDrawingMode, isDrawing, drawingCenter, tempCircle]);

  // Load hotspots from database
  const loadHotspots = async () => {
    setIsLoading(true);
    try {
      let query = supabase
        .from('hotspots')
        .select('*');

      console.log('Loading hotspots:');
      console.log('- selectedDate:', selectedDate);
      console.log('- getTodayString():', getTodayString());

      if (selectedDate) {
        // Date mode: show only the selected date
        console.log('- Mode: Date mode, filtering for:', selectedDate);
        query = query.eq('date_local', selectedDate);
      } else {
        // General mode: show last 7 days (including today) for better clarity
        const now = new Date();
        const laTime = new Date(now.toLocaleString("en-US", { timeZone: "America/Los_Angeles" }));
        const sevenDaysAgo = new Date(laTime);
        sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
        const sevenDaysAgoString = sevenDaysAgo.toISOString().split('T')[0];
        console.log('- Mode: General mode, showing from:', sevenDaysAgoString, 'to today');
        query = query.gte('date_local', sevenDaysAgoString);
      }

      const { data, error } = await query.order('created_at', { ascending: false });

      if (error) {
        console.error('Error loading hotspots:', error);
        return;
      }

      console.log('Loaded hotspots:', data?.length || 0, 'records');
      if (data && data.length > 0) {
        console.log('Sample hotspot dates:', data.slice(0, 3).map(h => h.date_local));
      }

      setHotspots(data || []);
      displayHotspotsOnMap(data || []);
    } catch (error) {
      console.error('Error loading hotspots:', error);
    } finally {
      setIsLoading(false);
    }
  };

  // Display hotspots on map
  const displayHotspotsOnMap = (hotspotsData: Hotspot[]) => {
    if (!hotspotsLayerRef.current) return;

    // Clear existing hotspots
    hotspotsLayerRef.current.clearLayers();

    // Add hotspots to map
    hotspotsData.forEach(hotspot => {
      const circle = L.circle([hotspot.center_lat, hotspot.center_lon], {
        radius: hotspot.radius_m,
        color: '#ffff00',
        fillColor: '#ffff00',
        fillOpacity: 0.3,  // 30% fill opacity
        opacity: 0.15,     // 15% border opacity (more transparent than fill)
        weight: 2,
        interactive: isDeleteMode  // Only interactive in delete mode
      });

      // Add click handler for deletion
      if (isDeleteMode) {
        circle.on('click', async (e) => {
          L.DomEvent.stopPropagation(e); // Prevent map click
          await deleteHotspot(hotspot.id);
        });
      }

      hotspotsLayerRef.current?.addLayer(circle);
    });
  };

  // Delete hotspot from database
  const deleteHotspot = async (hotspotId: string) => {
    try {
      const { error } = await supabase
        .from('hotspots')
        .delete()
        .eq('id', hotspotId);

      if (error) {
        console.error('Error deleting hotspot:', error);
        return;
      }

      console.log('Hotspot deleted successfully:', hotspotId);
      await loadHotspots(); // Reload to update the map
    } catch (error) {
      console.error('Error deleting hotspot:', error);
    }
  };

  // Save hotspot to database
  const saveHotspot = async (lat: number, lng: number, radius: number) => {
    // In General mode (selectedDate is null), always save to today
    // In Date mode (selectedDate is set), save to the selected date
    const targetDate = selectedDate || getTodayString();

    console.log('Saving hotspot:');
    console.log('- selectedDate:', selectedDate);
    console.log('- getTodayString():', getTodayString());
    console.log('- targetDate (what will be saved):', targetDate);

    // Create GeoJSON for the circle
    const geojson = {
      type: 'Feature',
      geometry: {
        type: 'Point',
        coordinates: [lng, lat]
      },
      properties: {
        radius: radius,
        date: targetDate
      }
    };

    try {
      const { error } = await supabase.from('hotspots').insert({
        center_lat: lat,
        center_lon: lng,
        radius_m: radius,
        date_local: targetDate,
        geojson: geojson
      });

      if (error) {
        console.error('Error saving hotspot:', error);
        return;
      }

      console.log('Hotspot saved successfully with date:', targetDate);
      await loadHotspots();
    } catch (error) {
      console.error('Error saving hotspot:', error);
    }
  };

  // Export all hotspots as GeoJSON
  const exportGeoJSON = () => {
    const geojsonData = {
      type: 'FeatureCollection',
      features: hotspots.map(hotspot => {
        if (hotspot.geojson) {
          return hotspot.geojson;
        } else {
          return {
            type: 'Feature',
            geometry: {
              type: 'Point',
              coordinates: [hotspot.center_lon, hotspot.center_lat]
            },
            properties: {
              radius: hotspot.radius_m,
              date: hotspot.date_local,
              id: hotspot.id
            }
          };
        }
      })
    };

    const blob = new Blob([JSON.stringify(geojsonData, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `streetreach-hotspots-${getTodayString()}.geojson`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  // Import GeoJSON file
  const importGeoJSON = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = async (e) => {
      try {
        const geojsonData = JSON.parse(e.target?.result as string);

        if (geojsonData.type === 'FeatureCollection') {
          for (const feature of geojsonData.features) {
            if (feature.geometry.type === 'Point') {
              const [lng, lat] = feature.geometry.coordinates;
              const radius = feature.properties?.radius || 100;
              await saveHotspot(lat, lng, radius);
            }
          }
        }
      } catch (error) {
        console.error('Error importing GeoJSON:', error);
        alert('Error importing GeoJSON file');
      }
    };
    reader.readAsText(file);
  };

  useEffect(() => {
    loadHotspots();
  }, [selectedDate, isDeleteMode]); // Reload when delete mode changes

  const handleDateChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSelectedDate(e.target.value);
  };

  const handleGeneralClick = () => {
    // Cancel any active drawing when switching to General mode
    if (isDrawingMode) {
      if (tempCircle && mapInstanceRef.current) {
        mapInstanceRef.current.removeLayer(tempCircle);
        setTempCircle(null);
      }
      setIsDrawing(false);
      setDrawingCenter(null);
      setIsDrawingMode(false);
    }
    setSelectedDate(null);
  };

  const handleDrawingToggle = () => {
    console.log('Draw button clicked, current mode:', isDrawingMode);

    if (isDrawingMode) {
      // Cancel drawing
      console.log('Canceling drawing mode');
      if (tempCircle && mapInstanceRef.current) {
        mapInstanceRef.current.removeLayer(tempCircle);
        setTempCircle(null);
      }
      setIsDrawing(false);
      setDrawingCenter(null);
    }

    // Turn off delete mode when entering draw mode
    if (isDeleteMode) {
      setIsDeleteMode(false);
    }

    const newMode = !isDrawingMode;
    console.log('Setting drawing mode to:', newMode);
    setIsDrawingMode(newMode);
  };

  const handleDeleteToggle = () => {
    console.log('Delete button clicked, current mode:', isDeleteMode);

    // Turn off draw mode when entering delete mode
    if (isDrawingMode) {
      if (tempCircle && mapInstanceRef.current) {
        mapInstanceRef.current.removeLayer(tempCircle);
        setTempCircle(null);
      }
      setIsDrawing(false);
      setDrawingCenter(null);
      setIsDrawingMode(false);
    }

    const newMode = !isDeleteMode;
    console.log('Setting delete mode to:', newMode);
    setIsDeleteMode(newMode);
  };

  const currentViewMode = selectedDate ? `Date: ${selectedDate}` : 'General (7-day window)';

  return (
    <div className="relative w-full h-screen">
      {/* Map container */}
      <div ref={mapRef} className="w-full h-full" />

      {/* Drawing control */}
      <div className="absolute top-4 left-4 z-[1000] space-y-2">
        {selectedDate ? (
          // Date selected - show draw and delete buttons
          <div className="space-y-2">
            <button
              onClick={handleDrawingToggle}
              className={`block w-full px-4 py-2 rounded-lg font-semibold transition-colors ${isDrawingMode
                ? 'bg-purple text-white'
                : 'bg-lime text-navy hover:bg-lime/90'
                }`}
            >
              {isDrawingMode ? 'Cancel Drawing' : 'Draw Circle'}
            </button>

            <button
              onClick={handleDeleteToggle}
              className={`block w-full px-4 py-2 rounded-lg font-semibold transition-colors ${isDeleteMode
                ? 'bg-red-600 text-white'
                : 'bg-red-500 text-white hover:bg-red-600'
                }`}
            >
              {isDeleteMode ? 'Cancel Delete' : 'Delete Mode'}
            </button>
          </div>
        ) : (
          // General mode - show message that date is required
          <div className="bg-navy/90 border border-lime/30 rounded-lg p-3 text-white text-sm max-w-xs">
            <div className="font-semibold text-lime mb-1">General View Mode</div>
            <div>Select a date above to draw circles</div>
          </div>
        )}

        {isDrawingMode && selectedDate && (
          <div className="bg-navy/90 border border-lime/30 rounded-lg p-3 text-white text-sm max-w-xs">
            {!isDrawing ? (
              <div>Click on the map to start drawing a circle</div>
            ) : (
              <div>
                <div>Move mouse to adjust size</div>
                <div>Click again to finish</div>
              </div>
            )}
          </div>
        )}

        {isDeleteMode && selectedDate && (
          <div className="bg-navy/90 border border-red-500/30 rounded-lg p-3 text-white text-sm max-w-xs">
            <div className="font-semibold text-red-400 mb-1">Delete Mode</div>
            <div>Click any circle to delete it</div>
          </div>
        )}
      </div>

      {/* Date controls */}
      <div className="absolute top-4 right-4 z-[1000] space-y-2">
        <input
          type="date"
          value={selectedDate || ''}
          onChange={handleDateChange}
          className="px-3 py-2 rounded-lg bg-navy/90 border border-lightgray/30 text-white text-sm focus:outline-none focus:ring-2 focus:ring-lime"
        />

        <button
          onClick={handleGeneralClick}
          className={`block w-full px-4 py-2 rounded-lg font-semibold transition-colors ${!selectedDate
            ? 'bg-lime text-navy'
            : 'bg-white/10 text-white hover:bg-white/20'
            }`}
        >
          General
        </button>

        <div className="bg-navy/90 border border-lightgray/30 rounded-lg p-2 text-white text-xs">
          {currentViewMode}
        </div>
      </div>

      {/* GeoJSON Import/Export controls */}
      <div className="absolute bottom-4 right-4 z-[1000] space-y-2">
        <button
          onClick={exportGeoJSON}
          className="block w-full px-4 py-2 bg-lime text-navy rounded-lg font-semibold hover:bg-lime/90 transition-colors"
        >
          Export GeoJSON
        </button>

        <label className="block w-full px-4 py-2 bg-purple text-white rounded-lg font-semibold hover:bg-purple/90 transition-colors cursor-pointer text-center">
          Import GeoJSON
          <input
            type="file"
            accept=".geojson,.json"
            onChange={importGeoJSON}
            className="hidden"
          />
        </label>
      </div>

      {/* Loading indicator */}
      {
        isLoading && (
          <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 z-[1000]">
            <div className="bg-navy/90 border border-lime/30 rounded-lg p-4 text-white">
              Loading hotspots...
            </div>
          </div>
        )
      }

      {/* Hotspot count */}
      <div className="absolute bottom-4 left-4 z-[1000]">
        <div className="bg-navy/90 border border-lightgray/30 rounded-lg p-2 text-white text-sm">
          {hotspots.length} hotspot{hotspots.length !== 1 ? 's' : ''} shown
        </div>
      </div>
    </div >
  );
}