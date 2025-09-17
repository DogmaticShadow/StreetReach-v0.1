import Link from 'next/link';

export default function NotFound() {
  return (
    <div className="min-h-screen bg-navy flex items-center justify-center px-4">
      <div className="text-center">
        <h2 className="text-6xl font-bold text-white mb-4">404</h2>
        <p className="text-white/60 mb-6">Could not find requested resource</p>
        <Link 
          href="/"
          className="inline-block bg-lime text-navy px-6 py-3 rounded-lg font-semibold hover:bg-lime/90 transition-colors"
        >
          Return Home
        </Link>
      </div>
    </div>
  );
}