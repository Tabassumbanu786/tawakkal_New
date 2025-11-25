import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import type { Brand } from '@/hooks/useBrands';
import { expandBrandIds } from '@/lib/utils';

export type Product = {
  id: string;
  name: string;
  description?: string | null;
  long_description?: string | null;
  price: number;
  compare_at_price?: number | null;
  cost_price?: number | null;
  brand_id?: string | null;
  category_id?: string | null;
  is_featured?: boolean;
  is_active?: boolean;
  created_at?: string;
  sku?: string | null;
  slug?: string | null;
  barcode?: string | null;
  meta_title?: string | null;
  meta_description?: string | null;
  case_size?: string | null;
  dial_colour?: string | null;
  bezel_type?: string | null;
  strap_size?: string | null;
  strap_material?: string | null;
  strap_colour?: string | null;
  strap_type?: string | null;
  case_material?: string | null;
  movement_type?: string | null;
  water_resistance?: string | null;
  warranty_period?: string | null;
  gender?: string | null;
  brand?: any;
  category?: any;
  images?: any[];
  inventory?: any[];
  variants?: any[];
};

interface UseProductsOptions {
  categorySlug?: string;
  brandId?: string;
  brandIds?: string[];
  genders?: string[];
  minPrice?: number;
  maxPrice?: number;
  searchQuery?: string;
  featured?: boolean;
  sortBy?: 'price_asc' | 'price_desc' | 'newest' | 'rating';
  limit?: number;
  offset?: number;
  movementTypes?: string[];
  minDiscount?: number;
  dialColours?: string[];
  caseSizes?: string[];
  strapColours?: string[];
  strapTypes?: string[];
  enabled?: boolean;
  includeInactive?: boolean; // For admin views to see all products
  isActive?: boolean; // Filter by active/inactive status
  lowStock?: boolean; // Filter low stock products
  outOfStock?: boolean; // Filter out of stock products
  hideOutOfStock?: boolean; // Hide out of stock from customers
  includeDeleted?: boolean; // For admin to see deleted products
  showOnlyDeleted?: boolean; // For admin deleted products tab
  allBrands?: Brand[]; // For expanding parent brands to include children
}

