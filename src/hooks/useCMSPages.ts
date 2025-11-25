import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';

export interface CMSPage {
  id: string;
  page_key: string;
  title: string;
  meta_title: string | null;
  meta_description: string | null;
  content: string;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export const useCMSPages = () => {
  return useQuery({
    queryKey: ['cms-pages'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('cms_pages')
        .select('*')
        .order('title');

      if (error) throw error;
      return data as CMSPage[];
    },
  });
};
