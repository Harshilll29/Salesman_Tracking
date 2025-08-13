import React, { useState, useEffect } from "react";
import { MapPin, RefreshCw, ArrowLeft, Users } from "lucide-react";
import LeafletMap from "../components/LeafletMap";
import { db } from "../data/database";

export default function TrackingPage() {
  const [salesmen, setSalesmen] = useState([]);
  const [currentLocations, setCurrentLocations] = useState([]);
  const [selectedSalesman, setSelectedSalesman] = useState(null);
  const [isRefreshing, setIsRefreshing] = useState(false);

  const loadData = () => {
    setSalesmen(db.getActiveSalesmen());
    setCurrentLocations(db.getCurrentLocations());
  };

  const handleRefresh = async () => {
    setIsRefreshing(true);
    await new Promise((resolve) => setTimeout(resolve, 1000));
    loadData();
    setIsRefreshing(false);
  };

  useEffect(() => {
    loadData();
    const interval = setInterval(loadData, 30000);
    return () => clearInterval(interval);
  }, []);

  const getSalesmanLocation = (salesmanId) => {
    return currentLocations.find((loc) => loc.salesmanId === salesmanId);
  };

  const salesmenWithLocations = salesmen
    .map((salesman) => {
      const location = getSalesmanLocation(salesman.id);
      return {
        ...salesman,
        currentLocation: location
          ? {
              lat: location.latitude,
              lng: location.longitude,
              timestamp: location.timestamp,
              activity: location.activity,
            }
          : null,
      };
    })
    .filter((s) => s.currentLocation !== null);

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 px-6 py-4">
        <div className="flex items-center justify-between max-w-7xl mx-auto">
          <div className="flex items-center gap-4">
            <button
              className="flex items-center px-3 py-1.5 rounded-md text-gray-700 hover:bg-gray-100 border border-gray-300 text-sm"
              onClick={() => window.history.back()}
            >
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back
            </button>
            <div>
              <h1 className="text-2xl font-bold text-gray-900">
                Real-time Tracking
              </h1>
              <p className="text-gray-600">
                Monitor your sales team locations
              </p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <span className="flex items-center px-2 py-1 text-sm rounded bg-green-100 text-green-800">
              <Users className="h-3 w-3 mr-1" />
              {salesmen.length} Active
            </span>
            <button
              onClick={handleRefresh}
              disabled={isRefreshing}
              className="flex items-center px-3 py-1.5 rounded-md bg-blue-600 text-white hover:bg-blue-700 text-sm disabled:opacity-50"
            >
              <RefreshCw
                className={`h-4 w-4 mr-2 ${
                  isRefreshing ? "animate-spin" : ""
                }`}
              />
              Refresh
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto p-6">
        <div className="grid lg:grid-cols-4 gap-6">
          {/* Salesmen List */}
          <div className="lg:col-span-1">
            <div className="bg-white shadow rounded-lg border">
              <div className="px-4 py-3 border-b">
                <h2 className="text-lg font-semibold">Active Salesmen</h2>
              </div>
              <div className="p-4 space-y-3">
                {salesmen.map((salesman) => {
                  const location = getSalesmanLocation(salesman.id);
                  const isSelected = selectedSalesman === salesman.id;
                  return (
                    <div
                      key={salesman.id}
                      className={`p-3 rounded-lg border cursor-pointer transition-all ${
                        isSelected
                          ? "border-blue-500 bg-blue-50"
                          : "border-gray-200 hover:border-gray-300 hover:bg-gray-50"
                      }`}
                      onClick={() =>
                        setSelectedSalesman(
                          isSelected ? null : salesman.id
                        )
                      }
                    >
                      <div className="flex items-start justify-between">
                        <div className="flex-1 flex items-center gap-3">
                          {salesman.avatar && (
                            <img
                              src={salesman.avatar}
                              alt={salesman.name}
                              className="w-10 h-10 rounded-full border border-gray-300 object-cover"
                            />
                          )}
                          <div>
                            <h3 className="font-semibold text-gray-900">{salesman.name}</h3>
                            <p className="text-sm text-gray-600 mb-2">{salesman.territory}</p>
                            {location && (
                              <div className="flex items-center gap-1 text-xs text-green-600">
                                <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                                Online
                              </div>
                            )}
                          </div>
                        </div>
                        <MapPin className="h-4 w-4 text-gray-400" />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Map Area */}
          <div className="lg:col-span-3">
            <div className="bg-white shadow rounded-lg border h-[600px] flex flex-col">
              <div className="px-4 py-3 border-b">
                <h2 className="text-lg font-semibold">Live Location Map</h2>
              </div>
              <div className="flex-1 p-4">
                <LeafletMap
                  salesmen={salesmenWithLocations}
                  selectedSalesman={
                    salesmen.find((s) => s.id === selectedSalesman) || null
                  }
                  onSalesmanSelect={(salesman) =>
                    setSelectedSalesman(salesman.id)
                  }
                  className="w-full h-full"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Selected Salesman Details */}
        {selectedSalesman && (
          <div className="bg-white shadow rounded-lg border mt-6">
            <div className="px-4 py-3 border-b">
              <h2 className="text-lg font-semibold">Salesman Details</h2>
            </div>
            <div className="p-4">
              {(() => {
                const salesman = salesmen.find(
                  (s) => s.id === selectedSalesman
                );
                const location = getSalesmanLocation(selectedSalesman);
                if (!salesman || !location) return null;

                return (
                  <div className="grid md:grid-cols-2 gap-6">
                    <div>
                      <h3 className="font-semibold text-gray-900 mb-3">
                        Contact Information
                      </h3>
                      <div className="space-y-2 text-sm">
                        <div className="flex items-center gap-3">
                          <span className="font-medium text-gray-600 w-20">
                            Name:
                          </span>
                          <span>{salesman.name}</span>
                        </div>
                        <div className="flex items-center gap-3">
                          <span className="font-medium text-gray-600 w-20">
                            Territory:
                          </span>
                          <span>{salesman.territory}</span>
                        </div>
                        <div className="flex items-center gap-3">
                          <span className="font-medium text-gray-600 w-20">
                            Email:
                          </span>
                          <span>{salesman.email}</span>
                        </div>
                        <div className="flex items-center gap-3">
                          <span className="font-medium text-gray-600 w-20">
                            Phone:
                          </span>
                          <span>{salesman.phone}</span>
                        </div>
                      </div>
                    </div>
                    <div>
                      <h3 className="font-semibold text-gray-900 mb-3">
                        Current Location
                      </h3>
                      <div className="space-y-2 text-sm">
                        <div className="flex items-center gap-3">
                          <span className="font-medium text-gray-600 w-20">
                            Latitude:
                          </span>
                          <span>{location.latitude.toFixed(6)}</span>
                        </div>
                        <div className="flex items-center gap-3">
                          <span className="font-medium text-gray-600 w-20">
                            Longitude:
                          </span>
                          <span>{location.longitude.toFixed(6)}</span>
                        </div>
                        <div className="flex items-center gap-3">
                          <span className="font-medium text-gray-600 w-20">
                            Activity:
                          </span>
                          <span className="px-2 py-1 bg-green-100 text-green-800 rounded text-xs">
                            {location.activity}
                          </span>
                        </div>
                        <div className="flex items-center gap-3">
                          <span className="font-medium text-gray-600 w-20">
                            Updated:
                          </span>
                          <span>{location.timestamp.toLocaleString()}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })()}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
