import React from 'react';

export const AuthIllustration: React.FC<{ className?: string }> = ({ className = '' }) => {
  return (
    <div className={`relative w-full h-full min-h-[320px] sm:min-h-[420px] bg-white flex items-center justify-center overflow-hidden ${className}`}>
      <svg
        viewBox="0 0 500 550"
        className="w-full h-full object-cover select-none"
        preserveAspectRatio="xMidYMid meet"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          {/* SANI Logo Signature Burnt Orange & Copper Wave Gradient */}
          <linearGradient id="saniLogoWave" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#fb923c" />
            <stop offset="40%" stopColor="#ea580c" />
            <stop offset="80%" stopColor="#d8611b" />
            <stop offset="100%" stopColor="#9a3412" />
          </linearGradient>

          <linearGradient id="phoneScreenGrad" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#ea580c" />
            <stop offset="100%" stopColor="#9a3412" />
          </linearGradient>

          <filter id="softShadow" x="-10%" y="-10%" width="120%" height="120%">
            <feDropShadow dx="0" dy="8" stdDeviation="12" floodColor="#7c2d12" floodOpacity="0.18" />
          </filter>
        </defs>

        {/* BACKGROUND SOFT SHAPE - Warm Cream Wash from Logo */}
        <path
          d="M 0,220 C 120,160 220,280 320,240 C 420,200 460,120 500,100 L 500,550 L 0,550 Z"
          fill="#fff7ed"
          opacity="0.8"
        />

        {/* MAIN ORGANIC BURNT ORANGE WAVE (Matching Sani Garment in Logo) */}
        <path
          d="M -20,280 C 80,240 180,360 280,300 C 380,240 420,480 520,560 L -20,560 Z"
          fill="url(#saniLogoWave)"
        />

        {/* DECORATIVE FLOATING ACCENTS (Upper Left - Warm Gold & Amber) */}
        <g stroke="#c25e17" strokeWidth="2" fill="#ea580c">
          {/* Leaf 1 */}
          <path d="M 120,130 Q 140,110 135,90 Q 115,105 120,130 Z" transform="rotate(-15 125 110)" />
          {/* Leaf 2 */}
          <path d="M 145,150 Q 170,135 170,110 Q 145,125 145,150 Z" fill="#fb923c" transform="rotate(10 155 130)" />
          {/* Stem */}
          <path d="M 110,180 Q 125,140 140,95" fill="none" stroke="#c25e17" strokeWidth="2.5" strokeLinecap="round" />
        </g>

        {/* SECONDARY FLOATING ACCENTS (Upper Center Right) */}
        <g fill="#d8611b" opacity="0.85">
          <path d="M 270,140 C 285,130 295,145 285,160 C 275,170 260,155 270,140 Z" />
          <path d="M 290,125 C 300,118 308,130 300,140 C 292,148 282,135 290,125 Z" fill="#f59e0b" />
        </g>

        {/* GROUND PEBBLES / ACCENTS */}
        <ellipse cx="60" cy="460" rx="14" ry="6" fill="#9a3412" opacity="0.3" />
        <ellipse cx="90" cy="470" rx="8" ry="4" fill="#7c2d12" opacity="0.4" />
        <circle cx="40" cy="440" r="3" fill="#fb923c" />

        {/* SMARTPHONE DEVICE MOCKUP */}
        <g filter="url(#softShadow)" transform="translate(100, 150)">
          {/* Phone Outer Dark Frame */}
          <rect
            x="0"
            y="0"
            width="155"
            height="310"
            rx="26"
            fill="#1c1917"
            stroke="#0c0a09"
            strokeWidth="5"
          />

          {/* Inner Bezel Line */}
          <rect
            x="3"
            y="3"
            width="149"
            height="304"
            rx="23"
            fill="#18181b"
          />

          {/* Phone Display Screen */}
          <rect
            x="8"
            y="8"
            width="139"
            height="294"
            rx="18"
            fill="url(#phoneScreenGrad)"
          />

          {/* Top Camera Notch */}
          <path
            d="M 50,8 L 105,8 C 105,18 100,22 90,22 L 65,22 C 55,22 50,18 50,8 Z"
            fill="#0c0a09"
          />
          {/* Speaker capsule inside notch */}
          <rect x="68" y="11" width="18" height="3" rx="1.5" fill="#3f3f46" />
          {/* Camera lens dot */}
          <circle cx="94" cy="12.5" r="2" fill="#18181b" />
          <circle cx="94" cy="12.5" r="0.8" fill="#fb923c" />
        </g>

        {/* MAN SITTING ON PHONE */}
        <g transform="translate(100, 150)">
          {/* Shadow beneath sitting person */}
          <ellipse cx="78" cy="272" rx="38" ry="7" fill="#7c2d12" opacity="0.4" />

          {/* Legs dangling down in front of phone */}
          {/* Left Leg */}
          <path d="M 60,255 L 56,310 L 40,312 C 38,312 36,325 45,325 L 64,322 C 70,320 72,305 70,255 Z" fill="#27272a" />
          {/* Left Shoe */}
          <path d="M 40,312 C 34,312 30,320 35,328 C 42,330 54,328 60,324 Z" fill="#451a03" />

          {/* Right Leg */}
          <path d="M 92,255 L 96,310 L 112,312 C 114,312 116,325 107,325 L 88,322 C 82,320 80,305 82,255 Z" fill="#27272a" />
          {/* Right Shoe */}
          <path d="M 112,312 C 118,312 122,320 117,328 C 110,330 98,328 92,324 Z" fill="#451a03" />

          {/* Torso & White Shirt */}
          <path d="M 52,195 Q 78,188 104,195 L 102,258 L 54,258 Z" fill="#ffffff" stroke="#e5e7eb" strokeWidth="1" />

          {/* SANI Burnt Orange Tie */}
          <path d="M 74,200 L 82,200 L 84,240 L 78,252 L 72,240 Z" fill="#d8611b" />

          {/* Arms Folded in Lap */}
          {/* Left Arm */}
          <path d="M 52,198 Q 42,225 60,248 Q 72,250 68,238 Q 54,222 62,204 Z" fill="#ffffff" />
          {/* Right Arm */}
          <path d="M 104,198 Q 114,225 96,248 Q 84,250 88,238 Q 102,222 94,204 Z" fill="#ffffff" />

          {/* Hands in lap */}
          <circle cx="78" cy="246" r="6" fill="#fed7aa" />

          {/* Shirt Collar */}
          <path d="M 66,196 L 78,206 L 90,196 L 84,193 L 78,198 L 72,193 Z" fill="#f3f4f6" stroke="#d1d5db" strokeWidth="1" />

          {/* Neck */}
          <rect x="73" y="184" width="10" height="12" fill="#fed7aa" rx="2" />

          {/* Head & Hair */}
          {/* Warm Skin Head */}
          <circle cx="78" cy="170" r="18" fill="#fed7aa" />
          {/* Dark Brown Hair */}
          <path
            d="M 60,168 C 58,150 70,144 80,146 C 92,148 98,158 94,170 C 90,158 84,152 76,154 C 68,156 64,162 60,168 Z"
            fill="#271c19"
          />
        </g>
      </svg>
    </div>
  );
};

