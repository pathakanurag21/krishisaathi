import React, { useState } from 'react';
import { ExternalLink, CheckCircle2, ShieldCheck, FileText, Info } from 'lucide-react';
import { getT } from '../data/translations';

export const REAL_GOVT_SCHEMES = [
  {
    id: 'pm-kisan',
    title: 'PM-KISAN Samman Nidhi Yojana',
    dept: 'Ministry of Agriculture & Farmers Welfare',
    officialUrl: 'https://pmkisan.gov.in/',
    benefit: '₹6,000 / year financial benefit transferred directly into bank accounts in 3 equal installments.',
    eligibility: 'All landholding farmer families with cultivable landholding in their names.',
    documents: 'Aadhaar Card, Land Records (Khatauni/Khasra), Bank Account linked with Aadhaar.',
    fullDescription: 'Pradhan Mantri Kisan Samman Nidhi (PM-KISAN) is a Central Sector scheme with 100% funding from Government of India. Under the scheme an income support of 6,000/- per year in three equal installments is provided to all land-holding farmer families across the country.',
    helpline: '155261 / 011-24300606'
  },
  {
    id: 'pmfby',
    title: 'Pradhan Mantri Fasal Bima Yojana (PMFBY)',
    dept: 'Department of Agriculture & Cooperation',
    officialUrl: 'https://pmfby.gov.in/',
    benefit: 'Comprehensive crop insurance coverage against non-preventable natural risks (drought, flood, pests, storms). Premium as low as 1.5% to 2%.',
    eligibility: 'All farmers including sharecroppers and tenant farmers growing notified crops in notified areas.',
    documents: 'Aadhaar Card, Land Possession Certificate, Bank Passbook, Sowing Certificate.',
    fullDescription: 'PMFBY aims at supporting sustainable production in agriculture sector by providing financial support to farmers suffering crop loss/damage arising out of unforeseen natural calamities.',
    helpline: '1800-180-1551 (Kisan Call Center)'
  },
  {
    id: 'pm-kusum',
    title: 'PM-KUSUM Solar Irrigation Subsidy Scheme',
    dept: 'Ministry of New and Renewable Energy',
    officialUrl: 'https://pmkusum.mnre.gov.in/',
    benefit: 'Up to 60% to 90% government subsidy for installing solar-powered agriculture pumps and solarizing grid-connected pumps.',
    eligibility: 'Individual farmers, farmer groups, Panchayat hubs, and Water User Associations.',
    documents: 'Aadhaar, Land Title Proof, Bank Account, Electricity Bill (if applicable).',
    fullDescription: 'PM-KUSUM scheme aims to de-dieselise the farm sector and provide financial/water security to farmers by installing standalone solar pumps and solarizing existing grid pumps.',
    helpline: '1800-180-3333'
  },
  {
    id: 'kcc',
    title: 'Kisan Credit Card (KCC) Loan Scheme',
    dept: 'NABARD & Reserve Bank of India',
    officialUrl: 'https://www.myscheme.gov.in/schemes/kcc',
    benefit: 'Concessional institutional credit at low interest rate (4% per annum with prompt repayment incentive) up to ₹3 Lakhs.',
    eligibility: 'Farmers, tenant farmers, oral lessees, self-help groups (SHGs) involved in agriculture/animal husbandry.',
    documents: 'Application Form, Identity Proof, Land Revenue Document, Crop Details.',
    fullDescription: 'The Kisan Credit Card scheme aims at providing adequate and timely credit support from the banking system under a single window to the farmers for their cultivation and farm needs.',
    helpline: '1800-11-0001'
  }
];

