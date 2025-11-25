export interface ExchangeRate {
  id: string;
  from_currency: string;
  to_currency: string;
  rate: number;
  fetched_at: string;
  expires_at: string;
  created_at: string;
}

export interface ShippingCountry {
  id: string;
  country_code: string;
  country_name: string;
  is_domestic: boolean;
  is_enabled: boolean;
  shipping_fee_usd: number;
  created_at: string;
  updated_at: string;
}

export interface InternationalSettings {
  enabled: boolean;
  show_inr_secondary: boolean;
  default_intl_shipping_fee: number;
  fx_provider: string;
}

export interface PriceDisplay {
  amount: number;
  currency: 'INR' | 'USD';
  formattedAmount: string;
  secondaryAmount?: number;
  secondaryCurrency?: 'INR' | 'USD';
  formattedSecondaryAmount?: string;
}

export interface CountryDetectionResult {
  success: boolean;
  countryCode: string;
  countryName: string;
  isDomestic: boolean;
  fallback?: boolean;
  warning?: string;
}

export interface ExchangeRateResult {
  success: boolean;
  rate: number;
  cached: boolean;
  expired?: boolean;
  fetchedAt: string;
  warning?: string;
  fallbackRate?: number;
}
