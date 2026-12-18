import React, { useState, useRef, useEffect } from 'react';
import { Bot, Send, Mic, MicOff, Volume2, VolumeX, X, RefreshCw, MapPin } from 'lucide-react';

const FASTAPI_URL = 'http://127.0.0.1:8000';

export default function KisanMitraChatbot({ language = 'Hindi', activeRegion, userRole = 'farmer' }) {
  const districtName = activeRegion?.district || 'Gorakhpur';
  const stateName = activeRegion?.state || 'Uttar Pradesh';

  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([
    {
      sender: 'ai',
      text: `नमस्ते! मैं आपका किसान मित्र AI सहायक हूँ (${districtName} से जुड़ा)। मौसम, मंडी भाव, फसल बुवाई या रोग के बारे में पूछें।`
    }
  ]);
  const [inputMsg, setInputMsg] = useState('');
  const [loading, setLoading] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const chatEndRef = useRef(null);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const getSmartLocalReply = (query) => {
    const q = query.toLowerCase();

    if (q.includes('mausam') || q.includes('weather') || q.includes('barish') || q.includes('मौसम')) {
      return `🌤️ ${districtName}, ${stateName} में मौसम व फसल निगरानी सक्रिय है। सुबह-शाम की नमी में पत्तियों पर फफूंद या धब्बों की जांच करें और स्प्रे से पहले मौसम देखें।`;
    }
    if (q.includes('bhav') || q.includes('rate') || q.includes('mandi') || q.includes('भाव') || q.includes('मंडी')) {
      return `📊 ${districtName} के ताज़ा मंडी भाव और मुनाफा तुलना के लिए 'Compare Rates' या 'Crop Directory' टैब देखें।`;
    }
    if (q.includes('aalo') || q.includes('aloo') || q.includes('potato') || q.includes('आलू')) {
      return `🥔 आलू की बुवाई आमतौर पर अक्टूबर के दूसरे पखवाड़े से नवंबर के मध्य तक की जाती है। स्वस्थ बीज और सही जल निकासी रखें।`;
    }
    if (q.includes('gehun') || q.includes('wheat') || q.includes('गेहूं')) {
      return `🌾 गेहूं की मुख्य बुवाई नवंबर महीने में की जाती है। बुवाई के लगभग 21 दिन बाद पहली सिंचाई करना फायदेमंद रहता है।`;
    }
    return `🌾 मैं ${districtName}, ${stateName} के लिए आपकी मदद कर सकता हूँ। आप 'aaj mausam kaisa hai', 'batao bhav', या 'aalo kab ugate hai' जैसा कोई भी सामान्य खेती से जुड़ा सवाल पूछ सकते हैं।`;
  };

  const handleSendMessage = async (e, overrideText = null) => {
    e?.preventDefault();
    const userText = (overrideText ?? inputMsg).trim();
    if (!userText || loading) return;

    setMessages((prev) => [...prev, { sender: 'user', text: userText }]);
    if (!overrideText) setInputMsg('');
    setLoading(true);

    try {
      const res = await fetch(`${FASTAPI_URL}/api/kisan-chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: userText,
          district: districtName,
          state: stateName,
          role: userRole,
          language
        })
      });

      const data = await res.json();
      if (data.status === 'success' && data.reply) {
        setMessages((prev) => [...prev, { sender: 'ai', text: data.reply }]);
      } else {
        setMessages((prev) => [...prev, { sender: 'ai', text: getSmartLocalReply(userText) }]);
      }
    } catch (err) {
      setMessages((prev) => [...prev, { sender: 'ai', text: getSmartLocalReply(userText) }]);
    } finally {
      setLoading(false);
    }
  };

  const toggleListening = () => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      alert('Voice input not supported in this browser. Please use Chrome.');
      return;
    }

    if (isListening) {
      setIsListening(false);
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.lang = language === 'Gujarati' ? 'gu-IN' : 'hi-IN';

    recognition.onstart = () => setIsListening(true);
    recognition.onend = () => setIsListening(false);
    recognition.onresult = (e) => {
      const text = e.results[0][0].transcript;
      setInputMsg(text);
    };

    recognition.start();
  };

  const speakText = (text) => {
    if (!('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();

    if (isSpeaking) {
      setIsSpeaking(false);
      return;
    }

    const cleanText = text.replace(/[*#•]/g, '');
    const utterance = new SpeechSynthesisUtterance(cleanText);
    utterance.lang = language === 'Gujarati' ? 'gu-IN' : 'hi-IN';
    utterance.onend = () => setIsSpeaking(false);

    setIsSpeaking(true);
    window.speechSynthesis.speak(utterance);
  };

  const quickPrompts = [
    'aaj mausam kaisa hai',
    'aaj ka mandi bhav',
    'aalo kab ugate hai'
  ];

  return (
    <div className="fixed bottom-5 right-5 z-50">
      {!isOpen && (
        <button
          onClick={() => setIsOpen(true)}
          className="p-4 bg-emerald-600 text-white rounded-full shadow-2xl hover:bg-emerald-700 transition-all transform hover:scale-105 flex items-center space-x-2 font-bold"
        >
          <Bot size={24} />
          <span className="hidden sm:inline text-xs">Kisan Mitra AI</span>
        </button>
      )}

      {isOpen && (
        <div className="bg-white rounded-3xl shadow-2xl border border-slate-200 w-[90vw] sm:w-[390px] h-[540px] flex flex-col overflow-hidden">
          <div className="p-4 bg-emerald-700 text-white flex items-center justify-between">
            <div className="flex items-center space-x-2.5">
              <div className="p-2 bg-emerald-800 rounded-xl">
                <Bot size={20} />
              </div>
              <div>
                <h3 className="font-extrabold text-sm">Kisan Mitra AI Assistant</h3>
                <p className="text-[10px] text-emerald-100 flex items-center gap-1">
                  <MapPin size={10} />
                  <span>{districtName}, {stateName} • Live Context</span>
                </p>
              </div>
            </div>
            <button onClick={() => setIsOpen(false)} className="text-white hover:opacity-80 p-1">
              <X size={18} />
            </button>
          </div>

          {/* Quick Suggestion Chips */}
          <div className="px-3 py-2 bg-emerald-50/70 border-b border-emerald-100 flex gap-1.5 overflow-x-auto">
            {quickPrompts.map((qp) => (
              <button
                key={qp}
                type="button"
                onClick={(e) => handleSendMessage(e, qp)}
                className="px-2.5 py-1 bg-white hover:bg-emerald-100 text-emerald-800 border border-emerald-200 rounded-full text-[10px] font-semibold whitespace-nowrap transition"
              >
                {qp}
              </button>
            ))}
          </div>

          <div className="flex-1 p-4 overflow-y-auto space-y-3 bg-slate-50 text-xs">
            {messages.map((m, idx) => (
              <div key={idx} className={`flex ${m.sender === 'user' ? 'justify-end' : 'justify-start'}`}>
                <div
                  className={`max-w-[85%] p-3 rounded-2xl whitespace-pre-line ${
                    m.sender === 'user'
                      ? 'bg-emerald-600 text-white rounded-br-none'
                      : 'bg-white text-slate-800 border border-slate-200 rounded-bl-none shadow-sm'
                  }`}
                >
                  <p className="leading-relaxed">{m.text}</p>
                  {m.sender === 'ai' && (
                    <button
                      onClick={() => speakText(m.text)}
                      className="mt-1.5 text-[10px] font-bold text-emerald-700 flex items-center space-x-1"
                    >
                      {isSpeaking ? <VolumeX size={12} /> : <Volume2 size={12} />}
                      <span>{isSpeaking ? 'Stop Audio' : 'Listen'}</span>
                    </button>
                  )}
                </div>
              </div>
            ))}
            {loading && (
              <div className="flex justify-start">
                <div className="p-3 bg-white border rounded-2xl text-slate-500 flex items-center space-x-2">
                  <RefreshCw size={14} className="animate-spin text-emerald-600" />
                  <span>Kisan Mitra is checking {districtName} data...</span>
                </div>
              </div>
            )}
            <div ref={chatEndRef} />
          </div>

          <form onSubmit={handleSendMessage} className="p-3 bg-white border-t flex items-center space-x-2">
            <button
              type="button"
              onClick={toggleListening}
              title="Voice Input"
              className={`p-2.5 rounded-xl text-xs transition ${
                isListening ? 'bg-red-600 text-white animate-pulse' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              {isListening ? <MicOff size={16} /> : <Mic size={16} />}
            </button>

            <input
              type="text"
              value={inputMsg}
              onChange={(e) => setInputMsg(e.target.value)}
              placeholder={`Ask about ${districtName} rates, crops, schemes...`}
              className="flex-1 px-3 py-2 text-xs border rounded-xl outline-none focus:ring-1 focus:ring-emerald-500"
            />

            <button
              type="submit"
              disabled={loading}
              className="p-2.5 bg-emerald-600 text-white rounded-xl hover:bg-emerald-700 disabled:bg-emerald-400"
            >
              <Send size={16} />
            </button>
          </form>
        </div>
      )}
    </div>
  );
}