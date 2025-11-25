import { useState, useEffect, useCallback } from 'react';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import type {
  ExchangeRate,
  ShippingCountry,
  InternationalSettings,
  PriceDisplay,
  CountryDetectionResult,
  ExchangeRateResult,
} from '@/types/international';

export const useInternationalPricing = () => {
  const [selectedCountryCode, setSelectedCountryCode] = useState<string>('IN');
  const [detectedCountryCode, setDetectedCountryCode] = useState<string>('IN');
  const [isInternational, setIsInternational] = useState(false);

  // Fetch international settings
  const { data: settings } = useQuery({
    queryKey: ['international-settings'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('international_settings')
        .select('*');

      if (error) throw error;

      const settingsObj: Record<string, any> = {};
      data?.forEach((setting) => {
        const key = setting.setting_key;
        settingsObj[key] = setting.setting_value;
      });

      return {
        enabled: settingsObj.enabled ?? true,
        show_inr_secondary: settingsObj.show_inr_secondary ?? true,
        default_intl_shipping_fee: parseFloat(settingsObj.default_intl_shipping_fee) || 20,
        fx_provider: settingsObj.fx_provider || 'exchangerate-api',
      } as InternationalSettings;
    },
    staleTime: 5 * 60 * 1000, // 5 minutes
  });

  // Fetch allowed shipping countries
  const { data: shippingCountries = [] } = useQuery<ShippingCountry[]>({
    queryKey: ['shipping-countries'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('shipping_countries')
        .select('*')
        .eq('is_enabled', true)
        .order('country_name');

      if (error) throw error;
      return data || [];
    },
    staleTime: 10 * 60 * 1000, // 10 minutes
  });

  // Fetch exchange rate
  const { data: exchangeRateData, refetch: refetchExchangeRate } = useQuery<ExchangeRateResult>({
    queryKey: ['exchange-rate', 'INR', 'USD'],
    queryFn: async () => {
      const { data, error } = await supabase.functions.invoke('get-exchange-rate', {
        body: { fromCurrency: 'INR', toCurrency: 'USD' },
      });

      if (error) throw error;
      return data as ExchangeRateResult;
    },
    enabled: Boolean(isInternational && settings?.enabled),
    staleTime: 60 * 60 * 1000, // 1 hour
  });

  // Detect visitor's country on mount
  useEffect(() => {
    const detectCountry = async () => {
      try {
        const { data, error } = await supabase.functions.invoke('detect-country');

        if (error) {
          console.error('Country detection error:', error);
          return;
        }

        const result = data as CountryDetectionResult;
        setDetectedCountryCode(result.countryCode);
        
        // If user hasn't manually selected a country, use detected one
        if (selectedCountryCode === 'IN' && !result.isDomestic) {
          setSelectedCountryCode(result.countryCode);
        }
      } catch (error) {
        console.error('Country detection failed:', error);
      }
    };

    detectCountry();
  }, []);

  // Update isInternational based on selected country
  useEffect(() => {
    const country = shippingCountries.find(c => c.country_code === selectedCountryCode);
    setIsInternational(country ? !country.is_domestic : false);
  }, [selectedCountryCode, shippingCountries]);

  // Convert price from INR to USD
  const convertPrice = useCallback((amountINR: number): PriceDisplay => {
    if (!isInternational || !settings?.enabled || !exchangeRateData?.rate) {
      // Domestic pricing in INR
      return {
        amount: amountINR,
        currency: 'INR',
        formattedAmount: `₹${Math.round(amountINR).toLocaleString('en-IN')}`,
      };
    }

    // International pricing in USD
    const amountUSD = amountINR * exchangeRateData.rate;
    const roundedUSD = Math.round(amountUSD * 100) / 100; // Round to 2 decimals

    const result: PriceDisplay = {
      amount: roundedUSD,
      currency: 'USD',
      formattedAmount: `$${roundedUSD.toFixed(2)}`,
    };

    // Add secondary INR display if enabled
    if (settings.show_inr_secondary) {
      result.secondaryAmount = amountINR;
      result.secondaryCurrency = 'INR';
      result.formattedSecondaryAmount = `₹${Math.round(amountINR).toLocaleString('en-IN')}`;
    }

    return result;
  }, [isInternational, settings, exchangeRateData]);

  // Get shipping fee for selected country
  const getShippingFee = useCallback((): PriceDisplay => {
    const country = shippingCountries.find(c => c.country_code === selectedCountryCode);
    
    if (!country || country.is_domestic) {
      // Domestic shipping (use existing rules, typically 0)
      return {
        amount: 0,
        currency: 'INR',
        formattedAmount: 'Free',
      };
    }

    // International shipping
    const feeUSD = country.shipping_fee_usd || settings?.default_intl_shipping_fee || 20;
    
    return {
      amount: feeUSD,
      currency: 'USD',
      formattedAmount: `$${feeUSD.toFixed(2)}`,
    };
  }, [selectedCountryCode, shippingCountries, settings]);

  // Check if country is allowed for shipping
  const isCountryAllowed = useCallback((countryCode: string): boolean => {
    return shippingCountries.some(c => c.country_code === countryCode && c.is_enabled);
  }, [shippingCountries]);

  return {
    isInternational,
    selectedCountryCode,
    setSelectedCountryCode,
    detectedCountryCode,
    shippingCountries,
    exchangeRate: exchangeRateData?.rate || 0,
    settings: settings || { enabled: true, show_inr_secondary: true, default_intl_shipping_fee: 20, fx_provider: 'exchangerate-api' },
    convertPrice,
    getShippingFee,
    isCountryAllowed,
    refetchExchangeRate,
  };
};
