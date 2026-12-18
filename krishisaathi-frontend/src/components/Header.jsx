import React from 'react';
import { Sun, Moon } from 'lucide-react';
import { LANGUAGES, getT } from '../data/translations';

export default function Header({ 
  language, 
  setLanguage, 
  highContrast, 
  setHighContrast, 
  isLoggedIn, 
  setIsLoggedIn 
}) {
  return (
    <header className={`sticky top-0 z-40 ${highContrast ? 'bg-zinc-900 border-b-2 border-yellow-400' : 'bg-emerald-800 text-white shadow-md'}`}>
      <div className="max-w-7xl mx-auto px-4 py-3 flex items-center justify-between flex-wrap gap-3">
        
        <div className="flex items-center space-x-3">
          <div className="bg-amber-400 text-emerald-950 p-2 rounded-xl font-bold text-xl">🌾</div>
          <div>
            <h1 className="text-xl font-black tracking-wide">{getT(language, 'appTitle')}</h1>
            <p className="text-xs opacity-90">{getT(language, 'subtitle')}</p>
          </div>
        </div>

        <div className="flex items-center space-x-2">
          <select 
            value={language} 
            onChange={(e) => setLanguage(e.target.value)}
            className={`text-sm px-3 py-1.5 rounded-lg border font-medium ${
              highContrast 
                ? 'bg-black text-yellow-300 border-yellow-400' 
                : 'bg-emerald-900 text-white border-emerald-600'
            }`}
          >
            {LANGUAGES.map((lang) => (
              <option key={lang.code} value={lang.code}>{lang.label}</option>
            ))}
          </select>

          <button 
            onClick={() => setHighContrast(!highContrast)}
            className={`p-2 rounded-lg border ${
              highContrast 
                ? 'bg-yellow-400 text-black border-yellow-400' 
                : 'bg-emerald-900 text-white border-emerald-600'
            }`}
            title="Toggle High Contrast"
          >
            {highContrast ? <Sun size={18} /> : <Moon size={18} />}
          </button>

          {isLoggedIn && (
            <button 
              onClick={() => setIsLoggedIn(false)}
              className="px-3 py-1.5 bg-red-600 text-white rounded-lg text-xs font-bold hover:bg-red-700 transition-colors"
            >
              Logout
            </button>
          )}
        </div>

      </div>
    </header>
  );
}