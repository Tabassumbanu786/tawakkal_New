import React, { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Checkbox } from '@/components/ui/checkbox';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { AlertCircle } from 'lucide-react';
import type { Address } from '@/hooks/useAddresses';
import { useInternationalPricingContext } from '@/contexts/InternationalPricingContext';
import {
  getCountryConfig,
  validatePhone,
  validatePostalCode,
  getPhoneError,
  getPostalCodeError,
  getPhoneFormatExample,
  getCountryCode,
} from '@/lib/countryConfig';

interface AddressDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSave: (address: Partial<Address>) => Promise<void>;
  address?: Address;
  mode: 'add' | 'edit';
}

export const AddressDialog: React.FC<AddressDialogProps> = ({
  open,
  onOpenChange,
  onSave,
  address,
  mode,
}) => {
  const { shippingCountries } = useInternationalPricingContext();
  
  const [formData, setFormData] = useState({
    full_name: '',
    address_line1: '',
    address_line2: '',
    city: '',
    state: '',
    postal_code: '',
    country: 'IN',
    phone: '',
    address_type: 'home',
    is_default: false,
  });

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [validationErrors, setValidationErrors] = useState<string[]>([]);
  
  // Get current country config for dynamic labels and validation
  const countryConfig = getCountryConfig(formData.country);

  useEffect(() => {
    if (address && mode === 'edit') {
      // Convert country name to code if needed
      const countryCode = getCountryCode(address.country);
      setFormData({
        full_name: address.full_name,
        address_line1: address.address_line1,
        address_line2: address.address_line2 || '',
        city: address.city,
        state: address.state,
        postal_code: address.postal_code,
        country: countryCode,
        phone: address.phone,
        address_type: address.address_type,
        is_default: address.is_default,
      });
    } else {
      setFormData({
        full_name: '',
        address_line1: '',
        address_line2: '',
        city: '',
        state: '',
        postal_code: '',
        country: 'IN',
        phone: '',
        address_type: 'home',
        is_default: false,
      });
    }
  }, [address, mode, open]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Clear previous errors
    setValidationErrors([]);
    const errors: string[] = [];

    // Validate required fields
    if (!formData.full_name.trim()) {
      errors.push('Full name is required');
    }
    if (!formData.address_line1.trim()) {
      errors.push('Address line 1 is required');
    }
    if (!formData.city.trim()) {
      errors.push('City is required');
    }
    if (!formData.state.trim()) {
      errors.push(`${countryConfig.stateLabel} is required`);
    }

    // Validate phone number based on country
    if (!formData.phone.trim()) {
      errors.push('Phone number is required');
    } else if (!validatePhone(formData.phone, formData.country)) {
      errors.push(getPhoneError(formData.country));
    }

    // Validate postal code based on country
    if (!formData.postal_code.trim()) {
      errors.push(`${countryConfig.postalCodeLabel} is required`);
    } else if (!validatePostalCode(formData.postal_code, formData.country)) {
      errors.push(getPostalCodeError(formData.country));
    }

    // If there are validation errors, show them and stop submission
    if (errors.length > 0) {
      setValidationErrors(errors);
      return;
    }

    setIsSubmitting(true);
    try {
      // Store phone with country prefix
      const phoneWithPrefix = formData.phone.startsWith('+') 
        ? formData.phone 
        : `${countryConfig.phonePrefix}${formData.phone.replace(/\D/g, '')}`;
      
      await onSave({
        ...formData,
        phone: phoneWithPrefix,
      });
      onOpenChange(false);
      setValidationErrors([]);
    } catch (error) {
      setValidationErrors(['Failed to save address. Please try again.']);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{mode === 'add' ? 'Add New Address' : 'Edit Address'}</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit}>
          <div className="space-y-4 py-4">
            {validationErrors.length > 0 && (
              <Alert variant="destructive">
                <AlertCircle className="h-4 w-4" />
                <AlertDescription>
                  <ul className="list-disc list-inside space-y-1">
                    {validationErrors.map((error, index) => (
                      <li key={index}>{error}</li>
                    ))}
                  </ul>
                </AlertDescription>
              </Alert>
            )}

            <div>
              <Label htmlFor="full_name">
                Full Name <span className="text-destructive">*</span>
              </Label>
              <Input
                id="full_name"
                value={formData.full_name}
                onChange={(e) => setFormData({ ...formData, full_name: e.target.value })}
                placeholder="Enter full name"
                required
              />
            </div>

            <div>
              <Label htmlFor="country">
                Country <span className="text-destructive">*</span>
              </Label>
              <Select
                value={formData.country}
                onValueChange={(value) => setFormData({ ...formData, country: value })}
              >
                <SelectTrigger>
                  <SelectValue />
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

            <div>
              <Label htmlFor="phone">
                Phone Number <span className="text-destructive">*</span>
              </Label>
              <div className="flex gap-2">
                <div className="w-32">
                  <Input
                    value={countryConfig.phonePrefix}
                    disabled
                    className="bg-muted"
                  />
                </div>
                <div className="flex-1">
                  <Input
                    id="phone"
                    type="tel"
                    value={formData.phone.replace(/\D/g, '')}
                    onChange={(e) => {
                      const digits = e.target.value.replace(/\D/g, '');
                      setFormData({ ...formData, phone: digits });
                    }}
                    placeholder={countryConfig.phoneFormat}
                    maxLength={countryConfig.phoneDigits}
                    required
                  />
                </div>
              </div>
              <p className="text-xs text-muted-foreground mt-1">
                Format: {getPhoneFormatExample(formData.country)}
              </p>
            </div>

            <div>
              <Label htmlFor="address_line1">
                Address Line 1 <span className="text-destructive">*</span>
              </Label>
              <Textarea
                id="address_line1"
                value={formData.address_line1}
                onChange={(e) => setFormData({ ...formData, address_line1: e.target.value })}
                placeholder="House No., Building Name, Street"
                required
              />
            </div>

            <div>
              <Label htmlFor="address_line2">Address Line 2 (Optional)</Label>
              <Textarea
                id="address_line2"
                value={formData.address_line2}
                onChange={(e) => setFormData({ ...formData, address_line2: e.target.value })}
                placeholder="Landmark, Area"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <Label htmlFor="city">
                  City <span className="text-destructive">*</span>
                </Label>
                <Input
                  id="city"
                  value={formData.city}
                  onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                  placeholder="Enter city"
                  required
                />
              </div>
              <div>
                <Label htmlFor="state">
                  {countryConfig.stateLabel} <span className="text-destructive">*</span>
                </Label>
                <Input
                  id="state"
                  value={formData.state}
                  onChange={(e) => setFormData({ ...formData, state: e.target.value })}
                  placeholder={countryConfig.statePlaceholder}
                  required
                />
              </div>
              <div>
                <Label htmlFor="postal_code">
                  {countryConfig.postalCodeLabel} <span className="text-destructive">*</span>
                </Label>
                <Input
                  id="postal_code"
                  type="text"
                  value={formData.postal_code}
                  onChange={(e) => setFormData({ ...formData, postal_code: e.target.value.toUpperCase() })}
                  placeholder={countryConfig.postalCodePlaceholder}
                  required
                />
              </div>
            </div>

            <div>
              <Label htmlFor="address_type">Address Type</Label>
              <Select
                value={formData.address_type}
                onValueChange={(value) => setFormData({ ...formData, address_type: value })}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="home">Home</SelectItem>
                  <SelectItem value="work">Work</SelectItem>
                  <SelectItem value="other">Other</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="flex items-center space-x-2">
              <Checkbox
                id="is_default"
                checked={formData.is_default}
                onCheckedChange={(checked) =>
                  setFormData({ ...formData, is_default: checked as boolean })
                }
              />
              <Label htmlFor="is_default" className="cursor-pointer">
                Set as default address
              </Label>
            </div>
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting ? 'Saving...' : mode === 'add' ? 'Add Address' : 'Save Changes'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
};
