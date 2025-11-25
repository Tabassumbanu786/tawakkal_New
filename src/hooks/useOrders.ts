import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';

export interface OrderItem {
  id: string;
  product_id: string;
  quantity: number;
  price: number;
  total: number;
  product_snapshot?: {
    name: string;
    description?: string;
    brand_name?: string;
    sku?: string;
    image_url?: string;
  };
  product?: {
    id: string;
    name: string;
    brand?: {
      id: string;
      name: string;
    };
    images?: Array<{
      image_url: string;
      is_primary: boolean;
    }>;
  };
}

export interface Order {
  id: string;
  order_number: string;
  status: string;
  payment_status: string;
  payment_method?: string;
  total: number;
  subtotal: number;
  shipping_cost: number;
  discount_amount?: number;
  coupon_discount?: number;
  cod_amount?: number;
  advance_amount?: number;
  manual_tracking_status?: string;
  manual_tracking_url?: string;
  created_at: string;
  order_items?: OrderItem[];
  shipping_address?: {
    full_name: string;
    address_line1: string;
    address_line2?: string;
    city: string;
    state: string;
    postal_code: string;
    phone: string;
    country?: string;
  };
  shipment_tracking?: Array<{
    id: string;
    awb_number: string;
    tracking_url?: string;
    current_status: string;
    provider: string;
    tracking_events?: any[];
  }>;
}

export const useOrders = () => {
  const { user } = useAuth();

  return useQuery({
    queryKey: ['orders', user?.id],
    queryFn: async () => {
      if (!user) return [];

      const { data, error } = await supabase
        .from('orders')
        .select(`
          id,
          order_number,
          status,
          payment_status,
          payment_method,
          total,
          subtotal,
          shipping_cost,
          discount_amount,
          coupon_discount,
          cod_amount,
          advance_amount,
          manual_tracking_status,
          manual_tracking_url,
          created_at,
          order_items (
            id,
            product_id,
            quantity,
            price,
            total,
            product_snapshot,
            product:products (
              id,
              name,
              brand:brands (
                id,
                name
              ),
              images:product_images (
                image_url,
                is_primary
              )
            )
          ),
          shipping_address:addresses!orders_shipping_address_id_fkey (
            full_name,
            address_line1,
            address_line2,
            city,
            state,
            postal_code,
            phone,
            country
          ),
          shipment_tracking (
            id,
            awb_number,
            tracking_url,
            current_status,
            provider,
            tracking_events
          )
        `)
        .eq('user_id', user.id)
        .neq('payment_status', 'pending')
        .order('created_at', { ascending: false });

      if (error) throw error;
      return data as Order[];
    },
    enabled: !!user,
  });
};
