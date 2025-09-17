'use client';

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="min-h-screen bg-navy flex items-center justify-center px-4">
      <div className="text-center">
        <h2 className="text-2xl font-bold text-white mb-4">Map Error</h2>
        <p className="text-white/60 mb-6">
          {error.message.includes('Mapbox') 
            ? 'Mapbox access token is required. Please check your environment variables.'
            : error.message
          }
        </p>
        <button
          onClick={reset}
          className="bg-lime text-navy px-6 py-3 rounded-lg font-semibold hover:bg-lime/90 transition-colors mr-4"
        >
          Try again
        </button>
        <a
          href="/"
          className="inline-block bg-white/10 text-white px-6 py-3 rounded-lg font-semibold hover:bg-white/20 transition-colors"
        >
          Back to Home
        </a>
      </div>
    </div>
  );
}