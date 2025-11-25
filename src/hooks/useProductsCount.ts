import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';

export const useProductsCount = () => {
  return useQuery({
    queryKey: ['products-count'],
    queryFn: async () => {
      if (!supabase) {
        console.error('useProductsCount - Supabase client not initialized');
        return 0;
      }

      const { count, error } = await supabase
        .from('products')
        .select('*', { count: 'exact', head: true })
        .eq('is_active', true);

      if (error) {
        console.error('useProductsCount - Error fetching count:', error);
        throw error;
      }

      return count || 0;
    },
    staleTime: 1000 * 60 * 5, // 5 minutes
  });
};
