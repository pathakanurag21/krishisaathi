import React, { useState } from 'react';
import { ShieldAlert, Mic, MicOff, RefreshCw, AlertTriangle } from 'lucide-react';
import { getT } from '../data/translations';

const BACKEND_URL = 'http://localhost:5000';

export default function KisanShieldTab({ language, highContrast }) {
  const [scamQuery, setScamQuery] = useState('');
  const [isCheckingScam, setIsCheckingScam] = useState(false);
  const [scamResult, setScamResult] = useState(null);
  const [isListening, setIsListening] = useState(false);

  const toggleListening = () => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      alert("Voice input is not supported in this browser. Please use Google Chrome.");
      return;
    }

    if (isListening) {
      setIsListening(false);
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.continuous = false;
    recognition.interimResults = false;
    recognition.lang = language === 'Hindi' ? 'hi-IN' : language === 'Gujarati' ? 'gu-IN' : 'en-US';

    recognition.onstart = () => setIsListening(true);
    recognition.onend = () => setIsListening(false);
    
    recognition.onresult = (event) => {
      const transcript = event.results[0][0].transcript;
      setScamQuery((prev) => (prev ? `${prev} ${transcript}` : transcript));
    };

    recognition.start();
  };

  const handleCheckScam = async () => {
    if (!scamQuery.trim()) return;
    setIsCheckingScam(true);

    try {
      const res = await fetch(`${BACKEND_URL}/api/check-scam`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ queryText: scamQuery, language })
      });

      if (res.ok) {
        const data = await res.json();
        setScamResult({
          isScam: data.isScam,
          riskLevel: data.riskScore || 'HIGH RISK',
          scamType: data.scamType,
          reason: data.warningReason,
          action: data.recommendedAction
        });
      } else {
        throw new Error('Backend offline');
      }
    } catch (err) {
      setTimeout(() => {
        setScamResult({
          isScam: true,
          riskLevel: 'HIGH RISK',
          scamType: language === 'Gujarati' ? 'નકલી સબસિડી ફ્રોડ' : 'नकली सब्सिडी फ्रॉड',
          reason: language === 'Gujarati' 
            ? 'સરકારી યોજનાઓ ક્યારેય પર્સનલ યુપીઆઈ પર પ્રોસેસિંગ ફી માંગતી નથી.' 
            : 'सरकारी योजनाएं कभी भी व्यक्तिगत यूपीआई पर फीस नहीं मांगती हैं।',
          action: language === 'Gujarati' ? 'કોઈપણ નાણાં ટ્રાન્સફર કરશો નહીં.' : 'पैसे ट्रांसफर न करें।'
        });
      }, 1000);
    } finally {
      setIsCheckingScam(false);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      {/* Input Box */}
      <div className={`p-6 rounded-2xl border ${highContrast ? 'bg-zinc-900 border-zinc-700' : 'bg-white border-slate-200 shadow-sm'}`}>
        <div className="flex items-center justify-between mb-2">
          <h2 className="text-lg font-bold flex items-center space-x-2">
            <ShieldAlert className="text-amber-500" size={22} />
            <span>{getT(language, 'scamTitle')}</span>
          </h2>
          <button 
            type="button"
            onClick={toggleListening}
            className={`p-2 rounded-xl flex items-center space-x-1.5 text-xs font-bold transition-all ${
              isListening ? 'bg-red-600 text-white animate-pulse' : 'bg-amber-400 text-slate-950 hover:bg-amber-300'
            }`}
          >
            {isListening ? <MicOff size={16} /> : <Mic size={16} />}
            <span>{isListening ? 'Listening...' : getT(language, 'speakBtn')}</span>
          </button>
        </div>

        <textarea 
          rows="5"
          value={scamQuery}
          onChange={(e) => setScamQuery(e.target.value)}
          placeholder={getT(language, 'scamPlaceholder')}
          className={`w-full p-3.5 rounded-xl text-sm border focus:outline-none focus:ring-2 ${
            highContrast 
              ? 'bg-black border-zinc-700 text-yellow-300 focus:ring-yellow-400' 
              : 'bg-slate-50 border-slate-300 focus:ring-emerald-500'
          }`}
        ></textarea>

        <button
          type="button"
          onClick={handleCheckScam}
          disabled={isCheckingScam || !scamQuery.trim()}
          className={`mt-4 w-full py-3.5 px-4 rounded-xl font-bold text-sm flex items-center justify-center space-x-2 transition-all ${
            highContrast ? 'bg-yellow-400 text-black hover:bg-yellow-300' : 'bg-emerald-600 text-white hover:bg-emerald-700 shadow-md'
          } disabled:opacity-50`}
        >
          {isCheckingScam ? <RefreshCw className="animate-spin" size={18} /> : <ShieldAlert size={18} />}
          <span>{isCheckingScam ? 'Analyzing...' : getT(language, 'analyzeBtn')}</span>
        </button>
      </div>

      {/* Output Assessment */}
      <div className={`p-6 rounded-2xl border ${highContrast ? 'bg-zinc-900 border-zinc-700' : 'bg-white border-slate-200 shadow-sm'}`}>
        <h2 className="text-lg font-bold mb-4">Scam Assessment</h2>

        {scamResult ? (
          <div className="space-y-4">
            <div className="p-4 rounded-xl bg-red-100 border border-red-300 text-red-950">
              <div className="flex items-center justify-between mb-1">
                <span className="font-black text-sm text-red-700 flex items-center space-x-1">
                  <AlertTriangle size={18} className="mr-1" />
                  {getT(language, 'highRisk')}
                </span>
              </div>
              <h3 className="font-bold text-base mb-1">{scamResult.scamType}</h3>
            </div>

            <div className="space-y-3">
              <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 text-xs sm:text-sm">
                <strong className="block text-slate-700 mb-1">{getT(language, 'whySuspicious')}</strong>
                <p className="opacity-90">{scamResult.reason}</p>
              </div>

              <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-xs sm:text-sm text-emerald-950">
                <strong className="block text-emerald-800 mb-1">{getT(language, 'actionRecommended')}</strong>
                <p>{scamResult.action}</p>
              </div>
            </div>
          </div>
        ) : (
          <div className="h-64 flex flex-col items-center justify-center text-center opacity-60">
            <ShieldAlert size={48} className="mb-2 text-slate-400" />
            <p className="text-sm">No offer scanned yet.</p>
          </div>
        )}
      </div>
    </div>
  );
}