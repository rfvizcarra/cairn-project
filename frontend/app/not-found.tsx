import Link from "next/link";

export default function NotFound() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center text-center px-4">
      <h1 className="text-6xl font-bold text-gray-200">404</h1>
      <p className="mt-4 text-lg font-medium text-gray-700">Page not found</p>
      <p className="mt-2 text-sm text-gray-400">The page you're looking for doesn't exist.</p>
      <Link
        href="/dashboard"
        className="mt-6 rounded-md bg-brand-600 px-5 py-2 text-sm font-semibold text-white hover:bg-brand-700"
      >
        Go to Dashboard
      </Link>
    </div>
  );
}
