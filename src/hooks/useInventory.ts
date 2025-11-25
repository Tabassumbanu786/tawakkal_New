import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';

export type Inventory = {
  id: string;
  product_id: string;
  quantity: number;
  reserved_quantity?: number;
  low_stock_threshold?: number | null;
  updated_at?: string;
};

export const useInventory = (productId: string) => {
  const queryClient = useQueryClient();

  const query = useQuery({
    queryKey: ['inventory', productId],
    queryFn: async () => {
      if (!supabase) return null;
      const { data, error } = await supabase
        .from('inventory')
        .select('*')
        .eq('product_id', productId)
        .order('updated_at', { ascending: false })
        .limit(1)
        .maybeSingle();

      if (error) {
        console.error('useInventory error for product', productId, error);
        throw error;
      }
      console.log('useInventory data for product', productId, data);
      return data as Inventory | null;
    },
    enabled: !!productId,
    staleTime: 1000 * 30,
  });

  useEffect(() => {
    if (!productId || !supabase) return;

    const channel = supabase
      .channel(`inventory:${productId}`)
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'inventory',
          filter: `product_id=eq.${productId}`,
        },
        () => {
          queryClient.invalidateQueries({ queryKey: ['inventory', productId] });
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [productId, queryClient]);

  return query;
};
