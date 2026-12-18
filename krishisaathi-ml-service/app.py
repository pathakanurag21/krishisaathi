from fastapi import FastAPI, File, UploadFile, Form
from fastapi.middleware.cors import CORSMiddleware
import torch
import torch.nn as nn
import torchvision.transforms as transforms
from torchvision import models
from PIL import Image
import io
import os
import numpy as np
import cv2

# Import the Multi-State Mandi Rates, Area Intelligence & KisanMitra Chat Routers
from mandi_service import router as mandi_router
from area_service import router as area_router
from chat_service import router as chat_router

app = FastAPI(title="KrishiSaathi AI Plant Diagnostic, Area, Chat & Mandi Engine")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Register Mandi Rates, Area Advisory & KisanMitra Chat API endpoints
app.include_router(mandi_router)
app.include_router(area_router)
app.include_router(chat_router)

# Set device
device = torch.device("cuda" if torch.cuda.is_available() else "cpu")

# Load Class Names
class_names = []
if os.path.exists('class_names.txt'):
    with open('class_names.txt', 'r') as f:
        class_names = [line.strip() for line in f.readlines()]

num_classes = len(class_names) if class_names else 16

# Load High-Accuracy ResNet-50 Model Architecture
model = models.resnet50()
num_ftrs = model.fc.in_features
model.fc = nn.Sequential(
    nn.Dropout(0.4),
    nn.Linear(num_ftrs, num_classes)
)

if os.path.exists('crop_disease_model.pth'):
    try:
        model.load_state_dict(torch.load('crop_disease_model.pth', map_location=device))
        print("✅ High-Accuracy ResNet-50 PyTorch model successfully loaded!")
    except Exception as err:
        print(f"⚠️ Architecture mismatch error loading weights: {err}")
else:
    print("⚠️ Warning: 'crop_disease_model.pth' not found. Running in fallback mode.")

model = model.to(device)
model.eval()

# Image Preprocessing Transform
transform = transforms.Compose([
    transforms.Resize((224, 224)),
    transforms.ToTensor(),
    transforms.Normalize(mean=[0.485, 0.456, 0.406], std=[0.229, 0.224, 0.225]),
])

# STRICT OpenCV Green/Foliage Spectrum Filter
def is_plant_leaf(img_pil):
    try:
        img_np = np.array(img_pil)
        hsv = cv2.cvtColor(img_np, cv2.COLOR_RGB2HSV)
        
        # STRICT GREEN/YELLOW LEAF RANGE
        lower_foliage = np.array([25, 40, 40])
        upper_foliage = np.array([85, 255, 255])
        
        mask = cv2.inRange(hsv, lower_foliage, upper_foliage)
        plant_pixel_ratio = np.sum(mask > 0) / (img_np.shape[0] * img_np.shape[1])
        
        print(f"DEBUG CV Check -> Leaf Coverage: {plant_pixel_ratio * 100:.2f}%")
        
        # Must have at least 12% plant/foliage pixels in the image
        return plant_pixel_ratio >= 0.12
    except Exception as e:
        print("CV Filter exception:", e)
        return False


