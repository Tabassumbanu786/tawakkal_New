import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';

export type UserRole = 'super_admin' | 'admin' | 'agent' | 'user';

export const useUserRole = () => {
  const { user } = useAuth();

  const { data: roles = [], isLoading } = useQuery({
    queryKey: ['user-roles', user?.id],
    queryFn: async () => {
      if (!user) return [];
      
      const { data, error } = await supabase
        .from('user_roles')
        .select('role')
        .eq('user_id', user.id);
      
      if (error) throw error;
      return data.map(r => r.role as UserRole);
    },
    enabled: !!user
  });

  const isSuperAdmin = roles.includes('super_admin');
  const isAdmin = roles.includes('admin');
  const isAgent = roles.includes('agent');
  
  // Check if user has role or higher in hierarchy
  const hasRoleOrHigher = (requiredRole: 'super_admin' | 'admin' | 'agent'): boolean => {
    if (isSuperAdmin) return true;
    if (requiredRole === 'admin') return isAdmin || isSuperAdmin;
    if (requiredRole === 'agent') return isAgent || isAdmin || isSuperAdmin;
    return false;
  };

  return {
    roles,
    isSuperAdmin,
    isAdmin,
    isAgent,
    hasRoleOrHigher,
    isLoading
  };
};