export default function SchemesTab({ language, highContrast }) {
  const [selectedSchemeModal, setSelectedSchemeModal] = useState(null);

  return (
    <div className="space-y-6">
      
      {/* Schemes Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {REAL_GOVT_SCHEMES.map((scheme) => (
          <div key={scheme.id} className={`p-6 rounded-2xl border flex flex-col justify-between transition-all hover:shadow-md ${highContrast ? 'bg-zinc-900 border-zinc-700' : 'bg-white border-slate-200'}`}>
            <div>
              <div className="flex items-center justify-between gap-2 mb-2">
                <span className="text-[10px] font-bold bg-emerald-100 text-emerald-800 px-2.5 py-1 rounded-full uppercase tracking-wider">{scheme.dept}</span>
                <span className="text-[11px] font-bold text-amber-600 flex items-center gap-1"><ShieldCheck size={14} /> Govt Verified</span>
              </div>

              <h3 className="font-extrabold text-base text-slate-900 mb-2">{scheme.title}</h3>
              
              <div className="my-3 p-3.5 bg-slate-50 rounded-xl text-xs space-y-2 border border-slate-100">
                <div><strong className="text-emerald-700 block mb-0.5">💰 Financial Benefit:</strong> {scheme.benefit}</div>
                <div><strong className="text-slate-700 block mb-0.5">✅ Eligibility:</strong> {scheme.eligibility}</div>
              </div>
            </div>

            <div className="flex items-center space-x-2 mt-3 pt-3 border-t border-slate-100">
              <button 
                onClick={() => setSelectedSchemeModal(scheme)}
                className="flex-1 py-2.5 bg-slate-100 text-slate-800 font-bold text-xs rounded-xl hover:bg-slate-200 flex items-center justify-center space-x-1"
              >
                <Info size={14} />
                <span>Full Scheme Details</span>
              </button>

              <a 
                href={scheme.officialUrl} 
                target="_blank" 
                rel="noopener noreferrer"
                className="flex-1 py-2.5 bg-emerald-600 text-white font-bold text-xs rounded-xl hover:bg-emerald-700 flex items-center justify-center space-x-1 shadow-sm"
              >
                <span>Apply on Official Portal</span>
                <ExternalLink size={14} />
              </a>
            </div>
          </div>
        ))}
      </div>

      {/* Full Scheme Modal */}
      {selectedSchemeModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl p-6 max-w-2xl w-full max-h-[85vh] overflow-y-auto space-y-4 text-slate-800 shadow-2xl">
            <div className="flex items-start justify-between border-b pb-3">
              <div>
                <span className="text-xs font-bold text-emerald-700 uppercase">{selectedSchemeModal.dept}</span>
                <h2 className="text-xl font-black">{selectedSchemeModal.title}</h2>
              </div>
              <button onClick={() => setSelectedSchemeModal(null)} className="p-1 text-slate-400 hover:text-slate-600 text-sm font-bold">✕ Close</button>
            </div>

            <p className="text-sm text-slate-600 leading-relaxed">{selectedSchemeModal.fullDescription}</p>

            <div className="space-y-3 p-4 bg-emerald-50/60 rounded-2xl border border-emerald-100 text-xs">
              <div><strong className="text-emerald-800 block text-sm mb-1">Financial / Material Benefit:</strong> {selectedSchemeModal.benefit}</div>
              <div><strong className="text-slate-800 block text-sm mb-1">Eligibility Criteria:</strong> {selectedSchemeModal.eligibility}</div>
              <div><strong className="text-slate-800 block text-sm mb-1">Required Documents:</strong> {selectedSchemeModal.documents}</div>
              <div><strong className="text-slate-800 block text-sm mb-1">Official Toll-Free Helpline:</strong> {selectedSchemeModal.helpline}</div>
            </div>

            <div className="flex justify-end space-x-3 pt-2">
              <button onClick={() => setSelectedSchemeModal(null)} className="px-5 py-2.5 bg-slate-100 text-slate-700 font-bold text-xs rounded-xl hover:bg-slate-200">Close Note</button>
              <a 
                href={selectedSchemeModal.officialUrl} 
                target="_blank" 
                rel="noopener noreferrer"
                className="px-5 py-2.5 bg-emerald-600 text-white font-bold text-xs rounded-xl hover:bg-emerald-700 flex items-center space-x-1.5"
              >
                <span>Proceed to Official Government Site</span>
                <ExternalLink size={14} />
              </a>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}