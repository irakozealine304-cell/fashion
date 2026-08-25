export interface RwandaLocation {
  province: string;
  district: string;
  sector?: string;
  neighborhood?: string;
  formattedAddress: string;
  latitude?: number;
  longitude?: number;
  deliveryEta: string;
  deliveryFeeRwf: number;
}

export interface RwandaDistrictData {
  province: string;
  district: string;
  sectors: string[];
  approxLat: number;
  approxLng: number;
  deliveryFeeRwf: number;
  deliveryEta: string;
}

export const RWANDA_DISTRICTS: RwandaDistrictData[] = [
  // Kigali City
  {
    province: 'Kigali City',
    district: 'Gasabo',
    sectors: ['Kimironko', 'Remera', 'Kacyiru', 'Gisozi', 'Nyarutarama', 'Kagugu', 'Kimihurura', 'Bumbogo', 'Gatsata', 'Jali', 'Gikomero', 'Jabana', 'Kinyinya', 'Ndera', 'Nduba', 'Rusororo', 'Rutunga'],
    approxLat: -1.9056,
    approxLng: 30.1000,
    deliveryFeeRwf: 2000,
    deliveryEta: '1-2 Hours (Express)'
  },
  {
    province: 'Kigali City',
    district: 'Nyarugenge',
    sectors: ['Kiyovu', 'Nyamirambo', 'Muhima', 'Gitega', 'Kimisagara', 'Nyakabanda', 'Rwezamenyo', 'Mageragere', 'Kanyinya', 'Kigali'],
    approxLat: -1.9536,
    approxLng: 30.0588,
    deliveryFeeRwf: 2000,
    deliveryEta: '1-2 Hours (Express)'
  },
  {
    province: 'Kigali City',
    district: 'Kicukiro',
    sectors: ['Kicukiro', 'Niboye', 'Gikondo', 'Kanombe', 'Kagarama', 'Nyarugunga', 'Gatenga', 'Gahanga', 'Masaka'],
    approxLat: -1.9706,
    approxLng: 30.1044,
    deliveryFeeRwf: 2000,
    deliveryEta: '1-2 Hours (Express)'
  },

  // Northern Province
  {
    province: 'Northern Province',
    district: 'Musanze',
    sectors: ['Muhoza', 'Cyuve', 'Kimonyi', 'Musanze', 'Nyange', 'Kinigi'],
    approxLat: -1.4998,
    approxLng: 29.6340,
    deliveryFeeRwf: 4500,
    deliveryEta: 'Same Day / 24 Hours'
  },
  {
    province: 'Northern Province',
    district: 'Gicumbi',
    sectors: ['Byumba', 'Kageyo', 'Miyove', 'Nyankenke'],
    approxLat: -1.5767,
    approxLng: 30.0675,
    deliveryFeeRwf: 4500,
    deliveryEta: 'Same Day / 24 Hours'
  },
  {
    province: 'Northern Province',
    district: 'Rulindo',
    sectors: ['Bushoki', 'Base', 'Tare', 'Shyorongi'],
    approxLat: -1.7333,
    approxLng: 29.9833,
    deliveryFeeRwf: 4000,
    deliveryEta: 'Same Day / 24 Hours'
  },
  {
    province: 'Northern Province',
    district: 'Burera',
    sectors: ['Gahunga', 'Nemba', 'Rugarama'],
    approxLat: -1.4500,
    approxLng: 29.8167,
    deliveryFeeRwf: 5000,
    deliveryEta: '24-48 Hours'
  },
  {
    province: 'Northern Province',
    district: 'Gakenke',
    sectors: ['Gakenke', 'Nemba', 'Ruli'],
    approxLat: -1.7000,
    approxLng: 29.7833,
    deliveryFeeRwf: 4500,
    deliveryEta: '24-48 Hours'
  },

  // Western Province
  {
    province: 'Western Province',
    district: 'Rubavu',
    sectors: ['Gisenyi', 'Rubavu', 'Nyamyumba', 'Kanama', 'Rugerero'],
    approxLat: -1.6764,
    approxLng: 29.2639,
    deliveryFeeRwf: 5000,
    deliveryEta: 'Same Day / 24 Hours'
  },
  {
    province: 'Western Province',
    district: 'Rusizi',
    sectors: ['Kamembe', 'Gihundwe', 'Mururu', 'Bugarama'],
    approxLat: -2.4833,
    approxLng: 28.9000,
    deliveryFeeRwf: 6000,
    deliveryEta: '24-48 Hours'
  },
  {
    province: 'Western Province',
    district: 'Karongi',
    sectors: ['Bwishyura', 'Rubengera', 'Gishyita'],
    approxLat: -2.1556,
    approxLng: 29.3528,
    deliveryFeeRwf: 5000,
    deliveryEta: '24-48 Hours'
  },
  {
    province: 'Western Province',
    district: 'Muhanga',
    sectors: ['Nyamabuye', 'Cyeza', 'Kabacuzi', 'Shyogwe'],
    approxLat: -2.0833,
    approxLng: 29.7500,
    deliveryFeeRwf: 3500,
    deliveryEta: 'Same Day (3-5 Hours)'
  },

  // Southern Province
  {
    province: 'Southern Province',
    district: 'Huye',
    sectors: ['Ngoma', 'Tumba', 'Mukura', 'Mbazi', 'Huye'],
    approxLat: -2.6000,
    approxLng: 29.7333,
    deliveryFeeRwf: 4500,
    deliveryEta: 'Same Day / 24 Hours'
  },
  {
    province: 'Southern Province',
    district: 'Nyanza',
    sectors: ['Busasamana', 'Mukingo', 'Kibirizi'],
    approxLat: -2.3500,
    approxLng: 29.7500,
    deliveryFeeRwf: 4000,
    deliveryEta: 'Same Day / 24 Hours'
  },
  {
    province: 'Southern Province',
    district: 'Ruhango',
    sectors: ['Ruhango', 'Byimana', 'Kinihira'],
    approxLat: -2.2167,
    approxLng: 29.7833,
    deliveryFeeRwf: 4000,
    deliveryEta: 'Same Day / 24 Hours'
  },
  {
    province: 'Southern Province',
    district: 'Kamonyi',
    sectors: ['Gacurabwenge', 'Runda', 'Rukoma'],
    approxLat: -1.9833,
    approxLng: 29.9167,
    deliveryFeeRwf: 3000,
    deliveryEta: 'Same Day (2-4 Hours)'
  },

  // Eastern Province
  {
    province: 'Eastern Province',
    district: 'Rwamagana',
    sectors: ['Kigabiro', 'Muhazi', 'Gishari', 'Karenge'],
    approxLat: -1.9486,
    approxLng: 30.4347,
    deliveryFeeRwf: 3500,
    deliveryEta: 'Same Day (2-4 Hours)'
  },
  {
    province: 'Eastern Province',
    district: 'Bugesera',
    sectors: ['Nyamata', 'Rilima', 'Mayange', 'Gashora'],
    approxLat: -2.1481,
    approxLng: 30.0894,
    deliveryFeeRwf: 3500,
    deliveryEta: 'Same Day (2-4 Hours)'
  },
  {
    province: 'Eastern Province',
    district: 'Kayonza',
    sectors: ['Mukarange', 'Ruramira', 'Kabare'],
    approxLat: -1.9292,
    approxLng: 30.6558,
    deliveryFeeRwf: 4500,
    deliveryEta: 'Same Day / 24 Hours'
  },
  {
    province: 'Eastern Province',
    district: 'Nyagatare',
    sectors: ['Nyagatare', 'Matimba', 'Rukomo'],
    approxLat: -1.2975,
    approxLng: 30.3275,
    deliveryFeeRwf: 5500,
    deliveryEta: '24-48 Hours'
  }
];

