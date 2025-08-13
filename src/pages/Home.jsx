import { Link } from "react-router-dom"

function Home() {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="text-center">
        <h1 className="text-4xl font-bold text-gray-900 mb-8">Salesman Tracking System</h1>
        <p className="text-xl text-gray-600 mb-12 max-w-3xl mx-auto">
          Monitor your sales team's real-time locations and analyze their historical travel patterns with advanced
          playback controls and route visualization.
        </p>

        <div className="grid md:grid-cols-2 gap-8 max-w-4xl mx-auto">
          <Link to="/tracking" className="bg-white p-8 rounded-lg shadow-md hover:shadow-lg transition-shadow border">
            <div className="w-16 h-16 bg-blue-100 rounded-lg flex items-center justify-center mx-auto mb-4">
              <svg className="w-8 h-8 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"
                />
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"
                />
              </svg>
            </div>
            <h2 className="text-2xl font-semibold text-gray-900 mb-4">Live Tracking</h2>
            <p className="text-gray-600">
              View real-time locations of all active salesmen on an interactive map with detailed status information.
            </p>
          </Link>

          <Link to="/history" className="bg-white p-8 rounded-lg shadow-md hover:shadow-lg transition-shadow border">
            <div className="w-16 h-16 bg-green-100 rounded-lg flex items-center justify-center mx-auto mb-4">
              <svg className="w-8 h-8 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
                />
              </svg>
            </div>
            <h2 className="text-2xl font-semibold text-gray-900 mb-4">History Playback</h2>
            <p className="text-gray-600">
              Analyze historical travel patterns with video-like playback controls, route visualization, and timeline
              scrubbing.
            </p>
          </Link>
        </div>
      </div>
    </div>
  )
}

export default Home
