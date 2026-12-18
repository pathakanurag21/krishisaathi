export const GET_DYNAMIC_CROPS = (lang) => [
  { 
    name: lang === 'Gujarati' ? 'ઘઉં (Wheat)' : lang === 'Hindi' ? 'गेहूँ (Wheat)' : 'Wheat (Gehun)', 
    category: lang === 'Gujarati' ? 'અનાજ' : lang === 'Hindi' ? 'अनाज' : 'Cereals', 
    msp: '₹2,425 / Qtl', avgMandi: '₹2,280', peakMerchant: '₹2,380', 
    demand: lang === 'Gujarati' ? 'ઊંચી માગ' : lang === 'Hindi' ? 'उच्च मांग' : 'High' 
  },
  { 
    name: lang === 'Gujarati' ? 'ડાંગર / ચોખા (Paddy)' : lang === 'Hindi' ? 'धान / चावल (Paddy)' : 'Paddy / Rice (Dhan)', 
    category: lang === 'Gujarati' ? 'અનાજ' : lang === 'Hindi' ? 'अनाज' : 'Cereals', 
    msp: '₹2,300 / Qtl', avgMandi: '₹2,150', peakMerchant: '₹2,290', 
    demand: lang === 'Gujarati' ? 'ખૂબ ઊંચી માગ' : lang === 'Hindi' ? 'અત્યધિક માંગ' : 'Very High' 
  },
  { 
    name: lang === 'Gujarati' ? 'કપાસ (Cotton)' : lang === 'Hindi' ? 'कपास (Cotton)' : 'Cotton (Kapas)', 
    category: lang === 'Gujarati' ? 'રોકડિયા પાક' : lang === 'Hindi' ? 'नकदी फसल' : 'Cash Crops', 
    msp: '₹7,020 / Qtl', avgMandi: '₹7,100', peakMerchant: '₹7,280', 
    demand: lang === 'Gujarati' ? 'ઊંચી માગ' : lang === 'Hindi' ? 'उच्च मांग' : 'High' 
  },
  { 
    name: lang === 'Gujarati' ? 'સોયાબીન (Soyabean)' : lang === 'Hindi' ? 'सोयाबीन (Soyabean)' : 'Soyabean', 
    category: lang === 'Gujarati' ? 'તેલીબિયાં' : lang === 'Hindi' ? 'तिलहन' : 'Oilseeds', 
    msp: '₹4,892 / Qtl', avgMandi: '₹4,350', peakMerchant: '₹4,600', 
    demand: lang === 'Gujarati' ? 'મધ્યમ માગ' : lang === 'Hindi' ? 'मध्यम मांग' : 'Moderate' 
  },
  { 
    name: lang === 'Gujarati' ? 'રાયડો / સરસવ (Mustard)' : lang === 'Hindi' ? 'सरसों (Mustard)' : 'Mustard (Sarson)', 
    category: lang === 'Gujarati' ? 'તેલીબિયાં' : lang === 'Hindi' ? 'तिलहन' : 'Oilseeds', 
    msp: '₹5,650 / Qtl', avgMandi: '₹5,400', peakMerchant: '₹5,580', 
    demand: lang === 'Gujarati' ? 'ઊંચી માગ' : lang === 'Hindi' ? 'उच्च मांग' : 'High' 
  },
  { 
    name: lang === 'Gujarati' ? 'મગફળી (Groundnut)' : lang === 'Hindi' ? 'मूंगफली (Groundnut)' : 'Groundnut (Mungfali)', 
    category: lang === 'Gujarati' ? 'તેલીબિયાં' : lang === 'Hindi' ? 'તિલહન' : 'Oilseeds', 
    msp: '₹6,783 / Qtl', avgMandi: '₹6,250', peakMerchant: '₹6,450', 
    demand: lang === 'Gujarati' ? 'ઊંચી માગ' : lang === 'Hindi' ? 'उच्च मांग' : 'High' 
  }
];

