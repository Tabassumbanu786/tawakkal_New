export interface CountryValidation {
  name: string;
  code: string;
  phoneDigits: number;
  phonePrefix: string;
  postalCodePattern: RegExp;
  postalCodeLabel: string;
  postalCodePlaceholder: string;
  phoneFormat: string;
  stateLabel: string;
  statePlaceholder: string;
}

export const countryValidations: Record<string, CountryValidation> = {
  IN: {
    name: "India",
    code: "IN",
    phoneDigits: 10,
    phonePrefix: "+91",
    postalCodePattern: /^\d{6}$/,
    postalCodeLabel: "PIN Code",
    postalCodePlaceholder: "6-digit PIN",
    phoneFormat: "XXXXX XXXXX",
    stateLabel: "State",
    statePlaceholder: "Enter state",
  },
  US: {
    name: "United States",
    code: "US",
    phoneDigits: 10,
    phonePrefix: "+1",
    postalCodePattern: /^\d{5}(-\d{4})?$/,
    postalCodeLabel: "ZIP Code",
    postalCodePlaceholder: "12345 or 12345-6789",
    phoneFormat: "(XXX) XXX-XXXX",
    stateLabel: "State",
    statePlaceholder: "Enter state",
  },
  GB: {
    name: "United Kingdom",
    code: "GB",
    phoneDigits: 10,
    phonePrefix: "+44",
    postalCodePattern: /^[A-Z]{1,2}\d{1,2}[A-Z]?\s?\d[A-Z]{2}$/i,
    postalCodeLabel: "Postcode",
    postalCodePlaceholder: "SW1A 1AA",
    phoneFormat: "XXXX XXX XXX",
    stateLabel: "County",
    statePlaceholder: "Enter county",
  },
  CA: {
    name: "Canada",
    code: "CA",
    phoneDigits: 10,
    phonePrefix: "+1",
    postalCodePattern: /^[A-Z]\d[A-Z]\s?\d[A-Z]\d$/i,
    postalCodeLabel: "Postal Code",
    postalCodePlaceholder: "A1A 1A1",
    phoneFormat: "(XXX) XXX-XXXX",
    stateLabel: "Province",
    statePlaceholder: "Enter province",
  },
  AU: {
    name: "Australia",
    code: "AU",
    phoneDigits: 9,
    phonePrefix: "+61",
    postalCodePattern: /^\d{4}$/,
    postalCodeLabel: "Postcode",
    postalCodePlaceholder: "2000",
    phoneFormat: "XXX XXX XXX",
    stateLabel: "State/Territory",
    statePlaceholder: "Enter state",
  },
};

// Map country names to codes (for backward compatibility with existing data)
export const countryNameToCode: Record<string, string> = {
  "India": "IN",
  "United States": "US",
  "USA": "US",
  "United Kingdom": "GB",
  "UK": "GB",
  "Canada": "CA",
  "Australia": "AU",
};

// Get country code from name
export const getCountryCode = (countryName: string): string => {
  return countryNameToCode[countryName] || countryName;
};

// Get country validation config
export const getCountryConfig = (countryCodeOrName: string): CountryValidation => {
  const code = getCountryCode(countryCodeOrName);
  return countryValidations[code] || countryValidations.IN; // Default to India
};

// Validate phone number for a country
export const validatePhone = (phone: string, countryCode: string): boolean => {
  const config = getCountryConfig(countryCode);
  const digits = phone.replace(/\D/g, '');
  return digits.length === config.phoneDigits;
};

// Validate postal code for a country
export const validatePostalCode = (code: string, countryCode: string): boolean => {
  const config = getCountryConfig(countryCode);
  return config.postalCodePattern.test(code.trim());
};

// Get phone format example
export const getPhoneFormatExample = (countryCode: string): string => {
  const config = getCountryConfig(countryCode);
  return `${config.phonePrefix} ${config.phoneFormat}`;
};

// Get validation error message
export const getPhoneError = (countryCode: string): string => {
  const config = getCountryConfig(countryCode);
  return `Please enter a valid ${config.phoneDigits}-digit phone number for ${config.name}`;
};

export const getPostalCodeError = (countryCode: string): string => {
  const config = getCountryConfig(countryCode);
  return `Please enter a valid ${config.postalCodeLabel.toLowerCase()} for ${config.name}`;
};
