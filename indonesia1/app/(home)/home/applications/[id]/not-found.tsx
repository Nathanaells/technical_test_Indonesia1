import Link from "next/link";

export default function NotFound() {
  return (
    <div className="max-w-2xl mx-auto mt-12">
      <div className="bg-white rounded-lg shadow-lg p-8 text-center">
        <div className="mb-6">
          <svg
            className="mx-auto h-16 w-16 text-gray-400"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
            />
          </svg>
        </div>
        <h1 className="text-3xl font-bold text-black mb-4">
          Application Not Found
        </h1>
        <p className="text-gray-600 mb-8">
          The application you're looking for doesn't exist or has been deleted.
        </p>
        <Link
          href="/home"
          className="inline-block px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
        >
          Back to Applications
        </Link>
      </div>
    </div>
  );
}
