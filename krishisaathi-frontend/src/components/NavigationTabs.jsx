import React from 'react';
import { 
  Users, DollarSign, TrendingUp, Camera, 
  FileText, Newspaper, ShieldAlert 
} from 'lucide-react';
import { getT } from '../data/translations';

export default function NavigationTabs({ activeTab, setActiveTab, language }) {
  const tabs = [
    { id: 'marketplace', icon: Users, label: getT(language, 'tabMarketplace') },
    { id: 'compare', icon: DollarSign, label: getT(language, 'tabCompare') },
    { id: 'crops', icon: TrendingUp, label: getT(language, 'tabCrops') },
    { id: 'health', icon: Camera, label: getT(language, 'tabHealth') },
    { id: 'schemes', icon: FileText, label: getT(language, 'tabSchemes') },
    { id: 'news', icon: Newspaper, label: getT(language, 'tabNews') },
    { id: 'shield', icon: ShieldAlert, label: getT(language, 'tabShield') },
  ];

  return (
    <div className="flex items-center space-x-2 overflow-x-auto pb-2 mb-6 scrollbar-none">
      {tabs.map((tab) => {
        const Icon = tab.icon;
        const isActive = activeTab === tab.id;
        return (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`py-2.5 px-4 rounded-xl font-bold text-xs sm:text-sm flex items-center space-x-1.5 whitespace-nowrap transition-all ${
              isActive 
                ? 'bg-emerald-600 text-white shadow' 
                : 'bg-white text-slate-700 hover:bg-emerald-100'
            }`}
          >
            <Icon size={16} />
            <span>{tab.label}</span>
          </button>
        );
      })}
    </div>
  );
}