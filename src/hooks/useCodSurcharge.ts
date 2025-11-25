import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';

interface CodSurchargeRange {
  id: string;
  min_cart_value: number;
  max_cart_value: number;
  surcharge_amount: number;
  is_active: boolean;
}

export const useCodSurcharge = (cartTotal: number) => {
  const { data: ranges, isLoading } = useQuery({
    queryKey: ['cod-surcharge-ranges'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('cod_surcharge_ranges')
        .select('*')
        .eq('is_active', true)
        .order('min_cart_value', { ascending: true });

      if (error) throw error;
      return data as CodSurchargeRange[];
    },
  });

  // Calculate surcharge based on cart total
  const calculateSurcharge = () => {
    if (!ranges || ranges.length === 0) return 0;

    const applicableRange = ranges.find(
      (range) => cartTotal >= range.min_cart_value && cartTotal <= range.max_cart_value
    );

    return applicableRange ? applicableRange.surcharge_amount : 0;
  };

  const surcharge = calculateSurcharge();
  const maxCodLimit = 50000;
  const isCodAvailable = cartTotal <= maxCodLimit && surcharge > 0;

  return {
    surcharge,
    isCodAvailable,
    maxCodLimit,
    isLoading,
  };
};
