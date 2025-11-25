import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';

interface UseFilterOptionsProps {
  enabled?: boolean;
}

export const useFilterOptions = ({ enabled = true }: UseFilterOptionsProps = {}) => {
  return useQuery({
    queryKey: ['filter-options'],
    queryFn: async () => {
      if (!supabase) return null;

      // Get distinct values for all filter fields - optimized to only select needed columns
      const { data: products, error } = await supabase
        .from('products')
        .select('gender, movement_type, dial_colour, case_size, strap_colour, strap_type, strap_material')
        .eq('is_active', true)
        .limit(1000); // Limit to first 1000 products for faster query

      if (error) throw error;

      // Extract unique values
      const genders = [...new Set(products?.map(p => p.gender).filter(Boolean))] as string[];
      const movementTypes = [...new Set(products?.map(p => p.movement_type).filter(Boolean))] as string[];
      const dialColours = [...new Set(products?.map(p => p.dial_colour).filter(Boolean))] as string[];
      const caseSizes = [...new Set(products?.map(p => p.case_size).filter(Boolean))] as string[];
      const strapColours = [...new Set(products?.map(p => p.strap_colour).filter(Boolean))] as string[];
      const strapTypes = [...new Set(products?.map(p => p.strap_type).filter(Boolean))] as string[];
      const strapMaterials = [...new Set(products?.map(p => p.strap_material).filter(Boolean))] as string[];

      // Combine strap_type and strap_material
      const allStrapTypes = [...new Set([...strapTypes, ...strapMaterials])];

      return {
        genders: genders.sort(),
        movementTypes: movementTypes.sort(),
        dialColours: dialColours.sort(),
        caseSizes: caseSizes.sort(),
        strapColours: strapColours.sort(),
        strapTypes: allStrapTypes.sort(),
      };
    },
    staleTime: 1000 * 60 * 10, // Cache for 10 minutes
    enabled, // Only fetch when explicitly enabled
  });
};