export const GET_DYNAMIC_SCHEMES = (lang) => [
  {
    id: 'pm-kisan',
    title: lang === 'Gujarati' ? 'પીએમ-કિસાન સન્માન નિધિ યોજના' : lang === 'Hindi' ? 'पीएम-किसान सम्मान निधि योजना' : 'PM-KISAN Samman Nidhi Scheme',
    dept: 'Ministry of Agriculture',
    benefit: lang === 'Gujarati' ? 'દર વર્ષે ₹૬,૦૦૦ નાણાકીય સહાયતા સીધી બેંક ખાતામાં.' : lang === 'Hindi' ? '₹6,000 प्रति वर्ष 3 समान किस्तों में सीधे बैंक खाते में।' : '₹6,000 / year direct bank transfer.',
    eligibility: lang === 'Gujarati' ? 'તમામ જમીન ધરાવતા ખેડૂત પરિવારો.' : lang === 'Hindi' ? 'सभी योग्य भूमिधारक किसान परिवार।' : 'All landholding farmer families.',
    documents: 'Aadhaar Card, Land Ownership Papers, Bank Account Details'
  },
  {
    id: 'pmfby',
    title: lang === 'Gujarati' ? 'પ્રધાનમંત્રી ફસલ બીમા યોજના' : lang === 'Hindi' ? 'प्रधानमंत्री फसल बीमा योजना' : 'Pradhan Mantri Fasal Bima Yojana',
    dept: 'Crop Insurance Govt Scheme',
    benefit: lang === 'Gujarati' ? 'કુદરતી આપત્તિ અથવા કીટકોના હુમલા સામે વ્યાપક પાક વીમા કવચ.' : lang === 'Hindi' ? 'सूखा, बाढ़ या कीट हमले के कारण फसल नुकसान पर बीमा कवर।' : 'Comprehensive crop insurance coverage for drought, flood or pest risks.',
    eligibility: 'Notified crops grown in notified regions.',
    documents: 'Sowing Certificate, Land Khasra/Khatauni, Bank Passbook'
  },
  {
    id: 'pm-kusum',
    title: lang === 'Gujarati' ? 'પીએમ-કુસુમ સોલર પંપ સબસિડી યોજના' : lang === 'Hindi' ? 'पीएम-कुसुम सोलर पंप सब्सिडी योजना' : 'PM-KUSUM Solar Pump Subsidy Scheme',
    dept: 'Renewable Energy Ministry',
    benefit: lang === 'Gujarati' ? 'સોલર સિંચાઈ પંપ સ્થાપિત કરવા માટે ૯૦% સુધીની સરકારી સબસિડી.' : lang === 'Hindi' ? 'सोलर सिंचाई पंप लगाने के लिए 90% तक की भारी सब्सिडी।' : 'Up to 90% subsidy for solar irrigation pumps.',
    eligibility: 'Individual farmers and farmer cooperatives.',
    documents: 'Aadhaar, Land Registration Certificate, Bank NOC'
  }
];

