import React, { createContext, useContext, ReactNode } from 'react';
import { useInternationalPricing } from '@/hooks/useInternationalPricing';
import type { PriceDisplay, ShippingCountry, InternationalSettings } from '@/types/international';

interface InternationalPricingContextType {
  isInternational: boolean;
  selectedCountryCode: string;
  setSelectedCountryCode: (code: string) => void;
  detectedCountryCode: string;
  shippingCountries: ShippingCountry[];
  exchangeRate: number;
  settings: InternationalSettings;
  convertPrice: (amountINR: number) => PriceDisplay;
  getShippingFee: () => PriceDisplay;
  isCountryAllowed: (countryCode: string) => boolean;
  refetchExchangeRate: () => void;
}

const InternationalPricingContext = createContext<InternationalPricingContextType | undefined>(undefined);

export const InternationalPricingProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const pricing = useInternationalPricing();

  return (
    <InternationalPricingContext.Provider value={pricing}>
      {children}
    </InternationalPricingContext.Provider>
  );
};

export const useInternationalPricingContext = () => {
  const context = useContext(InternationalPricingContext);
  if (context === undefined) {
    throw new Error('useInternationalPricingContext must be used within InternationalPricingProvider');
  }
  return context;
};
