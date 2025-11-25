import { useInfiniteQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import type { Brand } from '@/hooks/useBrands';
import { expandBrandIds } from '@/lib/utils';

const ITEMS_PER_PAGE = 24;

export interface UseInfiniteProductsOptions {
  categorySlug?: string;
  brandIds?: string[];
  genders?: string[];
  minPrice?: number;
  maxPrice?: number;
  movementTypes?: string[];
  minDiscount?: number;
  dialColours?: string[];
  caseSizes?: string[];
  strapColours?: string[];
  strapTypes?: string[];
  sortBy?: 'price_asc' | 'price_desc' | 'newest';
  allBrands?: Brand[];
}

export const useInfiniteProducts = (options: UseInfiniteProductsOptions = {}) => {
  return useInfiniteQuery({
    queryKey: ['products-infinite', options],
    queryFn: async ({ pageParam = 0 }) => {
      if (!supabase) throw new Error('Supabase client not initialized');

      let query = supabase
        .from('products')
        .select(`
          *,
          brand:brands(id, name, slug),
          category:categories(id, name, slug),
          images:product_images(id, image_url, alt_text, sort_order, is_primary),
          inventory:inventory!left(id, quantity, reserved_quantity)
        `)
        .eq('is_active', true)
        .is('deleted_at', null);

      // Apply category filter
      if (options.categorySlug) {
        query = query.eq('category.slug', options.categorySlug);
      }

      // Apply brand filter with expansion for parent brands
      if (options.brandIds && options.brandIds.length > 0) {
        const expandedBrandIds = expandBrandIds(options.brandIds, options.allBrands || []);
        if (expandedBrandIds && expandedBrandIds.length > 0) {
          query = query.in('brand_id', expandedBrandIds);
        }
      }

      // Apply gender filter
      if (options.genders && options.genders.length > 0) {
        query = query.in('gender', options.genders);
      }

      // Apply price range filter
      if (options.minPrice !== undefined) {
        query = query.gte('price', options.minPrice);
      }
      if (options.maxPrice !== undefined) {
        query = query.lte('price', options.maxPrice);
      }

      // Apply movement type filter
      if (options.movementTypes && options.movementTypes.length > 0) {
        query = query.in('movement_type', options.movementTypes);
      }

      // Apply dial colour filter
      if (options.dialColours && options.dialColours.length > 0) {
        query = query.in('dial_colour', options.dialColours);
      }

      // Apply case size filter
      if (options.caseSizes && options.caseSizes.length > 0) {
        query = query.in('case_size', options.caseSizes);
      }

      // Apply strap colour filter
      if (options.strapColours && options.strapColours.length > 0) {
        query = query.in('strap_colour', options.strapColours);
      }

      // Apply strap type filter - check both strap_type and strap_material
      if (options.strapTypes && options.strapTypes.length > 0) {
        query = query.or(
          `strap_type.in.(${options.strapTypes.join(',')}),strap_material.in.(${options.strapTypes.join(',')})`
        );
      }

      // Apply sorting
      if (options.sortBy === 'price_asc') {
        query = query.order('price', { ascending: true });
      } else if (options.sortBy === 'price_desc') {
        query = query.order('price', { ascending: false });
      } else if (options.sortBy === 'newest') {
        query = query.order('created_at', { ascending: false });
      } else {
        // Default sorting: featured first, then by created date
        query = query.order('is_featured', { ascending: false }).order('created_at', { ascending: false });
      }

      // Fetch one extra to check if there are more
      query = query.range(pageParam, pageParam + ITEMS_PER_PAGE);

      const { data, error } = await query;

      if (error) throw error;

      const products = data || [];

      // Apply client-side discount filter if specified
      let filteredProducts = products;
      if (options.minDiscount && options.minDiscount > 0) {
        filteredProducts = products.filter((product: any) => {
          const basePrice = product.base_price || product.price || 0;
          const salePrice = product.sale_price || 0;
          if (salePrice > 0 && basePrice > 0) {
            const discountPercentage = ((basePrice - salePrice) / basePrice) * 100;
            return discountPercentage >= options.minDiscount!;
          }
          return false;
        });
      }

      const hasMore = filteredProducts.length === ITEMS_PER_PAGE + 1;
      const productsToReturn = hasMore ? filteredProducts.slice(0, -1) : filteredProducts;

      return {
        products: productsToReturn,
        nextOffset: hasMore ? pageParam + ITEMS_PER_PAGE : undefined,
        hasMore,
      };
    },
    getNextPageParam: (lastPage) => lastPage.nextOffset,
    initialPageParam: 0,
    staleTime: 1000 * 60 * 5, // 5 minutes
  });
};
