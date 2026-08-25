import React, { useState } from 'react';
import {
  MapPin,
  Phone,
  Navigation,
  Check,
  ChevronDown,
  X,
  Clock,
  Truck,
  Sparkles,
  ShieldAlert
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import {
  RWANDA_DISTRICTS,
  RwandaLocation,
  formatRwandanPhoneNumber
} from '../utils/rwandaLocations';
import Swal from 'sweetalert2';

export const LocationDetectorBar: React.FC = () => {
  const {
    detectedLocation,
    setDetectedLocation,
    detectedPhone,
    setDetectedPhone,
    detectLocation,
    isDetectingLocation,
    currentUser,
    updateUserProfile
  } = useStore();

  const [isOpen, setIsOpen] = useState(false);
  const [selectedDistrictName, setSelectedDistrictName] = useState(
    detectedLocation?.district || 'Gasabo'
  );
  const [selectedSector, setSelectedSector] = useState(
    detectedLocation?.sector || 'Kimironko'
  );
  const [phoneInput, setPhoneInput] = useState(detectedPhone || currentUser?.phone || '');
  const [streetAddress, setStreetAddress] = useState(detectedLocation?.neighborhood || '');

  const activeDistrictData = RWANDA_DISTRICTS.find(
    (d) => d.district.toLowerCase() === selectedDistrictName.toLowerCase()
  ) || RWANDA_DISTRICTS[0];

  const handleDistrictChange = (distName: string) => {
    setSelectedDistrictName(distName);
    const dData = RWANDA_DISTRICTS.find((d) => d.district === distName);
    if (dData && dData.sectors.length > 0) {
      setSelectedSector(dData.sectors[0]);
    }
  };

  const handleAutoDetectGPS = async () => {
    try {
      const loc = await detectLocation();
      setSelectedDistrictName(loc.district);
      setSelectedSector(loc.sector || 'Center');
      setStreetAddress(loc.neighborhood || `${loc.sector} Sector`);
      Swal.fire({
        toast: true,
        position: 'top-end',
        icon: 'success',
        title: `GPS Detected: ${loc.district}, ${loc.province}`,
        showConfirmButton: false,
        timer: 2000
      });
    } catch (e) {
      Swal.fire({
        icon: 'warning',
        title: 'Location Permission',
        text: 'Please allow location permission in your browser or select your district manually.',
        confirmButtonColor: '#000000'
      });
    }
  };

  const handleSaveLocation = async (e: React.FormEvent) => {
    e.preventDefault();
    const phoneCheck = formatRwandanPhoneNumber(phoneInput);

    const newLoc: RwandaLocation = {
      province: activeDistrictData.province,
      district: activeDistrictData.district,
      sector: selectedSector,
      neighborhood: streetAddress || `${selectedSector} Sector`,
      formattedAddress: `${streetAddress ? streetAddress + ', ' : ''}${selectedSector}, ${activeDistrictData.district}, ${activeDistrictData.province}, Rwanda`,
      deliveryEta: activeDistrictData.deliveryEta,
      deliveryFeeRwf: activeDistrictData.deliveryFeeRwf,
      latitude: activeDistrictData.approxLat,
      longitude: activeDistrictData.approxLng
    };

    setDetectedLocation(newLoc);

    if (phoneInput.trim()) {
      setDetectedPhone(phoneCheck.formatted);
    }

    if (currentUser) {
      // Also update currentUser default address and phone
      updateUserProfile({
        phone: phoneCheck.formatted || currentUser.phone,
        addresses: [
          {
            id: currentUser.addresses?.[0]?.id || `addr-${Date.now()}`,
            fullName: currentUser.name,
            phone: phoneCheck.formatted || currentUser.phone,
            email: currentUser.email,
            province: activeDistrictData.province,
            district: activeDistrictData.district,
            sector: selectedSector,
            address: streetAddress || `${selectedSector} Sector`,
            isDefault: true
          },
          ...(currentUser.addresses?.filter((_, i) => i !== 0) || [])
        ]
      });
    }

    setIsOpen(false);
    Swal.fire({
      toast: true,
      position: 'top-end',
      icon: 'success',
      title: `Location set to ${newLoc.district} (${newLoc.deliveryEta})`,
      showConfirmButton: false,
      timer: 2200
    });
  };

  return (
    <>
      {/* 1. COMPACT LOCALIZATION SUB-HEADER */}
      <div className="bg-neutral-900 text-white text-[11px] py-1.5 px-4 border-b border-neutral-800">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-2">
          {/* Detected location chip */}
          <div className="flex items-center gap-2 flex-wrap">
            <button
              onClick={() => setIsOpen(true)}
              className="inline-flex items-center gap-1.5 bg-neutral-800 hover:bg-neutral-700 px-2.5 py-1 rounded-md text-white font-medium transition-colors group"
            >
              <MapPin className="w-3.5 h-3.5 text-[#d8611b] group-hover:scale-110 transition-transform" />
              <span>
                Delivering to: <strong className="text-white font-semibold">{detectedLocation?.district || 'Kigali'}, {detectedLocation?.sector || 'Gasabo'}</strong>
              </span>
              <ChevronDown className="w-3 h-3 text-neutral-400 group-hover:text-white" />
            </button>

            {/* ETA pill */}
            <span className="hidden md:inline-flex items-center gap-1 text-neutral-400">
              <Clock className="w-3 h-3 text-emerald-400" />
              <span>ETA: {detectedLocation?.deliveryEta || '1-2 Hours'}</span>
            </span>

            {/* Delivery Fee */}
            <span className="hidden sm:inline-flex items-center gap-1 text-neutral-400">
              <Truck className="w-3 h-3 text-neutral-400" />
              <span>Express Courier: {detectedLocation?.deliveryFeeRwf ? `${detectedLocation.deliveryFeeRwf.toLocaleString()} RWF` : '2,000 RWF'}</span>
            </span>
          </div>

          {/* Quick Phone or GPS action */}
          <div className="flex items-center gap-3 ml-auto">
            {detectedPhone ? (
              <span className="text-neutral-300 flex items-center gap-1 font-mono text-[10px]">
                <Phone className="w-3 h-3 text-[#d8611b]" />
                {detectedPhone}
              </span>
            ) : (
              <button
                onClick={() => setIsOpen(true)}
                className="text-[#d8611b] hover:underline font-bold text-[10px] uppercase tracking-wider flex items-center gap-1"
              >
                <Phone className="w-3 h-3" />
                <span>Add MoMo Phone</span>
              </button>
            )}

            <button
              onClick={handleAutoDetectGPS}
              disabled={isDetectingLocation}
              className="inline-flex items-center gap-1 text-xs text-neutral-300 hover:text-white transition-colors bg-white/10 hover:bg-white/20 px-2 py-0.5 rounded text-[10px] font-semibold"
              title="Detect my current Rwanda coordinates"
            >
              <Navigation className={`w-3 h-3 text-[#d8611b] ${isDetectingLocation ? 'animate-spin' : ''}`} />
              <span>{isDetectingLocation ? 'Locating...' : 'Auto-Detect'}</span>
            </button>
          </div>
        </div>
      </div>

      {/* 2. RWANDA LOCATION & PHONE MODAL */}
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-xs animate-in fade-in duration-200">
          <div
            className="bg-white w-full max-w-lg rounded-2xl shadow-2xl overflow-hidden border border-neutral-100 animate-in zoom-in-95 duration-200"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="p-6 bg-gradient-to-r from-neutral-900 to-neutral-800 text-white relative">
              <button
                onClick={() => setIsOpen(false)}
                className="absolute top-5 right-5 text-neutral-400 hover:text-white p-1 rounded-lg hover:bg-white/10 transition-colors"
                aria-label="Close modal"
              >
                <X className="w-5 h-5" />
              </button>
              <div className="flex items-center gap-2 mb-1">
                <span className="bg-[#d8611b] text-white text-[10px] font-extrabold uppercase px-2 py-0.5 rounded tracking-wider">
                  RWANDA DISPATCH
                </span>
                <span className="text-neutral-400 text-xs flex items-center gap-1">
                  <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                  Instant Localized Service
                </span>
              </div>
              <h2 className="text-xl font-bold font-serif-luxury uppercase tracking-tight">
                Select Your Delivery Location & Phone
              </h2>
              <p className="text-xs text-neutral-300 mt-1">
                We use your Rwanda district and MoMo phone to calculate precise express delivery ETA, courier rates, and courier dispatch.
              </p>
            </div>

            {/* Modal Body */}
            <form onSubmit={handleSaveLocation} className="p-6 space-y-4 text-xs">
              {/* GPS Instant Trigger */}
              <div className="p-3.5 bg-neutral-50 rounded-xl border border-neutral-200 flex items-center justify-between">
                <div>
                  <p className="font-bold text-neutral-900 flex items-center gap-1.5">
                    <Navigation className="w-4 h-4 text-[#d8611b]" />
                    Use Device GPS Coordinates
                  </p>
                  <p className="text-[11px] text-neutral-500 mt-0.5">
                    Instantly pinpoint your Kigali sector or Rwanda district.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleAutoDetectGPS}
                  disabled={isDetectingLocation}
                  className="px-3.5 py-2 bg-black text-white rounded-lg font-bold text-[11px] uppercase tracking-wider hover:bg-neutral-800 transition-colors flex items-center gap-1.5 shadow-sm"
                >
                  <Navigation className={`w-3.5 h-3.5 ${isDetectingLocation ? 'animate-spin' : ''}`} />
                  <span>{isDetectingLocation ? 'Detecting...' : 'Detect GPS'}</span>
                </button>
              </div>

              {/* District & Sector Selection */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-neutral-700 uppercase mb-1">
                    Province & District *
                  </label>
                  <select
                    value={selectedDistrictName}
                    onChange={(e) => handleDistrictChange(e.target.value)}
                    className="w-full px-3 py-2.5 bg-neutral-50 border border-neutral-300 rounded-lg text-neutral-900 focus:outline-none focus:border-black focus:bg-white font-medium"
                  >
                    {RWANDA_DISTRICTS.map((d) => (
                      <option key={d.district} value={d.district}>
                        {d.district} ({d.province})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block font-bold text-neutral-700 uppercase mb-1">
                    Sector / Area *
                  </label>
                  <select
                    value={selectedSector}
                    onChange={(e) => setSelectedSector(e.target.value)}
                    className="w-full px-3 py-2.5 bg-neutral-50 border border-neutral-300 rounded-lg text-neutral-900 focus:outline-none focus:border-black focus:bg-white font-medium"
                  >
                    {activeDistrictData.sectors.map((sec) => (
                      <option key={sec} value={sec}>
                        {sec}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Street / Cell / Landmark */}
              <div>
                <label className="block font-bold text-neutral-700 uppercase mb-1">
                  Street / Cell / Landmark Details
                </label>
                <input
                  type="text"
                  value={streetAddress}
                  onChange={(e) => setStreetAddress(e.target.value)}
                  placeholder="e.g. KG 11 Ave, near Kimironko Market or Apartment name"
                  className="w-full px-3.5 py-2.5 bg-neutral-50 border border-neutral-300 rounded-lg text-neutral-900 focus:outline-none focus:border-black focus:bg-white"
                />
              </div>

              {/* Rwanda Phone Number (MTN / Airtel) */}
              <div>
                <label className="block font-bold text-neutral-700 uppercase mb-1 flex items-center justify-between">
                  <span>Customer Mobile Phone (MTN MoMo / Airtel) *</span>
                  <span className="text-neutral-400 text-[10px] font-normal">Format: 078... or +250 7...</span>
                </label>
                <div className="relative">
                  <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-400" />
                  <input
                    type="tel"
                    value={phoneInput}
                    onChange={(e) => setPhoneInput(e.target.value)}
                    placeholder="+250 788 123 456"
                    className="w-full pl-9 pr-3.5 py-2.5 bg-neutral-50 border border-neutral-300 rounded-lg text-neutral-900 focus:outline-none focus:border-black focus:bg-white font-mono"
                  />
                </div>
              </div>

              {/* Delivery ETA summary box */}
              <div className="p-3.5 bg-amber-50/80 border border-amber-200 rounded-xl flex items-center justify-between text-[11px]">
                <div>
                  <span className="text-amber-950 font-bold block">
                    Estimated Delivery ETA: {activeDistrictData.deliveryEta}
                  </span>
                  <span className="text-amber-800 text-[10px]">
                    Standard Courier Rate: {activeDistrictData.deliveryFeeRwf.toLocaleString()} RWF
                  </span>
                </div>
                <Truck className="w-5 h-5 text-amber-700" />
              </div>

              {/* Submit Buttons */}
              <div className="pt-2 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setIsOpen(false)}
                  className="px-4 py-2.5 border border-neutral-300 text-neutral-700 font-bold rounded-lg hover:bg-neutral-100 uppercase tracking-wider"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-6 py-2.5 bg-black text-white font-bold rounded-lg hover:bg-neutral-800 uppercase tracking-wider flex items-center gap-1.5 shadow-md"
                >
                  <Check className="w-4 h-4" />
                  <span>Save Location & Continue</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
};
