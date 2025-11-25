import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';

export type GoogleReview = {
  id: string;
  google_review_id: string;
  author_name: string;
  author_photo_url?: string;
  rating: number;
  text?: string;
  time: number;
  relative_time_description: string;
  is_hidden: boolean;
  is_pinned: boolean;
  pin_order?: number;
  created_at: string;
};

export type GoogleReviewsSettings = {
  id: string;
  place_id: string;
  reviews_to_show: number;
  min_rating: number;
  auto_refresh_enabled: boolean;
  last_fetched_at?: string;
  google_reviews_url?: string;
  created_at: string;
  updated_at: string;
};

export const useGoogleReviews = (minRating?: number) => {
  return useQuery({
    queryKey: ['google-reviews', minRating],
    queryFn: async () => {
      if (!supabase) return [];
      
      let query = supabase
        .from('google_reviews_cache')
        .select('*')
        .eq('is_hidden', false)
        .order('is_pinned', { ascending: false })
        .order('time', { ascending: false });

      if (minRating) {
        query = query.gte('rating', minRating);
      }

      const { data, error } = await query;

      if (error) throw error;
      return data as GoogleReview[];
    },
    staleTime: 1000 * 60 * 60, // 1 hour
  });
};

export const useGoogleReviewsSettings = () => {
  return useQuery({
    queryKey: ['google-reviews-settings'],
    queryFn: async () => {
      if (!supabase) return null;
      const { data, error } = await supabase
        .from('google_reviews_settings')
        .select('*')
        .single();

      if (error) throw error;
      return data as GoogleReviewsSettings;
    },
    staleTime: 1000 * 60 * 5, // 5 minutes
  });
};

export const useUpdateGoogleReviewsSettings = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (settings: Partial<GoogleReviewsSettings> & { id: string }) => {
      if (!supabase) throw new Error('Backend not available');
      const { data, error } = await supabase
        .from('google_reviews_settings')
        .update(settings)
        .eq('id', settings.id)
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['google-reviews-settings'] });
    },
  });
};

export const useToggleReviewVisibility = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, is_hidden }: { id: string; is_hidden: boolean }) => {
      if (!supabase) throw new Error('Backend not available');
      const { data, error } = await supabase
        .from('google_reviews_cache')
        .update({ is_hidden })
        .eq('id', id)
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['google-reviews'] });
    },
  });
};

export const useToggleReviewPin = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, is_pinned }: { id: string; is_pinned: boolean }) => {
      if (!supabase) throw new Error('Backend not available');
      const { data, error } = await supabase
        .from('google_reviews_cache')
        .update({ is_pinned })
        .eq('id', id)
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['google-reviews'] });
    },
  });
};

export const useFetchGoogleReviews = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async () => {
      if (!supabase) throw new Error('Backend not available');
      
      const { data, error } = await supabase.functions.invoke('fetch-google-reviews');

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['google-reviews'] });
      queryClient.invalidateQueries({ queryKey: ['google-reviews-settings'] });
    },
  });
};