export const DEFAULT_RWANDA_LOCATION: RwandaLocation = {
  province: 'Kigali City',
  district: 'Gasabo',
  sector: 'Kimironko',
  neighborhood: 'KG 11 Ave / SANI Fashion Hub',
  formattedAddress: 'Kimironko, Gasabo, Kigali City, Rwanda',
  latitude: -1.9441,
  longitude: 30.0619,
  deliveryEta: '1-2 Hours (Instant Courier)',
  deliveryFeeRwf: 2000
};

// Calculate Distance (Haversine formula in KM)
function calculateDistance(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371; // Radius of earth in km
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

// Reverse Geocode GPS to Rwanda District
export function detectRwandaLocationFromCoordinates(lat: number, lng: number): RwandaLocation {
  let closest = RWANDA_DISTRICTS[0];
  let minDistance = calculateDistance(lat, lng, closest.approxLat, closest.approxLng);

  for (const d of RWANDA_DISTRICTS) {
    const dist = calculateDistance(lat, lng, d.approxLat, d.approxLng);
    if (dist < minDistance) {
      minDistance = dist;
      closest = d;
    }
  }

  const sector = closest.sectors[0] || 'Center';
  return {
    province: closest.province,
    district: closest.district,
    sector,
    neighborhood: `${sector} Sector`,
    formattedAddress: `${sector}, ${closest.district}, ${closest.province}, Rwanda`,
    latitude: lat,
    longitude: lng,
    deliveryEta: closest.deliveryEta,
    deliveryFeeRwf: closest.deliveryFeeRwf
  };
}

// Validate & Format Rwandan Phone Numbers (+250 788 123 456, 0788123456, 073/072...)
export function formatRwandanPhoneNumber(rawPhone: string): { formatted: string; isValid: boolean; carrier: 'MTN' | 'Airtel' | 'Other' } {
  const digits = rawPhone.replace(/\D/g, '');
  
  // Normalise 2507XXXXXXXX or 07XXXXXXXX or 7XXXXXXXX
  let standard = '';
  if (digits.startsWith('250') && digits.length === 12) {
    standard = digits.slice(3);
  } else if (digits.startsWith('07') && digits.length === 10) {
    standard = digits.slice(1);
  } else if (digits.startsWith('7') && digits.length === 9) {
    standard = digits;
  }

  const isValid = standard.length === 9 && (standard.startsWith('8') || standard.startsWith('9') || standard.startsWith('2') || standard.startsWith('3'));
  
  let carrier: 'MTN' | 'Airtel' | 'Other' = 'Other';
  if (standard.startsWith('8') || standard.startsWith('9')) {
    carrier = 'MTN';
  } else if (standard.startsWith('2') || standard.startsWith('3')) {
    carrier = 'Airtel';
  }

  const formatted = isValid 
    ? `+250 7${standard.slice(1, 3)} ${standard.slice(3, 6)} ${standard.slice(6)}`
    : rawPhone;

  return { formatted, isValid, carrier };
}
