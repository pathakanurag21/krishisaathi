import React, { useState } from 'react';
import { UserPlus, Phone, CheckCircle2, Briefcase, PackageCheck, PlusCircle, Filter } from 'lucide-react';
import { getT } from '../data/translations';

export default function MarketplaceTab({ 
  userRole, 
  language, 
  harvestOffers, 
  panchayatFarmerForm, 
  setPanchayatFarmerForm, 
  handleRegisterPanchayatFarmer, 
  setSelectedOfferForContact 
}) {
  const [cropFilter, setCropFilter] = useState('All');

  // Filter listings by crop for buyers/farmers
  const displayedOffers = harvestOffers.filter((offer) => {
    if (cropFilter === 'All') return true;
    return offer.crop.toLowerCase().includes(cropFilter.toLowerCase());
  });

  // Calculate total available volume in Quintals (for Corporate Procurement View)
  const totalAvailableQtl = displayedOffers.reduce((sum, item) => sum + (Number(item.quantityQtl) || 0), 0);

  return (
    <div className="space-y-6">

      {/* 1. PRIVATE COMPANY / CORPORATE BUYER HEADER */}
      {userRole === 'company' && (
        <div className="p-6 rounded-2xl bg-gradient-to-r from-blue-900 to-slate-900 text-white shadow-md space-y-4">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex items-start space-x-3">
              <div className="p-3 bg-blue-500/20 text-blue-300 rounded-xl">
                <Briefcase size={24} />
              </div>
              <div>
                <span className="text-[11px] font-bold uppercase tracking-wider text-blue-300">
                  Corporate Bulk Procurement Desk
                </span>
                <h3 className="font-black text-lg">Direct Farmgate Sourcing & Bulk Bidding</h3>
                <p className="text-xs text-slate-300 mt-0.5">
                  Source verified produce directly from farmers and Gram Panchayat clusters with zero middleman commission.
                </p>
              </div>
            </div>

            <div className="bg-white/10 backdrop-blur-sm px-4 py-3 rounded-xl border border-white/15 text-right">
              <span className="text-[11px] text-blue-200 block">Total Ready Supply</span>
              <span className="text-2xl font-black text-emerald-400">{totalAvailableQtl.toLocaleString()} Qtl</span>
            </div>
          </div>
        </div>
      )}

      {/* 2. FIELD AGENT / PANCHAYAT ONBOARDING FORM */}
      {userRole === 'panchayat' && (
        <div className="p-6 rounded-2xl bg-amber-50 border border-amber-300 text-amber-950 space-y-4">
          <div className="flex items-center space-x-2">
            <UserPlus size={22} className="text-amber-600" />
            <div>
              <h3 className="font-bold text-base">Field Agent & Gram Panchayat Registration Hub</h3>
              <p className="text-xs text-amber-800">
                Onboard offline farmers onto the digital marketplace. Corporate bids will trigger instant SMS alerts to their feature phones.
              </p>
            </div>
          </div>

          <form onSubmit={handleRegisterPanchayatFarmer} className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
            <input 
              type="text"
              placeholder="Farmer Full Name"
              value={panchayatFarmerForm.farmerName}
              onChange={(e) => setPanchayatFarmerForm({...panchayatFarmerForm, farmerName: e.target.value})}
              className="p-2.5 rounded-xl border border-amber-300 bg-white text-xs font-medium outline-none"
              required
            />
            <input 
              type="tel"
              placeholder="Mobile Phone (10 digits)"
              value={panchayatFarmerForm.phone}
              onChange={(e) => setPanchayatFarmerForm({...panchayatFarmerForm, phone: e.target.value})}
              className="p-2.5 rounded-xl border border-amber-300 bg-white text-xs font-medium outline-none"
              required
            />
            <select
              value={panchayatFarmerForm.crop}
              onChange={(e) => setPanchayatFarmerForm({...panchayatFarmerForm, crop: e.target.value})}
              className="p-2.5 rounded-xl border border-amber-300 bg-white text-xs font-medium outline-none"
            >
              <option value="Wheat">Wheat (Gehun)</option>
              <option value="Paddy">Paddy (Dhan)</option>
              <option value="Potato">Potato (Aloo)</option>
              <option value="Tomato">Tomato (Tamatar)</option>
              <option value="Mustard">Mustard (Sarson)</option>
            </select>
            <input 
              type="number"
              placeholder="Quantity (Quintals)"
              value={panchayatFarmerForm.quantityQtl}
              onChange={(e) => setPanchayatFarmerForm({...panchayatFarmerForm, quantityQtl: e.target.value})}
              className="p-2.5 rounded-xl border border-amber-300 bg-white text-xs font-medium outline-none"
              required
            />
            <input 
              type="number"
              placeholder="Asking Price (₹ / Qtl)"
              value={panchayatFarmerForm.askingPricePerQtl}
              onChange={(e) => setPanchayatFarmerForm({...panchayatFarmerForm, askingPricePerQtl: e.target.value})}
              className="p-2.5 rounded-xl border border-amber-300 bg-white text-xs font-medium outline-none"
              required
            />
            <button 
              type="submit"
              className="p-2.5 bg-amber-500 text-slate-950 font-bold text-xs rounded-xl hover:bg-amber-400 transition"
            >
              + Onboard Offline Farmer
            </button>
          </form>
        </div>
      )}

      {/* 3. FARMER DIRECT SELL LISTING FORM */}
      {userRole === 'farmer' && (
        <div className="p-6 rounded-2xl bg-white border border-emerald-200 shadow-sm space-y-4">
          <div className="flex items-center space-x-2">
            <PlusCircle size={22} className="text-emerald-600" />
            <div>
              <h3 className="font-bold text-base text-slate-900">List Your Harvest for Private Buyers</h3>
              <p className="text-xs text-slate-500">
                Publish your available stock directly to verified agri-companies and bulk buyers in your district.
              </p>
            </div>
          </div>

          <form onSubmit={handleRegisterPanchayatFarmer} className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1">
            <input 
              type="text"
              placeholder="Your Name"
              value={panchayatFarmerForm.farmerName}
              onChange={(e) => setPanchayatFarmerForm({...panchayatFarmerForm, farmerName: e.target.value})}
              className="p-2.5 rounded-xl border border-slate-200 bg-slate-50 text-xs font-medium outline-none"
              required
            />
            <input 
              type="tel"
              placeholder="Contact Number (10 digits)"
              value={panchayatFarmerForm.phone}
              onChange={(e) => setPanchayatFarmerForm({...panchayatFarmerForm, phone: e.target.value})}
              className="p-2.5 rounded-xl border border-slate-200 bg-slate-50 text-xs font-medium outline-none"
              required
            />
            <select
              value={panchayatFarmerForm.crop}
              onChange={(e) => setPanchayatFarmerForm({...panchayatFarmerForm, crop: e.target.value})}
              className="p-2.5 rounded-xl border border-slate-200 bg-slate-50 text-xs font-medium outline-none"
            >
              <option value="Wheat">Wheat (Gehun)</option>
              <option value="Paddy">Paddy (Dhan)</option>
              <option value="Potato">Potato (Aloo)</option>
              <option value="Tomato">Tomato (Tamatar)</option>
              <option value="Mustard">Mustard (Sarson)</option>
            </select>
            <input 
              type="number"
              placeholder="Available Quantity (Quintals)"
              value={panchayatFarmerForm.quantityQtl}
              onChange={(e) => setPanchayatFarmerForm({...panchayatFarmerForm, quantityQtl: e.target.value})}
              className="p-2.5 rounded-xl border border-slate-200 bg-slate-50 text-xs font-medium outline-none"
              required
            />
            <input 
              type="number"
              placeholder="Expected Price (₹ / Qtl)"
              value={panchayatFarmerForm.askingPricePerQtl}
              onChange={(e) => setPanchayatFarmerForm({...panchayatFarmerForm, askingPricePerQtl: e.target.value})}
              className="p-2.5 rounded-xl border border-slate-200 bg-slate-50 text-xs font-medium outline-none"
              required
            />
            <button 
              type="submit"
              className="p-2.5 bg-emerald-600 text-white font-bold text-xs rounded-xl hover:bg-emerald-700 transition"
            >
              + Publish Harvest Offer
            </button>
          </form>
        </div>
      )}

      {/* Filter Bar for Marketplace Listings */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-white px-4 py-3 rounded-xl border border-slate-200">
        <div className="flex items-center gap-2 text-xs font-bold text-slate-700">
          <Filter size={14} className="text-emerald-600" />
          <span>Filter Available Lots ({displayedOffers.length}):</span>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {['All', 'Wheat', 'Paddy', 'Potato', 'Tomato', 'Mustard', 'Cotton'].map((crop) => (
            <button
              key={crop}
              onClick={() => setCropFilter(crop)}
              className={`px-3 py-1 rounded-lg text-xs font-bold transition ${
                cropFilter === crop 
                  ? 'bg-emerald-600 text-white' 
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {crop}
            </button>
          ))}
        </div>
      </div>

      {/* Crop Listings */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {displayedOffers.map((offer) => (
          <div key={offer.id} className="p-6 rounded-2xl bg-white border border-slate-200 shadow-sm space-y-3 hover:border-emerald-300 transition">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <span className="p-2 bg-emerald-100 text-emerald-800 rounded-xl font-bold text-sm">🌾</span>
                <div>
                  <h3 className="font-bold text-base">{offer.crop}</h3>
                  <span className="text-xs text-slate-500">{offer.district}, {offer.state}</span>
                </div>
              </div>
              <span className="text-xl font-black text-emerald-700">
                ₹{offer.askingPricePerQtl} <span className="text-xs font-normal text-slate-500">/ Qtl</span>
              </span>
            </div>

            <div className="p-3 bg-slate-50 rounded-xl text-xs space-y-1">
              <div className="flex justify-between">
                <span className="text-slate-500">Available Quantity:</span>
                <strong className="text-slate-800">{offer.quantityQtl} Quintals</strong>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Listed By:</span>
                <strong className="text-slate-800">{offer.farmerName}</strong>
              </div>
              {userRole === 'company' && (
                <div className="flex justify-between pt-1 border-t border-slate-200/70">
                  <span className="text-slate-500">Est. Lot Value:</span>
                  <strong className="text-blue-700">
                    ₹{(Number(offer.quantityQtl) * Number(offer.askingPricePerQtl)).toLocaleString()}
                  </strong>
                </div>
              )}
              {offer.isOnboardedByPanchayat && (
                <div className="mt-1 text-[11px] font-bold text-amber-700 flex items-center space-x-1">
                  <CheckCircle2 size={13} className="text-amber-600" />
                  <span>{getT(language, 'panchayatAssistedBadge') || 'Verified via Field Agent / Panchayat'}</span>
                </div>
              )}
            </div>

            <button 
              onClick={() => setSelectedOfferForContact(offer)}
              className={`w-full py-2.5 text-white font-bold text-xs rounded-xl flex items-center justify-center space-x-1.5 transition ${
                userRole === 'company' 
                  ? 'bg-blue-600 hover:bg-blue-700' 
                  : 'bg-emerald-600 hover:bg-emerald-700'
              }`}
            >
              {userRole === 'company' ? <PackageCheck size={15} /> : <Phone size={14} />}
              <span>
                {userRole === 'company' 
                  ? 'Send Corporate Bulk Bid / SMS Offer' 
                  : 'Contact Farmer / Send Offer'}
              </span>
            </button>
          </div>
        ))}
      </div>

    </div>
  );
}