# Dynamic Disease Advisory Database
DISEASE_KNOWLEDGE_BASE = {
    "Bacterial_spot": {
        "Hindi": {
            "symptoms": ["पत्तियों पर छोटे काले धब्बे बनना", "फल और पत्तियों का पीला पड़ना"],
            "treatment": "तांबा युक्त फफूंदनाशी (Copper Oxychloride @ 2.5g/L) का छिड़काव करें।"
        },
        "Gujarati": {
            "symptoms": ["પાંદડા પર નાના કાળા ડાઘ પડવા", "ફળ અને પાંદડા પીળા પડી જવા"],
            "treatment": "કોપર ઓક્સીક્લોરાઇડ (૨.૫ ગ્રામ/લીટર) નું છંટકાવ કરો."
        },
        "English": {
            "symptoms": ["Small dark water-soaked spots on leaves", "Yellowing around leaf lesions"],
            "treatment": "Spray Copper Oxychloride 50% WP @ 2.5g per liter of water."
        }
    },
    "Early_blight": {
        "Hindi": {
            "symptoms": ["पत्तियों पर गोल भूरे धब्बे बनना", "निचली पत्तियों का समय से पहले सूखना"],
            "treatment": "मैनकोज़ेब 75% WP (Mancozeb @ 2g/L) का छिड़काव करें।"
        },
        "Gujarati": {
            "symptoms": ["પાંદડા પર ગોળ બદામી ડાઘ પડવા", "નીચલા પાંદડા સુકાઈ જવા"],
            "treatment": "મેન્કોઝેબ ૭૫% ડબલ્યુપી (૨ ગ્રામ/લીટર) નો છંટકાવ કરો."
        },
        "English": {
            "symptoms": ["Concentric ring spots (bullseye pattern) on older leaves", "Premature leaf drop"],
            "treatment": "Foliar application of Mancozeb 75% WP @ 2g/L or Chlorothalonil."
        }
    },
    "Late_blight": {
        "Hindi": {
            "symptoms": ["पत्तियों पर गहरे पानी वाले धब्बे बनना", "सफेद फफूंद का दिखना"],
            "treatment": "मेटालेक्सिल + मैनकोज़ेब (2g/L) का तुरंत छिड़काव करें।"
        },
        "Gujarati": {
            "symptoms": ["પાંદડા પર ઘેરા પાણીવાળા ડાઘ", "સફેદ ફૂગ દેખાવી"],
            "treatment": "મેટાલેક્સિલ + મેન્કોઝેબ (૨ ગ્રામ/લીટર) નો છંટકાવ કરો."
        },
        "English": {
            "symptoms": ["Dark water-soaked lesions on leaf tips and stems", "White fungal growth under moist conditions"],
            "treatment": "Apply Metalaxyl 8% + Mancozeb 64% WP @ 2g/L water."
        }
    },
    "Yellow_Rust": {
        "Hindi": {
            "symptoms": ["पत्तियों पर पीली धारियां बनना", "समय से पहले पत्तियों का सूखना"],
            "treatment": "प्रोपिकोनाज़ोल 25% EC का 1 मिली प्रति लीटर पानी में मिलाकर छिड़काव करें।"
        },
        "Gujarati": {
            "symptoms": ["પાંદડા પર પીળી પટ્ટીઓ દેખાવી", "સમય પહેલા પાંદડા સુકાઈ જવા"],
            "treatment": "પ્રોપિકોનાઝોલ ૨૫% ઈસી દવા ૧ મિલી પ્રતિ લીટર પાણીમાં ભેળવીને છંટકાવ કરો."
        },
        "English": {
            "symptoms": ["Yellow linear pustules along leaf veins", "Drying of leaf tips"],
            "treatment": "Foliar spray of Propiconazole 25% EC @ 1 ml/L water."
        }
    },
    "healthy": {
        "Hindi": {
            "symptoms": ["पत्तियां हरी और स्वस्थ हैं", "कोई बीमारी के लक्षण नहीं पाए गए"],
            "treatment": "फसल स्वस्थ है। नियमित सिंचाई और संतुलित खाद (NPK) का प्रयोग जारी रखें।"
        },
        "Gujarati": {
            "symptoms": ["પાંદડા લીલા અને તંદુરસ્ત છે", "કોઈ રોગના લક્ષણો મળ્યા નથી"],
            "treatment": "પાક તંદુરસ્ત છે. નિયમિત સિંચાઈ અને ખાતર ચાલુ રાખો."
        },
        "English": {
            "symptoms": ["Clean leaf surface without lesions", "Normal green foliage"],
            "treatment": "Crop is healthy! Maintain regular irrigation and balanced NPK fertilizer schedule."
        }
    }
}

