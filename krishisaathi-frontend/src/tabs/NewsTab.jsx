import React, { useState } from 'react';
import { Newspaper, Calendar, BookOpen, ExternalLink, Tag } from 'lucide-react';
import { getT } from '../data/translations';

export const AGRI_NEWS_ITEMS = [
  {
    id: 1,
    date: 'October 8, 2026',
    title: 'Cabinet Increases Minimum Support Price (MSP) for Wheat, Mustard & Rabi Crops',
    category: 'Govt Policy & MSP',
    source: 'Press Information Bureau (PIB) / Ministry of Agriculture',
    summary: 'The Cabinet Committee on Economic Affairs (CCEA) approved significant hikes in the Minimum Support Price (MSP) for Rabi crops of 2026-27 marketing season to ensure remunerative prices to growers.',
    fullArticle: `The Union Cabinet chaired by the Prime Minister has approved the increase in the Minimum Support Prices (MSP) for all mandated Rabi crops for Marketing Season 2026-27. 

Key Highlights:
• Wheat MSP increased by ₹150 per quintal, bringing the revised support rate to ₹2,425 / quintal.
• Mustard MSP increased by ₹300 per quintal to support domestic oilseed production.
• Direct procurement counters at FCI godowns and state civil supplies warehouses will open from November 1st across 14 major agricultural states.
• Farmers are advised to register their crop sown area on the state portal or via their Gram Panchayat Kendra for seamless procurement payout.`,
    officialSourceUrl: 'https://pib.gov.in/'
  },
  {
    id: 2,
    date: 'October 7, 2026',
    title: 'IMD Agro-Weather Alert: Harvesting & Post-Harvest Storage Advisory for Gujarat & MP',
    category: 'Agro-Weather Advisory',
    source: 'Indian Meteorological Department (IMD Agro)',
    summary: 'Light to moderate scattered rainfall predicted across Saurashtra and Central MP over the next 48 hours. Farmers advised to delay soybean and cotton picking.',
    fullArticle: `The Agromet Advisory Services division of IMD has issued an urgent weather advisory for farmers in Gujarat, Madhya Pradesh, and Eastern Rajasthan.

Advisory Breakdown:
• Delay harvesting of mature Soybean and Paddy fields by 48-72 hours until weather stabilizes.
• Harvested produce lying in open farm yards must be covered with waterproof tarpaulins or shifted to covered Panchayat warehouses.
• Drain excess water from standing vegetable crops to prevent root rot and fungal infections.
• Spraying of chemical pesticides or foliar fertilizers should be suspended immediately due to rain wash risk.`,
    officialSourceUrl: 'https://mausam.imd.gov.in/'
  },
  {
    id: 3,
    date: 'October 5, 2026',
    title: 'ICAR Advisory on Yellow Rust Disease Prevention in Early Sown Wheat',
    category: 'Crop Disease Alert',
    source: 'Indian Council of Agricultural Research (ICAR)',
    summary: 'ICAR issues guidelines for early wheat sowing in northern plains. Regular field monitoring recommended to catch yellow rust spores early.',
    fullArticle: `Indian Agricultural Research Institute (IARI / ICAR) scientists have released proactive field guidelines for wheat farmers as temperature drops mark the start of the winter sowing season.

Recommendations:
• Treat wheat seeds with Trichoderma harzianum @ 6g/kg seed or carboxin before sowing.
• Conduct weekly field inspections along leaf veins for yellow stripe or pustule appearance.
• On first detection, spray Propiconazole 25% EC @ 1ml per liter water using a knapsack sprayer during morning hours.
• Avoid over-application of urea in early stages to minimize disease vulnerability.`,
    officialSourceUrl: 'https://icar.org.in/'
  }
];

export default function NewsTab({ language, highContrast }) {
  const [selectedNewsModal, setSelectedNewsModal] = useState(null);

  return (
    <div className="space-y-6">
      
      {/* News Feed Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {AGRI_NEWS_ITEMS.map((news) => (
          <div key={news.id} className={`p-6 rounded-2xl border flex flex-col justify-between transition-all hover:border-emerald-500 cursor-pointer ${highContrast ? 'bg-zinc-900 border-zinc-700' : 'bg-white border-slate-200 shadow-sm'}`}>
            <div>
              <div className="flex items-center justify-between text-xs mb-3">
                <span className="font-bold text-amber-600 bg-amber-50 border border-amber-200 px-2.5 py-0.5 rounded-full flex items-center gap-1">
                  <Tag size={12} /> {news.category}
                </span>
                <span className="text-slate-400 flex items-center gap-1"><Calendar size={12} /> {news.date}</span>
              </div>

              <h3 className="font-extrabold text-base text-slate-900 mb-2 leading-snug hover:text-emerald-700">{news.title}</h3>
              <p className="text-xs text-slate-600 leading-relaxed line-clamp-3 mb-4">{news.summary}</p>
            </div>

            <button 
              onClick={() => setSelectedNewsModal(news)}
              className="w-full py-2.5 bg-emerald-50 text-emerald-800 font-bold text-xs rounded-xl hover:bg-emerald-600 hover:text-white transition-all flex items-center justify-center space-x-1.5"
            >
              <BookOpen size={14} />
              <span>Read Full Article Note</span>
            </button>
          </div>
        ))}
      </div>

      {/* Full Page Article Modal */}
      {selectedNewsModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl p-6 max-w-2xl w-full max-h-[85vh] overflow-y-auto space-y-4 text-slate-800 shadow-2xl">
            <div className="flex items-start justify-between border-b pb-3">
              <div>
                <span className="text-xs font-bold text-amber-600 uppercase">{selectedNewsModal.category} • {selectedNewsModal.date}</span>
                <h2 className="text-lg font-black mt-1 leading-snug">{selectedNewsModal.title}</h2>
                <span className="text-xs text-slate-400 block mt-0.5">Source: {selectedNewsModal.source}</span>
              </div>
              <button onClick={() => setSelectedNewsModal(null)} className="p-1 text-slate-400 hover:text-slate-600 text-sm font-bold">✕ Close</button>
            </div>

            <div className="prose prose-sm max-w-none text-slate-700 text-sm leading-relaxed whitespace-pre-line p-4 bg-slate-50 rounded-2xl border border-slate-200">
              {selectedNewsModal.fullArticle}
            </div>

            <div className="flex justify-between items-center pt-2">
              <a 
                href={selectedNewsModal.officialSourceUrl} 
                target="_blank" 
                rel="noopener noreferrer"
                className="text-xs font-bold text-emerald-700 hover:underline flex items-center space-x-1"
              >
                <span>Read Official Release Source</span>
                <ExternalLink size={12} />
              </a>

              <button onClick={() => setSelectedNewsModal(null)} className="px-5 py-2.5 bg-emerald-600 text-white font-bold text-xs rounded-xl hover:bg-emerald-700">Close Article</button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}