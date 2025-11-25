import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';

export type Brand = {
  id: string;
  name: string;
  slug?: string;
  logo_url?: string | null;
  description?: string | null;
  is_active?: boolean;
  parent_id?: string | null;
  display_type?: string;
  thumbnail_url?: string | null;
  sort_order?: number;
};

export const useBrands = () => {
  return useQuery({
    queryKey: ['brands'],
    queryFn: async () => {
      if (!supabase) return [];
      const { data, error } = await supabase
        .from('brands')
        .select('*')
        .eq('is_active', true)
        .order('name', { ascending: true });

      if (error) throw error;
      return data as Brand[];
    },
    staleTime: 1000 * 60 * 10,
  });
};