def get_disease_advice(disease_key, lang_key):
    for key, data in DISEASE_KNOWLEDGE_BASE.items():
        if key.lower().replace('_', ' ') in disease_key.lower().replace('_', ' '):
            return data.get(lang_key, data["English"])
    
    defaults = {
        "Hindi": {
            "symptoms": [f"पत्तियों पर {disease_key.replace('_', ' ')} के लक्षण", "रंगत में बदलाव"],
            "treatment": "प्रभावित पत्तियों को हटा दें और नीम के तेल (5ml/L) या जैविक कवकनाशी का छिड़काव करें।"
        },
        "Gujarati": {
            "symptoms": [f"પાંદડા પર {disease_key.replace('_', ' ')} ના લક્ષણો", "રંગમાં ફેરફાર"],
            "treatment": "લીમડાના તેલ (૫ મિલી/લીટર) અથવા યોગ્ય ફૂગનાશકનો છંટકાવ કરો."
        },
        "English": {
            "symptoms": [f"Visible symptoms of {disease_key.replace('_', ' ')} on foliage", "Leaf surface discoloration"],
            "treatment": "Isolate affected parts and spray Neem Oil (5ml/L) or broad-spectrum fungicide."
        }
    }
    return defaults.get(lang_key, defaults["English"])


@app.get("/")
def health_check():
    return {
        "status": "online",
        "service": "KrishiSaathi ML, Area, Chat & Mandi Engine",
        "endpoints": [
            "/predict",
            "/api/mandi-rates",
            "/api/detect-location",
            "/api/area-advisory",
            "/api/kisan-chat"
        ]
    }


@app.post("/predict")
async def predict_crop_health(image: UploadFile = File(...), language: str = Form("English")):
    try:
        contents = await image.read()
        img = Image.open(io.BytesIO(contents)).convert("RGB")

        # 1. Quality & Resolution Check
        width, height = img.size
        if width < 50 or height < 50:
            return {
                "success": False,
                "isCropImage": False,
                "message": "Image resolution too low. Please upload a clear photo of the crop leaf."
            }

        # 2. STRICT NON-CROP LEAF PRE-FILTER
        if not is_plant_leaf(img):
            print("❌ Image REJECTED by OpenCV Leaf Filter!")
            return {
                "success": False,
                "isCropImage": False,
                "message": "Invalid Image! No valid plant/crop leaf detected. Please upload a clear leaf photo."
            }

        # 3. Model Inference
        img_tensor = transform(img).unsqueeze(0).to(device)

        with torch.no_grad():
            outputs = model(img_tensor)
            probabilities = torch.nn.functional.softmax(outputs[0], dim=0)
            confidence, predicted_idx = torch.max(probabilities, 0)

        raw_confidence = float(confidence)
        std_dev = float(torch.std(probabilities))

        print(f"DEBUG ML Output -> Top Class Index: {predicted_idx.item()}, Raw Conf: {raw_confidence:.4f}, StdDev: {std_dev:.4f}")

        # 4. Softmax Confidence Boundary
        if raw_confidence < 0.45 or std_dev < 0.02:
            return {
                "success": False,
                "isCropImage": False,
                "message": "Low diagnostic confidence! Unclear image or unknown plant disease pattern."
            }

        conf_percentage = f"{raw_confidence * 100:.1f}%"
        raw_class = class_names[predicted_idx.item()] if class_names else "Tomato___healthy"

        # Multi-delimiter class string parsing
        if '___' in raw_class:
            parts = raw_class.split('___')
            crop_name = parts[0].replace('_', ' ').strip()
            raw_disease = parts[1].replace('_', ' ').strip()
        elif '__' in raw_class:
            parts = raw_class.split('__')
            crop_name = parts[0].replace('_', ' ').strip()
            raw_disease = parts[1].replace('_', ' ').strip()
        else:
            words = raw_class.split('_')
            crop_name = words[0]
            raw_disease = " ".join(words[1:]) if len(words) > 1 else "healthy"

        disease_display_name = raw_disease.title()

        lang_key = language if language in ["Hindi", "Gujarati", "English"] else "English"
        advisory = get_disease_advice(raw_disease, lang_key)

        return {
            "success": True,
            "isCropImage": True,
            "cropName": crop_name,
            "diseaseDetected": disease_display_name,
            "confidence": conf_percentage,
            "symptoms": advisory["symptoms"],
            "treatment": advisory["treatment"]
        }

    except Exception as e:
        print("Prediction Error:", str(e))
        return {"success": False, "message": "Failed to process image."}


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)