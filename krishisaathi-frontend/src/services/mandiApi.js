// Government Open Data Portal API (Agmarknet)
const GOVT_API_KEY = '579b464db66ec23bdd000001cdd3946f44ce4342427621a02f37094d'; // Sample Open API Key
const BASE_URL = 'https://api.data.gov.in/resource/9ef7425e-0884-42e0-a350-3e10811e7d0e';

export const fetchLiveMandiRates = async (state = '', district = '', commodity = '') => {
  try {
    let url = `${BASE_URL}?api-key=${GOVT_API_KEY}&format=json&limit=20`;

    if (state) url += `&filters[state]=${encodeURIComponent(state)}`;
    if (district) url += `&filters[district]=${encodeURIComponent(district)}`;
    if (commodity) url += `&filters[commodity]=${encodeURIComponent(commodity)}`;

    const response = await fetch(url);
    if (!response.ok) throw new Error("Govt API response failed");

    const data = await response.json();
    
    if (data.records && data.records.length > 0) {
      return data.records.map((item, index) => ({
        id: index + 1,
        state: item.state,
        district: item.district,
        mandi: item.market,
        crop: item.commodity,
        variety: item.variety,
        minPrice: Number(item.min_price),
        maxPrice: Number(item.max_price),
        modalPrice: Number(item.modal_price), // Average Mandi Price
        arrivalDate: item.arrival_date
      }));
    }
    
    return null; // Fallback to mock if empty
  } catch (error) {
    console.warn("Live Govt API limit reached or offline, switching to fallback dynamic data.", error);
    return null;
  }
};

// Browser GPS Location Service
export const getUserLocationDistrict = () => {
  return new Promise((resolve, reject) => {
    if (!navigator.geolocation) {
      reject("Geolocation not supported by browser");
      return;
    }

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        try {
          const { latitude, longitude } = position.coords;
          // Reverse Geocoding using OpenStreetMap Nominatim
          const geoRes = await fetch(
            `https://nominatim.openstreetmap.org/reverse?lat=${latitude}&lon=${longitude}&format=json`
          );
          const geoData = await geoRes.json();
          
          const district = geoData.address.state_district || geoData.address.county || geoData.address.city || 'Rajkot';
          const state = geoData.address.state || 'Gujarat';

          resolve({ district, state, latitude, longitude });
        } catch (err) {
          resolve({ district: 'Rajkot', state: 'Gujarat' });
        }
      },
      (error) => {
        reject(error.message);
      }
    );
  });
};