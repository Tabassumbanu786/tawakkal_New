import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';

export interface ContactMessage {
  id: string;
  full_name: string;
  email: string;
  phone: string;
  subject: string;
  message: string;
  order_id?: string;
  product_id?: string;
  preferred_contact_method: string;
  attachment_url?: string;
  attachment_name?: string;
  status: 'new' | 'read' | 'responded';
  admin_notes?: string;
  ip_address?: string;
  user_agent?: string;
  gdpr_consent: boolean;
  is_archived: boolean;
  created_at: string;
  updated_at: string;
}

export const useContactMessages = () => {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: messages = [], isLoading } = useQuery({
    queryKey: ['contact-messages'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('contact_messages')
        .select('*')
        .eq('is_archived', false)
        .order('created_at', { ascending: false });

      if (error) throw error;
      return data as ContactMessage[];
    },
  });

  const updateStatus = useMutation({
    mutationFn: async ({ id, status }: { id: string; status: string }) => {
      const { error } = await supabase
        .from('contact_messages')
        .update({ status })
        .eq('id', id);

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['contact-messages'] });
      toast({
        title: 'Status Updated',
        description: 'Message status has been updated successfully.',
      });
    },
    onError: () => {
      toast({
        title: 'Error',
        description: 'Failed to update message status.',
        variant: 'destructive',
      });
    },
  });

  const updateNotes = useMutation({
    mutationFn: async ({ id, notes }: { id: string; notes: string }) => {
      const { error } = await supabase
        .from('contact_messages')
        .update({ admin_notes: notes })
        .eq('id', id);

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['contact-messages'] });
      toast({
        title: 'Notes Updated',
        description: 'Admin notes have been saved.',
      });
    },
  });

  const archiveMessage = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase
        .from('contact_messages')
        .update({ is_archived: true })
        .eq('id', id);

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['contact-messages'] });
      toast({
        title: 'Message Archived',
        description: 'The message has been archived.',
      });
    },
  });

  return {
    messages,
    isLoading,
    updateStatus,
    updateNotes,
    archiveMessage,
  };
};

export const useSubmitContactForm = () => {
  const { toast } = useToast();

  return useMutation({
    mutationFn: async (formData: {
      full_name: string;
      email: string;
      phone: string;
      subject: string;
      message: string;
      order_id?: string;
      product_id?: string;
      preferred_contact_method: string;
      attachment_url?: string;
      attachment_name?: string;
      gdpr_consent: boolean;
    }) => {
      const { data, error } = await supabase
        .from('contact_messages')
        .insert([formData])
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      toast({
        title: 'Message Sent Successfully',
        description: 'We will contact you within 24 hours.',
      });
    },
    onError: (error: any) => {
      toast({
        title: 'Error',
        description: error.message || 'Failed to send message. Please try again.',
        variant: 'destructive',
      });
    },
  });
};
