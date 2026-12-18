import React, { useState, useEffect } from 'react';
import { MapPin, RefreshCw, Radio, Search, Globe } from 'lucide-react';
import { getT } from '../data/translations';

export default function CropDirectoryTab({ dynamicCrops, language, highContrast, activeRegion }) {
  const [liveRates, setLiveRates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [sourceLabel, setSourceLabel] = useState('Connecting...');
  const [searchFilter, setSearchFilter] = useState('');
  const [showAllIndia, setShowAllIndia] = useState(false);

  const loadMandiData = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (!showAllIndia && activeRegion?.district) {
        params.append('district', activeRegion.district);
      }

      let res = await fetch(`http://127.0.0.1:8000/api/mandi-rates?${params.toString()}`);
      let result = await res.json();

      // Fallback to State level if district has no direct match
      if (!showAllIndia && result.status === 'success' && result.data.length === 0 && activeRegion?.state) {
        const stateParams = new URLSearchParams();
        stateParams.append('state', activeRegion.state);
        res = await fetch(`http://127.0.0.1:8000/api/mandi-rates?${stateParams.toString()}`);
        result = await res.json();
      }

      // Fallback to All-India feed if state also empty
      if (result.status === 'success' && result.data.length === 0) {
        res = await fetch(`http://127.0.0.1:8000/api/mandi-rates`);
        result = await res.json();
      }

      if (result.status === 'success' && result.data.length > 0) {
        const formatted = result.data.map((item, idx) => ({
          id: `${idx}-${item.market}-${item.commodity}`,
          crop: item.commodity,
          variety: item.variety || 'Standard',
          mandi: item.market,
          district: item.district,
          state: item.state,
          minPrice: item.min_price,
          maxPrice: item.max_price,
          modalPrice: item.modal_price
        }));
        setLiveRates(formatted);
        setSourceLabel(result.source || 'KrishiSaathi Live Mandi Feed');
      }
    } catch (err) {
      console.error('Error loading Mandi Directory:', err);
      setSourceLabel('Offline Mode');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadMandiData();
  }, [activeRegion, showAllIndia]);

  const filteredCrops = liveRates.filter(
    (r) =>
      r.crop.toLowerCase().includes(searchFilter.toLowerCase()) ||
      r.mandi.toLowerCase().includes(searchFilter.toLowerCase()) ||
      r.district.toLowerCase().includes(searchFilter.toLowerCase()) ||
      r.state.toLowerCase().includes(searchFilter.toLowerCase())
  );

  return (
    <div className="space-y-6">
      {/* Live Data Control Header */}
      <div className={`p-5 rounded-2xl border flex flex-col md:flex-row items-center justify-between gap-4 ${highContrast ? 'bg-zinc-900 border-zinc-700' : 'bg-white border-slate-200 shadow-sm'}`}>
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center space-x-2">
            <span className="h-3 w-3 rounded-full bg-emerald-500 animate-ping"></span>
            <span className="font-extrabold text-sm flex items-center space-x-1">
              <Radio size={16} className="text-emerald-600" />
              <span>{sourceLabel}</span>
            </span>
          </div>

          <span className="text-xs bg-emerald-100 text-emerald-800 px-3 py-1 rounded-full font-bold flex items-center space-x-1">
            <MapPin size={12} />
            <span>
              {showAllIndia
                ? 'All India Markets'
                : `${activeRegion?.district || 'Lucknow'}, ${activeRegion?.state || 'Uttar Pradesh'}`}
            </span>
          </span>
        </div>

        <div className="flex items-center space-x-2 w-full md:w-auto">
          <div className="relative flex-1 md:w-56">
            <Search size={14} className="absolute left-3 top-3 text-slate-400" />
            <input
              type="text"
              value={searchFilter}
              onChange={(e) => setSearchFilter(e.target.value)}
              placeholder="Search Crop, Mandi, District..."
              className="w-full pl-8 pr-3 py-2 text-xs rounded-xl border border-slate-200 outline-none"
            />
          </div>

          <button
            onClick={() => setShowAllIndia(!showAllIndia)}
            className="px-3.5 py-2 bg-emerald-600 text-white rounded-xl text-xs font-bold hover:bg-emerald-700 flex items-center space-x-1 whitespace-nowrap"
          >
            <Globe size={14} />
            <span>{showAllIndia ? `Only ${activeRegion?.district || 'My Area'}` : 'All India'}</span>
          </button>

          <button
            onClick={loadMandiData}
            className="p-2 bg-slate-100 text-slate-700 rounded-xl hover:bg-slate-200"
            title="Refresh Live Data"
          >
            <RefreshCw size={16} className={loading ? 'animate-spin' : ''} />
          </button>
        </div>
      </div>

      {/* Mandi Rates Table */}
      <div className={`p-6 rounded-2xl border ${highContrast ? 'bg-zinc-900 border-zinc-700' : 'bg-white border-slate-200 shadow-sm'}`}>
        <h2 className="text-lg font-bold mb-4">{getT(language, 'cropTableTitle')}</h2>

        {loading ? (
          <div className="p-12 text-center text-slate-500 font-medium space-y-2">
            <RefreshCw size={28} className="animate-spin mx-auto text-emerald-600" />
            <p className="text-xs">Fetching regional mandi rates for {activeRegion?.district || 'your area'}...</p>
          </div>
        ) : filteredCrops.length === 0 ? (
          <div className="p-8 text-center text-slate-500 text-sm">
            No crops found matching your filter. Click <strong>"All India"</strong> to view all mandis.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-100 text-slate-700 font-bold border-b border-slate-200">
                <tr>
                  <th className="p-3">Crop / Commodity</th>
                  <th className="p-3">Mandi / Market</th>
                  <th className="p-3">District & State</th>
                  <th className="p-3">Min Rate</th>
                  <th className="p-3">Max Rate</th>
                  <th className="p-3">Live Modal Rate (Avg)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredCrops.map((item) => (
                  <tr key={item.id} className="hover:bg-slate-50">
                    <td className="p-3 font-bold text-slate-900">
                      {item.crop}{' '}
                      <span className="text-[11px] text-slate-400 font-normal">({item.variety})</span>
                    </td>
                    <td className="p-3 font-semibold text-emerald-800">{item.mandi}</td>
                    <td className="p-3 text-xs text-slate-500">
                      {item.district}, {item.state}
                    </td>
                    <td className="p-3 text-slate-600">₹{item.minPrice} / Qtl</td>
                    <td className="p-3 text-slate-600">₹{item.maxPrice} / Qtl</td>
                    <td className="p-3 font-black text-emerald-700 bg-emerald-50/50">
                      ₹{item.modalPrice} / Qtl
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}