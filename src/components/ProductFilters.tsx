import React from 'react';
import { Slider } from '@/components/ui/slider';
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { X } from 'lucide-react';
import { Brand } from '@/hooks/useBrands';

export interface FilterState {
  brands: string[];
  genders: string[];
  priceRange: [number, number];
  movementTypes: string[];
  discount: number;
  dialColours: string[];
  caseSizes: string[];
  strapColours: string[];
  strapTypes: string[];
}

interface ProductFiltersProps {
  filters: FilterState;
  onFilterChange: (filters: Partial<FilterState>) => void;
  availableBrands?: Brand[];
  availableOptions?: {
    genders?: string[];
    movementTypes?: string[];
    dialColours?: string[];
    caseSizes?: string[];
    strapColours?: string[];
    strapTypes?: string[];
  };
  priceMin?: number;
  priceMax?: number;
}

const COLOUR_MAP: Record<string, string> = {
  'Black': '#000000',
  'White': '#FFFFFF',
  'Blue': '#0066CC',
  'Red': '#CC0000',
  'Green': '#00AA00',
  'Brown': '#8B4513',
  'Gold': '#D4AF37',
  'Silver': '#C0C0C0',
  'Rose Gold': '#B76E79',
  'Yellow': '#FFD700',
  'Grey': '#808080',
  'Pink': '#FFC0CB',
  'Purple': '#800080',
  'Orange': '#FF8C00',
};

