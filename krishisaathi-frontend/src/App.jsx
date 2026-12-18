import React, { useState } from 'react';
import { Bell } from 'lucide-react';

import Header from './components/Header';
import LoginModal from './components/LoginModal';
import NavigationTabs from './components/NavigationTabs';
import SmsModal from './components/SmsModal';
import KisanMitraChatbot from './components/KisanMitraChatbot';
import AreaIntelligence from './components/AreaIntelligence';

import MarketplaceTab from './tabs/MarketplaceTab';
import CompareTab from './tabs/CompareTab';
import CropDirectoryTab from './tabs/CropDirectoryTab';
import CropAiHealthTab from './tabs/CropAiHealthTab';
import SchemesTab from './tabs/SchemesTab';
import NewsTab from './tabs/NewsTab';
import KisanShieldTab from './tabs/KisanShieldTab';

import { 
  GET_DYNAMIC_RATES, GET_DYNAMIC_CROPS, 
  GET_DYNAMIC_SCHEMES, GET_DYNAMIC_NEWS, 
  INITIAL_HARVEST_OFFERS 
} from './data/mockData';

export default function App() {
  const [activeTab, setActiveTab] = useState('marketplace');
  const [userRole, setUserRole] = useState('farmer'); 
  const [language, setLanguage] = useState('Hindi');
  const [highContrast, setHighContrast] = useState(false);
  
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [currentUser, setCurrentUser] = useState(null);
  
  const [showSmsBanner, setShowSmsBanner] = useState(false);
  const [generatedOtp, setGeneratedOtp] = useState('');

  // Active Region State (Synced with AreaIntelligence, CompareTab & CropDirectoryTab)
  const [activeRegion, setActiveRegion] = useState({
    district: 'Lucknow',
    state: 'Uttar Pradesh'
  });

  const [panchayatFarmerForm, setPanchayatFarmerForm] = useState({
    farmerName: '', phone: '', crop: 'Wheat', quantityQtl: '', askingPricePerQtl: '', district: 'Lucknow', state: 'Uttar Pradesh', notes: ''
  });

  const [harvestOffers, setHarvestOffers] = useState(INITIAL_HARVEST_OFFERS);
  const [selectedOfferForContact, setSelectedOfferForContact] = useState(null);
  const [smsNotificationSent, setSmsNotificationSent] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [quantityQtl, setQuantityQtl] = useState(50);

  window.__CURRENT_OTP__ = generatedOtp;

  const dynamicRates = GET_DYNAMIC_RATES(language);
  const dynamicCrops = GET_DYNAMIC_CROPS(language);
  const dynamicSchemes = GET_DYNAMIC_SCHEMES(language);
  const dynamicNews = GET_DYNAMIC_NEWS(language);

  const handleRegisterPanchayatFarmer = (e) => {
    e.preventDefault();
    const newOffer = {
      id: Date.now(),
      farmerName: panchayatFarmerForm.farmerName,
      phone: panchayatFarmerForm.phone,
      isOnboardedByPanchayat: true,
      hasSmartPhone: false,
      panchayatCenter: `${panchayatFarmerForm.district} Gram Panchayat Office`,
      crop: panchayatFarmerForm.crop,
      quantityQtl: Number(panchayatFarmerForm.quantityQtl),
      askingPricePerQtl: Number(panchayatFarmerForm.askingPricePerQtl),
      district: panchayatFarmerForm.district,
      state: panchayatFarmerForm.state,
      harvestDate: "Just Registered via Panchayat",
      notes: panchayatFarmerForm.notes || "Registered at Panchayat Digital Kendra."
    };

    setHarvestOffers([newOffer, ...harvestOffers]);
    alert(`Success! ${panchayatFarmerForm.farmerName} has been onboarded.`);
    setPanchayatFarmerForm({ farmerName: '', phone: '', crop: 'Wheat', quantityQtl: '', askingPricePerQtl: '', district: 'Lucknow', state: 'Uttar Pradesh', notes: '' });
  };

  const handleSendSmsOffer = () => {
    setSmsNotificationSent(true);
    setTimeout(() => setSmsNotificationSent(false), 4000);
  };

  return (
    <div className={`min-h-screen ${highContrast ? 'bg-black text-yellow-300' : 'bg-emerald-50 text-slate-800'}`}>
      
      {/* Real-time OTP Popup Banner */}
      {showSmsBanner && (
        <div className="fixed top-4 left-1/2 -translate-x-1/2 z-50 max-w-md w-full px-4 animate-bounce">
          <div className="bg-slate-900 text-white p-4 rounded-2xl shadow-2xl border border-slate-700 flex items-start space-x-3">
            <div className="p-2 bg-emerald-500/20 text-emerald-400 rounded-xl"><Bell size={20} /></div>
            <div className="flex-1">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">SMS Alert • Government Gateway</span>
                <button onClick={() => setShowSmsBanner(false)} className="text-slate-400 hover:text-white text-xs">✕</button>
              </div>
              <p className="text-xs font-medium text-slate-200 mt-1">
                Your KrishiSaathi login OTP is <strong className="text-emerald-400 font-mono text-sm underline">{generatedOtp}</strong>.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Header */}
      <Header 
        language={language} setLanguage={setLanguage}
        highContrast={highContrast} setHighContrast={setHighContrast}
        isLoggedIn={isLoggedIn} setIsLoggedIn={setIsLoggedIn}
      />

      {/* Main Container */}
      {!isLoggedIn ? (
        <LoginModal 
          language={language} userRole={userRole} setUserRole={setUserRole}
          setIsLoggedIn={setIsLoggedIn} setCurrentUser={setCurrentUser}
          setShowSmsBanner={setShowSmsBanner} setGeneratedOtp={setGeneratedOtp}
        />
      ) : (
        <main className="max-w-7xl mx-auto px-4 py-6">
          <NavigationTabs activeTab={activeTab} setActiveTab={setActiveTab} language={language} />

          {/* Regional Location & Disease Outbreak Alert Bar */}
          <AreaIntelligence 
            onAreaChange={(district, state) => setActiveRegion({ district, state })} 
          />

          {activeTab === 'marketplace' && (
            <MarketplaceTab 
              userRole={userRole} language={language} harvestOffers={harvestOffers}
              panchayatFarmerForm={panchayatFarmerForm} setPanchayatFarmerForm={setPanchayatFarmerForm}
              handleRegisterPanchayatFarmer={handleRegisterPanchayatFarmer}
              setSelectedOfferForContact={setSelectedOfferForContact}
            />
          )}

          {activeTab === 'compare' && (
            <CompareTab 
              dynamicRates={dynamicRates} language={language} highContrast={highContrast}
              searchQuery={searchQuery} setSearchQuery={setSearchQuery}
              quantityQtl={quantityQtl} setQuantityQtl={setQuantityQtl}
              activeRegion={activeRegion}
            />
          )}

          {activeTab === 'crops' && (
            <CropDirectoryTab 
              dynamicCrops={dynamicCrops} 
              language={language} 
              highContrast={highContrast} 
              activeRegion={activeRegion} 
            />
          )}

          {activeTab === 'health' && <CropAiHealthTab language={language} highContrast={highContrast} />}
          {activeTab === 'schemes' && <SchemesTab dynamicSchemes={dynamicSchemes} language={language} highContrast={highContrast} />}
          {activeTab === 'news' && <NewsTab dynamicNews={dynamicNews} language={language} highContrast={highContrast} />}
          {activeTab === 'shield' && <KisanShieldTab language={language} highContrast={highContrast} />}
        </main>
      )}

      {/* SMS Contact Modal */}
      <SmsModal 
        selectedOfferForContact={selectedOfferForContact}
        setSelectedOfferForContact={setSelectedOfferForContact}
        handleSendSmsOffer={handleSendSmsOffer}
        smsNotificationSent={smsNotificationSent}
        language={language}
      />

      {/* Floating AI Assistant Chatbot */}
      <KisanMitraChatbot 
  language={language} 
  activeRegion={activeRegion} 
  userRole={userRole} 
/>

    </div>
  );
}