export const GET_DYNAMIC_NEWS = (lang) => [
  {
    id: 1,
    date: 'October 2, 2026',
    title: lang === 'Gujarati' ? 'કેબિનેટે રવિ પાકો માટે નવી એમએસપી મંજૂર કરી' : lang === 'Hindi' ? 'कैबिनेट ने रबी फसलों के लिए नए एमएसपी को दी मंजूरी' : 'Cabinet Approves Increased MSP for Rabi Crops',
    category: 'Policy News',
    summary: lang === 'Gujarati' ? 'ખેડૂતોની આવક વધારવા માટે ઘઉં, રાયડો અને ચણાના સરકારી એમએસપી દરોમાં વધારો કરવામાં આવ્યો.' : lang === 'Hindi' ? 'किसानों की आय बढ़ाने के लिए गेहूं, सरसों और चने के सरकारी एमएसपी में बढ़ोतरी की गई।' : 'Minimum Support Price increased for Wheat, Mustard, and Gram to ensure fair returns.'
  },
  {
    id: 2,
    date: 'October 1, 2026',
    title: lang === 'Gujarati' ? 'હવામાન એલર્ટ: મધ્ય ભારતમાં વરસાદની આગાહી' : lang === 'Hindi' ? 'मौसम अलर्ट: मध्य भारत में बारिश का पूर्वानुमान' : 'Weather Alert: IMD Predicts Scattered Rainfall',
    category: 'Weather Advisory',
    summary: lang === 'Gujarati' ? 'ગુજરાત અને એમપીના ખેડૂતોને સોયાબીનની લણણી ૪૮ કલાક માટે પાછી ઠેલવાની સલાહ આપવામાં આવી.' : lang === 'Hindi' ? 'मध्य प्रदेश और गुजरात के किसानों को सोयाबीन कटाई 48 घंटे के लिए स्थगित करने की सलाह।' : 'Farmers advised to delay soybean harvesting by 48 hours due to expected rain.'
  }
];

export const GET_DYNAMIC_RATES = (lang) => [
  {
    id: 1,
    crop: lang === 'Gujarati' ? 'ઘઉં (Wheat)' : lang === 'Hindi' ? 'गेहूँ (Wheat)' : 'Wheat (Gehun)',
    category: 'Cereals',
    state: 'Gujarat',
    district: 'Rajkot',
    mandi: { name: 'Rajkot APMC Mandi', price: 2280, transportCostPerQtl: 80, netPayout: 2200 },
    godown: { name: 'FCI Central Godown Rajkot', price: 2425, transportCostPerQtl: 40, netPayout: 2385, status: 'MSP Procurement Active' },
    merchant: { name: 'Shree Ram Agro Pvt Ltd (Farmgate)', price: 2350, transportCostPerQtl: 0, netPayout: 2350, notes: 'Direct farm pickup' }
  },
  {
    id: 2,
    crop: lang === 'Gujarati' ? 'કપાસ (Cotton)' : lang === 'Hindi' ? 'कपास (Cotton)' : 'Cotton (Kapas)',
    category: 'Cash Crops',
    state: 'Gujarat',
    district: 'Gondal',
    mandi: { name: 'Gondal APMC Mandi', price: 7100, transportCostPerQtl: 120, netPayout: 6980 },
    godown: { name: 'CCI Warehousing Hub Gondal', price: 7020, transportCostPerQtl: 60, netPayout: 6960, status: 'Open' },
    merchant: { name: 'Saurashtra Ginning Mills', price: 7250, transportCostPerQtl: 0, netPayout: 7250, notes: 'Instant payment' }
  }
];

export const INITIAL_HARVEST_OFFERS = [
  {
    id: 1,
    farmerName: "Ramesh Bhai Patel",
    phone: "9876543210",
    isOnboardedByPanchayat: true,
    hasSmartPhone: false,
    panchayatCenter: "Rajkot Gram Panchayat Office",
    crop: "Wheat (Gehun)",
    quantityQtl: 120,
    askingPricePerQtl: 2320,
    district: "Rajkot",
    state: "Gujarat",
    harvestDate: "Harvested Yesterday",
    notes: "A-grade Lokwan Wheat, zero moisture."
  },
  {
    id: 2,
    farmerName: "Sukhwinder Singh",
    phone: "9812345678",
    isOnboardedByPanchayat: false,
    hasSmartPhone: true,
    panchayatCenter: "Khanna Gram Panchayat",
    crop: "Paddy (Dhan)",
    quantityQtl: 250,
    askingPricePerQtl: 2280,
    district: "Ludhiana",
    state: "Punjab",
    harvestDate: "Ready for Pickup",
    notes: "Basmati grade paddy ready at farm gate."
  }
];