import React from 'react';
import { Send } from 'lucide-react';
import { getT } from '../data/translations';

export default function SmsModal({ selectedOfferForContact, setSelectedOfferForContact, handleSendSmsOffer, smsNotificationSent, language }) {
  if (!selectedOfferForContact) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl p-6 max-w-sm w-full space-y-4 text-slate-800 shadow-2xl">
        <div className="flex items-center justify-between border-b pb-3">
          <h3 className="font-bold text-base">Contact {selectedOfferForContact.farmerName}</h3>
          <button onClick={() => setSelectedOfferForContact(null)} className="text-xs text-slate-400 font-bold hover:text-slate-600">✕ Close</button>
        </div>

        <div className="p-3 bg-slate-50 rounded-xl text-xs space-y-2">
          <div><strong>Crop:</strong> {selectedOfferForContact.crop} ({selectedOfferForContact.quantityQtl} Qtl)</div>
          <div><strong>Phone Number:</strong> +91 {selectedOfferForContact.phone}</div>
          {selectedOfferForContact.isOnboardedByPanchayat && (
            <div className="p-2 bg-amber-100 rounded-lg text-amber-900 font-bold text-[11px]">
              Registered via Gram Panchayat. Feature phone recipient.
            </div>
          )}
        </div>

        <div className="space-y-2">
          <button 
            onClick={handleSendSmsOffer}
            className="w-full py-3 bg-emerald-600 text-white font-bold text-xs rounded-xl hover:bg-emerald-700 flex items-center justify-center space-x-1"
          >
            <Send size={14} />
            <span>Send Offer via Automated Feature Phone SMS</span>
          </button>

          {smsNotificationSent && (
            <div className="p-2.5 bg-emerald-100 border border-emerald-300 text-emerald-900 text-xs font-bold rounded-xl text-center">
              {getT(language, 'smsAlertSentMsg')}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}