export const useProducts = (options: UseProductsOptions = {}) => {
  const { enabled, ...queryOptions } = options;
  
  return useQuery({
    queryKey: ['products', queryOptions],
    enabled: enabled !== false,
    queryFn: async () => {
      console.log('🔍 useProducts queryFn called with brandId:', options.brandId);
      if (!supabase) {
        console.error('useProducts - Supabase client not initialized');
        return { products: [], totalCount: 0 };
      }
      let categoryId: string | undefined;

      if (options.categorySlug) {
        const { data: categoryData } = await supabase
          .from('categories')
          .select('id')
          .eq('slug', options.categorySlug)
          .eq('is_active', true)
          .maybeSingle();

        categoryId = categoryData?.id;
      }

      let query = supabase
        .from('products')
        .select(`
          *,
          brand:brands(*),
          category:categories(*),
          images:product_images!left(image_url, is_primary, alt_text, sort_order),
          inventory:inventory!left(*),
          variants:product_variants(*)
        `, { count: 'exact' })
        .order('updated_at', { foreignTable: 'inventory', ascending: false })
        .limit(1, { foreignTable: 'inventory' });
      
      console.log('🔍 Fetching products with options:', options);
      
      // Filter by is_active status
      if (options.isActive !== undefined) {
        query = query.eq('is_active', options.isActive);
      } else if (!options.includeInactive) {
        query = query.eq('is_active', true);
      }

      // Filter deleted products - ALWAYS filter by default unless explicitly requested
      if (options.showOnlyDeleted) {
        // Show ONLY deleted products (for admin "Deleted" tab)
        query = query.not('deleted_at', 'is', null);
      } else if (options.includeDeleted) {
        // Show ALL products including deleted (for admin with includeDeleted flag)
        // No filter needed
      } else {
        // DEFAULT: Hide deleted products (for all customer-facing pages and admin "All" tab)
        query = query.is('deleted_at', null);
      }

      if (categoryId) {
        query = query.eq('category_id', categoryId);
      }

      if (options.brandId) {
        console.log('✅ Applying brandId filter:', options.brandId);
        query = query.eq('brand_id', options.brandId);
      } else {
        console.log('❌ No brandId filter applied!');
      }

      if (options.brandIds && options.brandIds.length > 0) {
        const expandedBrandIds = expandBrandIds(options.brandIds, options.allBrands || []);
        if (expandedBrandIds && expandedBrandIds.length > 0) {
          query = query.in('brand_id', expandedBrandIds);
        }
      }

      if (options.genders && options.genders.length > 0) {
        query = query.in('gender', options.genders);
      }

      if (options.minPrice !== undefined) {
        query = query.gte('price', options.minPrice);
      }

      if (options.maxPrice !== undefined) {
        query = query.lte('price', options.maxPrice);
      }

      if (options.searchQuery) {
        query = query.or(`name.ilike.%${options.searchQuery}%,description.ilike.%${options.searchQuery}%,sku.ilike.%${options.searchQuery}%`);
      }

      if (options.featured) {
        query = query.eq('is_featured', true);
      }

      if (options.movementTypes && options.movementTypes.length > 0) {
        query = query.in('movement_type', options.movementTypes);
      }

      if (options.dialColours && options.dialColours.length > 0) {
        query = query.in('dial_colour', options.dialColours);
      }

      if (options.caseSizes && options.caseSizes.length > 0) {
        query = query.in('case_size', options.caseSizes);
      }

      if (options.strapColours && options.strapColours.length > 0) {
        query = query.in('strap_colour', options.strapColours);
      }

      if (options.strapTypes && options.strapTypes.length > 0) {
        query = query.in('strap_type', options.strapTypes);
      }

      switch (options.sortBy) {
        case 'price_asc':
          query = query.order('price', { ascending: true });
          break;
        case 'price_desc':
          query = query.order('price', { ascending: false });
          break;
        case 'newest':
          query = query.order('created_at', { ascending: false });
          break;
        default:
          query = query.order('created_at', { ascending: false });
      }

      if (options.limit) {
        query = query.limit(options.limit);
      }

      if (options.offset) {
        query = query.range(options.offset, options.offset + (options.limit || 10) - 1);
      }

      const { data, error, count } = await query;

      if (error) {
        console.error('useProducts - Error fetching products:', error);
        throw error;
      }
      
      // Apply discount filter in memory since it's a computed value
      let products = data as Product[];
      
      // Hide out of stock products for customers
      if (options.hideOutOfStock) {
        products = products.filter(product => {
          const inventory = Array.isArray(product.inventory) ? product.inventory[0] : product.inventory;
          return inventory && inventory.quantity > 0;
        });
      }
      
      // Apply stock filters in memory since joined table filtering doesn't work properly
      if (options.outOfStock) {
        products = products.filter(product => {
          const inventory = Array.isArray(product.inventory) ? product.inventory[0] : product.inventory;
          return inventory && inventory.quantity === 0;
        });
      }
      
      if (options.lowStock) {
        products = products.filter(product => {
          const inventory = Array.isArray(product.inventory) ? product.inventory[0] : product.inventory;
          return inventory && inventory.quantity > 0 && inventory.quantity <= 10;
        });
      }
      
      if (options.minDiscount && options.minDiscount > 0) {
        products = products.filter(product => {
          if (!product.compare_at_price || product.compare_at_price <= product.price) {
            return false;
          }
          const discount = Math.round((1 - product.price / product.compare_at_price) * 100);
          return discount >= options.minDiscount;
        });
      }
      
      console.log('📸 Products fetched:', {
        total: products?.length,
        productsWithImages: products?.filter(p => p.images?.length > 0).length,
        productsWithoutImages: products?.filter(p => !p.images || p.images.length === 0).length,
        sampleProduct: products?.[0] ? {
          id: products[0].id,
          name: products[0].name,
          imageCount: products[0].images?.length || 0,
          firstImageUrl: products[0].images?.[0]?.image_url
        } : null
      });
      
      return { products, totalCount: count || 0 };
    },
    staleTime: 1000 * 60 * 15, // Cache for 15 minutes
    gcTime: 1000 * 60 * 30, // Keep in memory for 30 minutes
    refetchOnWindowFocus: false, // Don't refetch on window focus
    refetchOnMount: false, // Don't refetch on component mount if data exists
  });
};

export const useProduct = (id: string) => {
  return useQuery({
    queryKey: ['product', id],
    queryFn: async () => {
      if (!supabase) throw new Error('Backend not available');
      const { data, error } = await supabase
        .from('products')
        .select(`
          *,
          brand:brands(*),
          category:categories(*),
          images:product_images(*),
          inventory:inventory(*),
          variants:product_variants(*)
        `)
        .eq('id', id)
        .order('sort_order', { foreignTable: 'product_images', ascending: true })
        .order('updated_at', { foreignTable: 'inventory', ascending: false })
        .limit(1, { foreignTable: 'inventory' })
        .maybeSingle();

      if (error) throw error;
      if (!data) throw new Error('Product not found');
      return data as Product;
    },
    enabled: !!id,
    staleTime: 1000 * 60 * 15, // Cache for 15 minutes
    gcTime: 1000 * 60 * 30, // Keep in memory for 30 minutes
    refetchOnWindowFocus: false,
    refetchOnMount: false,
  });
};
