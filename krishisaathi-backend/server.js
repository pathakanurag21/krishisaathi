const express = require('express');
const cors = require('cors');
const multer = require('multer');
const { Resend } = require('resend');
const axios = require('axios');
const FormData = require('form-data');
const { GoogleGenerativeAI } = require('@google/generative-ai');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 5000;

// Enable CORS for React frontend
app.use(cors());
app.use(express.json());

// Configure Multer for file upload
const upload = multer({ storage: multer.memoryStorage() });

// In-Memory OTP Store
const otpStore = new Map();

// Resend Automated Email Setup
const resend = new Resend(process.env.RESEND_API_KEY);

// Google Gemini AI Setup (Used for Chatbot)
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || '');

// ==========================================
// 1. HEALTH CHECK ENDPOINT
// ==========================================
app.get('/', (req, res) => {
  res.send('KrishiSaathi Backend API is running!');
});

// ==========================================
// 2. CROP AI DIAGNOSTIC ENDPOINT (Forwards to Python ML Service on Port 8000)
// ==========================================
app.post('/api/crop-health', upload.single('image'), async (req, res) => {
  const language = req.body.language || 'English';

  if (!req.file) {
    return res.status(400).json({ success: false, message: 'Image file is required.' });
  }

  try {
    // Send upload file directly to local Python ML FastAPI microservice
    const formData = new FormData();
    formData.append('image', req.file.buffer, { filename: req.file.originalname });
    formData.append('language', language);

    const mlResponse = await axios.post('http://localhost:8000/predict', formData, {
      headers: formData.getHeaders()
    });

    // Check if image was rejected as non-crop/low confidence by Python PyTorch Engine
    if (!mlResponse.data.isCropImage) {
      return res.status(422).json({
        success: false,
        isCropImage: false,
        message: mlResponse.data.message || 'Invalid image! Please upload a clear photo of a crop leaf.'
      });
    }

    return res.status(200).json(mlResponse.data);

  } catch (err) {
    console.error("Python ML Engine Connection Error:", err.message);
    return res.status(500).json({ 
      success: false, 
      message: 'Custom ML microservice offline. Please ensure Python FastAPI (app.py) is running on port 8000.' 
    });
  }
});

// ==========================================
// 3. KISAN SHIELD FRAUD CHECK ENDPOINT
// ==========================================
app.post('/api/check-scam', (req, res) => {
  const { queryText, language } = req.body;
  const text = (queryText || '').toLowerCase();
  
  const isSuspicious = text.includes('fee') || text.includes('pay') || text.includes('upi') || text.includes('money') || text.includes('રૂપિયા') || text.includes('रुपये');

  const response = {
    isScam: isSuspicious,
    riskScore: isSuspicious ? 'HIGH RISK' : 'LOW RISK',
    scamType: isSuspicious 
      ? (language === 'Gujarati' ? 'નકલી સબસિડી / એડવાન્સ ફી છેતરપિંડી' : language === 'Hindi' ? 'नकली सब्सिडी एवं अग्रिम शुल्क फ्रॉड' : 'Fake Subsidy & Upfront Fee Fraud')
      : 'Legitimate Informational Inquiry',
    warningReason: isSuspicious 
      ? (language === 'Gujarati' 
          ? 'સરકારી યોજનાઓ ક્યારેય ખેડૂતો પાસે સબસિડી કે સોલર પંપ માટે પર્સનલ યુપીઆઈ આઈડી પર એડવાન્સ ફી માંગતી નથી.'
          : language === 'Hindi'
          ? 'सरकारी योजनाएं कभी भी किसानों से व्यक्तिगत यूपीआई खातों पर प्रोसेसिंग शुल्क या अग्रिम राशि नहीं मांगती हैं।'
          : 'Government agricultural schemes NEVER demand processing fees transferred to personal UPI accounts or individual phone numbers.')
      : 'No obvious fraud patterns detected in this scheme inquiry.',
    recommendedAction: isSuspicious
      ? (language === 'Gujarati'
          ? 'કોઈપણ રકમ ચૂકવશો નહીં. આ કૉલ કરનારને રાષ્ટ્રીય સાયબર હેલ્પલાઈન (1930) પર રિપોર્ટ કરો.'
          : language === 'Hindi'
          ? 'किसी भी खाते में पैसे न भेजें। साइबर क्राइम हेल्पलाइन 1930 पर तुरंत शिकायत दर्ज कराएं।'
          : 'Do NOT transfer any money. Report the phone number or link to the National Cyber Crime Helpline (1930) or your local Krishi Vigyan Kendra.')
      : 'Proceed with standard official verification via your Gram Panchayat.'
  };

  return res.status(200).json(response);
});

