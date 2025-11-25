/**
 * Format amount with Indian number system (lakhs and crores)
 * Example: 1234567 -> 12,34,567
 */
export const formatIndianNumber = (amount: number): string => {
  const parts = amount.toFixed(2).split('.');
  const integerPart = parts[0];
  const decimalPart = parts[1];
  
  // Apply Indian comma format (lakhs and crores)
  const lastThree = integerPart.slice(-3);
  const otherNumbers = integerPart.slice(0, -3);
  const formatted = otherNumbers 
    ? otherNumbers.replace(/\B(?=(\d{2})+(?!\d))/g, ',') + ',' + lastThree
    : lastThree;
  
  return decimalPart ? `${formatted}.${decimalPart}` : formatted;
};

/**
 * Format price with currency symbol using Indian number format
 */
export const formatIndianPrice = (amount: number, currency: string = '₹'): string => {
  return `${currency}${formatIndianNumber(amount)}`;
};

/**
 * Format phone number for display with international support
 * Example: 7021710954, IN -> +91 70217 10954
 */
export const formatPhoneNumber = (phone: string, countryCodeOrPrefix: string = 'IN'): string => {
  // Remove all non-digit characters
  const cleaned = phone.replace(/\D/g, '');
  
  // If already has country prefix in the phone number, return as is with formatting
  if (phone.startsWith('+')) {
    return phone;
  }
  
  // Determine country prefix
  let prefix = '+91'; // Default to India
  
  if (countryCodeOrPrefix.startsWith('+')) {
    prefix = countryCodeOrPrefix;
  } else {
    // Map country codes to prefixes
    const prefixMap: Record<string, string> = {
      'IN': '+91',
      'India': '+91',
      'US': '+1',
      'USA': '+1',
      'United States': '+1',
      'CA': '+1',
      'Canada': '+1',
      'GB': '+44',
      'UK': '+44',
      'United Kingdom': '+44',
      'AU': '+61',
      'Australia': '+61',
    };
    prefix = prefixMap[countryCodeOrPrefix] || '+91';
  }
  
  // Format based on length and country
  if (prefix === '+91' && cleaned.length === 10) {
    // Indian format: +91 XXXXX XXXXX
    return `${prefix} ${cleaned.slice(0, 5)} ${cleaned.slice(5)}`;
  } else if ((prefix === '+1') && cleaned.length === 10) {
    // US/Canada format: +1 (XXX) XXX-XXXX
    return `${prefix} (${cleaned.slice(0, 3)}) ${cleaned.slice(3, 6)}-${cleaned.slice(6)}`;
  } else if (prefix === '+44' && cleaned.length === 10) {
    // UK format: +44 XXXX XXX XXX
    return `${prefix} ${cleaned.slice(0, 4)} ${cleaned.slice(4, 7)} ${cleaned.slice(7)}`;
  } else if (prefix === '+61' && cleaned.length === 9) {
    // Australia format: +61 XXX XXX XXX
    return `${prefix} ${cleaned.slice(0, 3)} ${cleaned.slice(3, 6)} ${cleaned.slice(6)}`;
  }
  
  // If no specific format matches, return with prefix
  if (cleaned.length > 0) {
    return `${prefix} ${cleaned}`;
  }
  
  return phone;
};
