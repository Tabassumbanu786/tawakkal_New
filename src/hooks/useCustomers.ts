import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';

export interface CustomerAnalytics {
  totalCustomers: number;
  newThisMonth: number;
  activeCustomers: number;
  totalRevenue: number;
  averageOrderValue: number;
}

export interface CustomerData {
  id: string;
  email: string;
  full_name: string | null;
  phone: string | null;
  created_at: string;
  total_orders: number;
  total_spent: number;
  last_order_date: string | null;
  last_order_status: string | null;
}

export const useCustomers = (searchQuery?: string) => {
  return useQuery({
    queryKey: ['customers', searchQuery],
    queryFn: async () => {
      // Fetch all profiles with their order aggregations
      let query = supabase
        .from('profiles')
        .select(`
          id,
          email,
          full_name,
          phone,
          created_at
        `)
        .order('created_at', { ascending: false });

      if (searchQuery) {
        query = query.or(`email.ilike.%${searchQuery}%,full_name.ilike.%${searchQuery}%`);
      }

      const { data: profiles, error: profilesError } = await query;

      if (profilesError) throw profilesError;

      // Fetch order data for each customer
      const customersWithStats = await Promise.all(
        profiles.map(async (profile) => {
          const { data: orders, error: ordersError } = await supabase
            .from('orders')
            .select('id, total, created_at, status')
            .eq('user_id', profile.id)
            .order('created_at', { ascending: false });

          if (ordersError) {
            console.error('Error fetching orders for customer:', ordersError);
            return {
              ...profile,
              total_orders: 0,
              total_spent: 0,
              last_order_date: null,
              last_order_status: null,
            };
          }

          const totalOrders = orders?.length || 0;
          const totalSpent = orders?.reduce((sum, order) => sum + Number(order.total), 0) || 0;
          const lastOrder = orders?.[0];

          return {
            ...profile,
            total_orders: totalOrders,
            total_spent: totalSpent,
            last_order_date: lastOrder?.created_at || null,
            last_order_status: lastOrder?.status || null,
          };
        })
      );

      return customersWithStats as CustomerData[];
    },
    staleTime: 30000, // 30 seconds
  });
};

export const useCustomerAnalytics = () => {
  return useQuery({
    queryKey: ['customer-analytics'],
    queryFn: async () => {
      // Get total customers
      const { count: totalCustomers } = await supabase
        .from('profiles')
        .select('*', { count: 'exact', head: true });

      // Get new customers this month
      const firstDayOfMonth = new Date();
      firstDayOfMonth.setDate(1);
      firstDayOfMonth.setHours(0, 0, 0, 0);

      const { count: newThisMonth } = await supabase
        .from('profiles')
        .select('*', { count: 'exact', head: true })
        .gte('created_at', firstDayOfMonth.toISOString());

      // Get customers with at least one order
      const { data: customersWithOrders } = await supabase
        .from('orders')
        .select('user_id')
        .not('user_id', 'is', null);

      const uniqueActiveCustomers = new Set(customersWithOrders?.map(o => o.user_id) || []);

      // Get total revenue and calculate AOV
      const { data: revenueData } = await supabase
        .from('orders')
        .select('total');

      const totalRevenue = revenueData?.reduce((sum, order) => sum + Number(order.total), 0) || 0;
      const totalOrders = revenueData?.length || 0;
      const averageOrderValue = totalOrders > 0 ? totalRevenue / totalOrders : 0;

      return {
        totalCustomers: totalCustomers || 0,
        newThisMonth: newThisMonth || 0,
        activeCustomers: uniqueActiveCustomers.size,
        totalRevenue,
        averageOrderValue,
      } as CustomerAnalytics;
    },
    staleTime: 60000, // 1 minute
  });
};

export const useCustomerOrders = (customerId: string) => {
  return useQuery({
    queryKey: ['customer-orders', customerId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('orders')
        .select(`
          id,
          order_number,
          status,
          payment_status,
          total,
          created_at,
          order_items (
            id,
            quantity,
            price,
            product:products (
              name
            )
          )
        `)
        .eq('user_id', customerId)
        .order('created_at', { ascending: false });

      if (error) throw error;
      return data;
    },
    enabled: !!customerId,
  });
};
