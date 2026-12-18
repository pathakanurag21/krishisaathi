import React, { useState, useEffect } from "react";
import { Search, MapPin, TrendingUp, Filter, RefreshCw } from "lucide-react";

const MandiRates = () => {
  const [rates, setRates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [source, setSource] = useState("");
  
  // Dynamic Multi-Region Filters
  const [selectedState, setSelectedState] = useState("All");
  const [selectedCrop, setSelectedCrop] = useState("All");
  const [districtSearch, setDistrictSearch] = useState("");

  const states = ["All", "Uttar Pradesh", "Maharashtra", "Punjab", "Madhya Pradesh", "Karnataka"];
  const crops = ["All", "Potato", "Tomato", "Capsicum"];

  const fetchMandiRates = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (selectedState !== "All") params.append("state", selectedState);
      if (selectedCrop !== "All") params.append("commodity", selectedCrop);
      if (districtSearch.trim() !== "") params.append("district", districtSearch.trim());

      // Apne FastAPI backend URL ke hisaab se port check kar lena (default 8000)
      const response = await fetch(`http://127.0.0.1:8000/api/mandi-rates?${params.toString()}`);
      const result = await response.json();

      if (result.status === "success") {
        setRates(result.data);
        setSource(result.source);
      }
    } catch (error) {
      console.error("Error fetching mandi rates:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMandiRates();
  }, [selectedState, selectedCrop]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    fetchMandiRates();
  };

  return (
    <div className="p-6 max-w-6xl mx-auto bg-white rounded-2xl shadow-sm border border-emerald-100">
      {/* Header Section */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6 gap-4">
        <div>
          <h2 className="text-2xl font-bold text-gray-800 flex items-center gap-2">
            <TrendingUp className="text-emerald-600 w-6 h-6" />
            Live Multi-Mandi Crop Rates
          </h2>
          <p className="text-sm text-gray-500 mt-1">
            Aggregated APMC market prices across India • Unit: <span className="font-semibold text-gray-700">₹ / Quintal (100 Kg)</span>
          </p>
        </div>

        <span className="text-xs font-medium px-3 py-1.5 bg-emerald-50 text-emerald-700 rounded-full border border-emerald-200">
          Source: {source || "Connecting..."}
        </span>
      </div>

      {/* Filter Bar */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6 bg-gray-50 p-4 rounded-xl border border-gray-100">
        {/* State Filter */}
        <div>
          <label className="block text-xs font-semibold text-gray-600 mb-1">Select State</label>
          <select
            value={selectedState}
            onChange={(e) => setSelectedState(e.target.value)}
            className="w-full p-2.5 text-sm bg-white border border-gray-200 rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none"
          >
            {states.map((st) => (
              <option key={st} value={st}>{st === "All" ? "All States (India)" : st}</option>
            ))}
          </select>
        </div>

        {/* Crop Filter */}
        <div>
          <label className="block text-xs font-semibold text-gray-600 mb-1">Select Commodity</label>
          <select
            value={selectedCrop}
            onChange={(e) => setSelectedCrop(e.target.value)}
            className="w-full p-2.5 text-sm bg-white border border-gray-200 rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none"
          >
            {crops.map((crop) => (
              <option key={crop} value={crop}>{crop === "All" ? "All Crops" : crop}</option>
            ))}
          </select>
        </div>

        {/* District Search */}
        <form onSubmit={handleSearchSubmit} className="md:col-span-2 flex gap-2 items-end">
          <div className="flex-1">
            <label className="block text-xs font-semibold text-gray-600 mb-1">Search District / Mandi</label>
            <div className="relative">
              <Search className="w-4 h-4 text-gray-400 absolute left-3 top-3" />
              <input
                type="text"
                placeholder="e.g. Lucknow, Gorakhpur, Nashik, Pune..."
                value={districtSearch}
                onChange={(e) => setDistrictSearch(e.target.value)}
                className="w-full pl-9 pr-3 py-2 text-sm bg-white border border-gray-200 rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none"
              />
            </div>
          </div>
          <button
            type="submit"
            className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-medium rounded-lg transition flex items-center gap-1.5"
          >
            <Filter className="w-4 h-4" /> Filter
          </button>
        </form>
      </div>

      {/* Data Table */}
      {loading ? (
        <div className="py-12 text-center text-gray-500 flex flex-col items-center gap-2">
          <RefreshCw className="w-6 h-6 animate-spin text-emerald-600" />
          <span>Fetching latest mandi prices...</span>
        </div>
      ) : rates.length === 0 ? (
        <div className="py-10 text-center text-gray-500 bg-gray-50 rounded-xl">
          No mandi records found for this filter. Try selecting "All States" or clearing district search.
        </div>
      ) : (
        <div className="overflow-x-auto rounded-xl border border-gray-200">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-emerald-50/70 text-emerald-900 text-xs uppercase tracking-wider border-b border-gray-200">
                <th className="p-3.5 font-semibold">Market & Location</th>
                <th className="p-3.5 font-semibold">Crop / Variety</th>
                <th className="p-3.5 font-semibold text-right">Min Price</th>
                <th className="p-3.5 font-semibold text-right">Max Price</th>
                <th className="p-3.5 font-semibold text-right">Modal Price (Avg)</th>
                <th className="p-3.5 font-semibold text-center">Updated</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 text-sm">
              {rates.map((item, index) => (
                <tr key={index} className="hover:bg-emerald-50/30 transition">
                  <td className="p-3.5">
                    <div className="font-semibold text-gray-800">{item.market}</div>
                    <div className="text-xs text-gray-500 flex items-center gap-1 mt-0.5">
                      <MapPin className="w-3 h-3 text-emerald-600" />
                      {item.district}, {item.state}
                    </div>
                  </td>
                  <td className="p-3.5">
                    <span className="font-medium text-gray-800">{item.commodity}</span>
                    <span className="block text-xs text-gray-400">{item.variety}</span>
                  </td>
                  <td className="p-3.5 text-right text-gray-600">₹{item.min_price}</td>
                  <td className="p-3.5 text-right text-gray-600">₹{item.max_price}</td>
                  <td className="p-3.5 text-right">
                    <span className="px-2.5 py-1 bg-emerald-100 text-emerald-800 font-bold rounded-md">
                      ₹{item.modal_price}
                    </span>
                  </td>
                  <td className="p-3.5 text-center text-xs text-gray-500">{item.arrival_date}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default MandiRates;