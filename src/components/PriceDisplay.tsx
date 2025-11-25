import React from "react";
import { useInternationalPricingContext } from "@/contexts/InternationalPricingContext";
import { formatIndianPrice } from "@/lib/formatters";

interface PriceDisplayProps {
  amountINR: number;
  compareAtPriceINR?: number;
  className?: string;
  showSecondary?: boolean;
}

export const PriceDisplay: React.FC<PriceDisplayProps> = ({
  amountINR,
  compareAtPriceINR,
  className = "",
  showSecondary = true,
}) => {
  const { convertPrice, isInternational } = useInternationalPricingContext();

  const price = convertPrice(amountINR);
  const compareAtPrice = compareAtPriceINR ? convertPrice(compareAtPriceINR) : null;

  // Format with Indian number system for INR
  const displayPrice = !isInternational && price.currency === 'INR'
    ? formatIndianPrice(price.amount)
    : price.formattedAmount;
    
  const displayComparePrice = compareAtPrice 
    ? (!isInternational && compareAtPrice.currency === 'INR'
        ? formatIndianPrice(compareAtPrice.amount)
        : compareAtPrice.formattedAmount)
    : null;

  const displaySecondary = price.secondaryAmount && !isInternational && price.secondaryCurrency === 'INR'
    ? formatIndianPrice(price.secondaryAmount)
    : price.formattedSecondaryAmount;

  return (
    <div className={`space-y-1 ${className}`}>
      <div className="flex items-baseline gap-3">
        <span className="text-3xl font-bold text-foreground">{displayPrice}</span>
        {displayComparePrice && compareAtPrice && compareAtPrice.amount > price.amount && (
          <span className="text-xl text-muted-foreground line-through">{displayComparePrice}</span>
        )}
      </div>

      <div className="text-xs text-muted-foreground">
        Price including GST
      </div>

      {showSecondary && price.secondaryAmount && displaySecondary && (
        <div className="text-sm text-muted-foreground">
          ≈ {displaySecondary}
        </div>
      )}
    </div>
  );
};