export const ProductFilters: React.FC<ProductFiltersProps> = ({
  filters,
  onFilterChange,
  availableBrands = [],
  availableOptions = {},
  priceMin = 0,
  priceMax = 100000,
}) => {
  const [localPriceMin, setLocalPriceMin] = React.useState(filters.priceRange[0].toString());
  const [localPriceMax, setLocalPriceMax] = React.useState(filters.priceRange[1].toString());

  const handleCheckboxChange = (
    filterKey: keyof FilterState,
    value: string,
    checked: boolean
  ) => {
    const currentValues = filters[filterKey] as string[];
    const newValues = checked
      ? [...currentValues, value]
      : currentValues.filter(v => v !== value);
    onFilterChange({ [filterKey]: newValues });
  };

  const handlePriceInputChange = (type: 'min' | 'max', value: string) => {
    if (type === 'min') {
      setLocalPriceMin(value);
      const numValue = parseInt(value) || priceMin;
      onFilterChange({ priceRange: [numValue, filters.priceRange[1]] });
    } else {
      setLocalPriceMax(value);
      const numValue = parseInt(value) || priceMax;
      onFilterChange({ priceRange: [filters.priceRange[0], numValue] });
    }
  };

  const getActiveFilterCount = () => {
    let count = 0;
    if (filters.brands.length > 0) count += filters.brands.length;
    if (filters.genders.length > 0) count += filters.genders.length;
    if (filters.priceRange[0] !== priceMin || filters.priceRange[1] !== priceMax) count++;
    if (filters.movementTypes.length > 0) count += filters.movementTypes.length;
    if (filters.discount > 0) count++;
    if (filters.dialColours.length > 0) count += filters.dialColours.length;
    if (filters.caseSizes.length > 0) count += filters.caseSizes.length;
    if (filters.strapColours.length > 0) count += filters.strapColours.length;
    if (filters.strapTypes.length > 0) count += filters.strapTypes.length;
    return count;
  };

  return (
    <div className="space-y-6">
      {/* Active Filters Count */}
      {getActiveFilterCount() > 0 && (
        <div className="flex items-center justify-between pb-4 border-b border-gold-accent/20">
          <span className="text-sm font-semibold text-foreground">
            {getActiveFilterCount()} Active Filters
          </span>
          <button
            onClick={() => onFilterChange({
              brands: [],
              genders: [],
              priceRange: [priceMin, priceMax],
              movementTypes: [],
              discount: 0,
              dialColours: [],
              caseSizes: [],
              strapColours: [],
              strapTypes: [],
            })}
            className="text-xs text-gold-accent hover:text-gold-accent/80 transition-colors"
          >
            Clear All
          </button>
        </div>
      )}

      {/* Brand Filter */}
      {availableBrands.length > 0 && (
        <div className="space-y-3">
          <h4 className="font-semibold text-sm uppercase tracking-wide text-foreground">
            Brand ({availableBrands.length})
          </h4>
          <div className="space-y-2 max-h-48 overflow-y-auto">
            {availableBrands.map((brand) => (
              <div key={brand.id} className="flex items-center space-x-2">
                <Checkbox
                  id={`brand-${brand.id}`}
                  checked={filters.brands.includes(brand.id)}
                  onCheckedChange={(checked) =>
                    handleCheckboxChange('brands', brand.id, checked as boolean)
                  }
                />
                <Label
                  htmlFor={`brand-${brand.id}`}
                  className="text-sm cursor-pointer text-muted-foreground hover:text-foreground"
                >
                  {brand.name}
                </Label>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Gender Filter */}
      {availableOptions.genders && availableOptions.genders.length > 0 && (
        <div className="space-y-3">
          <h4 className="font-semibold text-sm uppercase tracking-wide text-foreground">
            Gender
          </h4>
          <div className="space-y-2">
            {availableOptions.genders.map((gender) => (
              <div key={gender} className="flex items-center space-x-2">
                <Checkbox
                  id={`gender-${gender}`}
                  checked={filters.genders.includes(gender)}
                  onCheckedChange={(checked) =>
                    handleCheckboxChange('genders', gender, checked as boolean)
                  }
                />
                <Label
                  htmlFor={`gender-${gender}`}
                  className="text-sm cursor-pointer text-muted-foreground hover:text-foreground capitalize"
                >
                  {gender}
                </Label>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Price Range */}
      <div className="space-y-3">
        <h4 className="font-semibold text-sm uppercase tracking-wide text-foreground">
          Price Range
        </h4>
        <Slider
          value={filters.priceRange}
          onValueChange={(value) => {
            onFilterChange({ priceRange: value as [number, number] });
            setLocalPriceMin(value[0].toString());
            setLocalPriceMax(value[1].toString());
          }}
          max={priceMax}
          min={priceMin}
          step={1000}
          className="mb-3"
        />
        <div className="flex gap-2">
          <div className="flex-1">
            <Label htmlFor="price-min" className="text-xs text-muted-foreground">Min</Label>
            <Input
              id="price-min"
              type="number"
              value={localPriceMin}
              onChange={(e) => handlePriceInputChange('min', e.target.value)}
              className="mt-1"
              placeholder="Min"
            />
          </div>
          <div className="flex-1">
            <Label htmlFor="price-max" className="text-xs text-muted-foreground">Max</Label>
            <Input
              id="price-max"
              type="number"
              value={localPriceMax}
              onChange={(e) => handlePriceInputChange('max', e.target.value)}
              className="mt-1"
              placeholder="Max"
            />
          </div>
        </div>
      </div>

      {/* Product Type (Movement Type) */}
      {availableOptions.movementTypes && availableOptions.movementTypes.length > 0 && (
        <div className="space-y-3">
          <h4 className="font-semibold text-sm uppercase tracking-wide text-foreground">
            Product Type
          </h4>
          <div className="space-y-2">
            {availableOptions.movementTypes.map((type) => (
              <div key={type} className="flex items-center space-x-2">
                <Checkbox
                  id={`movement-${type}`}
                  checked={filters.movementTypes.includes(type)}
                  onCheckedChange={(checked) =>
                    handleCheckboxChange('movementTypes', type, checked as boolean)
                  }
                />
                <Label
                  htmlFor={`movement-${type}`}
                  className="text-sm cursor-pointer text-muted-foreground hover:text-foreground capitalize"
                >
                  {type}
                </Label>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Discount Filter */}
      <div className="space-y-3">
        <h4 className="font-semibold text-sm uppercase tracking-wide text-foreground">
          Discount
        </h4>
        <div className="space-y-2">
          {[0, 10, 20, 30].map((discount) => (
            <div key={discount} className="flex items-center space-x-2">
              <Checkbox
                id={`discount-${discount}`}
                checked={filters.discount === discount}
                onCheckedChange={(checked) =>
                  onFilterChange({ discount: checked ? discount : 0 })
                }
              />
              <Label
                htmlFor={`discount-${discount}`}
                className="text-sm cursor-pointer text-muted-foreground hover:text-foreground"
              >
                {discount === 0 ? 'All Products' : `${discount}% or more`}
              </Label>
            </div>
          ))}
        </div>
      </div>

      {/* Dial Colour */}
      {availableOptions.dialColours && availableOptions.dialColours.length > 0 && (
        <div className="space-y-3">
          <h4 className="font-semibold text-sm uppercase tracking-wide text-foreground">
            Dial Colour
          </h4>
          <div className="space-y-2">
            {availableOptions.dialColours.map((colour) => (
              <div key={colour} className="flex items-center space-x-2">
                <Checkbox
                  id={`dial-${colour}`}
                  checked={filters.dialColours.includes(colour)}
                  onCheckedChange={(checked) =>
                    handleCheckboxChange('dialColours', colour, checked as boolean)
                  }
                />
                <Label
                  htmlFor={`dial-${colour}`}
                  className="text-sm cursor-pointer text-muted-foreground hover:text-foreground flex items-center gap-2"
                >
                  {COLOUR_MAP[colour] && (
                    <span
                      className="w-4 h-4 rounded-full border border-gold-accent/30"
                      style={{ backgroundColor: COLOUR_MAP[colour] }}
                    />
                  )}
                  {colour}
                </Label>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Dial Diameter (Case Size) */}
      {availableOptions.caseSizes && availableOptions.caseSizes.length > 0 && (
        <div className="space-y-3">
          <h4 className="font-semibold text-sm uppercase tracking-wide text-foreground">
            Dial Diameter
          </h4>
          <div className="space-y-2">
            {availableOptions.caseSizes.map((size) => (
              <div key={size} className="flex items-center space-x-2">
                <Checkbox
                  id={`case-${size}`}
                  checked={filters.caseSizes.includes(size)}
                  onCheckedChange={(checked) =>
                    handleCheckboxChange('caseSizes', size, checked as boolean)
                  }
                />
                <Label
                  htmlFor={`case-${size}`}
                  className="text-sm cursor-pointer text-muted-foreground hover:text-foreground"
                >
                  {size}
                </Label>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Strap Colour */}
      {availableOptions.strapColours && availableOptions.strapColours.length > 0 && (
        <div className="space-y-3">
          <h4 className="font-semibold text-sm uppercase tracking-wide text-foreground">
            Strap Colour
          </h4>
          <div className="space-y-2">
            {availableOptions.strapColours.map((colour) => (
              <div key={colour} className="flex items-center space-x-2">
                <Checkbox
                  id={`strap-colour-${colour}`}
                  checked={filters.strapColours.includes(colour)}
                  onCheckedChange={(checked) =>
                    handleCheckboxChange('strapColours', colour, checked as boolean)
                  }
                />
                <Label
                  htmlFor={`strap-colour-${colour}`}
                  className="text-sm cursor-pointer text-muted-foreground hover:text-foreground flex items-center gap-2"
                >
                  {COLOUR_MAP[colour] && (
                    <span
                      className="w-4 h-4 rounded-full border border-gold-accent/30"
                      style={{ backgroundColor: COLOUR_MAP[colour] }}
                    />
                  )}
                  {colour}
                </Label>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Strap Type */}
      {availableOptions.strapTypes && availableOptions.strapTypes.length > 0 && (
        <div className="space-y-3">
          <h4 className="font-semibold text-sm uppercase tracking-wide text-foreground">
            Strap Type
          </h4>
          <div className="space-y-2">
            {availableOptions.strapTypes.map((type) => (
              <div key={type} className="flex items-center space-x-2">
                <Checkbox
                  id={`strap-type-${type}`}
                  checked={filters.strapTypes.includes(type)}
                  onCheckedChange={(checked) =>
                    handleCheckboxChange('strapTypes', type, checked as boolean)
                  }
                />
                <Label
                  htmlFor={`strap-type-${type}`}
                  className="text-sm cursor-pointer text-muted-foreground hover:text-foreground capitalize"
                >
                  {type}
                </Label>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export const ActiveFilterChips: React.FC<{
  filters: FilterState;
  onRemoveFilter: (key: keyof FilterState, value?: string) => void;
  brands?: Brand[];
  priceMin?: number;
  priceMax?: number;
}> = ({ filters, onRemoveFilter, brands = [], priceMin = 0, priceMax = 100000 }) => {
  const chips: Array<{ key: keyof FilterState; label: string; value?: string }> = [];

  filters.brands.forEach((brandId) => {
    const brand = brands.find(b => b.id === brandId);
    if (brand) {
      chips.push({ key: 'brands', label: brand.name, value: brandId });
    }
  });

  filters.genders.forEach((gender) => {
    chips.push({ key: 'genders', label: gender, value: gender });
  });

  if (filters.priceRange[0] !== priceMin || filters.priceRange[1] !== priceMax) {
    chips.push({
      key: 'priceRange',
      label: `₹${filters.priceRange[0].toLocaleString()} - ₹${filters.priceRange[1].toLocaleString()}`,
    });
  }

  filters.movementTypes.forEach((type) => {
    chips.push({ key: 'movementTypes', label: type, value: type });
  });

  if (filters.discount > 0) {
    chips.push({ key: 'discount', label: `${filters.discount}% or more` });
  }

  filters.dialColours.forEach((colour) => {
    chips.push({ key: 'dialColours', label: `Dial: ${colour}`, value: colour });
  });

  filters.caseSizes.forEach((size) => {
    chips.push({ key: 'caseSizes', label: size, value: size });
  });

  filters.strapColours.forEach((colour) => {
    chips.push({ key: 'strapColours', label: `Strap: ${colour}`, value: colour });
  });

  filters.strapTypes.forEach((type) => {
    chips.push({ key: 'strapTypes', label: type, value: type });
  });

  if (chips.length === 0) return null;

  return (
    <div className="flex flex-wrap gap-2">
      {chips.map((chip, index) => (
        <Badge
          key={`${chip.key}-${chip.value || index}`}
          variant="secondary"
          className="pl-3 pr-1 py-1 bg-gold-accent/10 text-foreground border border-gold-accent/30 hover:bg-gold-accent/20"
        >
          {chip.label}
          <button
            onClick={() => onRemoveFilter(chip.key, chip.value)}
            className="ml-2 p-0.5 hover:bg-gold-accent/30 rounded-full transition-colors"
          >
            <X className="h-3 w-3" />
          </button>
        </Badge>
      ))}
    </div>
  );
};