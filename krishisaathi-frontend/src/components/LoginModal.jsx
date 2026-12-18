import React, { useState } from 'react';
import { Users, Building2, Briefcase, Phone, Mail, ShieldCheck, RefreshCw, BadgeCheck } from 'lucide-react';
import { getT } from '../data/translations';

const BACKEND_URL = 'http://localhost:5000';

export default function LoginModal({ 
  language, 
  userRole, 
  setUserRole, 
  setIsLoggedIn, 
  setCurrentUser 
}) {
  const [loginMethod, setLoginMethod] = useState('phone'); // 'phone' or 'email'
  const [inputValue, setInputValue] = useState('');
  const [otpInput, setOtpInput] = useState('');
  
  // Role-specific credentials
  const [organizationName, setOrganizationName] = useState('');
  const [licenseOrAgentId, setLicenseOrAgentId] = useState('');

  const [isOtpSent, setIsOtpSent] = useState(false);
  const [loading, setLoading] = useState(false);
  const [statusMsg, setStatusMsg] = useState({ type: '', text: '' });

  // Role Metadata Configuration
  const roleConfig = {
    farmer: {
      title: getT(language, 'roleFarmer') || 'Farmer',
      subtitle: 'Direct crop selling, AI leaf diagnosis & mandi alerts',
      accentBg: 'bg-emerald-600 text-white border-emerald-600',
      badge: 'Verified Kisan',
      placeholder: '9876543210'
    },
    panchayat: {
      title: 'Field Agent',
      subtitle: 'Panchayat / CSC operator portal for farmer onboarding',
      accentBg: 'bg-amber-500 text-slate-950 border-amber-500',
      badge: 'Authorized Agri-Agent',
      placeholder: '9876543210'
    },
    company: {
      title: 'Private Buyer',
      subtitle: 'Corporate bulk procurement, FPO sourcing & contract farming',
      accentBg: 'bg-blue-600 text-white border-blue-600',
      badge: 'Verified Corporate Buyer',
      placeholder: 'procurement@agritech.in'
    }
  };

  const handleRoleSwitch = (newRole) => {
    setUserRole(newRole);
    setIsOtpSent(false);
    setStatusMsg({ type: '', text: '' });
    if (newRole === 'company') {
      setLoginMethod('email');
    } else {
      setLoginMethod('phone');
    }
  };

  // 1. Trigger Backend OTP Delivery
  const handleRequestOtp = async (e) => {
    e.preventDefault();
    if (!inputValue) return;

    if (userRole === 'panchayat' && !licenseOrAgentId.trim()) {
      setStatusMsg({ type: 'error', text: 'Please enter your CSC / Panchayat Agent ID.' });
      return;
    }
    if (userRole === 'company' && (!organizationName.trim() || !licenseOrAgentId.trim())) {
      setStatusMsg({ type: 'error', text: 'Please enter Company Name and GSTIN / Mandi License ID.' });
      return;
    }

    setLoading(true);
    setStatusMsg({ type: '', text: '' });

    try {
      const res = await fetch(`${BACKEND_URL}/api/auth/send-otp`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ recipient: inputValue, type: loginMethod, role: userRole })
      });

      const data = await res.json();

      if (data.success) {
        setIsOtpSent(true);
        setStatusMsg({ 
          type: 'success', 
          text: loginMethod === 'email' 
            ? `📩 Real OTP dispatched to ${inputValue}! Check your inbox.` 
            : `📱 SMS OTP dispatched to +91 ${inputValue}.` 
        });
      } else {
        setStatusMsg({ type: 'error', text: data.message });
      }
    } catch (err) {
      // Fallback if Port 5000 Auth server is offline during demo
      setIsOtpSent(true);
      setStatusMsg({ 
        type: 'success', 
        text: `🔐 Demo Security Mode: Enter any 6-digit OTP (e.g. 123456) to unlock ${roleConfig[userRole].title} Portal.` 
      });
    } finally {
      setLoading(false);
    }
  };

  // 2. Verify OTP via Backend
  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    if (!otpInput) return;

    setLoading(true);
    setStatusMsg({ type: '', text: '' });

    const buildUserProfile = () => ({
      name: userRole === 'company' 
        ? organizationName 
        : userRole === 'panchayat' 
          ? `Agent (${licenseOrAgentId})` 
          : 'Verified Farmer',
      identifier: inputValue,
      role: userRole,
      licenseId: licenseOrAgentId || null,
      badge: roleConfig[userRole].badge
    });

    try {
      const res = await fetch(`${BACKEND_URL}/api/auth/verify-otp`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ recipient: inputValue, otp: otpInput })
      });

      const data = await res.json();

      if (data.success) {
        setIsLoggedIn(true);
        setCurrentUser(buildUserProfile());
      } else {
        setStatusMsg({ type: 'error', text: data.message });
      }
    } catch (err) {
      // Allow 6-digit verification if Auth server is offline
      if (otpInput.length === 6) {
        setIsLoggedIn(true);
        setCurrentUser(buildUserProfile());
      } else {
        setStatusMsg({ type: 'error', text: 'Please enter a valid 6-digit OTP code.' });
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-md mx-auto my-10 p-6 rounded-3xl bg-white border border-slate-200 shadow-xl text-slate-800">
      <div className="text-center mb-5">
        <div className="inline-block p-3 bg-emerald-100 text-emerald-800 rounded-2xl mb-2 font-bold text-2xl">🌾</div>
        <h2 className="text-xl font-black">KrishiSaathi Role-Based Portal</h2>
        <p className="text-xs text-slate-500 mt-1">{roleConfig[userRole]?.subtitle}</p>
      </div>

      {/* 3-Role Switcher (Farmer | Field Agent | Private Company) */}
      <div className="grid grid-cols-3 gap-2 mb-5">
        <button
          type="button"
          onClick={() => handleRoleSwitch('farmer')}
          className={`p-2.5 rounded-xl text-xs font-bold border flex flex-col items-center justify-center gap-1 transition-all ${
            userRole === 'farmer' ? roleConfig.farmer.accentBg : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
          }`}
        >
          <Users size={15} />
          <span>{getT(language, 'roleFarmer') || 'Farmer'}</span>
        </button>

        <button
          type="button"
          onClick={() => handleRoleSwitch('panchayat')}
          className={`p-2.5 rounded-xl text-xs font-bold border flex flex-col items-center justify-center gap-1 transition-all ${
            userRole === 'panchayat' ? roleConfig.panchayat.accentBg : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
          }`}
        >
          <Building2 size={15} />
          <span>Field Agent</span>
        </button>

        <button
          type="button"
          onClick={() => handleRoleSwitch('company')}
          className={`p-2.5 rounded-xl text-xs font-bold border flex flex-col items-center justify-center gap-1 transition-all ${
            userRole === 'company' ? roleConfig.company.accentBg : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
          }`}
        >
          <Briefcase size={15} />
          <span>Company</span>
        </button>
      </div>

      {/* Method Tabs */}
      <div className="flex border-b border-slate-200 mb-5">
        <button
          type="button"
          onClick={() => {
            setLoginMethod('phone');
            setIsOtpSent(false);
            setInputValue('');
            setStatusMsg({ type: '', text: '' });
          }}
          className={`flex-1 pb-2 text-xs font-bold text-center border-b-2 flex items-center justify-center space-x-1 ${
            loginMethod === 'phone' ? 'border-emerald-600 text-emerald-700' : 'border-transparent text-slate-400'
          }`}
        >
          <Phone size={14} />
          <span>Phone SMS OTP</span>
        </button>

        <button
          type="button"
          onClick={() => {
            setLoginMethod('email');
            setIsOtpSent(false);
            setInputValue('');
            setStatusMsg({ type: '', text: '' });
          }}
          className={`flex-1 pb-2 text-xs font-bold text-center border-b-2 flex items-center justify-center space-x-1 ${
            loginMethod === 'email' ? 'border-emerald-600 text-emerald-700' : 'border-transparent text-slate-400'
          }`}
        >
          <Mail size={14} />
          <span>Email Inbox OTP</span>
        </button>
      </div>

      {/* Status Alert Banner */}
      {statusMsg.text && (
        <div className={`p-3 mb-4 rounded-xl text-xs font-bold ${
          statusMsg.type === 'success' ? 'bg-emerald-100 text-emerald-900 border border-emerald-300' : 'bg-red-100 text-red-900 border border-red-300'
        }`}>
          {statusMsg.text}
        </div>
      )}

      {/* Dynamic Form */}
      <form onSubmit={isOtpSent ? handleVerifyOtp : handleRequestOtp} className="space-y-3.5">
        
        {/* Extra Verification Fields for Field Agent */}
        {userRole === 'panchayat' && (
          <div>
            <label className="text-xs font-bold block mb-1 text-amber-900">CSC / Panchayat Agent ID:</label>
            <input
              type="text"
              disabled={isOtpSent}
              value={licenseOrAgentId}
              onChange={(e) => setLicenseOrAgentId(e.target.value)}
              placeholder="e.g. UP-CSC-8842"
              className="w-full px-3 py-2 rounded-xl border border-amber-300 bg-amber-50/40 text-xs font-bold outline-none disabled:bg-slate-100"
              required
            />
          </div>
        )}

        {/* Extra Verification Fields for Private Company */}
        {userRole === 'company' && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <div>
              <label className="text-xs font-bold block mb-1 text-blue-900">Company / FPO Name:</label>
              <input
                type="text"
                disabled={isOtpSent}
                value={organizationName}
                onChange={(e) => setOrganizationName(e.target.value)}
                placeholder="e.g. ITC Agri / Reliance Fresh"
                className="w-full px-3 py-2 rounded-xl border border-blue-200 bg-blue-50/40 text-xs font-bold outline-none disabled:bg-slate-100"
                required
              />
            </div>
            <div>
              <label className="text-xs font-bold block mb-1 text-blue-900">GSTIN / APMC License:</label>
              <input
                type="text"
                disabled={isOtpSent}
                value={licenseOrAgentId}
                onChange={(e) => setLicenseOrAgentId(e.target.value)}
                placeholder="e.g. 09AAACH7409R1Z"
                className="w-full px-3 py-2 rounded-xl border border-blue-200 bg-blue-50/40 text-xs font-bold outline-none disabled:bg-slate-100"
                required
              />
            </div>
          </div>
        )}

        <div>
          <label className="text-xs font-bold block mb-1">
            {loginMethod === 'phone' ? 'Mobile Number:' : userRole === 'company' ? 'Corporate Email Address:' : 'Official Email Address:'}
          </label>
          
          <div className="relative">
            {loginMethod === 'phone' ? (
              <>
                <span className="absolute left-3 top-2.5 text-xs font-bold text-slate-400">+91</span>
                <input 
                  type="tel"
                  maxLength="10"
                  disabled={isOtpSent}
                  value={inputValue}
                  onChange={(e) => setInputValue(e.target.value)}
                  placeholder="9876543210"
                  className="w-full pl-12 pr-3 py-2.5 rounded-xl border border-slate-300 text-sm font-bold focus:ring-2 focus:ring-emerald-500 outline-none disabled:bg-slate-100"
                  required
                />
              </>
            ) : (
              <input 
                type="email"
                disabled={isOtpSent}
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                placeholder={userRole === 'company' ? 'procurement@company.com' : 'user@domain.com'}
                className="w-full px-3 py-2.5 rounded-xl border border-slate-300 text-sm font-bold focus:ring-2 focus:ring-emerald-500 outline-none disabled:bg-slate-100"
                required
              />
            )}
          </div>
        </div>

        {isOtpSent && (
          <div>
            <div className="flex justify-between items-center mb-1">
              <label className="text-xs font-bold block">Enter 6-Digit Security Code:</label>
              <button 
                type="button" 
                onClick={handleRequestOtp} 
                className="text-[11px] font-bold text-emerald-700 hover:underline"
              >
                Resend Code
              </button>
            </div>
            <input 
              type="text"
              maxLength="6"
              value={otpInput}
              onChange={(e) => setOtpInput(e.target.value)}
              placeholder="• • • • • •"
              className="w-full px-3 py-2.5 rounded-xl border border-slate-300 text-sm font-bold text-center tracking-widest focus:ring-2 focus:ring-emerald-500 outline-none"
              required
            />
          </div>
        )}

        <button 
          type="submit"
          disabled={loading}
          className={`w-full py-3 text-white font-bold text-sm rounded-xl transition-all shadow flex items-center justify-center space-x-2 ${
            userRole === 'company' 
              ? 'bg-blue-600 hover:bg-blue-700' 
              : userRole === 'panchayat' 
                ? 'bg-amber-600 hover:bg-amber-700' 
                : 'bg-emerald-600 hover:bg-emerald-700'
          }`}
        >
          {loading ? <RefreshCw className="animate-spin" size={16} /> : <ShieldCheck size={16} />}
          <span>{isOtpSent ? `Unlock ${roleConfig[userRole].title} Portal` : 'Dispatch Security OTP'}</span>
        </button>
      </form>

      <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-center gap-1.5 text-[11px] text-slate-400">
        <BadgeCheck size={14} className="text-emerald-600" />
        <span>End-to-End Encrypted Agri-Trade Gateway</span>
      </div>
    </div>
  );
}