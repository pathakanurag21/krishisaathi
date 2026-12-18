import React, { useState, useEffect } from 'react';
import { Search, Building2, Warehouse, Users, MapPin, RefreshCw, Globe } from 'lucide-react';
import { getT } from '../data/translations';

export default function CompareTab({ 
  dynamicRates, 
  language, 
  highContrast, 
  searchQuery, 
  setSearchQuery, 
  quantityQtl, 
  setQuantityQtl,
  activeRegion 
}) {
  const [liveRates, setLiveRates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [dataSource, setDataSource] = useState('');
  const [showAllIndia, setShowAllIndia] = useState(false);

  // Transform backend mandi records into Tri-Tier (Mandi vs Govt Godown vs Farmgate Merchant) comparison format
  const buildTriTierData = (records) => {
    return records.map((rec, idx) => {
      const mandiGross = Number(rec.modal_price) || 1800;
      const mandiTransport = 60; // Avg transport & loading ₹60/Qtl
      const mandiNet = mandiGross - mandiTransport;

      // Govt Procurement / MSP benchmark
      const godownGross = Math.round(mandiGross * 1.04);
      const godownTransport = 75;
      const godownNet = godownGross - godownTransport;

      // Farmgate Private Merchant (Zero transport cost, slightly lower gross)
      const merchantGross = Math.round(mandiGross * 0.96);
      const merchantNet = merchantGross;

      return {
        id: `live-${idx}-${rec.market}-${rec.commodity}`,
        category: rec.variety || 'APMC Live',
        state: rec.state,
        district: rec.district,
        crop: `${rec.commodity} (${rec.variety || 'Standard'})`,
        mandi: {
          name: rec.market || `${rec.district} APMC Mandi`,
          price: mandiGross,
          transportCostPerQtl: mandiTransport,
          netPayout: mandiNet
        },
        godown: {
          name: `${rec.state} Govt Procurement / Cold Storage`,
          price: godownGross,
          transportCostPerQtl: godownTransport,
          netPayout: godownNet
        },
        merchant: {
          name: `${rec.district} Farmgate Aggregator`,
          price: merchantGross,
          transportCostPerQtl: 0,
          netPayout: merchantNet
        }
      };
    });
  };

  useEffect(() => {
    const fetchRegionalRates = async () => {
      setLoading(true);
      try {
        const params = new URLSearchParams();
        if (!showAllIndia && activeRegion?.district) {
          params.append('district', activeRegion.district);
        }

        let res = await fetch(`http://127.0.0.1:8000/api/mandi-rates?${params.toString()}`);
        let result = await res.json();

        // If specific district has no direct entry, fallback to State-level mandis
        if (!showAllIndia && result.status === 'success' && result.data.length === 0 && activeRegion?.state) {
          const stateParams = new URLSearchParams();
          stateParams.append('state', activeRegion.state);
          res = await fetch(`http://127.0.0.1:8000/api/mandi-rates?${stateParams.toString()}`);
          result = await res.json();
        }

        // If state also empty, load all available mandis
        if (result.status === 'success' && result.data.length === 0) {
          res = await fetch(`http://127.0.0.1:8000/api/mandi-rates`);
          result = await res.json();
        }

        if (result.status === 'success' && result.data.length > 0) {
          setLiveRates(buildTriTierData(result.data));
          setDataSource(result.source);
        } else {
          setLiveRates(dynamicRates || []);
          setDataSource('Offline Cache');
        }
      } catch (err) {
        console.error('Failed to load regional mandi rates:', err);
        setLiveRates(dynamicRates || []);
        setDataSource('Offline Cache');
      } finally {
        setLoading(false);
      }
    };

    fetchRegionalRates();
  }, [activeRegion, showAllIndia]);

  const filteredTriTier = liveRates.filter(item => {
    if (!searchQuery) return true;
    const q = searchQuery.toLowerCase();
    return item.crop.toLowerCase().includes(q) || 
           item.district.toLowerCase().includes(q) || 
           item.state.toLowerCase().includes(q) ||
           item.mandi.name.toLowerCase().includes(q);
  });

  return (
    <div className="space-y-6">
      
      {/* Region Sync Banner & Toggle */}
      <div className={`px-4 py-3 rounded-xl border flex flex-wrap items-center justify-between gap-2 text-xs ${highContrast ? 'bg-zinc-900 border-zinc-700 text-yellow-300' : 'bg-emerald-100/70 border-emerald-200 text-emerald-900'}`}>
        <div className="flex items-center gap-2 font-semibold">
          <MapPin size={15} className="text-emerald-700" />
          <span>
            {showAllIndia 
              ? 'Showing All-India Aggregated Mandi Rates' 
              : `Showing Mandi Rates for: ${activeRegion?.district || 'Gorakhpur'}, ${activeRegion?.state || 'Uttar Pradesh'}`}
          </span>
          {dataSource && (
            <span className="px-2 py-0.5 bg-white/80 text-emerald-800 rounded-full text-[11px] border border-emerald-300">
              {dataSource}
            </span>
          )}
        </div>

        <button
          onClick={() => setShowAllIndia(!showAllIndia)}
          className="px-3 py-1 bg-emerald-700 hover:bg-emerald-800 text-white rounded-lg font-semibold flex items-center gap-1.5 transition"
        >
          <Globe size={13} />
          {showAllIndia ? `Filter by ${activeRegion?.district || 'My Area'}` : 'Compare All States'}
        </button>
      </div>

      {/* Search & Volume Filter Bar */}
      <div className={`p-5 rounded-2xl border flex flex-col md:flex-row items-center justify-between gap-4 ${highContrast ? 'bg-zinc-900 border-zinc-700' : 'bg-white border-slate-200 shadow-sm'}`}>
        <div className="w-full md:w-80">
          <div className="relative">
            <Search size={16} className="absolute left-3 top-3 text-slate-400" />
            <input 
              type="text" 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={getT(language, 'searchPlaceholder')}
              className={`w-full pl-9 pr-3 py-2 rounded-xl text-sm border ${highContrast ? 'bg-black border-zinc-700 text-yellow-300' : 'bg-slate-50 border-slate-300'}`}
            />
          </div>
        </div>

        <div className="w-full md:w-auto flex items-center space-x-3">
          <div>
            <label className="text-xs font-bold block mb-1 opacity-70">{getT(language, 'volumeLabel')}</label>
            <input 
              type="number"
              value={quantityQtl}
              onChange={(e) => setQuantityQtl(Number(e.target.value) || 0)}
              className={`w-28 text-sm px-3 py-2 rounded-xl border font-bold text-center ${highContrast ? 'bg-black border-zinc-700 text-yellow-300' : 'bg-slate-50 border-slate-300 text-emerald-700'}`}
            />
          </div>
        </div>
      </div>

      {/* Loading State */}
      {loading ? (
        <div className="p-10 text-center text-slate-500 flex flex-col items-center gap-2 bg-white rounded-2xl border border-slate-200">
          <RefreshCw className="w-6 h-6 animate-spin text-emerald-600" />
          <span className="text-sm font-medium">Fetching regional mandi & MSP comparison...</span>
        </div>
      ) : filteredTriTier.length === 0 ? (
        <div className="p-8 text-center text-slate-500 bg-white rounded-2xl border border-slate-200 text-sm">
          No mandi rates matched your search. Click <strong>"Compare All States"</strong> above to view all available markets.
        </div>
      ) : (
        /* Cards List */
        <div className="space-y-6">
          {filteredTriTier.map((item) => {
            const mandiTotalNet = item.mandi.netPayout * quantityQtl;
            const godownTotalNet = item.godown.netPayout * quantityQtl;
            const merchantTotalNet = item.merchant.netPayout * quantityQtl;
            const bestPayout = Math.max(mandiTotalNet, godownTotalNet, merchantTotalNet);

            return (
              <div key={item.id} className={`p-6 rounded-2xl border ${highContrast ? 'bg-zinc-900 border-zinc-700' : 'bg-white border-slate-200 shadow-sm'}`}>
                <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-slate-200 gap-2">
                  <div>
                    <span className="text-xs bg-emerald-100 text-emerald-800 px-2.5 py-0.5 rounded-full font-bold">
                      {item.category} • {item.state} ({item.district})
                    </span>
                    <h2 className="text-xl font-black mt-1">{item.crop}</h2>
                  </div>
                  <div className="text-right">
                    <span className="text-xs opacity-70 block">{getT(language, 'estimatedPayout')} ({quantityQtl} Qtl)</span>
                    <span className="text-xl font-black text-emerald-700">{getT(language, 'highest')}: ₹{bestPayout.toLocaleString()}</span>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-4">
                  
                  {/* Mandi */}
                  <div className={`p-4 rounded-xl border relative ${mandiTotalNet === bestPayout ? 'border-amber-400 bg-amber-50/40' : 'border-slate-200 bg-slate-50'}`}>
                    {mandiTotalNet === bestPayout && <span className="absolute top-2 right-2 text-[10px] bg-amber-400 text-slate-950 font-bold px-2 py-0.5 rounded-full">{getT(language, 'bestProfit')}</span>}
                    <h3 className="font-bold text-sm text-slate-800 mb-1 flex items-center space-x-1">
                      <Building2 size={16} className="text-slate-500 mr-1" />
                      {item.mandi.name}
                    </h3>
                    <div className="my-2">
                      <span className="text-xs opacity-60 block">{getT(language, 'grossRate')}</span>
                      <span className="text-xl font-extrabold">₹{item.mandi.price} / Qtl</span>
                    </div>
                    <div className="text-xs opacity-80 space-y-1 pt-2 border-t border-slate-200">
                      <div>{getT(language, 'transportCost')}: -₹{item.mandi.transportCostPerQtl}</div>
                      <div className="font-bold text-emerald-700">{getT(language, 'netReturn')}: ₹{item.mandi.netPayout} / Qtl</div>
                    </div>
                  </div>

                  {/* Govt Godown */}
                  <div className={`p-4 rounded-xl border relative ${godownTotalNet === bestPayout ? 'border-amber-400 bg-amber-50/40' : 'border-slate-200 bg-slate-50'}`}>
                    {godownTotalNet === bestPayout && <span className="absolute top-2 right-2 text-[10px] bg-amber-400 text-slate-950 font-bold px-2 py-0.5 rounded-full">{getT(language, 'bestProfit')}</span>}
                    <h3 className="font-bold text-sm text-blue-900 mb-1 flex items-center space-x-1">
                      <Warehouse size={16} className="text-blue-600 mr-1" />
                      {item.godown.name}
                    </h3>
                    <div className="my-2">
                      <span className="text-xs opacity-60 block">{getT(language, 'mspRate')}</span>
                      <span className="text-xl font-extrabold text-blue-900">₹{item.godown.price} / Qtl</span>
                    </div>
                    <div className="text-xs opacity-80 space-y-1 pt-2 border-t border-slate-200">
                      <div>{getT(language, 'transportCost')}: -₹{item.godown.transportCostPerQtl}</div>
                      <div className="font-bold text-emerald-700">{getT(language, 'netReturn')}: ₹{item.godown.netPayout} / Qtl</div>
                    </div>
                  </div>

                  {/* Private Merchant */}
                  <div className={`p-4 rounded-xl border relative ${merchantTotalNet === bestPayout ? 'border-amber-400 bg-amber-50/40' : 'border-slate-200 bg-slate-50'}`}>
                    {merchantTotalNet === bestPayout && <span className="absolute top-2 right-2 text-[10px] bg-amber-400 text-slate-950 font-bold px-2 py-0.5 rounded-full">{getT(language, 'bestProfit')}</span>}
                    <h3 className="font-bold text-sm text-emerald-900 mb-1 flex items-center space-x-1">
                      <Users size={16} className="text-emerald-600 mr-1" />
                      {item.merchant.name}
                    </h3>
                    <div className="my-2">
                      <span className="text-xs opacity-60 block">{getT(language, 'farmgateRate')}</span>
                      <span className="text-xl font-extrabold text-emerald-800">₹{item.merchant.price} / Qtl</span>
                    </div>
                    <div className="text-xs opacity-80 space-y-1 pt-2 border-t border-slate-200">
                      <div>{getT(language, 'zeroTransport')}</div>
                      <div className="font-bold text-emerald-700">{getT(language, 'netReturn')}: ₹{item.merchant.netPayout} / Qtl</div>
                    </div>
                  </div>

                </div>
              </div>
            );
          })}
        </div>
      )}

    </div>
  );
}