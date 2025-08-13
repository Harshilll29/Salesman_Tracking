import { useState, useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import { format } from "date-fns";
import {
  CalendarIcon,
  ArrowLeft,
  MapPin,
  Clock,
  Route,
  Play,
  Pause,
  SkipBack,
  SkipForward,
  RotateCcw,
  FastForward,
} from "lucide-react";
import { db } from "../data/database";
import LeafletMap from "../components/LeafletMap"; // Assuming LeafletMap is a React component

// Placeholder components - these would be replaced by raw HTML and Tailwind CSS
// For simplicity, we'll represent them as simple functions returning HTML
const Card = ({ children, className }) => (
  <div className={`bg-white rounded-lg shadow-md ${className}`}>{children}</div>
);
const CardHeader = ({ children }) => (
  <div className="p-4 border-b border-gray-200">{children}</div>
);
const CardTitle = ({ children, className }) => (
  <h2 className={`text-lg font-semibold ${className}`}>{children}</h2>
);
const CardContent = ({ children, className }) => (
  <div className={`p-4 ${className}`}>{children}</div>
);
const Button = ({ children, onClick, disabled, className, title, variant = "primary", size = "md" }) => {
  const sizeClasses = size === "sm" ? "px-3 py-1.5 text-sm" : "px-4 py-2";
  const baseClasses = "rounded-md font-medium transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500";
  const isDisabled = Boolean(disabled);
  const primaryClasses = isDisabled
    ? "bg-blue-300 text-white cursor-not-allowed"
    : "bg-blue-500 text-white hover:bg-blue-600";
  const outlineClasses = isDisabled
    ? "bg-gray-100 text-gray-400 border border-gray-200 cursor-not-allowed"
    : "bg-white text-gray-700 border border-gray-300 hover:bg-gray-100";
  const variantClasses = variant === "outline" ? outlineClasses : primaryClasses;
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      title={title}
      className={`${sizeClasses} ${baseClasses} ${variantClasses} ${className || ""}`.trim()}
    >
      {children}
    </button>
  );
};
const Select = ({ value, onValueChange, children }) => (
  <select
    value={value}
    onChange={(e) => onValueChange(e.target.value)}
    className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
  >
    {children}
  </select>
);
const SelectTrigger = ({ children }) => <>{children}</>;
const SelectValue = ({ placeholder }) => <option value="" disabled>{placeholder}</option>;
const SelectContent = ({ children }) => <>{children}</>;
const SelectItem = ({ value, children }) => (
  <option value={value}>{children}</option>
);
const Badge = ({ children, className }) => (
  <span
    className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-800 ${className}`}
  >
    {children}
  </span>
);
const Slider = ({ value, onValueChange, max, step, className }) => (
  <input
    type="range"
    min="0"
    max={max}
    step={step}
    value={value[0]}
    onChange={(e) => onValueChange([parseFloat(e.target.value)])}
    className={`w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer ${className}`}
  />
);


export default function HistoryPage() {
  const [salesmen, setSalesmen] = useState([]);
  const [selectedSalesman, setSelectedSalesman] = useState("");
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [selectedTime, setSelectedTime] = useState("09:00");
  const [locationHistory, setLocationHistory] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [currentPointIndex, setCurrentPointIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [playbackSpeed, setPlaybackSpeed] = useState(1);
  const [progress, setProgress] = useState(0);
  const intervalRef = useRef(null);

  useEffect(() => {
    setSalesmen(db.getSalesmen());
  }, []);

  const loadLocationHistory = async () => {
    if (!selectedSalesman || !selectedDate || !selectedTime) return;

    setIsLoading(true);
    // Combine date and time into a single Date object
    const [hours, minutes] = selectedTime.split(":").map(Number);
    const dateWithTime = new Date(selectedDate);
    dateWithTime.setHours(hours, minutes, 0, 0);
    const dateStr = format(dateWithTime, "yyyy-MM-dd");
    // If your db supports time, pass dateWithTime, otherwise use dateStr
    const history = db.getLocationHistoryByDate(selectedSalesman, dateStr); // You may need to update this to use time
    setLocationHistory(history);
    setCurrentPointIndex(0);
    setProgress(0);
    setIsPlaying(false);
    setIsLoading(false);
  };

  useEffect(() => {
    loadLocationHistory();
  }, [selectedSalesman, selectedDate]);

  useEffect(() => {
    if (isPlaying && locationHistory.length > 0) {
      const baseInterval = 1000;
      const interval = baseInterval / playbackSpeed;

      intervalRef.current = setInterval(() => {
        setCurrentPointIndex((prevIndex) => {
          if (prevIndex >= locationHistory.length - 1) {
            setIsPlaying(false);
            return prevIndex;
          }
          const newIndex = prevIndex + 1;
          setProgress((newIndex / (locationHistory.length - 1)) * 100);
          return newIndex;
        });
      }, interval);

      return () => {
        if (intervalRef.current) {
          clearInterval(intervalRef.current);
        }
      };
    } else {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    }
  }, [isPlaying, playbackSpeed, locationHistory.length]);

  const handlePlay = () => {
    if (currentPointIndex >= locationHistory.length - 1) {
      setCurrentPointIndex(0);
      setProgress(0);
    }
    setIsPlaying(true);
  };

  const handlePause = () => {
    setIsPlaying(false);
  };

  const handleRewind = () => {
    setCurrentPointIndex(0);
    setProgress(0);
    setIsPlaying(false);
  };

  const handleSkipBackward = () => {
    const newIndex = Math.max(0, currentPointIndex - 10);
    setCurrentPointIndex(newIndex);
    setProgress((newIndex / (locationHistory.length - 1)) * 100);
  };

  const handleSkipForward = () => {
    const newIndex = Math.min(locationHistory.length - 1, currentPointIndex + 10);
    setCurrentPointIndex(newIndex);
    setProgress((newIndex / (locationHistory.length - 1)) * 100);
  };

  const handleProgressChange = (value) => {
    const newIndex = Math.round((value[0] / 100) * (locationHistory.length - 1));
    setCurrentPointIndex(newIndex);
    setProgress(value[0]);
  };

  const selectedSalesmanData = salesmen.find((s) => s.id === selectedSalesman);
  const currentPoint = locationHistory[currentPointIndex];
  const hasHistory = locationHistory.length > 0;

  const routePoints = locationHistory.slice(0, currentPointIndex + 1).map((point) => ({
    lat: point.latitude,
    lng: point.longitude,
    timestamp: point.timestamp,
    activity: point.activity,
    address: point.address,
    salesmanId: point.salesmanId,
  }));

  const currentPosition = currentPoint
    ? {
      lat: currentPoint.latitude,
      lng: currentPoint.longitude,
      timestamp: currentPoint.timestamp,
      activity: currentPoint.activity,
      address: currentPoint.address,
      salesmanId: currentPoint.salesmanId,
      avatar: salesmen.find((s) => s.id === currentPoint.salesmanId)?.avatar,
    }
    : undefined;

  const speedOptions = [
    { value: 0.5, label: "0.5x" },
    { value: 1, label: "1x" },
    { value: 2, label: "2x" },
    { value: 4, label: "4x" },
    { value: 8, label: "8x" },
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 px-6 py-4">
        <div className="flex items-center justify-between max-w-7xl mx-auto">
          <div className="flex items-center gap-4">
            <Link to="/">
              <Button variant="outline">
                <ArrowLeft className="h-4 w-4 mr-2" />
                Back
              </Button>
            </Link>
            <div>
              <h1 className="text-2xl font-bold text-gray-900">History Playback</h1>
              <p className="text-gray-600">Replay and analyze travel patterns</p>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto p-6">
        {/* Controls */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle className="text-lg">Route Selection</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid md:grid-cols-3 gap-4">
              {/* Salesman Selection */}
              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-700">Select Salesman</label>
                <Select value={selectedSalesman} onValueChange={setSelectedSalesman}>
                  <SelectTrigger>
                    <SelectValue placeholder="Choose a salesman" />
                  </SelectTrigger>
                  <SelectContent>
                    {salesmen.map((salesman) => (
                      <SelectItem key={salesman.id} value={salesman.id}>
                        <div className="flex items-center gap-2">
                          <span>{salesman.name}</span>
                          <span>&nbsp;</span>
                          <Badge className="bg-gray-100 text-gray-800 text-xs">
                            {salesman.territory}
                          </Badge>
                        </div>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Date & Time Selection */}
              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-700">Select Date & Time</label>
                <div className="flex gap-2 items-center">
                  <div className="relative">
                    <div className="pointer-events-none absolute inset-y-0 left-0 pl-3 flex items-center">
                      <CalendarIcon className="h-4 w-4 text-gray-500" />
                    </div>
                    <input
                      type="date"
                      value={selectedDate ? format(selectedDate, "yyyy-MM-dd") : ""}
                      onChange={(e) => setSelectedDate(e.target.value ? new Date(e.target.value) : null)}
                      className="w-full pl-9 pr-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white text-gray-700 hover:border-gray-400"
                    />
                  </div>
                  <input
                    type="time"
                    value={selectedTime}
                    onChange={(e) => setSelectedTime(e.target.value)}
                    className="w-28 px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white text-gray-700 hover:border-gray-400"
                  />
                </div>
              </div>

              {/* Load Button */}
              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-700">Action</label>
                <Button
                  onClick={loadLocationHistory}
                  disabled={!selectedSalesman || !selectedDate || isLoading}
                  className="w-full"
                >
                  {isLoading ? "Loading..." : "Load History"}
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>

        {hasHistory && (
          <Card className="mb-6">
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <FastForward className="h-5 w-5" />
                Video-Style Playback Controls
                <Badge className="ml-auto bg-gray-100 text-gray-800">
                  {playbackSpeed}x Speed
                </Badge>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* Progress Bar */}
              <div className="space-y-2">
                <div className="flex items-center justify-between text-sm text-gray-600">
                  <span>Progress</span>
                  <span>{Math.round(progress)}%</span>
                </div>
                <Slider
                  value={[progress]}
                  onValueChange={handleProgressChange}
                  max={100}
                  step={0.1}
                  className="w-full"
                />
                <div className="flex items-center justify-between text-xs text-gray-500">
                  <span>{locationHistory[0]?.timestamp ? format(locationHistory[0].timestamp, "MMM dd, yyyy HH:mm:ss") : ""}</span>
                  <span>
                    Point {currentPointIndex + 1} of {locationHistory.length}
                  </span>
                  <span>{locationHistory[locationHistory.length - 1]?.timestamp ? format(locationHistory[locationHistory.length - 1].timestamp, "MMM dd, yyyy HH:mm:ss") : ""}</span>
                </div>
              </div>

              {/* Control Buttons */}
              <div className="flex items-center justify-center gap-2">
                <Button variant="outline" size="sm" onClick={handleRewind} disabled={isLoading} title="Rewind to start">
                  <RotateCcw className="h-4 w-4" />
                </Button>

                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleSkipBackward}
                  disabled={isLoading || currentPointIndex === 0}
                  title="Skip backward 10 points"
                >
                  <SkipBack className="h-4 w-4" />
                </Button>

                <Button
                  size="sm"
                  onClick={isPlaying ? handlePause : handlePlay}
                  disabled={isLoading}
                  className="px-6"
                >
                  {isPlaying ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
                  <span className="ml-2">{isPlaying ? "Pause" : "Play"}</span>
                </Button>

                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleSkipForward}
                  disabled={isLoading || currentPointIndex >= locationHistory.length - 1}
                  title="Skip forward 10 points"
                >
                  <SkipForward className="h-4 w-4" />
                </Button>

                <div className="mx-4 border-l border-gray-300 h-8"></div>

                {/* Speed Control */}
                <div className="flex items-center gap-2">
                  <span className="text-sm text-gray-600">Speed:</span>
                  <Select
                    value={playbackSpeed.toString()}
                    onValueChange={(value) => setPlaybackSpeed(Number.parseFloat(value))}
                    className="w-20"
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {speedOptions.map((option) => (
                        <SelectItem key={option.value} value={option.value.toString()}>
                          {option.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              {/* Status Information */}
              <div className="flex items-center justify-between text-sm bg-gray-50 rounded-lg p-3">
                <div className="flex items-center gap-4">
                  <div className="flex items-center gap-2">
                    <div
                      className={`w-2 h-2 rounded-full ${isPlaying ? "bg-green-500 animate-pulse" : "bg-gray-400"}`}
                    ></div>
                    <span className="text-gray-600">{isPlaying ? "Playing" : "Paused"}</span>
                  </div>
                  <div className="text-gray-600">Current Date & Time: {selectedDate && selectedTime ? `${format(selectedDate, "MMM dd, yyyy")} ${selectedTime}:00` : ""}</div>
                </div>
                <div className="text-gray-600">
                  Duration: {Math.round((locationHistory.length - 1) / playbackSpeed)} seconds at {playbackSpeed}x
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Main Content */}
        <div className="grid lg:grid-cols-4 gap-6">
          {/* Route Information */}
          <div className="lg:col-span-1">
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Route Information</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {selectedSalesmanData && (
                  <div>
                    {selectedSalesmanData.avatar && (
                      <img
                        src={selectedSalesmanData.avatar}
                        alt={selectedSalesmanData.name}
                        className="w-12 h-12 rounded-full mb-2 border border-gray-300 object-cover"
                      />
                    )}
                    <h3 className="font-semibold text-gray-900 mb-2">{selectedSalesmanData.name}</h3>
                    <div className="space-y-1 text-sm text-gray-600">
                      <div>Territory: {selectedSalesmanData.territory}</div>
                      <div>Date: {format(selectedDate, "MMM dd, yyyy")}</div>
                    </div>
                  </div>
                )}

                {hasHistory && (
                  <div className="space-y-3">
                    <div className="flex items-center gap-2">
                      <Route className="h-4 w-4 text-blue-500" />
                      <span className="text-sm font-medium">Route Stats</span>
                    </div>
                    <div className="space-y-2 text-sm">
                      <div className="flex justify-between">
                        <span className="text-gray-600">Total Points:</span>
                        <span className="font-medium">{locationHistory.length}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">Current Point:</span>
                        <span className="font-medium">{currentPointIndex + 1}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">Start Date & Time:</span>
                        <span className="font-medium">
                          {locationHistory[0]?.timestamp ? format(locationHistory[0].timestamp, "MMM dd, yyyy HH:mm:ss") : ""}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">End Date & Time:</span>
                        <span className="font-medium">
                          {locationHistory[locationHistory.length - 1]?.timestamp ? format(locationHistory[locationHistory.length - 1].timestamp, "MMM dd, yyyy HH:mm:ss") : ""}
                        </span>
                      </div>
                    </div>
                  </div>
                )}

                {currentPoint && (
                  <div className="space-y-3 pt-3 border-t">
                    <div className="flex items-center gap-2">
                      <Clock className="h-4 w-4 text-green-500" />
                      <span className="text-sm font-medium">Current Position</span>
                    </div>
                    <div className="space-y-2 text-sm">
                      <div className="flex justify-between">
                        <span className="text-gray-600">Date & Time:</span>
                        <span className="font-medium">{currentPoint.timestamp ? format(currentPoint.timestamp, "MMM dd, yyyy HH:mm:ss") : ""}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">Activity:</span>
                        <Badge className="bg-gray-100 text-gray-800 text-xs">
                          {currentPoint.activity}
                        </Badge>
                      </div>
                      <div className="text-gray-600">
                        <div>Lat: {currentPoint.latitude.toFixed(6)}</div>
                        <div>Lng: {currentPoint.longitude.toFixed(6)}</div>
                      </div>
                      <div className="text-gray-600">Address: {currentPoint.address}</div>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Map */}
          <div className="lg:col-span-3">
            <Card className="h-[600px]">
              <CardHeader>
                <CardTitle className="text-lg flex items-center gap-2">
                  <MapPin className="h-5 w-5" />
                  Route Playback Map
                  {hasHistory && (
                    <Badge className="ml-auto bg-gray-100 text-gray-800">
                      {currentPointIndex + 1} / {locationHistory.length}
                    </Badge>
                  )}
                </CardTitle>
              </CardHeader>
              <CardContent className="h-full p-4">
                {!hasHistory ? (
                  <div className="w-full h-full bg-gradient-to-br from-blue-100 to-green-100 rounded-lg flex items-center justify-center">
                    <div className="text-center">
                      <MapPin className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                      <h3 className="text-lg font-semibold text-gray-600 mb-2">No Route Data</h3>
                      <p className="text-gray-500">Select a salesman and date to view their travel history</p>
                    </div>
                  </div>
                ) : (
                  <LeafletMap route={routePoints} currentPosition={currentPosition} className="w-full h-full" />
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}