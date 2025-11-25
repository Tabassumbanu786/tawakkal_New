import React from 'react';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Globe } from 'lucide-react';
import { useInternationalPricingContext } from '@/contexts/InternationalPricingContext';

export const CountrySelector: React.FC<{ className?: string }> = ({ className = '' }) => {
  const { selectedCountryCode, setSelectedCountryCode, shippingCountries } = useInternationalPricingContext();

  return (
    <div className={`flex items-center gap-2 ${className}`}>
      <Globe className="h-4 w-4 text-muted-foreground" aria-hidden="true" />
      <Select value={selectedCountryCode} onValueChange={setSelectedCountryCode}>
        <SelectTrigger className="w-[180px]" aria-label="Select shipping country">
          <SelectValue placeholder="Select country" />
        </SelectTrigger>
        <SelectContent>
          {shippingCountries.map((country) => (
            <SelectItem key={country.country_code} value={country.country_code}>
              {country.country_name}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
};
