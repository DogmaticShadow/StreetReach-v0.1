export default function Loading() {
  return (
    <div className="min-h-screen bg-navy flex items-center justify-center">
      <div className="text-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-lime mx-auto mb-4"></div>
        <p className="text-white/60">Loading StreetReach...</p>
      </div>
    </div>
  );
}