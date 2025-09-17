"use client";

import Link from "next/link";

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-navy flex items-center justify-center px-4">
      <div className="text-center">
        <h1 className="text-6xl font-bold text-white mb-8 tracking-tight">
          StreetReach
        </h1>
        
        <Link 
          href="/app"
          className="inline-block bg-lime text-navy px-8 py-4 rounded-lg text-lg font-semibold hover:bg-lime/90 transition-colors"
        >
          Try StreetReach
        </Link>
      </div>
    </div>
  );
}