import React from 'react';
import { Truck, RotateCcw, ShieldCheck, Headset } from 'lucide-react';

export const FeaturesBar: React.FC = () => {
  const features = [
    {
      icon: <Truck className="w-6 h-6 stroke-[1.5] text-neutral-900" />,
      title: 'FREE SHIPPING',
      description: 'On orders over $100'
    },
    {
      icon: <RotateCcw className="w-6 h-6 stroke-[1.5] text-neutral-900" />,
      title: 'EASY RETURNS',
      description: '30-day return policy'
    },
    {
      icon: <ShieldCheck className="w-6 h-6 stroke-[1.5] text-neutral-900" />,
      title: 'SECURE PAYMENT',
      description: '100% secure checkout'
    },
    {
      icon: <Headset className="w-6 h-6 stroke-[1.5] text-neutral-900" />,
      title: '24/7 SUPPORT',
      description: 'Dedicated support'
    }
  ];

  return (
    <div className="border-b border-neutral-200 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 sm:gap-8">
          {features.map((feat, idx) => (
            <div key={idx} className="flex items-center space-x-4">
              <div className="flex-shrink-0 p-2.5 bg-neutral-50 rounded-xl border border-neutral-100">
                {feat.icon}
              </div>
              <div>
                <h4 className="text-xs sm:text-sm font-bold tracking-wider text-neutral-900 uppercase">
                  {feat.title}
                </h4>
                <p className="text-xs text-neutral-500 font-normal mt-0.5">
                  {feat.description}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
