import { useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';

interface BulkActionFilter {
  status?: 'active' | 'inactive' | 'all';
  searchTerm?: string;
  brandId?: string;
  categoryId?: string;
}

export const useBulkProductActions = () => {
  const [isProcessing, setIsProcessing] = useState(false);

  const executeBulkAction = async (
    action: 'mark_active' | 'mark_inactive' | 'delete',
    options: {
      productIds?: string[];
      filter?: BulkActionFilter;
    }
  ) => {
    setIsProcessing(true);
    try {
      const { data: { session } } = await supabase.auth.getSession();
      
      if (!session) {
        throw new Error('Not authenticated');
      }

      const requestBody = {
        action,
        productIds: options.productIds,
        filter: options.filter,
      };

      console.log('Calling bulk-update-products with:', requestBody);

      const { data, error } = await supabase.functions.invoke('bulk-update-products', {
        body: requestBody,
      });

      if (error) {
        console.error('Edge function error:', error);
        throw error;
      }

      // Check if the response indicates failure
      if (data && !data.success) {
        console.error('Edge function returned error:', data.error);
        throw new Error(data.error || 'Unknown error from edge function');
      }

      console.log('Bulk action response:', data);
      return data;
    } catch (error) {
      console.error('Bulk action error:', error);
      throw error;
    } finally {
      setIsProcessing(false);
    }
  };

  const markAllActiveAsInactive = async (filter?: BulkActionFilter) => {
    try {
      const result = await executeBulkAction('mark_inactive', {
        filter: { ...filter, status: 'active' },
      });
      toast.success(result.message);
      return result;
    } catch (error) {
      toast.error('Failed to mark products as inactive');
      throw error;
    }
  };

  const markAllInactiveAsActive = async (filter?: BulkActionFilter) => {
    try {
      const result = await executeBulkAction('mark_active', {
        filter: { ...filter, status: 'inactive' },
      });
      toast.success(result.message);
      return result;
    } catch (error) {
      toast.error('Failed to mark products as active');
      throw error;
    }
  };

  const markAllAsInactive = async (filter?: BulkActionFilter) => {
    try {
      const result = await executeBulkAction('mark_inactive', {
        filter: { ...filter, status: 'all' },
      });
      toast.success(result.message);
      return result;
    } catch (error) {
      toast.error('Failed to mark all products as inactive');
      throw error;
    }
  };

  const markSelectedAsInactive = async (productIds: string[]) => {
    try {
      const result = await executeBulkAction('mark_inactive', { productIds });
      toast.success(result.message);
      return result;
    } catch (error) {
      toast.error('Failed to mark selected products as inactive');
      throw error;
    }
  };

  const markSelectedAsActive = async (productIds: string[]) => {
    try {
      const result = await executeBulkAction('mark_active', { productIds });
      toast.success(result.message);
      return result;
    } catch (error) {
      toast.error('Failed to mark selected products as active');
      throw error;
    }
  };

  const deleteSelected = async (productIds: string[]) => {
    try {
      const result = await executeBulkAction('delete', { productIds });
      toast.success(result.message);
      return result;
    } catch (error) {
      toast.error('Failed to delete selected products');
      throw error;
    }
  };

  const permanentlyDeleteProducts = async (productIds: string[]) => {
    setIsProcessing(true);
    try {
      const { data: { session } } = await supabase.auth.getSession();
      
      if (!session) {
        throw new Error('Not authenticated');
      }

      console.log('Permanently deleting products:', productIds);

      const { data, error } = await supabase.functions.invoke('permanent-delete-products', {
        body: { productIds },
      });

      if (error) {
        console.error('Edge function error:', error);
        throw error;
      }

      if (data && !data.success) {
        console.error('Edge function returned error:', data.error);
        throw new Error(data.error || 'Unknown error from edge function');
      }

      console.log('Permanent delete response:', data);
      toast.success(data.message || 'Products permanently deleted');
      return data;
    } catch (error) {
      console.error('Permanent delete error:', error);
      toast.error('Failed to permanently delete products');
      throw error;
    } finally {
      setIsProcessing(false);
    }
  };

  return {
    isProcessing,
    executeBulkAction,
    markAllActiveAsInactive,
    markAllInactiveAsActive,
    markAllAsInactive,
    markSelectedAsInactive,
    markSelectedAsActive,
    deleteSelected,
    permanentlyDeleteProducts,
  };
};
