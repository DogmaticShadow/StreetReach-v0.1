"use client";

import { useState, useEffect, useRef } from "react";
import mapboxgl from "mapbox-gl";
import "mapbox-gl/dist/mapbox-gl.css";

// Pull token from .env.local
mapboxgl.accessToken = process.env.NEXT_PUBLIC_MAPBOX_ACCESS_TOKEN ?? "";

export default function Map() {
  const [isLoggingMode, setIsLoggingMode] = useState(false);
  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<mapboxgl.Map | null>(null);

  useEffect(() => {
    if (!mapContainerRef.current) return;
    if (mapRef.current) return; // prevent double-init in React strict mode

    // Init the map
    mapRef.current = new mapboxgl.Map({
      container: mapContainerRef.current,
      style: "mapbox://styles/mapbox/streets-v12",
      center: [-118.2760, 34.0586], // MacArthur Park (lng, lat)
      zoom: 13,
    });

    // Add zoom controls
    mapRef.current.addControl(new mapboxgl.NavigationControl(), "top-left");

    // Handle click-to-drop marker when in logging mode
    const handleClick = (e: mapboxgl.MapMouseEvent & mapboxgl.EventData) => {
      if (!isLoggingMode) return;
      const { lng, lat } = e.lngLat;
      new mapboxgl.Marker({ color: "#84cc16" }) // lime green
        .setLngLat([lng, lat])
        .addTo(mapRef.current!);
      setIsLoggingMode(false);
    };

    mapRef.current.on("click", handleClick);

    return () => {
      mapRef.current?.off("click", handleClick);
      mapRef.current?.remove();
      mapRef.current = null;
    };
  }, [isLoggingMode]);

  return (
    <div className="relative w-full h-screen bg-gray-900">
      {/* Map container */}
      <div ref={mapContainerRef} className="w-full h-full" />

      {/* Your controls */}
      <div className="absolute top-4 left-4 z-20">
        <button
          onClick={() => setIsLoggingMode(!isLoggingMode)}
          className="px-4 py-2 bg-lime text-navy rounded-lg font-semibold"
        >
          {isLoggingMode ? "Cancel" : "Log Hotspot"}
        </button>
      </div>

      <div className="absolute top-4 right-4 z-20">
        <button className="px-4 py-2 bg-lime text-navy rounded-lg font-semibold">
          General
        </button>
      </div>
    </div>
  );
}