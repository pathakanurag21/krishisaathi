import React, { useState, useEffect } from "react";
import { MapPin, Navigation, AlertTriangle, ShieldCheck, Sprout, Loader2 } from "lucide-react";

const AreaIntelligence = ({ onAreaChange }) => {
  const [selectedDistrict, setSelectedDistrict] = useState("Gorakhpur");
  const [advisory, setAdvisory] = useState(null);
  const [locating, setLocating] = useState(false);
  const [loadingAdvisory, setLoadingAdvisory] = useState(true);

  const popularDistricts = [
    "Gorakhpur",
    "Lucknow",
    "Varanasi",
    "Agra",
    "Nashik",
    "Pune",
    "Indore",
    "Jalandhar",
    "Kolar"
  ];

  const fetchAreaAdvisory = async (districtName) => {
    setLoadingAdvisory(true);
    try {
      const res = await fetch(
        `http://127.0.0.1:8000/api/area-advisory?district=${encodeURIComponent(districtName)}`
      );
      const data = await res.json();
      if (data.status === "success") {
        setAdvisory(data);
        if (onAreaChange) {
          onAreaChange(data.district, data.state);
        }
      }
    } catch (err) {
      console.error("Failed to fetch area advisory:", err);
    } finally {
      setLoadingAdvisory(false);
    }
  };

  useEffect(() => {
    fetchAreaAdvisory(selectedDistrict);
  }, [selectedDistrict]);

  const handleDetectGPS = () => {
    if (!navigator.geolocation) {
      alert("Geolocation is not supported by your browser.");
      return;
    }
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      async (position) => {
        try {
          const { latitude, longitude } = position.coords;
          const res = await fetch(
            `http://127.0.0.1:8000/api/detect-location?lat=${latitude}&lon=${longitude}`
          );
          const data = await res.json();
          if (data.district) {
            setSelectedDistrict(data.district);
          }
        } catch (err) {
          console.error("GPS lookup error:", err);
        } finally {
          setLocating(false);
        }
      },
      (error) => {
        console.warn("Location permission denied:", error);
        alert("Location access denied. Please select your district manually.");
        setLocating(false);
      }
    );
  };

  const getRiskBadge = (level) => {
    if (level === "High")
      return "bg-red-100 text-red-700 border-red-200";
    if (level === "Moderate")
      return "bg-amber-100 text-amber-800 border-amber-200";
    return "bg-emerald-100 text-emerald-700 border-emerald-200";
  };

  return (
    <div className="max-w-6xl mx-auto mb-6 bg-gradient-to-r from-emerald-50 via-white to-teal-50 p-5 rounded-2xl border border-emerald-200 shadow-sm">
      {/* Top Location Bar */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 pb-4 border-b border-emerald-100">
        <div className="flex items-center gap-3">
          <div className="p-2.5 bg-emerald-600 text-white rounded-xl shadow-sm">
            <MapPin className="w-5 h-5" />
          </div>
          <div>
            <span className="text-xs font-semibold uppercase tracking-wider text-emerald-700">
              Active Farming Region
            </span>
            <h3 className="text-lg font-bold text-gray-800">
              {advisory ? `${advisory.district}, ${advisory.state}` : selectedDistrict}
            </h3>
          </div>
        </div>

        {/* Controls: District Dropdown + GPS Button */}
        <div className="flex flex-wrap items-center gap-2.5 w-full md:w-auto">
          <select
            value={selectedDistrict}
            onChange={(e) => setSelectedDistrict(e.target.value)}
            className="px-3.5 py-2 text-sm bg-white border border-gray-300 rounded-xl font-medium text-gray-700 focus:ring-2 focus:ring-emerald-500 outline-none"
          >
            {!popularDistricts.includes(selectedDistrict) && (
              <option value={selectedDistrict}>{selectedDistrict}</option>
            )}
            {popularDistricts.map((dist) => (
              <option key={dist} value={dist}>
                {dist}
              </option>
            ))}
          </select>

          <button
            onClick={handleDetectGPS}
            disabled={locating}
            className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 disabled:bg-emerald-400 text-white text-sm font-medium rounded-xl transition flex items-center gap-1.5 shadow-sm"
          >
            {locating ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Navigation className="w-4 h-4" />
            )}
            {locating ? "Detecting..." : "Detect My Area"}
          </button>
        </div>
      </div>

      {/* Regional Disease & Agro Advisory Section */}
      {loadingAdvisory ? (
        <div className="py-4 text-sm text-gray-500">Loading regional crop intelligence...</div>
      ) : (
        advisory && (
          <div className="pt-4 grid grid-cols-1 md:grid-cols-3 gap-4 items-center">
            {/* Agro Zone & Crops */}
            <div className="bg-white p-3.5 rounded-xl border border-gray-100">
              <div className="text-xs text-gray-500 font-medium">{advisory.agro_zone}</div>
              <div className="flex items-center gap-1.5 mt-1.5 text-sm font-semibold text-gray-800">
                <Sprout className="w-4 h-4 text-emerald-600" />
                Key Crops: {advisory.primary_crops.join(", ")}
              </div>
            </div>

            {/* Disease Alert Banner */}
            <div className="md:col-span-2 bg-white p-3.5 rounded-xl border border-gray-100 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span
                    className={`text-xs font-bold px-2.5 py-0.5 rounded-full border ${getRiskBadge(
                      advisory.risk_level
                    )}`}
                  >
                    {advisory.risk_level} Disease Risk
                  </span>
                  <span className="text-xs text-gray-400">Regional Surveillance</span>
                </div>
                <p className="text-sm font-medium text-gray-800 flex items-start gap-1.5">
                  {advisory.risk_level === "Low" ? (
                    <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  ) : (
                    <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                  )}
                  {advisory.active_alert}
                </p>
                <p className="text-xs text-gray-600 pl-5">
                  <span className="font-semibold">Tip:</span> {advisory.preventive_action}
                </p>
              </div>
            </div>
          </div>
        )
      )}
    </div>
  );
};

export default AreaIntelligence;