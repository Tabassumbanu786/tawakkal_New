export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "13.0.5"
  }
  public: {
    Tables: {
      addresses: {
        Row: {
          address_line1: string
          address_line2: string | null
          address_type: string
          city: string
          country: string
          created_at: string | null
          full_name: string
          id: string
          is_default: boolean | null
          phone: string | null
          postal_code: string
          state: string
          updated_at: string | null
          user_id: string
        }
        Insert: {
          address_line1: string
          address_line2?: string | null
          address_type: string
          city: string
          country?: string
          created_at?: string | null
          full_name: string
          id?: string
          is_default?: boolean | null
          phone?: string | null
          postal_code: string
          state: string
          updated_at?: string | null
          user_id: string
        }
        Update: {
          address_line1?: string
          address_line2?: string | null
          address_type?: string
          city?: string
          country?: string
          created_at?: string | null
          full_name?: string
          id?: string
          is_default?: boolean | null
          phone?: string | null
          postal_code?: string
          state?: string
          updated_at?: string | null
          user_id?: string
        }
        Relationships: []
      }
      brands: {
        Row: {
          created_at: string | null
          description: string | null
          display_type: string | null
          id: string
          is_active: boolean | null
          logo_url: string | null
          name: string
          parent_id: string | null
          slug: string
          sort_order: number | null
          thumbnail_url: string | null
          updated_at: string | null
        }
        Insert: {
          created_at?: string | null
          description?: string | null
          display_type?: string | null
          id?: string
          is_active?: boolean | null
          logo_url?: string | null
          name: string
          parent_id?: string | null
          slug: string
          sort_order?: number | null
          thumbnail_url?: string | null
          updated_at?: string | null
        }
        Update: {
          created_at?: string | null
          description?: string | null
          display_type?: string | null
          id?: string
          is_active?: boolean | null
          logo_url?: string | null
          name?: string
          parent_id?: string | null
          slug?: string
          sort_order?: number | null
          thumbnail_url?: string | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "brands_parent_id_fkey"
            columns: ["parent_id"]
            isOneToOne: false
            referencedRelation: "brands"
            referencedColumns: ["id"]
          },
        ]
      }
      cart_items: {
        Row: {
          created_at: string | null
          id: string
          product_id: string
          quantity: number
          session_id: string | null
          updated_at: string | null
          user_id: string | null
          variant_id: string | null
        }
        Insert: {
          created_at?: string | null
          id?: string
          product_id: string
          quantity?: number
          session_id?: string | null
          updated_at?: string | null
          user_id?: string | null
          variant_id?: string | null
        }
        Update: {
          created_at?: string | null
          id?: string
          product_id?: string
          quantity?: number
          session_id?: string | null
          updated_at?: string | null
          user_id?: string | null
          variant_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "cart_items_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "cart_items_variant_id_fkey"
            columns: ["variant_id"]
            isOneToOne: false
            referencedRelation: "product_variants"
            referencedColumns: ["id"]
          },
        ]
      }
      categories: {
        Row: {
          created_at: string | null
          description: string | null
          display_type: string | null
          id: string
          is_active: boolean | null
          name: string
          parent_id: string | null
          slug: string
          sort_order: number | null
          thumbnail_url: string | null
          updated_at: string | null
        }
        Insert: {
          created_at?: string | null
          description?: string | null
          display_type?: string | null
          id?: string
          is_active?: boolean | null
          name: string
          parent_id?: string | null
          slug: string
          sort_order?: number | null
          thumbnail_url?: string | null
          updated_at?: string | null
        }
        Update: {
          created_at?: string | null
          description?: string | null
          display_type?: string | null
          id?: string
          is_active?: boolean | null
          name?: string
          parent_id?: string | null
          slug?: string
          sort_order?: number | null
          thumbnail_url?: string | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "categories_parent_id_fkey"
            columns: ["parent_id"]
            isOneToOne: false
            referencedRelation: "categories"
            referencedColumns: ["id"]
          },
        ]
      }
      cms_pages: {
        Row: {
          content: string
          created_at: string
          id: string
          is_active: boolean | null
          meta_description: string | null
          meta_title: string | null
          page_key: string
          title: string
          updated_at: string
        }
        Insert: {
          content: string
          created_at?: string
          id?: string
          is_active?: boolean | null
          meta_description?: string | null
          meta_title?: string | null
          page_key: string
          title: string
          updated_at?: string
        }
        Update: {
          content?: string
          created_at?: string
          id?: string
          is_active?: boolean | null
          meta_description?: string | null
          meta_title?: string | null
          page_key?: string
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      cod_surcharge_ranges: {
        Row: {
          created_at: string | null
          id: string
          is_active: boolean | null
          max_cart_value: number
          min_cart_value: number
          surcharge_amount: number
          updated_at: string | null
        }
        Insert: {
          created_at?: string | null
          id?: string
          is_active?: boolean | null
          max_cart_value: number
          min_cart_value: number
          surcharge_amount: number
          updated_at?: string | null
        }
        Update: {
          created_at?: string | null
          id?: string
          is_active?: boolean | null
          max_cart_value?: number
          min_cart_value?: number
          surcharge_amount?: number
          updated_at?: string | null
        }
        Relationships: []
      }
      contact_messages: {
        Row: {
          admin_notes: string | null
          attachment_name: string | null
          attachment_url: string | null
          created_at: string | null
          email: string
          full_name: string
          gdpr_consent: boolean | null
          id: string
          ip_address: string | null
          is_archived: boolean | null
          message: string
          order_id: string | null
          phone: string
          preferred_contact_method: string | null
          product_id: string | null
          status: string | null
          subject: string
          updated_at: string | null
          user_agent: string | null
        }
        Insert: {
          admin_notes?: string | null
          attachment_name?: string | null
          attachment_url?: string | null
          created_at?: string | null
          email: string
          full_name: string
          gdpr_consent?: boolean | null
          id?: string
          ip_address?: string | null
          is_archived?: boolean | null
          message: string
          order_id?: string | null
          phone: string
          preferred_contact_method?: string | null
          product_id?: string | null
          status?: string | null
          subject: string
          updated_at?: string | null
          user_agent?: string | null
        }
        Update: {
          admin_notes?: string | null
          attachment_name?: string | null
          attachment_url?: string | null
          created_at?: string | null
          email?: string
          full_name?: string
          gdpr_consent?: boolean | null
          id?: string
          ip_address?: string | null
          is_archived?: boolean | null
          message?: string
          order_id?: string | null
          phone?: string
          preferred_contact_method?: string | null
          product_id?: string | null
          status?: string | null
          subject?: string
          updated_at?: string | null
          user_agent?: string | null
        }
        Relationships: []
      }
      coupon_usage: {
        Row: {
          coupon_id: string
          discount_applied: number
          id: string
          order_id: string | null
          used_at: string | null
          user_id: string
        }
        Insert: {
          coupon_id: string
          discount_applied: number
          id?: string
          order_id?: string | null
          used_at?: string | null
          user_id: string
        }
        Update: {
          coupon_id?: string
          discount_applied?: number
          id?: string
          order_id?: string | null
          used_at?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "coupon_usage_coupon_id_fkey"
            columns: ["coupon_id"]
            isOneToOne: false
            referencedRelation: "coupons"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "coupon_usage_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
        ]
      }
      coupons: {
        Row: {
          can_combine_with_others: boolean | null
          code: string
          created_at: string | null
          created_by: string | null
          description: string | null
          discount_type: string
          discount_value: number
          expires_at: string | null
          id: string
          is_active: boolean | null
          max_discount_amount: number | null
          min_cart_value: number | null
          per_user_limit: number | null
          starts_at: string | null
          updated_at: string | null
          usage_count: number | null
          usage_limit: number | null
        }
        Insert: {
          can_combine_with_others?: boolean | null
          code: string
          created_at?: string | null
          created_by?: string | null
          description?: string | null
          discount_type: string
          discount_value: number
          expires_at?: string | null
          id?: string
          is_active?: boolean | null
          max_discount_amount?: number | null
          min_cart_value?: number | null
          per_user_limit?: number | null
          starts_at?: string | null
          updated_at?: string | null
          usage_count?: number | null
          usage_limit?: number | null
        }
        Update: {
          can_combine_with_others?: boolean | null
          code?: string
          created_at?: string | null
          created_by?: string | null
          description?: string | null
          discount_type?: string
          discount_value?: number
          expires_at?: string | null
          id?: string
          is_active?: boolean | null
          max_discount_amount?: number | null
          min_cart_value?: number | null
          per_user_limit?: number | null
          starts_at?: string | null
          updated_at?: string | null
          usage_count?: number | null
          usage_limit?: number | null
        }
        Relationships: []
      }
      exchange_rates: {
        Row: {
          created_at: string
          expires_at: string
          fetched_at: string
          from_currency: string
          id: string
          rate: number
          to_currency: string
        }
        Insert: {
          created_at?: string
          expires_at?: string
          fetched_at?: string
          from_currency?: string
          id?: string
          rate: number
          to_currency?: string
        }
        Update: {
          created_at?: string
          expires_at?: string
          fetched_at?: string
          from_currency?: string
          id?: string
          rate?: number
          to_currency?: string
        }
        Relationships: []
      }
      google_reviews_cache: {
        Row: {
          author_name: string
          author_photo_url: string | null
          created_at: string
          google_review_id: string
          id: string
          is_hidden: boolean | null
          is_pinned: boolean | null
          pin_order: number | null
          rating: number
          relative_time_description: string | null
          text: string | null
          time: number
          updated_at: string
        }
        Insert: {
          author_name: string
          author_photo_url?: string | null
          created_at?: string
          google_review_id: string
          id?: string
          is_hidden?: boolean | null
          is_pinned?: boolean | null
          pin_order?: number | null
          rating: number
          relative_time_description?: string | null
          text?: string | null
          time: number
          updated_at?: string
        }
        Update: {
          author_name?: string
          author_photo_url?: string | null
          created_at?: string
          google_review_id?: string
          id?: string
          is_hidden?: boolean | null
          is_pinned?: boolean | null
          pin_order?: number | null
          rating?: number
          relative_time_description?: string | null
          text?: string | null
          time?: number
          updated_at?: string
        }
        Relationships: []
      }
      google_reviews_settings: {
        Row: {
          auto_refresh_enabled: boolean | null
          created_at: string
          google_reviews_url: string | null
          id: string
          last_fetched_at: string | null
          min_rating: number | null
          place_id: string
          reviews_to_show: number | null
          updated_at: string
        }
        Insert: {
          auto_refresh_enabled?: boolean | null
          created_at?: string
          google_reviews_url?: string | null
          id?: string
          last_fetched_at?: string | null
          min_rating?: number | null
          place_id: string
          reviews_to_show?: number | null
          updated_at?: string
        }
        Update: {
          auto_refresh_enabled?: boolean | null
          created_at?: string
          google_reviews_url?: string | null
          id?: string
          last_fetched_at?: string | null
          min_rating?: number | null
          place_id?: string
          reviews_to_show?: number | null
          updated_at?: string
        }
        Relationships: []
      }
      international_settings: {
        Row: {
          id: string
          setting_key: string
          setting_value: Json
          updated_at: string
        }
        Insert: {
          id?: string
          setting_key: string
          setting_value: Json
          updated_at?: string
        }
        Update: {
          id?: string
          setting_key?: string
          setting_value?: Json
          updated_at?: string
        }
        Relationships: []
      }
      inventory: {
        Row: {
          id: string
          low_stock_threshold: number | null
          product_id: string
          quantity: number
          reserved_quantity: number | null
          updated_at: string | null
          variant_id: string | null
        }
        Insert: {
          id?: string
          low_stock_threshold?: number | null
          product_id: string
          quantity?: number
          reserved_quantity?: number | null
          updated_at?: string | null
          variant_id?: string | null
        }
        Update: {
          id?: string
          low_stock_threshold?: number | null
          product_id?: string
          quantity?: number
          reserved_quantity?: number | null
          updated_at?: string | null
          variant_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "inventory_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: true
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "inventory_variant_id_fkey"
            columns: ["variant_id"]
            isOneToOne: false
            referencedRelation: "product_variants"
            referencedColumns: ["id"]
          },
        ]
      }
      order_items: {
        Row: {
          created_at: string | null
          id: string
          order_id: string
          price: number
          product_id: string
          product_snapshot: Json | null
          quantity: number
          total: number
          variant_id: string | null
        }
        Insert: {
          created_at?: string | null
          id?: string
          order_id: string
          price: number
          product_id: string
          product_snapshot?: Json | null
          quantity: number
          total: number
          variant_id?: string | null
        }
        Update: {
          created_at?: string | null
          id?: string
          order_id?: string
          price?: number
          product_id?: string
          product_snapshot?: Json | null
          quantity?: number
          total?: number
          variant_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "order_items_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "order_items_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "order_items_variant_id_fkey"
            columns: ["variant_id"]
            isOneToOne: false
            referencedRelation: "product_variants"
            referencedColumns: ["id"]
          },
        ]
      }
      orders: {
        Row: {
          advance_amount: number | null
          billing_address_id: string | null
          cod_amount: number | null
          coupon_code: string | null
          coupon_discount: number | null
          created_at: string | null
          currency: string | null
          discount_amount: number | null
          exchange_rate: number | null
          id: string
          is_international: boolean | null
          manual_tracking_status: string | null
          manual_tracking_url: string | null
          notes: string | null
          order_number: string
          original_currency_total: number | null
          payment_method: string | null
          payment_provider: string | null
          payment_status: string | null
          paypal_capture_id: string | null
          paypal_order_id: string | null
          phonepe_transaction_id: string | null
          shipping_address_id: string | null
          shipping_cost: number | null
          shipping_country_code: string | null
          status: string
          subtotal: number
          tax: number | null
          total: number
          updated_at: string | null
          user_id: string | null
        }
        Insert: {
          advance_amount?: number | null
          billing_address_id?: string | null
          cod_amount?: number | null
          coupon_code?: string | null
          coupon_discount?: number | null
          created_at?: string | null
          currency?: string | null
          discount_amount?: number | null
          exchange_rate?: number | null
          id?: string
          is_international?: boolean | null
          manual_tracking_status?: string | null
          manual_tracking_url?: string | null
          notes?: string | null
          order_number: string
          original_currency_total?: number | null
          payment_method?: string | null
          payment_provider?: string | null
          payment_status?: string | null
          paypal_capture_id?: string | null
          paypal_order_id?: string | null
          phonepe_transaction_id?: string | null
          shipping_address_id?: string | null
          shipping_cost?: number | null
          shipping_country_code?: string | null
          status?: string
          subtotal: number
          tax?: number | null
          total: number
          updated_at?: string | null
          user_id?: string | null
        }
        Update: {
          advance_amount?: number | null
          billing_address_id?: string | null
          cod_amount?: number | null
          coupon_code?: string | null
          coupon_discount?: number | null
          created_at?: string | null
          currency?: string | null
          discount_amount?: number | null
          exchange_rate?: number | null
          id?: string
          is_international?: boolean | null
          manual_tracking_status?: string | null
          manual_tracking_url?: string | null
          notes?: string | null
          order_number?: string
          original_currency_total?: number | null
          payment_method?: string | null
          payment_provider?: string | null
          payment_status?: string | null
          paypal_capture_id?: string | null
          paypal_order_id?: string | null
          phonepe_transaction_id?: string | null
          shipping_address_id?: string | null
          shipping_cost?: number | null
          shipping_country_code?: string | null
          status?: string
          subtotal?: number
          tax?: number | null
          total?: number
          updated_at?: string | null
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "orders_billing_address_id_fkey"
            columns: ["billing_address_id"]
            isOneToOne: false
            referencedRelation: "addresses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "orders_shipping_address_id_fkey"
            columns: ["shipping_address_id"]
            isOneToOne: false
            referencedRelation: "addresses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "orders_user_id_profiles_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      payment_providers: {
        Row: {
          created_at: string | null
          credentials: Json | null
          display_name: string
          environment: string | null
          id: string
          is_active: boolean | null
          provider_name: string
          settings: Json | null
          updated_at: string | null
        }
        Insert: {
          created_at?: string | null
          credentials?: Json | null
          display_name: string
          environment?: string | null
          id?: string
          is_active?: boolean | null
          provider_name: string
          settings?: Json | null
          updated_at?: string | null
        }
        Update: {
          created_at?: string | null
          credentials?: Json | null
          display_name?: string
          environment?: string | null
          id?: string
          is_active?: boolean | null
          provider_name?: string
          settings?: Json | null
          updated_at?: string | null
        }
        Relationships: []
      }
      product_images: {
        Row: {
          alt_text: string | null
          created_at: string | null
          id: string
          image_url: string
          is_primary: boolean | null
          product_id: string
          sort_order: number | null
        }
        Insert: {
          alt_text?: string | null
          created_at?: string | null
          id?: string
          image_url: string
          is_primary?: boolean | null
          product_id: string
          sort_order?: number | null
        }
        Update: {
          alt_text?: string | null
          created_at?: string | null
          id?: string
          image_url?: string
          is_primary?: boolean | null
          product_id?: string
          sort_order?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "product_images_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
        ]
      }
      product_relationships: {
        Row: {
          created_at: string | null
          id: string
          product_id: string | null
          related_product_id: string | null
          relationship_type: string | null
        }
        Insert: {
          created_at?: string | null
          id?: string
          product_id?: string | null
          related_product_id?: string | null
          relationship_type?: string | null
        }
        Update: {
          created_at?: string | null
          id?: string
          product_id?: string | null
          related_product_id?: string | null
          relationship_type?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "product_relationships_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "product_relationships_related_product_id_fkey"
            columns: ["related_product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
        ]
      }
      product_variants: {
        Row: {
          compare_at_price: number | null
          created_at: string | null
          id: string
          is_active: boolean | null
          name: string
          price: number | null
          product_id: string
          sku: string | null
          updated_at: string | null
        }
        Insert: {
          compare_at_price?: number | null
          created_at?: string | null
          id?: string
          is_active?: boolean | null
          name: string
          price?: number | null
          product_id: string
          sku?: string | null
          updated_at?: string | null
        }
        Update: {
          compare_at_price?: number | null
          created_at?: string | null
          id?: string
          is_active?: boolean | null
          name?: string
          price?: number | null
          product_id?: string
          sku?: string | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "product_variants_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
        ]
      }
      products: {
        Row: {
          barcode: string | null
          bezel_type: string | null
          brand_id: string | null
          case_material: string | null
          case_size: string | null
          category_id: string | null
          compare_at_price: number | null
          cost_price: number | null
          created_at: string | null
          deleted_at: string | null
          deleted_by: string | null
          deletion_reason: string | null
          description: string | null
          dial_colour: string | null
          gender: string | null
          id: string
          is_active: boolean | null
          is_featured: boolean | null
          long_description: string | null
          meta_description: string | null
          meta_title: string | null
          movement_type: string | null
          name: string
          parent_product_id: string | null
          price: number
          sku: string | null
          slug: string
          strap_colour: string | null
          strap_material: string | null
          strap_size: string | null
          strap_type: string | null
          updated_at: string | null
          warranty_period: string | null
          water_resistance: string | null
        }
        Insert: {
          barcode?: string | null
          bezel_type?: string | null
          brand_id?: string | null
          case_material?: string | null
          case_size?: string | null
          category_id?: string | null
          compare_at_price?: number | null
          cost_price?: number | null
          created_at?: string | null
          deleted_at?: string | null
          deleted_by?: string | null
          deletion_reason?: string | null
          description?: string | null
          dial_colour?: string | null
          gender?: string | null
          id?: string
          is_active?: boolean | null
          is_featured?: boolean | null
          long_description?: string | null
          meta_description?: string | null
          meta_title?: string | null
          movement_type?: string | null
          name: string
          parent_product_id?: string | null
          price: number
          sku?: string | null
          slug: string
          strap_colour?: string | null
          strap_material?: string | null
          strap_size?: string | null
          strap_type?: string | null
          updated_at?: string | null
          warranty_period?: string | null
          water_resistance?: string | null
        }
        Update: {
          barcode?: string | null
          bezel_type?: string | null
          brand_id?: string | null
          case_material?: string | null
          case_size?: string | null
          category_id?: string | null
          compare_at_price?: number | null
          cost_price?: number | null
          created_at?: string | null
          deleted_at?: string | null
          deleted_by?: string | null
          deletion_reason?: string | null
          description?: string | null
          dial_colour?: string | null
          gender?: string | null
          id?: string
          is_active?: boolean | null
          is_featured?: boolean | null
          long_description?: string | null
          meta_description?: string | null
          meta_title?: string | null
          movement_type?: string | null
          name?: string
          parent_product_id?: string | null
          price?: number
          sku?: string | null
          slug?: string
          strap_colour?: string | null
          strap_material?: string | null
          strap_size?: string | null
          strap_type?: string | null
          updated_at?: string | null
          warranty_period?: string | null
          water_resistance?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "products_brand_id_fkey"
            columns: ["brand_id"]
            isOneToOne: false
            referencedRelation: "brands"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "products_category_id_fkey"
            columns: ["category_id"]
            isOneToOne: false
            referencedRelation: "categories"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "products_parent_product_id_fkey"
            columns: ["parent_product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          billing_address: string | null
          billing_city: string | null
          billing_country: string | null
          billing_postal_code: string | null
          billing_state: string | null
          created_at: string
          email: string
          full_name: string | null
          id: string
          phone: string | null
          shipping_address: string | null
          shipping_city: string | null
          shipping_country: string | null
          shipping_postal_code: string | null
          shipping_state: string | null
          updated_at: string
          use_same_address: boolean | null
        }
        Insert: {
          billing_address?: string | null
          billing_city?: string | null
          billing_country?: string | null
          billing_postal_code?: string | null
          billing_state?: string | null
          created_at?: string
          email: string
          full_name?: string | null
          id: string
          phone?: string | null
          shipping_address?: string | null
          shipping_city?: string | null
          shipping_country?: string | null
          shipping_postal_code?: string | null
          shipping_state?: string | null
          updated_at?: string
          use_same_address?: boolean | null
        }
        Update: {
          billing_address?: string | null
          billing_city?: string | null
          billing_country?: string | null
          billing_postal_code?: string | null
          billing_state?: string | null
          created_at?: string
          email?: string
          full_name?: string | null
          id?: string
          phone?: string | null
          shipping_address?: string | null
          shipping_city?: string | null
          shipping_country?: string | null
          shipping_postal_code?: string | null
          shipping_state?: string | null
          updated_at?: string
          use_same_address?: boolean | null
        }
        Relationships: []
      }
      reviews: {
        Row: {
          comment: string | null
          created_at: string | null
          id: string
          is_approved: boolean | null
          product_id: string
          rating: number
          title: string | null
          updated_at: string | null
          user_id: string | null
        }
        Insert: {
          comment?: string | null
          created_at?: string | null
          id?: string
          is_approved?: boolean | null
          product_id: string
          rating: number
          title?: string | null
          updated_at?: string | null
          user_id?: string | null
        }
        Update: {
          comment?: string | null
          created_at?: string | null
          id?: string
          is_approved?: boolean | null
          product_id?: string
          rating?: number
          title?: string | null
          updated_at?: string | null
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "reviews_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
        ]
      }
      role_module_permissions: {
        Row: {
          created_at: string | null
          id: string
          is_visible: boolean
          module_name: string
          role: Database["public"]["Enums"]["app_role"]
          updated_at: string | null
        }
        Insert: {
          created_at?: string | null
          id?: string
          is_visible?: boolean
          module_name: string
          role: Database["public"]["Enums"]["app_role"]
          updated_at?: string | null
        }
        Update: {
          created_at?: string | null
          id?: string
          is_visible?: boolean
          module_name?: string
          role?: Database["public"]["Enums"]["app_role"]
          updated_at?: string | null
        }
        Relationships: []
      }
      shipment_tracking: {
        Row: {
          awb_number: string | null
          created_at: string | null
          current_status: string | null
          delivered_at: string | null
          id: string
          order_id: string
          pickup_scheduled_at: string | null
          provider: string
          shipment_data: Json | null
          shipment_id: string | null
          tracking_events: Json | null
          tracking_url: string | null
          updated_at: string | null
        }
        Insert: {
          awb_number?: string | null
          created_at?: string | null
          current_status?: string | null
          delivered_at?: string | null
          id?: string
          order_id: string
          pickup_scheduled_at?: string | null
          provider: string
          shipment_data?: Json | null
          shipment_id?: string | null
          tracking_events?: Json | null
          tracking_url?: string | null
          updated_at?: string | null
        }
        Update: {
          awb_number?: string | null
          created_at?: string | null
          current_status?: string | null
          delivered_at?: string | null
          id?: string
          order_id?: string
          pickup_scheduled_at?: string | null
          provider?: string
          shipment_data?: Json | null
          shipment_id?: string | null
          tracking_events?: Json | null
          tracking_url?: string | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "shipment_tracking_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
        ]
      }
      shipping_countries: {
        Row: {
          country_code: string
          country_name: string
          created_at: string
          id: string
          is_domestic: boolean
          is_enabled: boolean
          shipping_fee_usd: number | null
          updated_at: string
        }
        Insert: {
          country_code: string
          country_name: string
          created_at?: string
          id?: string
          is_domestic?: boolean
          is_enabled?: boolean
          shipping_fee_usd?: number | null
          updated_at?: string
        }
        Update: {
          country_code?: string
          country_name?: string
          created_at?: string
          id?: string
          is_domestic?: boolean
          is_enabled?: boolean
          shipping_fee_usd?: number | null
          updated_at?: string
        }
        Relationships: []
      }
      shipping_providers: {
        Row: {
          base_url: string
          channel_id: string | null
          created_at: string | null
          default_package_settings: Json | null
          display_name: string
          environment: string | null
          id: string
          is_active: boolean | null
          is_default: boolean | null
          pickup_address: Json | null
          pickup_location: string | null
          provider_name: string
          updated_at: string | null
          warehouse_id: string | null
        }
        Insert: {
          base_url: string
          channel_id?: string | null
          created_at?: string | null
          default_package_settings?: Json | null
          display_name: string
          environment?: string | null
          id?: string
          is_active?: boolean | null
          is_default?: boolean | null
          pickup_address?: Json | null
          pickup_location?: string | null
          provider_name: string
          updated_at?: string | null
          warehouse_id?: string | null
        }
        Update: {
          base_url?: string
          channel_id?: string | null
          created_at?: string | null
          default_package_settings?: Json | null
          display_name?: string
          environment?: string | null
          id?: string
          is_active?: boolean | null
          is_default?: boolean | null
          pickup_address?: Json | null
          pickup_location?: string | null
          provider_name?: string
          updated_at?: string | null
          warehouse_id?: string | null
        }
        Relationships: []
      }
      transactions: {
        Row: {
          amount: number
          created_at: string | null
          id: string
          order_id: string
          payment_instrument: Json | null
          phonepe_transaction_id: string | null
          response_data: Json | null
          status: string
          transaction_id: string
          updated_at: string | null
        }
        Insert: {
          amount: number
          created_at?: string | null
          id?: string
          order_id: string
          payment_instrument?: Json | null
          phonepe_transaction_id?: string | null
          response_data?: Json | null
          status?: string
          transaction_id: string
          updated_at?: string | null
        }
        Update: {
          amount?: number
          created_at?: string | null
          id?: string
          order_id?: string
          payment_instrument?: Json | null
          phonepe_transaction_id?: string | null
          response_data?: Json | null
          status?: string
          transaction_id?: string
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "transactions_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
        ]
      }
      user_id_mapping: {
        Row: {
          created_at: string | null
          id: string
          migrated_at: string | null
          new_user_id: string | null
          old_email: string
          old_user_id: string
        }
        Insert: {
          created_at?: string | null
          id?: string
          migrated_at?: string | null
          new_user_id?: string | null
          old_email: string
          old_user_id: string
        }
        Update: {
          created_at?: string | null
          id?: string
          migrated_at?: string | null
          new_user_id?: string | null
          old_email?: string
          old_user_id?: string
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          created_at: string | null
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Insert: {
          created_at?: string | null
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          created_at?: string | null
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
      velocity_auth_tokens: {
        Row: {
          access_token: string
          created_at: string | null
          expires_at: string
          id: string
          last_refreshed_at: string | null
          token_type: string | null
        }
        Insert: {
          access_token: string
          created_at?: string | null
          expires_at: string
          id?: string
          last_refreshed_at?: string | null
          token_type?: string | null
        }
        Update: {
          access_token?: string
          created_at?: string | null
          expires_at?: string
          id?: string
          last_refreshed_at?: string | null
          token_type?: string | null
        }
        Relationships: []
      }
      webhook_logs: {
        Row: {
          created_at: string | null
          error_message: string | null
          event_type: string | null
          id: string
          payload: Json | null
          processed: boolean | null
          provider: string
        }
        Insert: {
          created_at?: string | null
          error_message?: string | null
          event_type?: string | null
          id?: string
          payload?: Json | null
          processed?: boolean | null
          provider: string
        }
        Update: {
          created_at?: string | null
          error_message?: string | null
          event_type?: string | null
          id?: string
          payload?: Json | null
          processed?: boolean | null
          provider?: string
        }
        Relationships: []
      }
      wishlist: {
        Row: {
          created_at: string | null
          id: string
          product_id: string
          user_id: string
        }
        Insert: {
          created_at?: string | null
          id?: string
          product_id: string
          user_id: string
        }
        Update: {
          created_at?: string | null
          id?: string
          product_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "wishlist_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      count_low_stock_products: { Args: never; Returns: number }
      count_out_of_stock_products: { Args: never; Returns: number }
      decrement_product_inventory: {
        Args: { p_product_id: string; p_quantity: number }
        Returns: boolean
      }
      generate_order_number: { Args: never; Returns: string }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      has_role_or_higher: {
        Args: {
          _required_role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      restore_product_inventory: {
        Args: { p_product_id: string; p_quantity: number }
        Returns: boolean
      }
    }
    Enums: {
      app_role: "admin" | "user" | "super_admin" | "agent"
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {
      app_role: ["admin", "user", "super_admin", "agent"],
    },
  },
} as const
