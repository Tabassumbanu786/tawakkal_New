import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';

export interface PaymentProvider {
  id: string;
  provider_name: string;
  display_name: string;
  is_active: boolean;
  environment: string;
  credentials: Record<string, any>;
  settings: Record<string, any>;
  created_at: string;
  updated_at: string;
}

export const usePaymentProviders = () => {
  return useQuery({
    queryKey: ['payment-providers'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('payment_providers')
        .select('*')
        .order('provider_name');

      if (error) throw error;
      return data as PaymentProvider[];
    },
  });
};

export const useUpdatePaymentProvider = () => {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, updates }: { id: string; updates: Partial<PaymentProvider> }) => {
      // Ensure JSONB fields are properly formatted
      const formattedUpdates = {
        ...updates,
        credentials: updates.credentials ? JSON.parse(JSON.stringify(updates.credentials)) : undefined,
        settings: updates.settings ? JSON.parse(JSON.stringify(updates.settings)) : undefined,
      };

      const { data, error } = await supabase
        .from('payment_providers')
        .update(formattedUpdates)
        .eq('id', id)
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['payment-providers'] });
      toast({
        title: 'Success',
        description: 'Payment provider updated successfully',
      });
    },
    onError: (error: any) => {
      toast({
        title: 'Error',
        description: error.message,
        variant: 'destructive',
      });
    },
  });
};
