import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';

export interface AdminStatistics {
  products: {
    total: number;
    active: number;
    inactive: number;
    featured: number;
    lowStock: number;
    outOfStock: number;
    deleted: number;
  };
  brands: {
    total: number;
    active: number;
    inactive: number;
    parent: number;
    sub: number;
  };
  categories: {
    total: number;
    active: number;
    inactive: number;
  };
  cachedAt: string;
}

export const useAdminStatistics = () => {
  return useQuery({
    queryKey: ['admin-statistics'],
    queryFn: async () => {
      const { data, error } = await supabase.functions.invoke('admin-statistics');
      
      if (error) throw error;
      return data as AdminStatistics;
    },
    staleTime: 60000, // 1 minute
    refetchInterval: 60000, // Auto-refresh every 1 minute
    refetchOnWindowFocus: true,
  });
};