// ==========================================
// 4. FULLY AUTOMATED SEND OTP API
// ==========================================
app.post('/api/auth/send-otp', async (req, res) => {
  const { recipient, type } = req.body;

  if (!recipient) {
    return res.status(400).json({ success: false, message: 'Recipient is required' });
  }

  const generatedOtp = Math.floor(100000 + Math.random() * 900000).toString();
  const expiresAt = Date.now() + 5 * 60 * 1000; // 5 Mins

  otpStore.set(recipient, { otp: generatedOtp, expiresAt });

  try {
    if (type === 'email') {
      await resend.emails.send({
        from: 'KrishiSaathi <onboarding@resend.dev>',
        to: recipient,
        subject: '🔐 Your KrishiSaathi Security Verification Code',
        html: `
          <div style="font-family: Arial, sans-serif; padding: 20px; background-color: #f4fbf7; border-radius: 10px;">
            <h2 style="color: #047857;">KrishiSaathi National Portal</h2>
            <p>Your one-time authentication code for portal access is:</p>
            <h1 style="color: #059669; font-size: 32px; letter-spacing: 5px;">${generatedOtp}</h1>
            <p style="color: #6b7280; font-size: 12px;">This code will expire in 5 minutes. Do not share this OTP with anyone.</p>
          </div>
        `
      });

      console.log(`[AUTOMATED EMAIL DISPATCHED] OTP sent to ${recipient}`);
      return res.json({ success: true, message: `OTP sent successfully to ${recipient}` });

    } else if (type === 'phone') {
      console.log(`[SMS GATEWAY DISPATCH] Sending OTP ${generatedOtp} to +91${recipient}`);

      if (process.env.FAST2SMS_API_KEY) {
        try {
          await axios.post('https://www.fast2sms.com/dev/bulkV2', {
            variables_values: generatedOtp,
            route: 'otp',
            numbers: recipient
          }, {
            headers: { 'authorization': process.env.FAST2SMS_API_KEY }
          });
          console.log(`[FAST2SMS SUCCESS] Real SMS dispatched to +91${recipient}`);
        } catch (smsErr) {
          console.error("Fast2SMS Gateway Notice:", smsErr.response?.data || smsErr.message);
        }
      }

      return res.json({ 
        success: true, 
        message: `SMS OTP dispatched to +91 ${recipient}`,
        devOtp: process.env.NODE_ENV !== 'production' ? generatedOtp : undefined
      });
    }
  } catch (error) {
    console.error("OTP Automated Transmission Error:", error);
    return res.status(500).json({ success: false, message: 'Failed to deliver OTP.' });
  }
});

// ==========================================
// 5. VERIFY OTP API
// ==========================================
app.post('/api/auth/verify-otp', (req, res) => {
  const { recipient, otp } = req.body;

  const record = otpStore.get(recipient);

  if (!record) {
    return res.status(400).json({ success: false, message: 'OTP expired or not requested.' });
  }

  if (Date.now() > record.expiresAt) {
    otpStore.delete(recipient);
    return res.status(400).json({ success: false, message: 'OTP has expired. Please request a new code.' });
  }

  if (record.otp !== otp.trim()) {
    return res.status(400).json({ success: false, message: 'Invalid OTP code entered.' });
  }

  otpStore.delete(recipient);
  return res.json({ success: true, message: 'Authentication successful!' });
});

// ==========================================
// 6. KISAN MITRA AI CHATBOT ENDPOINT
// ==========================================
app.post('/api/ai-chat', async (req, res) => {
  const { message, language } = req.body;

  if (!message) {
    return res.status(400).json({ success: false, message: 'Message query is required' });
  }

  try {
    if (process.env.GEMINI_API_KEY && process.env.GEMINI_API_KEY !== 'your_gemini_api_key_here') {
      const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });
      
      const systemPrompt = `You are "Kisan Mitra", an expert Indian agricultural AI advisor for the KrishiSaathi portal. 
      Provide clear, practical, empathetic, and actionable advice to Indian farmers regarding crops, pest control, weather advisories, organic farming, fertilizers, government schemes, and market pricing.
      Respond concisely in ${language || 'Hindi'} language using simple farmer-friendly terms. User query: ${message}`;

      const result = await model.generateContent(systemPrompt);
      const responseText = result.response.text();

      return res.json({ success: true, reply: responseText });
    } else {
      const fallbackReply = language === 'Gujarati'
        ? 'તમારા પાકની યોગ્ય જાળવણી માટે સમયાંતરે સિંચાઈ અને ખાતરનું ધ્યાન રાખવું. વધુ માહિતી માટે તમારા નજીકના કૃષિ વિજ્ઞાન કેન્દ્ર (KVK) નો સંપર્ક કરો.'
        : language === 'Hindi'
        ? 'फसल की सही देखरेख के लिए समय पर सिंचाई और संतुलित उर्वरक (NPK) का प्रयोग करें। किसी भी बीमारी के लक्षण दिखने पर नीम के तेल या उपयुक्त कीटनाशक का छिड़काव करें।'
        : 'For optimal yield, ensure timely irrigation and balanced fertilizer application. Consult your local Krishi Vigyan Kendra (KVK) for soil testing.';

      return res.json({ success: true, reply: fallbackReply });
    }
  } catch (err) {
    console.error("Gemini AI Chat Error:", err.message);
    return res.status(500).json({ success: false, message: 'AI Chatbot service error.' });
  }
});

// ==========================================
// START SERVER (ALWAYS AT THE BOTTOM)
// ==========================================
app.listen(PORT, () => {
  console.log(`🚀 KrishiSaathi Automated Server active at http://localhost:${PORT}`);
});