import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { useUserRole, UserRole } from './useUserRole';

export type ModuleName = 
  | 'dashboard'
  | 'products'
  | 'brands'
  | 'categories'
  | 'orders'
  | 'customers'
  | 'coupons'
  | 'shipping'
  | 'payment_providers'
  | 'cod_settings'
  | 'cms'
  | 'google_reviews'
  | 'contact_messages'
  | 'csv_import'
  | 'image_migration';

export interface ModulePermission {
  id: string;
  role: UserRole;
  module_name: ModuleName;
  is_visible: boolean;
}

export const useModulePermissions = () => {
  const { user } = useAuth();
  const { roles } = useUserRole();

  const { data: permissions = [], isLoading } = useQuery({
    queryKey: ['module-permissions', user?.id],
    queryFn: async () => {
      if (!user || roles.length === 0) return [];
      
      const { data, error } = await supabase
        .from('role_module_permissions')
        .select('*')
        .in('role', roles);
      
      if (error) throw error;
      return data as ModulePermission[];
    },
    enabled: !!user && roles.length > 0
  });

  const canAccessModule = (moduleName: ModuleName): boolean => {
    // Super admin can access everything
    if (roles.includes('super_admin')) return true;
    
    // Check if module is visible for any of user's roles
    const permission = permissions.find(p => p.module_name === moduleName);
    return permission?.is_visible ?? false;
  };

  return {
    permissions,
    isLoading,
    canAccessModule
  };
};

export const useAllModulePermissions = () => {
  const queryClient = useQueryClient();

  const { data: allPermissions = [], isLoading } = useQuery({
    queryKey: ['all-module-permissions'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('role_module_permissions')
        .select('*')
        .order('role', { ascending: true })
        .order('module_name', { ascending: true });
      
      if (error) throw error;
      return data as ModulePermission[];
    }
  });

  const updatePermission = useMutation({
    mutationFn: async ({ id, is_visible }: { id: string; is_visible: boolean }) => {
      const { error } = await supabase
        .from('role_module_permissions')
        .update({ is_visible })
        .eq('id', id);
      
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['all-module-permissions'] });
      queryClient.invalidateQueries({ queryKey: ['module-permissions'] });
    }
  });

  return {
    allPermissions,
    isLoading,
    updatePermission
  };
};
