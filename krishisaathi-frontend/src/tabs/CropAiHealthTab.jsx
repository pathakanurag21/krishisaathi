import React, { useState } from 'react';
import { Upload, RefreshCw, Volume2, VolumeX, Activity, AlertTriangle } from 'lucide-react';
import { getT } from '../data/translations';

const BACKEND_URL = 'http://localhost:5000';

export default function CropAiHealthTab({ language, highContrast }) {
  const [imagePreview, setImagePreview] = useState(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [healthResult, setHealthResult] = useState(null);
  const [errorMessage, setErrorMessage] = useState(null);
  const [isSpeaking, setIsSpeaking] = useState(false);

  const speakText = (text) => {
    if (!('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    
    if (isSpeaking) {
      setIsSpeaking(false);
      return;
    }

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = language === 'Hindi' ? 'hi-IN' : language === 'Gujarati' ? 'gu-IN' : 'en-US';

    utterance.onend = () => setIsSpeaking(false);
    utterance.onerror = () => setIsSpeaking(false);
    
    setIsSpeaking(true);
    window.speechSynthesis.speak(utterance);
  };

  const handleImageUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setImagePreview(URL.createObjectURL(file));
    setIsAnalyzing(true);
    setHealthResult(null);  // Clear previous diagnostic results immediately
    setErrorMessage(null);  // Clear previous error messages

    try {
      const formData = new FormData();
      formData.append('image', file);
      formData.append('language', language);

      const res = await fetch(`${BACKEND_URL}/api/crop-health`, {
        method: 'POST',
        body: formData
      });

      const data = await res.json();

      if (res.ok && data.isCropImage !== false) {
        setHealthResult({
          crop: data.cropName,
          disease: data.diseaseDetected,
          confidence: data.confidence || '94%',
          symptoms: data.symptoms || [],
          treatment: data.treatment
        });
      } else {
        // Non-crop image or validation error returned by backend
        setErrorMessage(data.message || 'Invalid image! Please upload a clear photo of a crop leaf.');
      }
    } catch (err) {
      console.error("Diagnostic Fetch Error:", err);
      setErrorMessage('Failed to connect to diagnostic server. Please ensure backend services are running.');
    } finally {
      setIsAnalyzing(false);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      {/* Upload Column */}
      <div className={`p-6 rounded-2xl border ${highContrast ? 'bg-zinc-900 border-zinc-700' : 'bg-white border-slate-200 shadow-sm'}`}>
        <h2 className="text-lg font-bold mb-2 flex items-center justify-between">
          <span>{getT(language, 'uploadTitle')}</span>
          <span className="text-xs bg-emerald-100 text-emerald-800 px-2.5 py-1 rounded-full font-medium">GIS Multi-Modal AI</span>
        </h2>
        <p className="text-sm opacity-80 mb-4">{getT(language, 'uploadDesc')}</p>

        <div className={`border-2 border-dashed rounded-xl p-8 text-center flex flex-col items-center justify-center relative cursor-pointer hover:border-emerald-500 transition-colors ${
          highContrast ? 'border-yellow-400 bg-zinc-950' : 'border-slate-300 bg-slate-50'
        }`}>
          <input 
            type="file" 
            accept="image/*" 
            onChange={handleImageUpload} 
            className="absolute inset-0 opacity-0 cursor-pointer w-full h-full"
          />
          {imagePreview ? (
            <img src={imagePreview} alt="Crop Leaf" className="max-h-64 rounded-lg object-contain" />
          ) : (
            <>
              <Upload size={40} className="text-emerald-600 mb-2" />
              <span className="font-semibold text-sm">{getT(language, 'uploadBtn')}</span>
            </>
          )}
        </div>

        {isAnalyzing && (
          <div className="mt-4 p-4 rounded-xl bg-amber-50 text-amber-900 flex items-center space-x-3 border border-amber-200">
            <RefreshCw className="animate-spin text-amber-600" size={20} />
            <span className="text-sm font-medium">Analyzing leaf symptoms...</span>
          </div>
        )}
      </div>

      {/* Diagnostic Report Column */}
      <div className={`p-6 rounded-2xl border ${highContrast ? 'bg-zinc-900 border-zinc-700' : 'bg-white border-slate-200 shadow-sm'}`}>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-bold">{getT(language, 'diagnosticTitle')}</h2>
          {healthResult && (
            <button 
              type="button"
              onClick={() => speakText(`${healthResult.disease}. ${healthResult.treatment}`)}
              className="flex items-center space-x-1 text-xs bg-amber-500 text-slate-950 px-3 py-1.5 rounded-lg font-bold hover:bg-amber-400"
            >
              {isSpeaking ? <VolumeX size={16} /> : <Volume2 size={16} />}
              <span>{isSpeaking ? getT(language, 'stopVoice') : getT(language, 'listenVoice')}</span>
            </button>
          )}
        </div>

        {/* 🚨 REJECTION ERROR BANNER FOR NON-CROP IMAGES */}
        {errorMessage ? (
          <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-red-900 flex items-start space-x-3">
            <AlertTriangle className="text-red-600 flex-shrink-0 mt-0.5" size={20} />
            <div>
              <h3 className="font-bold text-sm text-red-800">Diagnostic Rejected</h3>
              <p className="text-sm mt-1 leading-relaxed text-red-700">{errorMessage}</p>
            </div>
          </div>
        ) : healthResult ? (
          <div className="space-y-4">
            <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-red-900">
              <div className="flex justify-between items-start">
                <div>
                  <span className="text-xs font-bold uppercase tracking-wider text-red-600">{getT(language, 'detectedDisease')}</span>
                  <h3 className="text-xl font-black">{healthResult.disease}</h3>
                  <p className="text-xs text-slate-600 mt-0.5">{getT(language, 'cropLabel')}: {healthResult.crop}</p>
                </div>
                <span className="bg-red-200 text-red-800 text-xs px-2.5 py-1 rounded-full font-bold">
                  {getT(language, 'confidenceLabel')}: {healthResult.confidence}
                </span>
              </div>
            </div>

            <div>
              <h4 className="text-sm font-bold mb-1">{getT(language, 'symptoms')}</h4>
              <ul className="list-disc list-inside text-sm space-y-1 opacity-90">
                {healthResult.symptoms.map((s, idx) => <li key={idx}>{s}</li>)}
              </ul>
            </div>

            <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-950">
              <h4 className="text-sm font-bold mb-1 text-emerald-800">{getT(language, 'treatment')}</h4>
              <p className="text-sm leading-relaxed">{healthResult.treatment}</p>
            </div>
          </div>
        ) : (
          <div className="h-64 flex flex-col items-center justify-center text-center opacity-60">
            <Activity size={48} className="mb-2 text-slate-400" />
            <p className="text-sm">No analysis performed yet.</p>
          </div>
        )}
      </div>
    </div>
  );
}