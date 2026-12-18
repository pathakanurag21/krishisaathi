from fastapi import APIRouter
from pydantic import BaseModel
from typing import Optional
from mandi_service import FALLBACK_MANDI_DATA
from area_service import REGIONAL_ADVISORY_DB, DEFAULT_ADVISORY

router = APIRouter()

class ChatRequest(BaseModel):
    message: str
    district: Optional[str] = "Gorakhpur"
    state: Optional[str] = "Uttar Pradesh"
    role: Optional[str] = "farmer"
    language: Optional[str] = "Hindi"

@router.post("/api/kisan-chat")
def kisan_mitra_reply(req: ChatRequest):
    raw_q = (req.message or "").strip()
    q = raw_q.lower()
    district = req.district or "Gorakhpur"
    state = req.state or "Uttar Pradesh"
    lang = req.language or "Hindi"

    region_info = DEFAULT_ADVISORY
    for key in REGIONAL_ADVISORY_DB:
        if key.lower() in district.lower():
            region_info = REGIONAL_ADVISORY_DB[key]
            break

    local_rates = [r for r in FALLBACK_MANDI_DATA if district.lower() in r["district"].lower()]
    if not local_rates:
        local_rates = [r for r in FALLBACK_MANDI_DATA if state.lower() in r["state"].lower()]

    # 1. Weather / Mausam Queries
    if any(w in q for w in ["mausam", "weather", "barish", "rain", "garmi", "thand", "temperature", "humidity", "मौसम", "बारिश", "ठंड", "गर्मी"]):
        reply = (
            f"🌤️ **{district} ({state}) मौसम व क्षेत्रीय स्थिति:**\n"
            f"• एग्रो-ज़ोन: {region_info['agro_zone']}\n"
            f"• जोखिम स्तर: **{region_info['risk_level']}**\n"
            f"• सलाह: {region_info['active_alert']}\n"
            f"• सुझाव: {region_info['preventive_action']}"
        )

    # 2. Mandi Price / Bhav Queries (including "batao bhav", "bhav", "rate", etc.)
    elif any(w in q for w in ["bhav", "rate", "price", "mandi", "dam", "daam", "rates", "भाव", "मंडी", "दाम"]):
        if local_rates:
            rate_lines = [f"• {r['commodity']} ({r['market']}): ₹{r['modal_price']}/Qtl" for r in local_rates[:5]]
            reply = (
                f"📊 **{district} की मंडी दरें:**\n"
                + "\n".join(rate_lines)
                + "\n\n💡 अधिक तुलना के लिए **Compare Rates** या **Crop Directory** टैब देखें।"
            )
        else:
            reply = f"📍 {district} के लिए ताज़ा दरें **Compare Rates** और **Crop Directory** टैब में उपलब्ध हैं।"

    # 3. Crop Sowing / Planting Calendar ("aalo kab ugate hai", "gehun kab bote hai", etc.)
    elif any(w in q for w in ["kab ugate", "kab lagate", "kab bote", "kab boye", "sowing", "plant", "ugate", "lagate", "bote", "कब उगाते", "कब लगाते", "कब बोते", "बुवाई"]):
        if any(c in q for c in ["aalo", "aloo", "potato", "आलू"]):
            reply = (
                f"🥔 **आलू (Potato) बुवाई की जानकारी ({district} / उत्तर भारत):**\n"
                f"• **मुख्य समय:** अक्टूबर के दूसरे पखवाड़े से नवंबर के मध्य तक (अगेती बुवाई सितंबर अंत - अक्टूबर शुरुआत में की जाती है)।\n"
                f"• **बीज दर:** लगभग 25–30 क्विंटल स्वस्थ कंद प्रति हेक्टेयर।\n"
                f"• **सलाह:** बुवाई से पहले बीज उपचार और खेत में जल निकासी का ध्यान रखें।"
            )
        elif any(c in q for c in ["gehun", "gehu", "wheat", "गेहूं", "गेहूँ"]):
            reply = (
                f"🌾 **गेहूं (Wheat) बुवाई की जानकारी:**\n"
                f"• **समय बुवाई:** नवंबर का महीना सबसे उपयुक्त माना जाता है (पछेती बुवाई दिसंबर के मध्य तक की जा सकती है)।\n"
                f"• **बीज दर:** लगभग 100–125 किग्रा प्रति हेक्टेयर।\n"
                f"• **पहली सिंचाई:** बुवाई के लगभग 21 दिन बाद (CRI अवस्था पर) करना लाभकारी होता है।"
            )
        elif any(c in q for c in ["dhan", "paddy", "chawal", "rice", "धान"]):
            reply = (
                f"🌱 **धान (Paddy) रोपाई व बुवाई:**\n"
                f"• **नर्सरी व रोपाई:** खरीफ सीजन में जून से जुलाई के बीच रोपाई की जाती है।\n"
                f"• **सलाह:** स्वस्थ पौध और संतुलित पोषण से कल्ले अच्छे बनते हैं।"
            )
        else:
            reply = (
                f"🌱 **प्रमुख फसलों का बुवाई समय:**\n"
                f"• **आलू:** अक्टूबर – नवंबर\n"
                f"• **गेहूं:** नवंबर – दिसंबर की शुरुआत\n"
                f"• **धान:** जून – जुलाई\n"
                f"किसी खास फसल का नाम लिखें (जैसे: *'aalo kab ugate hai'* या *'gehun ki kheti'*), मैं पूरी जानकारी दूंगा।"
            )

    # 4. Crop Disease / Pest / Spray Queries
    elif any(w in q for w in ["disease", "blight", "spot", "rust", "leaf", "rog", "bimari", "keet", "keeda", "रोग", "बीमारी", "पत्ती", "झुलसा", "दवा", "स्प्रे", "spray"]):
        reply = (
            f"🌿 **फसल रोग व बचाव ({district}):**\n"
            f"• {region_info['active_alert']}\n"
            f"• **उपचार/बचाव:** {region_info['preventive_action']}\n"
            f"• पत्ती की फोटो से रोग पहचानने के लिए **Crop AI Health** टैब का उपयोग करें।"
        )

    # 5. Fertilizer / Soil / Irrigation Queries
    elif any(w in q for w in ["khad", "fertilizer", "urea", "dap", "npk", "sinchai", "pani", "खाद", "यूरिया", "सिंचाई", "पानी"]):
        reply = (
            "🧪 **खाद व सिंचाई सामान्य मार्गदर्शन:**\n"
            "• खाद और उर्वरक की मात्रा हमेशा फसल की अवस्था और मिट्टी जांच के अनुसार रखें।\n"
            "• सुबह या शाम के समय सिंचाई करना अधिक प्रभावी रहता है और पानी की बचत होती है।"
        )

    # 6. Govt Schemes
    elif any(w in q for w in ["scheme", "yojana", "pm kisan", "subsidy", "bima", "योजना", "सब्सिडी", "बीमा"]):
        reply = (
            "🏛️ **प्रमुख सरकारी योजनाएं:**\n"
            "• **PM-KISAN:** पात्र किसानों को वार्षिक आर्थिक सहायता।\n"
            "• **PMFBY (फसल बीमा):** मौसम या रोग से फसल नुकसान पर सुरक्षा।\n"
            "पूरी सूची के लिए **Govt Schemes** टैब देखें।"
        )

    # 7. Helpful General Farming Fallback (Never gives a dead-end "main madad ke liye taiyar hoon" loop!)
    else:
        reply = (
            f"🌾 **KisanMitra ({district}):** आपने पूछा *\"{raw_q}\"*।\n"
            f"मैं इन विषयों पर तुरंत मदद कर सकता हूँ:\n"
            f"• **मौसम और रोग जोखिम** (*'aaj mausam kaisa hai'*)\n"
            f"• **मंडी भाव** (*'batao bhav'* या *'aaj ka mandi bhav'*)\n"
            f"• **फसल बुवाई समय** (*'aalo kab ugate hai'* या *'gehun kab bote hai'*)\n"
            f"• **खाद, सिंचाई और सरकारी योजनाएं**"
        )

    return {
        "status": "success",
        "reply": reply,
        "context_used": {
            "district": district,
            "risk_level": region_info["risk_level"]
        }
    }