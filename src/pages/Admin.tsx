import React, { useState, useMemo, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  Plus,
  Edit,
  Trash2,
  Eye,
  EyeOff,
  Package,
  Tag,
  FolderTree,
  Save,
  X,
  Ticket,
  AlertCircle,
  Copy,
  MoreVertical,
  Upload,
  ChevronDown,
  ChevronRight,
  TrendingUp,
  TrendingDown,
  BarChart3,
  AlertTriangle,
  Star,
  Layers,
  RefreshCw,
  Shield,
  CheckCircle,
  XCircle,
  GitBranch,
  Search,
  Download,
  FileSpreadsheet,
} from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useIsMobile } from "@/hooks/use-mobile";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useAuth } from "@/contexts/AuthContext";
import { useUserRole } from "@/hooks/useUserRole";
import { useModulePermissions } from "@/hooks/useModulePermissions";
import { useProducts } from "@/hooks/useProducts";
import { useCategories } from "@/hooks/useCategories";
import { useCMSPages, type CMSPage } from "@/hooks/useCMSPages";
import { useQueryClient, useQuery } from "@tanstack/react-query";
import { useInventory } from "@/hooks/useInventory";
import { ProductCardSkeleton } from "@/components/ProductCardSkeleton";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { FileUpload } from "@/components/FileUpload";
import { uploadMultipleFiles, isImageFile, isVideoFile, processImageFile, deleteFile } from "@/lib/storage";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import type { Product } from "@/hooks/useProducts";
import { CSVImport } from "@/components/CSVImport";
import AdminGoogleReviews from "./AdminGoogleReviews";
import AdminOrders from "./AdminOrders";
import AdminShipping from "./AdminShipping";
import AdminImageMigration from "./AdminImageMigration";
import AdminImageCleanup from "./AdminImageCleanup";
import AdminStorageBrowser from "./AdminStorageBrowser";
import AdminPaymentProviders from "./AdminPaymentProviders";
import AdminCodSettings from "./AdminCodSettings";
import AdminCustomers from "./AdminCustomers";
import AdminModulePermissions from "./AdminModulePermissions";
import { useProductsCount } from "@/hooks/useProductsCount";
import { useAdminStatistics } from "@/hooks/useAdminStatistics";
import { Skeleton } from "@/components/ui/skeleton";
import { useBulkProductActions } from "@/hooks/useBulkProductActions";
import { AdminPagination } from "@/components/AdminPagination";

const useAvailableStock = (productId: string) => {
  const { data, isLoading } = useInventory(productId);
  const availableQuantity = data ? data.quantity - (data.reserved_quantity || 0) : 0;
  const isLowStock = data && availableQuantity <= (data.low_stock_threshold || 1);
  return { availableQuantity, isLowStock, isLoading };
};

const Admin = () => {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const isMobile = useIsMobile();
  const { user, loading: authLoading } = useAuth();
  const { isSuperAdmin, isAdmin, isAgent, hasRoleOrHigher, isLoading: roleLoading } = useUserRole();
  const { canAccessModule, isLoading: permissionsLoading } = useModulePermissions();

  // Pagination state - Products
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(20);

  // Pagination state - Brands
  const [brandsCurrentPage, setBrandsCurrentPage] = useState(1);
  const [brandsPageSize, setBrandsPageSize] = useState(10);

  // Pagination state - Categories
  const [categoriesCurrentPage, setCategoriesCurrentPage] = useState(1);
  const [categoriesPageSize, setCategoriesPageSize] = useState(10);

  // Pagination state - CMS Pages
  const [cmsCurrentPage, setCmsCurrentPage] = useState(1);
  const [cmsPageSize, setCmsPageSize] = useState(10);

  // Search state
  const [searchQuery, setSearchQuery] = useState("");
  const [debouncedSearchQuery, setDebouncedSearchQuery] = useState("");

  // Debounce search query to avoid too many API calls
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearchQuery(searchQuery);
    }, 500); // Wait 500ms after user stops typing

    return () => clearTimeout(timer);
  }, [searchQuery]);

  // Export products to CSV
  const exportToCSV = () => {
    if (!products.length) {
      toast.error("No products to export", {
        description: "There are no products matching your current filters.",
      });
      return;
    }

    const headers = [
      "SKU",
      "Name",
      "Brand",
      "Category",
      "Price",
      "Compare At Price",
      "Cost Price",
      "Stock",
      "Status",
      "Gender",
      "Movement Type",
      "Case Size",
      "Dial Color",
      "Strap Type",
      "Water Resistance",
      "Created At",
    ];

    const csvData = products.map((product) => {
      const inventory = Array.isArray(product.inventory) ? product.inventory[0] : product.inventory;
      const availableQty = inventory ? inventory.quantity - (inventory.reserved_quantity || 0) : 0;
      return [
        product.sku || "",
        `"${(product.name || "").replace(/"/g, '""')}"`,
        `"${(product.brand?.name || "").replace(/"/g, '""')}"`,
        `"${(product.category?.name || "").replace(/"/g, '""')}"`,
        product.price || 0,
        product.compare_at_price || "",
        product.cost_price || "",
        availableQty,
        product.is_active ? "Active" : "Inactive",
        product.gender || "",
        product.movement_type || "",
        product.case_size || "",
        product.dial_colour || "",
        product.strap_type || "",
        product.water_resistance || "",
        new Date(product.created_at || "").toLocaleDateString(),
      ].join(",");
    });

    const csv = [headers.join(","), ...csvData].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const link = document.createElement("a");
    const url = URL.createObjectURL(blob);

    link.setAttribute("href", url);
    link.setAttribute("download", `products-export-${new Date().toISOString().split("T")[0]}.csv`);
    link.style.visibility = "hidden";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    toast.success("Export successful", {
      description: `Exported ${products.length} products to CSV.`,
    });
  };

  // Export products to Excel format (CSV that opens in Excel)
  const exportToExcel = () => {
    if (!products.length) {
      toast.error("No products to export", {
        description: "There are no products matching your current filters.",
      });
      return;
    }

    const headers = [
      "SKU",
      "Name",
      "Brand",
      "Category",
      "Price",
      "Compare At Price",
      "Cost Price",
      "Stock",
      "Status",
      "Gender",
      "Movement Type",
      "Case Size",
      "Dial Color",
      "Strap Type",
      "Water Resistance",
      "Created At",
    ];

    const excelData = products.map((product) => {
      const inventory = Array.isArray(product.inventory) ? product.inventory[0] : product.inventory;
      const availableQty = inventory ? inventory.quantity - (inventory.reserved_quantity || 0) : 0;
      return [
        product.sku || "",
        product.name || "",
        product.brand?.name || "",
        product.category?.name || "",
        product.price || 0,
        product.compare_at_price || "",
        product.cost_price || "",
        availableQty,
        product.is_active ? "Active" : "Inactive",
        product.gender || "",
        product.movement_type || "",
        product.case_size || "",
        product.dial_colour || "",
        product.strap_type || "",
        product.water_resistance || "",
        new Date(product.created_at || "").toLocaleDateString(),
      ].join("\t");
    });

    const excel = [headers.join("\t"), ...excelData].join("\n");
    const blob = new Blob([excel], { type: "application/vnd.ms-excel;charset=utf-8;" });
    const link = document.createElement("a");
    const url = URL.createObjectURL(blob);

    link.setAttribute("href", url);
    link.setAttribute("download", `products-export-${new Date().toISOString().split("T")[0]}.xls`);
    link.style.visibility = "hidden";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    toast.success("Export successful", {
      description: `Exported ${products.length} products to Excel.`,
    });
  };

  // Product filter state (must be before useProducts hook)
  const [productFilter, setProductFilter] = useState<
    "all" | "active" | "inactive" | "low-stock" | "out-of-stock" | "featured" | "deleted"
  >("all");

  // Helper to change filter and reset pagination
  const handleProductFilterChange = (filter: typeof productFilter) => {
    setProductFilter(filter);
    setCurrentPage(1); // Reset to first page when filter changes
  };

  // Compute products query options based on filter
  const productsOptions = useMemo(() => {
    const baseOptions = {
      limit: pageSize,
      offset: (currentPage - 1) * pageSize,
      searchQuery: debouncedSearchQuery || undefined,
    };

    switch (productFilter) {
      case "active":
        return { ...baseOptions, isActive: true };
      case "inactive":
        return { ...baseOptions, isActive: false };
      case "featured":
        return { ...baseOptions, featured: true, includeInactive: true };
      case "out-of-stock":
        // Use database-level filtering for out-of-stock (active products only)
        return { ...baseOptions, outOfStock: true };
      case "low-stock":
        // Use database-level filtering for low-stock (active products only)
        return { ...baseOptions, lowStock: true };
      case "deleted":
        // Show deleted products only
        return { ...baseOptions, includeInactive: true, includeDeleted: true, showOnlyDeleted: true };
      default:
        return { ...baseOptions, includeInactive: true, includeDeleted: false };
    }
  }, [pageSize, currentPage, productFilter, debouncedSearchQuery]);

  const { data: productsData, isLoading: productsLoading } = useProducts(productsOptions);
  const products = productsData?.products || [];
  const searchResultsCount = productsData?.totalCount;

  // Fetch ALL brands (including sub-brands) for admin panel
  const { data: brands = [] } = useQuery({
    queryKey: ["admin-all-brands"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("brands")
        .select("*")
        .eq("is_active", true)
        .order("name", { ascending: true });

      if (error) throw error;
      return data || [];
    },
  });

  const { data: categories = [] } = useCategories();
  const { data: cmsPages = [] } = useCMSPages();

  // Fetch admin statistics from edge function
  const { data: statistics, isLoading: statsLoading } = useAdminStatistics();

  // Get statistics from edge function or use defaults
  const productsStats = statistics?.products || {
    total: 0,
    active: 0,
    inactive: 0,
    featured: 0,
    lowStock: 0,
    outOfStock: 0,
    deleted: 0,
  };

  // Calculate count based on current filter or search
  const getFilteredCount = () => {
    // If there's a search query or filter active and we have search results count, use it
    if (debouncedSearchQuery && searchResultsCount !== undefined) {
      return searchResultsCount;
    }

    // Otherwise use statistics
    switch (productFilter) {
      case "active":
        return productsStats.active;
      case "inactive":
        return productsStats.inactive;
      case "featured":
        return productsStats.featured;
      case "low-stock":
        return productsStats.lowStock;
      case "out-of-stock":
        return productsStats.outOfStock;
      case "deleted":
        return productsStats.deleted;
      case "all":
      default:
        return productsStats.total;
    }
  };

  const totalFilteredProducts = getFilteredCount();
  const totalPages = Math.ceil(totalFilteredProducts / pageSize);

  const brandsStats = statistics?.brands || {
    total: 0,
    active: 0,
    inactive: 0,
    parent: 0,
    sub: 0,
  };

  const categoriesStats = statistics?.categories || {
    total: 0,
    active: 0,
    inactive: 0,
  };

  React.useEffect(() => {
    if (!authLoading && !user) {
      navigate("/login");
      return;
    }

    // Verify admin/agent role - allow super_admin, admin, and agent
    if (!authLoading && !roleLoading && user && !hasRoleOrHigher("agent")) {
      toast.error("Unauthorized: Admin access required");
      navigate("/");
    }
  }, [user, authLoading, hasRoleOrHigher, roleLoading, navigate]);

  const [isAddFormOpen, setIsAddFormOpen] = useState(false);

  const [newProduct, setNewProduct] = useState({
    name: "",
    description: "",
    base_price: "",
    sku: "",
    slug: "",
    brand_id: "",
    parent_brand_id: "",
    category_id: "",
    stock_quantity: "1",
    low_stock_threshold: "1",
    case_size: "",
    dial_colour: "",
    bezel_type: "",
    strap_size: "",
    strap_material: "",
    case_material: "",
    movement_type: "",
    water_resistance: "",
    warranty_period: "",
  });

  const [isCreatingVariant, setIsCreatingVariant] = useState(false);
  const [parentProductForVariant, setParentProductForVariant] = useState<Product | null>(null);

  // Bulk selection and deletion state
  const [selectedProducts, setSelectedProducts] = useState<Set<string>>(new Set());
  const [isBulkDeleteDialogOpen, setIsBulkDeleteDialogOpen] = useState(false);
  const [isBulkInactiveDialogOpen, setIsBulkInactiveDialogOpen] = useState(false);
  const [isPermanentDeleteDialogOpen, setIsPermanentDeleteDialogOpen] = useState(false);
  const [selectAllProducts, setSelectAllProducts] = useState(false);
  const [bulkActionDialogOpen, setBulkActionDialogOpen] = useState(false);
  const [bulkActionType, setBulkActionType] = useState<
    "mark_all_active_inactive" | "mark_all_inactive_active" | "mark_all_inactive" | null
  >(null);

  const bulkActions = useBulkProductActions();

  // Validation errors state
  const [validationErrors, setValidationErrors] = useState<Record<string, string>>({});

  // Duplicate product dialog state
  const [isDuplicateDialogOpen, setIsDuplicateDialogOpen] = useState(false);
  const [markAsVariant, setMarkAsVariant] = useState(false);
  const [sourceProductForDuplicate, setSourceProductForDuplicate] = useState<Product | null>(null);

  const [selectedImageFiles, setSelectedImageFiles] = useState<File[]>([]);
  const [selectedVideoFiles, setSelectedVideoFiles] = useState<File[]>([]);
  const [newImageUrls, setNewImageUrls] = useState<string[]>([]);
  const [newVideoUrls, setNewVideoUrls] = useState<string[]>([]);
  const [isUploading, setIsUploading] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [resetFileUpload, setResetFileUpload] = useState(0); // Trigger to reset FileUpload components

  // Brand management state
  const [newBrand, setNewBrand] = useState({
    name: "",
    description: "",
    slug: "",
    logo_url: "",
    parent_id: "",
    display_type: "default",
    thumbnail_url: "",
  });
  const [editingBrand, setEditingBrand] = useState<any>(null);
  const [isBrandDialogOpen, setIsBrandDialogOpen] = useState(false);
  const [selectedBrands, setSelectedBrands] = useState<Set<string>>(new Set());
  const [isBulkDeleteBrandDialogOpen, setIsBulkDeleteBrandDialogOpen] = useState(false);
  const [selectedBrandImageFile, setSelectedBrandImageFile] = useState<File | null>(null);
  const [expandedBrands, setExpandedBrands] = useState<Set<string>>(new Set());

  // Category management state
  const [newCategory, setNewCategory] = useState({
    name: "",
    description: "",
    slug: "",
    parent_id: "",
    display_type: "default",
    thumbnail_url: "",
  });
  const [editingCategory, setEditingCategory] = useState<any>(null);
  const [isCategoryDialogOpen, setIsCategoryDialogOpen] = useState(false);
  const [selectedCategoryImageFile, setSelectedCategoryImageFile] = useState<File | null>(null);

  // CMS management state
  const [editingCMSPage, setEditingCMSPage] = useState<CMSPage | null>(null);
  const [isCMSDialogOpen, setIsCMSDialogOpen] = useState(false);
  const [cmsFormData, setCmsFormData] = useState({
    title: "",
    meta_title: "",
    meta_description: "",
    content: "",
  });

  // Filter out variant products (parent_product_id is not null)
  // Database filtering is now applied for all filters including low-stock and out-of-stock
  const filteredProducts = useMemo(() => {
    return products.filter((p) => !(p as any).parent_product_id);
  }, [products]);

  const handleCreateVariant = (product: Product) => {
    setIsAddFormOpen(true);
    setParentProductForVariant(product);
    setIsCreatingVariant(true);
    setNewProduct({
      name: product.name,
      description: product.description || "",
      base_price: product.price.toString(),
      sku: `${product.sku}-V${Date.now()}`,
      slug: `${product.slug}-v${Date.now()}`,
      brand_id: product.brand_id || "",
      parent_brand_id: "",
      category_id: product.category_id || "",
      stock_quantity: "1",
      low_stock_threshold: "1",
      case_size: (product as any).case_size || "",
      dial_colour: "",
      bezel_type: (product as any).bezel_type || "",
      strap_size: (product as any).strap_size || "",
      strap_material: (product as any).strap_material || "",
      case_material: (product as any).case_material || "",
      movement_type: (product as any).movement_type || "",
      water_resistance: (product as any).water_resistance || "",
      warranty_period: (product as any).warranty_period || "",
    });
    setNewImageUrls([]);
    setNewVideoUrls([]);
    setResetFileUpload((prev) => prev + 1);
  };

  const handleEditProduct = (product: Product) => {
    setEditingProduct(product);

    // Determine parent brand and sub-brand
    const productBrand = brands.find((b) => b.id === product.brand_id);
    const parentBrandId = productBrand?.parent_id || product.brand_id || "";
    const subBrandId = productBrand?.parent_id ? product.brand_id : "";

    setNewProduct({
      name: product.name,
      description: product.description || "",
      base_price: product.price.toString(),
      sku: product.sku,
      slug: product.slug || "",
      brand_id: subBrandId,
      parent_brand_id: parentBrandId,
      category_id: product.category_id || "",
      stock_quantity: product.inventory?.[0]?.quantity?.toString() || "1",
      low_stock_threshold: product.inventory?.[0]?.low_stock_threshold?.toString() || "1",
      case_size: product.case_size || "",
      dial_colour: product.dial_colour || "",
      bezel_type: product.bezel_type || "",
      strap_size: product.strap_size || "",
      strap_material: product.strap_material || "",
      case_material: product.case_material || "",
      movement_type: product.movement_type || "",
      water_resistance: product.water_resistance || "",
      warranty_period: product.warranty_period || "",
    });

    // Populate newImageUrls with existing images to prevent accidental deletion
    const existingImageUrls = product.images?.map((img) => img.image_url) || [];
    setNewImageUrls(existingImageUrls);
    setNewVideoUrls([]);
    setIsEditDialogOpen(true);
  };

  const handleUpdateProduct = async () => {
    if (!editingProduct) return;

    if (
      !newProduct.name ||
      !newProduct.sku ||
      !newProduct.base_price ||
      !newProduct.brand_id ||
      !newProduct.category_id
    ) {
      toast.error("Please fill in all required fields (including Sub-Brand)");
      return;
    }

    setIsUploading(true);

    try {
      const { error: productError } = await supabase
        .from("products")
        .update({
          name: newProduct.name,
          description: newProduct.description,
          price: parseFloat(newProduct.base_price),
          sku: newProduct.sku,
          slug: newProduct.slug,
          brand_id: newProduct.brand_id,
          category_id: newProduct.category_id,
          case_size: newProduct.case_size,
          dial_colour: newProduct.dial_colour,
          bezel_type: newProduct.bezel_type,
          strap_size: newProduct.strap_size,
          strap_material: newProduct.strap_material,
          case_material: newProduct.case_material,
          movement_type: newProduct.movement_type,
          water_resistance: newProduct.water_resistance,
          warranty_period: newProduct.warranty_period,
        })
        .eq("id", editingProduct.id);

      if (productError) throw productError;

      // Handle image updates: deletions and additions
      const originalImageUrls = editingProduct.images?.map((img) => img.image_url) || [];
      const deletedImageUrls = originalImageUrls.filter((url) => !newImageUrls.includes(url));
      const trulyNewUrls = newImageUrls.filter((url) => !originalImageUrls.includes(url));

      // Delete removed images from database and storage
      if (deletedImageUrls.length > 0) {
        const { error: deleteError } = await supabase
          .from("product_images")
          .delete()
          .in("image_url", deletedImageUrls)
          .eq("product_id", editingProduct.id);

        if (deleteError) throw deleteError;

        // Delete from storage
        for (const url of deletedImageUrls) {
          try {
            await deleteFile(url);
          } catch (err) {
            console.error("Failed to delete file from storage:", err);
          }
        }
      }

      // Insert only truly new images
      if (trulyNewUrls.length > 0) {
        console.log(`📸 Inserting ${trulyNewUrls.length} new images for product:`, editingProduct.name);

        const currentImagesCount = originalImageUrls.length - deletedImageUrls.length;
        const imageInserts = trulyNewUrls.map((url, index) => ({
          product_id: editingProduct.id,
          image_url: url,
          alt_text: `${newProduct.name} - Image ${currentImagesCount + index + 1}`,
          sort_order: currentImagesCount + index,
          is_primary: currentImagesCount === 0 && index === 0,
        }));

        console.log("📋 Image inserts:", imageInserts);

        const { error: imagesError } = await supabase.from("product_images").insert(imageInserts);

        if (imagesError) {
          console.error("❌ Image insert error:", imagesError);
          throw imagesError;
        }

        console.log("✅ Images saved successfully to database");
      }

      if (editingProduct.inventory?.[0]) {
        const { error: inventoryError } = await supabase
          .from("inventory")
          .update({
            quantity: parseInt(newProduct.stock_quantity) || 1,
            low_stock_threshold: parseInt(newProduct.low_stock_threshold) || 1,
          })
          .eq("id", editingProduct.inventory[0].id);

        if (inventoryError) throw inventoryError;
      }

      const imageChangeSummary = [];
      if (deletedImageUrls.length > 0) imageChangeSummary.push(`${deletedImageUrls.length} deleted`);
      if (trulyNewUrls.length > 0) imageChangeSummary.push(`${trulyNewUrls.length} added`);

      toast.success(
        imageChangeSummary.length > 0
          ? `Product updated! Images: ${imageChangeSummary.join(", ")}`
          : "Product updated successfully!",
      );

      setNewProduct({
        name: "",
        description: "",
        base_price: "",
        sku: "",
        slug: "",
        brand_id: "",
        parent_brand_id: "",
        category_id: "",
        stock_quantity: "1",
        low_stock_threshold: "1",
        case_size: "",
        dial_colour: "",
        bezel_type: "",
        strap_size: "",
        strap_material: "",
        case_material: "",
        movement_type: "",
        water_resistance: "",
        warranty_period: "",
      });
      setSelectedImageFiles([]);
      setSelectedVideoFiles([]);
      setNewImageUrls([]);
      setNewVideoUrls([]);
      setEditingProduct(null);
      setIsEditDialogOpen(false);

      queryClient.invalidateQueries({ queryKey: ["products"] });
      queryClient.invalidateQueries({ queryKey: ["admin-statistics"] });
    } catch (error) {
      console.error("Error updating product:", error);
      toast.error("Failed to update product. Please try again.");
    } finally {
      setIsUploading(false);
    }
  };

  const handleDeleteProduct = async (productId: string, productName: string) => {
    // This is now soft delete - no automatic cleanup
    if (
      !confirm(
        `Are you sure you want to delete "${productName}"? It will be moved to Deleted tab. You can restore it anytime.`,
      )
    ) {
      return;
    }

    try {
      const { error } = await supabase
        .from("products")
        .update({
          deleted_at: new Date().toISOString(),
          deleted_by: user?.id,
          is_active: false,
        })
        .eq("id", productId);

      if (error) {
        console.error("Soft delete error:", error);
        toast.error(`Failed to delete product: ${error.message}`);
        throw error;
      }

      toast.success("Product moved to deleted items");

      // Force refresh queries to update UI and statistics immediately
      await queryClient.invalidateQueries({ queryKey: ["products"] });
      await queryClient.invalidateQueries({ queryKey: ["admin-statistics"] });
      await queryClient.refetchQueries({ queryKey: ["admin-statistics"] });
    } catch (error) {
      console.error("Full delete error:", error);
      toast.error("Failed to delete product. Please try again.");
    }
  };

  const handleRestoreProduct = async (productId: string, productName: string) => {
    try {
      const { error } = await supabase
        .from("products")
        .update({
          deleted_at: null,
          deleted_by: null,
          deletion_reason: null,
          is_active: true,
        })
        .eq("id", productId);

      if (error) throw error;

      toast.success(`"${productName}" restored successfully`);
      queryClient.invalidateQueries({ queryKey: ["products"] });
      queryClient.invalidateQueries({ queryKey: ["admin-statistics"] });
    } catch (error) {
      console.error("Error restoring product:", error);
      toast.error("Failed to restore product. Please try again.");
    }
  };

  const handlePermanentDeleteProducts = async () => {
    if (selectedProducts.size === 0) return;

    try {
      const productIds = Array.from(selectedProducts);
      await bulkActions.permanentlyDeleteProducts(productIds);

      setSelectedProducts(new Set());
      setSelectAllProducts(false);
      setIsPermanentDeleteDialogOpen(false);

      queryClient.invalidateQueries({ queryKey: ["products"] });
      queryClient.invalidateQueries({ queryKey: ["admin-statistics"] });
    } catch (error) {
      console.error("Error permanently deleting products:", error);
    }
  };

  // Bulk delete functions
  const handleSelectProduct = (productId: string) => {
    const newSelected = new Set(selectedProducts);
    if (newSelected.has(productId)) {
      newSelected.delete(productId);
    } else {
      newSelected.add(productId);
    }
    setSelectedProducts(newSelected);
  };

  const handleSelectAll = () => {
    if (selectedProducts.size === filteredProducts.length && !selectAllProducts) {
      setSelectedProducts(new Set());
      setSelectAllProducts(false);
    } else {
      setSelectedProducts(new Set(filteredProducts.map((p) => p.id)));
      setSelectAllProducts(false);
    }
  };

  const handleSelectAllProducts = () => {
    setSelectAllProducts(true);
  };

  const handleBulkDelete = async () => {
    if (selectedProducts.size === 0 && !selectAllProducts) return;

    try {
      if (selectAllProducts) {
        // Determine current filter status based on active tab
        const filterStatus = productFilter === "active" ? "active" : productFilter === "inactive" ? "inactive" : "all";

        // Call executeBulkAction with proper filter to respect current tab
        const result = await bulkActions.executeBulkAction("delete", {
          filter: {
            status: filterStatus,
            searchTerm: debouncedSearchQuery,
          },
        });
        toast.success(result?.message || "All filtered products deleted successfully!");
      } else {
        // Soft delete selected products (don't delete images - they can be restored)
        for (const productId of Array.from(selectedProducts)) {
          await supabase
            .from("products")
            .update({
              deleted_at: new Date().toISOString(),
              deleted_by: user?.id,
              is_active: false,
            })
            .eq("id", productId);
        }
        toast.success(`${selectedProducts.size} product${selectedProducts.size > 1 ? "s" : ""} moved to deleted items`);
      }

      setSelectedProducts(new Set());
      setSelectAllProducts(false);
      setIsBulkDeleteDialogOpen(false);
      queryClient.invalidateQueries({ queryKey: ["products"] });
      queryClient.invalidateQueries({ queryKey: ["admin-statistics"] });
    } catch (error) {
      console.error("Error deleting products:", error);
      toast.error("Failed to delete some products. Please try again.");
    }
  };

  const handleBulkInactive = async () => {
    if (selectedProducts.size === 0 && !selectAllProducts) return;

    try {
      if (selectAllProducts) {
        // Use edge function for all filtered products
        const filterStatus = productFilter === "active" ? "active" : productFilter === "inactive" ? "inactive" : "all";
        await bulkActions.executeBulkAction("mark_inactive", {
          filter: {
            status: filterStatus,
            searchTerm: debouncedSearchQuery,
          },
        });
        toast.success("All filtered products marked as inactive!");
      } else {
        // Use edge function for selected products
        await bulkActions.markSelectedAsInactive(Array.from(selectedProducts));
      }

      setSelectedProducts(new Set());
      setSelectAllProducts(false);
      setIsBulkInactiveDialogOpen(false);
      queryClient.invalidateQueries({ queryKey: ["products"] });
      queryClient.invalidateQueries({ queryKey: ["admin-statistics"] });
    } catch (error) {
      console.error("Error updating products:", error);
    }
  };

  const handleBulkAction = async () => {
    if (!bulkActionType) return;

    try {
      const filterStatus = productFilter === "active" ? "active" : productFilter === "inactive" ? "inactive" : "all";

      switch (bulkActionType) {
        case "mark_all_active_inactive":
          await bulkActions.markAllActiveAsInactive({
            status: "active",
            searchTerm: debouncedSearchQuery,
          });
          break;
        case "mark_all_inactive_active":
          await bulkActions.markAllInactiveAsActive({
            status: "inactive",
            searchTerm: debouncedSearchQuery,
          });
          break;
        case "mark_all_inactive":
          await bulkActions.markAllAsInactive({
            status: filterStatus,
            searchTerm: debouncedSearchQuery,
          });
          break;
      }

      setBulkActionDialogOpen(false);
      setBulkActionType(null);
      setSelectedProducts(new Set());
      setSelectAllProducts(false);
      queryClient.invalidateQueries({ queryKey: ["products"] });
      queryClient.invalidateQueries({ queryKey: ["admin-statistics"] });
    } catch (error) {
      console.error("Bulk action error:", error);
    }
  };

  // Duplicate product function
  const handleDuplicateProduct = (product: Product) => {
    setSourceProductForDuplicate(product);
    setMarkAsVariant(false);
    setNewProduct({
      name: product.name,
      description: product.description || "",
      base_price: product.price.toString(),
      sku: `${product.sku}-${Date.now()}`,
      slug: `${product.slug}-${Date.now()}`,
      brand_id: product.brand_id || "",
      parent_brand_id: "",
      category_id: product.category_id || "",
      stock_quantity: product.inventory?.[0]?.quantity?.toString() || "1",
      low_stock_threshold: product.inventory?.[0]?.low_stock_threshold?.toString() || "1",
      case_size: product.case_size || "",
      dial_colour: product.dial_colour || "",
      bezel_type: product.bezel_type || "",
      strap_size: product.strap_size || "",
      strap_material: product.strap_material || "",
      case_material: product.case_material || "",
      movement_type: product.movement_type || "",
      water_resistance: product.water_resistance || "",
      warranty_period: product.warranty_period || "",
    });
    setNewImageUrls([]);
    setNewVideoUrls([]);
    setValidationErrors({});
    setIsDuplicateDialogOpen(true);
  };

  // URL parameter handler removed - now using dedicated pages

  // ==================== BRAND MANAGEMENT ====================
  const handleAddBrand = async () => {
    if (!newBrand.name || !newBrand.slug) {
      toast.error("Please fill in brand name and slug");
      return;
    }

    try {
      setIsUploading(true);
      let thumbnailUrl = newBrand.thumbnail_url;

      // Upload thumbnail if a file is selected
      if (selectedBrandImageFile) {
        const fileExt = selectedBrandImageFile.name.split(".").pop();
        const fileName = `${Math.random()}.${fileExt}`;
        const filePath = `brands/${fileName}`;

        const { error: uploadError } = await supabase.storage
          .from("product-media")
          .upload(filePath, selectedBrandImageFile);

        if (uploadError) throw uploadError;

        const {
          data: { publicUrl },
        } = supabase.storage.from("product-media").getPublicUrl(filePath);

        thumbnailUrl = publicUrl;
      }

      const { error } = await supabase.from("brands").insert({
        name: newBrand.name,
        description: newBrand.description,
        slug: newBrand.slug,
        logo_url: newBrand.logo_url,
        parent_id: newBrand.parent_id || null,
        display_type: newBrand.display_type || "default",
        thumbnail_url: thumbnailUrl || null,
      });

      if (error) throw error;

      toast.success("Brand added successfully!");
      setNewBrand({
        name: "",
        description: "",
        slug: "",
        logo_url: "",
        parent_id: "",
        display_type: "default",
        thumbnail_url: "",
      });
      setSelectedBrandImageFile(null);
      setIsBrandDialogOpen(false);
      queryClient.invalidateQueries({ queryKey: ["brands"] });
    } catch (error) {
      console.error("Error adding brand:", error);
      toast.error("Failed to add brand. Please try again.");
    } finally {
      setIsUploading(false);
    }
  };

  const handleUpdateBrand = async () => {
    if (!editingBrand || !newBrand.name || !newBrand.slug) {
      toast.error("Please fill in brand name and slug");
      return;
    }

    try {
      setIsUploading(true);
      let thumbnailUrl = newBrand.thumbnail_url;

      // Upload new thumbnail if a file is selected
      if (selectedBrandImageFile) {
        const fileExt = selectedBrandImageFile.name.split(".").pop();
        const fileName = `${Math.random()}.${fileExt}`;
        const filePath = `brands/${fileName}`;

        const { error: uploadError } = await supabase.storage
          .from("product-media")
          .upload(filePath, selectedBrandImageFile);

        if (uploadError) throw uploadError;

        const {
          data: { publicUrl },
        } = supabase.storage.from("product-media").getPublicUrl(filePath);

        thumbnailUrl = publicUrl;
      }

      const { error } = await supabase
        .from("brands")
        .update({
          name: newBrand.name,
          description: newBrand.description,
          slug: newBrand.slug,
          logo_url: newBrand.logo_url,
          parent_id: newBrand.parent_id || null,
          display_type: newBrand.display_type || "default",
          thumbnail_url: thumbnailUrl || null,
        })
        .eq("id", editingBrand.id);

      if (error) throw error;

      toast.success("Brand updated successfully!");
      setNewBrand({
        name: "",
        description: "",
        slug: "",
        logo_url: "",
        parent_id: "",
        display_type: "default",
        thumbnail_url: "",
      });
      setSelectedBrandImageFile(null);
      setEditingBrand(null);
      setIsBrandDialogOpen(false);
      queryClient.invalidateQueries({ queryKey: ["brands"] });
    } catch (error) {
      console.error("Error updating brand:", error);
      toast.error("Failed to update brand. Please try again.");
    } finally {
      setIsUploading(false);
    }
  };

  const handleDeleteBrand = async (brandId: string, brandName: string) => {
    if (!confirm(`Are you sure you want to delete "${brandName}"?`)) {
      return;
    }

    try {
      const { error } = await supabase.from("brands").delete().eq("id", brandId);

      if (error) throw error;

      toast.success("Brand deleted successfully!");
      queryClient.invalidateQueries({ queryKey: ["brands"] });
    } catch (error) {
      console.error("Error deleting brand:", error);
      toast.error("Failed to delete brand. May have related products.");
    }
  };

  const handleEditBrand = (brand: any) => {
    setEditingBrand(brand);
    setNewBrand({
      name: brand.name,
      description: brand.description || "",
      slug: brand.slug,
      logo_url: brand.logo_url || "",
      parent_id: brand.parent_id || "",
      display_type: brand.display_type || "default",
      thumbnail_url: brand.thumbnail_url || "",
    });
    setSelectedBrandImageFile(null);
    setIsBrandDialogOpen(true);
  };

  const handleToggleProductActive = async (productId: string, currentStatus: boolean) => {
    try {
      // Check session first
      const {
        data: { session },
      } = await supabase.auth.getSession();
      if (!session) {
        toast.error("Session expired. Please refresh the page and log in again.");
        return;
      }

      const { error } = await supabase.from("products").update({ is_active: !currentStatus }).eq("id", productId);

      if (error) {
        if (error.code === "42501") {
          toast.error("Permission denied. Try refreshing the page.");
        } else {
          toast.error(error.message || "Failed to update product");
        }
        return;
      }

      toast.success(`Product ${!currentStatus ? "activated" : "deactivated"}!`);
      queryClient.invalidateQueries({ queryKey: ["products"] });
      queryClient.invalidateQueries({ queryKey: ["admin-statistics"] });
    } catch (error: any) {
      console.error("Error toggling product status:", error);
      toast.error("Failed to update product status");
    }
  };

  const handleToggleBrandActive = async (brandId: string, currentStatus: boolean) => {
    try {
      // Check session first
      const {
        data: { session },
      } = await supabase.auth.getSession();
      if (!session) {
        toast.error("Session expired. Please refresh the page and log in again.");
        return;
      }

      const { error } = await supabase.from("brands").update({ is_active: !currentStatus }).eq("id", brandId);

      if (error) {
        if (error.code === "42501") {
          toast.error("Permission denied. Try refreshing the page.");
        } else {
          toast.error(error.message || "Failed to update brand");
        }
        return;
      }

      toast.success(`Brand ${!currentStatus ? "activated" : "deactivated"}!`);
      queryClient.invalidateQueries({ queryKey: ["brands"] });
    } catch (error: any) {
      console.error("Error toggling brand status:", error);
      toast.error("Failed to update brand status");
    }
  };

  const handleSelectBrand = (brandId: string) => {
    setSelectedBrands((prev) => {
      const newSet = new Set(prev);
      if (newSet.has(brandId)) {
        newSet.delete(brandId);
      } else {
        newSet.add(brandId);
      }
      return newSet;
    });
  };

  const handleSelectAllBrands = () => {
    if (selectedBrands.size === brands.length) {
      setSelectedBrands(new Set());
    } else {
      setSelectedBrands(new Set(brands.map((b) => b.id)));
    }
  };

  const handleBulkDeleteBrands = async () => {
    try {
      const { error } = await supabase.from("brands").delete().in("id", Array.from(selectedBrands));

      if (error) throw error;

      toast.success(`${selectedBrands.size} brand(s) deleted successfully!`);
      setSelectedBrands(new Set());
      setIsBulkDeleteBrandDialogOpen(false);
      queryClient.invalidateQueries({ queryKey: ["brands"] });
    } catch (error) {
      console.error("Error deleting brands:", error);
      toast.error("Failed to delete brands. They may have related products.");
    }
  };

  const toggleBrandExpansion = (brandId: string) => {
    setExpandedBrands((prev) => {
      const newSet = new Set(prev);
      if (newSet.has(brandId)) {
        newSet.delete(brandId);
      } else {
        newSet.add(brandId);
      }
      return newSet;
    });
  };

  const handleQuickAddSubBrand = (parentBrand: any) => {
    setNewBrand({
      name: "",
      description: "",
      slug: "",
      logo_url: "",
      parent_id: parentBrand.id,
      display_type: "default",
      thumbnail_url: "",
    });
    setEditingBrand(null);
    setSelectedBrandImageFile(null);
    setIsBrandDialogOpen(true);
  };

  // ==================== CATEGORY MANAGEMENT ====================
  const handleAddCategory = async () => {
    if (!newCategory.name || !newCategory.slug) {
      toast.error("Please fill in category name and slug");
      return;
    }

    try {
      setIsUploading(true);
      let thumbnailUrl = newCategory.thumbnail_url;

      // Upload thumbnail if a file is selected
      if (selectedCategoryImageFile) {
        const fileExt = selectedCategoryImageFile.name.split(".").pop();
        const fileName = `${Math.random()}.${fileExt}`;
        const filePath = `categories/${fileName}`;

        const { error: uploadError } = await supabase.storage
          .from("product-media")
          .upload(filePath, selectedCategoryImageFile);

        if (uploadError) throw uploadError;

        const {
          data: { publicUrl },
        } = supabase.storage.from("product-media").getPublicUrl(filePath);

        thumbnailUrl = publicUrl;
      }

      const { error } = await supabase.from("categories").insert({
        name: newCategory.name,
        description: newCategory.description,
        slug: newCategory.slug,
        parent_id: newCategory.parent_id || null,
        display_type: newCategory.display_type,
        thumbnail_url: thumbnailUrl || null,
      });

      if (error) throw error;

      toast.success("Category added successfully!");
      setNewCategory({
        name: "",
        description: "",
        slug: "",
        parent_id: "",
        display_type: "default",
        thumbnail_url: "",
      });
      setSelectedCategoryImageFile(null);
      setIsCategoryDialogOpen(false);
      queryClient.invalidateQueries({ queryKey: ["categories"] });
    } catch (error) {
      console.error("Error adding category:", error);
      toast.error("Failed to add category. Please try again.");
    } finally {
      setIsUploading(false);
    }
  };

  const handleUpdateCategory = async () => {
    if (!editingCategory || !newCategory.name || !newCategory.slug) {
      toast.error("Please fill in category name and slug");
      return;
    }

    try {
      setIsUploading(true);
      let thumbnailUrl = newCategory.thumbnail_url;

      // Upload new thumbnail if a file is selected
      if (selectedCategoryImageFile) {
        const fileExt = selectedCategoryImageFile.name.split(".").pop();
        const fileName = `${Math.random()}.${fileExt}`;
        const filePath = `categories/${fileName}`;

        const { error: uploadError } = await supabase.storage
          .from("product-media")
          .upload(filePath, selectedCategoryImageFile);

        if (uploadError) throw uploadError;

        const {
          data: { publicUrl },
        } = supabase.storage.from("product-media").getPublicUrl(filePath);

        thumbnailUrl = publicUrl;
      }

      const { error } = await supabase
        .from("categories")
        .update({
          name: newCategory.name,
          description: newCategory.description,
          slug: newCategory.slug,
          parent_id: newCategory.parent_id || null,
          display_type: newCategory.display_type,
          thumbnail_url: thumbnailUrl || null,
        })
        .eq("id", editingCategory.id);

      if (error) throw error;

      toast.success("Category updated successfully!");
      setNewCategory({
        name: "",
        description: "",
        slug: "",
        parent_id: "",
        display_type: "default",
        thumbnail_url: "",
      });
      setEditingCategory(null);
      setSelectedCategoryImageFile(null);
      setIsCategoryDialogOpen(false);
      queryClient.invalidateQueries({ queryKey: ["categories"] });
    } catch (error) {
      console.error("Error updating category:", error);
      toast.error("Failed to update category. Please try again.");
    } finally {
      setIsUploading(false);
    }
  };

  const handleDeleteCategory = async (categoryId: string, categoryName: string) => {
    if (!confirm(`Are you sure you want to delete "${categoryName}"?`)) {
      return;
    }

    try {
      const { error } = await supabase.from("categories").delete().eq("id", categoryId);

      if (error) throw error;

      toast.success("Category deleted successfully!");
      queryClient.invalidateQueries({ queryKey: ["categories"] });
    } catch (error) {
      console.error("Error deleting category:", error);
      toast.error("Failed to delete category. May have related products.");
    }
  };

  const handleEditCategory = (category: any) => {
    setEditingCategory(category);
    setNewCategory({
      name: category.name,
      description: category.description || "",
      slug: category.slug,
      parent_id: category.parent_id || "",
      display_type: category.display_type || "default",
      thumbnail_url: category.thumbnail_url || "",
    });
    setSelectedCategoryImageFile(null);
    setIsCategoryDialogOpen(true);
  };

  // ==================== CMS PAGE MANAGEMENT ====================
  const handleEditCMSPage = (page: CMSPage) => {
    setEditingCMSPage(page);
    setCmsFormData({
      title: page.title,
      meta_title: page.meta_title || "",
      meta_description: page.meta_description || "",
      content: page.content,
    });
    setIsCMSDialogOpen(true);
  };

  const handleUpdateCMSPage = async () => {
    if (!editingCMSPage || !cmsFormData.title || !cmsFormData.content) {
      toast.error("Please fill in title and content");
      return;
    }

    try {
      const { error } = await supabase
        .from("cms_pages")
        .update({
          title: cmsFormData.title,
          meta_title: cmsFormData.meta_title || null,
          meta_description: cmsFormData.meta_description || null,
          content: cmsFormData.content,
        })
        .eq("id", editingCMSPage.id);

      if (error) throw error;

      toast.success("CMS page updated successfully!");
      setCmsFormData({ title: "", meta_title: "", meta_description: "", content: "" });
      setEditingCMSPage(null);
      setIsCMSDialogOpen(false);
      queryClient.invalidateQueries({ queryKey: ["cms-pages"] });
    } catch (error) {
      console.error("Error updating CMS page:", error);
      toast.error("Failed to update CMS page. Please try again.");
    }
  };

  const handleToggleCMSPageStatus = async (pageId: string, currentStatus: boolean) => {
    try {
      const { error } = await supabase.from("cms_pages").update({ is_active: !currentStatus }).eq("id", pageId);

      if (error) throw error;

      toast.success(`Page ${!currentStatus ? "activated" : "deactivated"} successfully!`);
      queryClient.invalidateQueries({ queryKey: ["cms-pages"] });
    } catch (error) {
      console.error("Error toggling CMS page status:", error);
      toast.error("Failed to update page status.");
    }
  };

  // Validation function for product form
  const validateProductForm = (): boolean => {
    const errors: Record<string, string> = {};

    if (!newProduct.name?.trim()) errors.name = "Product name is required";
    if (!newProduct.sku?.trim()) errors.sku = "SKU is required";
    if (!newProduct.base_price || parseFloat(newProduct.base_price) <= 0) errors.base_price = "Valid price is required";
    if (!newProduct.brand_id) errors.brand_id = "Brand is required";
    if (!newProduct.category_id) errors.category_id = "Category is required";
    if (!newProduct.case_size?.trim()) errors.case_size = "Case size is required";
    if (!newProduct.dial_colour?.trim()) errors.dial_colour = "Dial colour is required";
    if (!newProduct.bezel_type?.trim()) errors.bezel_type = "Bezel type is required";
    if (!newProduct.strap_size?.trim()) errors.strap_size = "Strap size is required";
    if (!newProduct.strap_material?.trim()) errors.strap_material = "Strap material is required";
    if (!newProduct.case_material?.trim()) errors.case_material = "Case material is required";
    if (!newProduct.movement_type?.trim()) errors.movement_type = "Movement type is required";
    if (!newProduct.stock_quantity || parseInt(newProduct.stock_quantity) < 0)
      errors.stock_quantity = "Valid stock quantity is required";
    if (newImageUrls.length === 0 && !editingProduct) errors.images = "At least one product image is required";

    setValidationErrors(errors);

    if (Object.keys(errors).length > 0) {
      const errorCount = Object.keys(errors).length;
      toast.error(`Please fix ${errorCount} error${errorCount > 1 ? "s" : ""} before submitting`, {
        description: "Check the highlighted fields above",
      });

      // Focus first invalid field
      const firstErrorField = Object.keys(errors)[0];
      const element = document.getElementById(firstErrorField);
      if (element) {
        element.focus();
        element.scrollIntoView({ behavior: "smooth", block: "center" });
      }

      return false;
    }

    return true;
  };

  const handleAddProduct = async () => {
    // Validate form (includes image validation)
    if (!validateProductForm()) {
      return;
    }

    // Auto-generate slug from product name if not provided
    const slug =
      newProduct.slug?.trim() ||
      newProduct.name
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "");

    setIsUploading(true);

    try {
      const productData: any = {
        name: newProduct.name.trim(),
        description: newProduct.description?.trim() || "",
        price: parseFloat(newProduct.base_price),
        sku: newProduct.sku.trim(),
        slug: slug,
        brand_id: newProduct.brand_id,
        category_id: newProduct.category_id,
        case_size: newProduct.case_size.trim(),
        dial_colour: newProduct.dial_colour.trim(),
        bezel_type: newProduct.bezel_type.trim(),
        strap_size: newProduct.strap_size.trim(),
        strap_material: newProduct.strap_material.trim(),
        case_material: newProduct.case_material.trim(),
        movement_type: newProduct.movement_type.trim(),
      };

      if (newProduct.water_resistance?.trim()) {
        productData.water_resistance = newProduct.water_resistance.trim();
      }
      if (newProduct.warranty_period?.trim()) {
        productData.warranty_period = newProduct.warranty_period.trim();
      }

      // Add parent_product_id if this is a variant
      if (markAsVariant && sourceProductForDuplicate) {
        productData.parent_product_id = sourceProductForDuplicate.id;
      }

      const { data: product, error: productError } = await supabase
        .from("products")
        .insert(productData)
        .select()
        .single();

      if (productError) throw productError;

      const imageInserts = newImageUrls.map((url, index) => ({
        product_id: product.id,
        image_url: url,
        alt_text: `${newProduct.name} - Image ${index + 1}`,
        sort_order: index,
        is_primary: index === 0,
      }));

      const { error: imagesError } = await supabase.from("product_images").insert(imageInserts);

      if (imagesError) throw imagesError;

      const { error: inventoryError } = await supabase.from("inventory").insert({
        product_id: product.id,
        quantity: parseInt(newProduct.stock_quantity) || 1,
        low_stock_threshold: parseInt(newProduct.low_stock_threshold) || 1,
      });

      if (inventoryError) throw inventoryError;

      const successMessage =
        markAsVariant && sourceProductForDuplicate
          ? "Variant created successfully!"
          : isDuplicateDialogOpen
            ? "Product duplicated successfully!"
            : isCreatingVariant
              ? "Variant created successfully!"
              : "Product added successfully!";

      const successDescription =
        markAsVariant && sourceProductForDuplicate
          ? `Variant for ${sourceProductForDuplicate.name} has been created.`
          : isDuplicateDialogOpen
            ? `${newProduct.name} has been duplicated.`
            : isCreatingVariant && parentProductForVariant
              ? `Variant for ${parentProductForVariant.name} has been created.`
              : `${newProduct.name} has been added to your catalog.`;

      toast.success(successMessage, {
        description: successDescription,
      });

      // Close the add form
      setIsAddFormOpen(false);

      // Reset all form fields and validation errors
      setValidationErrors({});
      setNewProduct({
        name: "",
        description: "",
        base_price: "",
        sku: "",
        slug: "",
        brand_id: "",
        parent_brand_id: "",
        category_id: "",
        stock_quantity: "1",
        low_stock_threshold: "1",
        case_size: "",
        dial_colour: "",
        bezel_type: "",
        strap_size: "",
        strap_material: "",
        case_material: "",
        movement_type: "",
        water_resistance: "",
        warranty_period: "",
      });
      setNewImageUrls([]);
      setNewVideoUrls([]);
      setIsCreatingVariant(false);
      setParentProductForVariant(null);
      setIsDuplicateDialogOpen(false);
      setMarkAsVariant(false);
      setSourceProductForDuplicate(null);

      // Trigger FileUpload reset
      setResetFileUpload((prev) => prev + 1);

      queryClient.invalidateQueries({ queryKey: ["products"] });
      queryClient.invalidateQueries({ queryKey: ["admin-statistics"] });
    } catch (error: any) {
      console.error("Error adding product:", error);

      // Provide specific error message based on error type
      if (error?.message?.includes("duplicate") || error?.code === "23505") {
        toast.error("Product already exists", {
          description: "A product with this SKU or Slug already exists. Please use a unique value.",
        });
      } else if (error?.message) {
        toast.error("Failed to add product", {
          description: error.message,
        });
      } else {
        toast.error("Failed to add product", {
          description: "An unexpected error occurred. Please try again.",
        });
      }
    } finally {
      setIsUploading(false);
    }
  };

  if (authLoading || roleLoading || permissionsLoading) {
    return (
      <div className="min-h-screen bg-background-dark flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-gold-accent mx-auto mb-4"></div>
          <p className="text-platinum">Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background text-foreground">
      <div className="container mx-auto px-4 py-8 max-w-7xl">
        <div className="mb-8">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h1 className="text-5xl font-display font-bold mb-3 bg-gradient-to-r from-primary via-primary/80 to-primary/60 bg-clip-text text-transparent">
                Admin Dashboard
              </h1>
              <p className="text-lg text-muted-foreground">Manage your luxury watch collection with ease</p>
            </div>
            {/* <div className="flex flex-col items-end space-y-2">
              <Badge variant="secondary" className="text-lg px-6 py-3 shadow-md">
                <Package className="w-5 h-5 mr-2" />
                {totalProducts} Total Products
              </Badge>
            </div> */}
          </div>
        </div>

        {/* Statistics Dashboard - Admin and Super Admin only */}
        {(isSuperAdmin || canAccessModule("dashboard")) && (
          <>
            {statsLoading ? (
              <>
                {/* Loading skeleton for Products Stats */}
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 mb-8">
                  {[...Array(6)].map((_, i) => (
                    <Card key={i}>
                      <CardContent className="pt-6">
                        <div className="space-y-2">
                          <Skeleton className="h-4 w-20" />
                          <Skeleton className="h-8 w-16" />
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>

                {/* Loading skeleton for Brands & Categories Stats */}
                <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-4 mb-8">
                  {[...Array(5)].map((_, i) => (
                    <Card key={i}>
                      <CardContent className="pt-6">
                        <div className="space-y-2">
                          <Skeleton className="h-4 w-20" />
                          <Skeleton className="h-6 w-12" />
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </>
            ) : (
              <>
                {/* Products Stats */}
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-7 gap-4 mb-8">
                  <Card
                    className="cursor-pointer hover:shadow-lg transition-shadow"
                    onClick={() => handleProductFilterChange("all")}
                  >
                    <CardContent className="pt-6">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-sm font-medium text-muted-foreground">Total</p>
                          <h3 className="text-2xl font-bold mt-2">{productsStats.total}</h3>
                        </div>
                        <Package className="h-8 w-8 text-primary" />
                      </div>
                    </CardContent>
                  </Card>

                  <Card
                    className="cursor-pointer hover:shadow-lg transition-shadow"
                    onClick={() => handleProductFilterChange("active")}
                  >
                    <CardContent className="pt-6">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-sm font-medium text-muted-foreground">Active</p>
                          <h3 className="text-2xl font-bold mt-2 text-green-600">{productsStats.active}</h3>
                        </div>
                        <CheckCircle className="h-8 w-8 text-green-600" />
                      </div>
                    </CardContent>
                  </Card>

                  <Card
                    className="cursor-pointer hover:shadow-lg transition-shadow"
                    onClick={() => handleProductFilterChange("inactive")}
                  >
                    <CardContent className="pt-6">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-sm font-medium text-muted-foreground">Inactive</p>
                          <h3 className="text-2xl font-bold mt-2 text-gray-600">{productsStats.inactive}</h3>
                        </div>
                        <XCircle className="h-8 w-8 text-gray-600" />
                      </div>
                    </CardContent>
                  </Card>

                  <Card
                    className="cursor-pointer hover:shadow-lg transition-shadow"
                    onClick={() => handleProductFilterChange("featured")}
                  >
                    <CardContent className="pt-6">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-sm font-medium text-muted-foreground">Featured</p>
                          <h3 className="text-2xl font-bold mt-2 text-amber-600">{productsStats.featured}</h3>
                        </div>
                        <Star className="h-8 w-8 text-amber-600" />
                      </div>
                    </CardContent>
                  </Card>

                  <Card
                    className="cursor-pointer hover:shadow-lg transition-shadow"
                    onClick={() => handleProductFilterChange("low-stock")}
                  >
                    <CardContent className="pt-6">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-sm font-medium text-muted-foreground">Low Stock</p>
                          <h3 className="text-2xl font-bold mt-2 text-yellow-600">{productsStats.lowStock}</h3>
                        </div>
                        <AlertTriangle className="h-8 w-8 text-yellow-600" />
                      </div>
                    </CardContent>
                  </Card>

                  <Card
                    className="cursor-pointer hover:shadow-lg transition-shadow"
                    onClick={() => handleProductFilterChange("out-of-stock")}
                  >
                    <CardContent className="pt-6">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-sm font-medium text-muted-foreground">Out of Stock</p>
                          <h3 className="text-2xl font-bold mt-2 text-red-600">{productsStats.outOfStock}</h3>
                        </div>
                        <AlertCircle className="h-8 w-8 text-red-600" />
                      </div>
                    </CardContent>
                  </Card>

                  <Card
                    className="cursor-pointer hover:shadow-lg transition-shadow"
                    onClick={() => handleProductFilterChange("deleted")}
                  >
                    <CardContent className="pt-6">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-sm font-medium text-muted-foreground">Deleted</p>
                          <h3 className="text-2xl font-bold mt-2 text-destructive">{productsStats.deleted}</h3>
                        </div>
                        <Trash2 className="h-8 w-8 text-destructive" />
                      </div>
                    </CardContent>
                  </Card>
                </div>

                {/* Brands & Categories Stats */}
                <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-4 mb-8">
                  <Card className="hover:shadow-lg transition-shadow">
                    <CardContent className="pt-6">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-sm font-medium text-muted-foreground">Total Brands</p>
                          <h3 className="text-2xl font-bold mt-2">{brandsStats.total}</h3>
                        </div>
                        <Package className="h-8 w-8 text-primary" />
                      </div>
                    </CardContent>
                  </Card>

                  <Card className="hover:shadow-lg transition-shadow">
                    <CardContent className="pt-6">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-sm font-medium text-muted-foreground">Active Brands</p>
                          <h3 className="text-2xl font-bold mt-2 text-green-600">{brandsStats.active}</h3>
                        </div>
                        <CheckCircle className="h-8 w-8 text-green-600" />
                      </div>
                    </CardContent>
                  </Card>

                  <Card className="hover:shadow-lg transition-shadow">
                    <CardContent className="pt-6">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-sm font-medium text-muted-foreground">Parent Brands</p>
                          <h3 className="text-2xl font-bold mt-2 text-blue-600">{brandsStats.parent}</h3>
                        </div>
                        <FolderTree className="h-8 w-8 text-blue-600" />
                      </div>
                    </CardContent>
                  </Card>

                  <Card className="hover:shadow-lg transition-shadow">
                    <CardContent className="pt-6">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-sm font-medium text-muted-foreground">Sub Brands</p>
                          <h3 className="text-2xl font-bold mt-2 text-purple-600">{brandsStats.sub}</h3>
                        </div>
                        <GitBranch className="h-8 w-8 text-purple-600" />
                      </div>
                    </CardContent>
                  </Card>

                  <Card className="hover:shadow-lg transition-shadow">
                    <CardContent className="pt-6">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-sm font-medium text-muted-foreground">Total Categories</p>
                          <h3 className="text-2xl font-bold mt-2">{categoriesStats.total}</h3>
                        </div>
                        <Layers className="h-8 w-8 text-primary" />
                      </div>
                    </CardContent>
                  </Card>
                </div>
              </>
            )}
          </>
        )}

        <Tabs
          defaultValue={
            isSuperAdmin || isAdmin || canAccessModule("products")
              ? "products"
              : canAccessModule("orders")
                ? "orders"
                : canAccessModule("customers")
                  ? "customers"
                  : "orders"
          }
          className="space-y-8"
        >
          <TabsList className="grid w-full grid-cols-3 sm:grid-cols-12 h-auto sm:h-12 gap-1 sm:gap-0 p-1 bg-background z-50">
            {/* Products */}
            {(isSuperAdmin || isAdmin || canAccessModule("products")) && (
              <TabsTrigger value="products" className="text-xs sm:text-base">
                Products
              </TabsTrigger>
            )}

            {/* Brands */}
            {(isSuperAdmin || canAccessModule("brands")) && (
              <TabsTrigger value="brands" className="text-xs sm:text-base">
                Brands
              </TabsTrigger>
            )}

            {/* Categories */}
            {(isSuperAdmin || canAccessModule("categories")) && (
              <TabsTrigger value="categories" className="text-xs sm:text-base">
                Categories
              </TabsTrigger>
            )}

            {/* CMS */}
            {(isSuperAdmin || canAccessModule("cms")) && (
              <TabsTrigger value="cms" className="text-xs sm:text-base">
                CMS
              </TabsTrigger>
            )}

            {/* Orders */}
            {(isSuperAdmin || canAccessModule("orders")) && (
              <TabsTrigger value="orders" className="text-xs sm:text-base">
                Orders
              </TabsTrigger>
            )}

            {/* Shipping */}
            {(isSuperAdmin || canAccessModule("shipping")) && (
              <TabsTrigger value="shipping" className="text-xs sm:text-base">
                Shipping
              </TabsTrigger>
            )}

            {/* Payment Providers */}
            {(isSuperAdmin || canAccessModule("payment_providers")) && (
              <TabsTrigger value="payment-providers" className="text-xs sm:text-base">
                Payment
              </TabsTrigger>
            )}

            {/* COD Settings */}
            {(isSuperAdmin || canAccessModule("cod_settings")) && (
              <TabsTrigger value="cod-settings" className="text-xs sm:text-base">
                COD
              </TabsTrigger>
            )}

            {/* Coupons */}
            {(isSuperAdmin || canAccessModule("coupons")) && (
              <TabsTrigger value="offers" className="text-xs sm:text-base">
                Offers
              </TabsTrigger>
            )}

            {/* Google Reviews */}
            {(isSuperAdmin || canAccessModule("google_reviews")) && (
              <TabsTrigger value="reviews" className="text-xs sm:text-base">
                Reviews
              </TabsTrigger>
            )}

            {/* Customers */}
            {(isSuperAdmin || canAccessModule("customers")) && (
              <TabsTrigger value="customers" className="text-xs sm:text-base">
                Customers
              </TabsTrigger>
            )}

            {/* Contact Messages */}
            {(isSuperAdmin || canAccessModule("contact_messages")) && (
              <TabsTrigger value="contact-messages" className="text-xs sm:text-base">
                Messages
              </TabsTrigger>
            )}

            {/* CSV Import */}
            {(isSuperAdmin || canAccessModule("csv_import")) && (
              <TabsTrigger value="csv-import" className="text-xs sm:text-base">
                CSV Import
              </TabsTrigger>
            )}

            {/* Image Migration */}
            {(isSuperAdmin || canAccessModule("image_migration")) && (
              <TabsTrigger value="image-migration" className="text-xs sm:text-base">
                Images
              </TabsTrigger>
            )}

            {/* Image Cleanup - Super Admin only */}
            {isSuperAdmin && (
              <TabsTrigger value="image-cleanup" className="text-xs sm:text-base">
                Cleanup
              </TabsTrigger>
            )}

            {/* Storage Browser - Super Admin only */}
            {isSuperAdmin && (
              <TabsTrigger value="storage-browser" className="text-xs sm:text-base">
                Storage
              </TabsTrigger>
            )}

            {/* Module Permissions - Super Admin only */}
            {isSuperAdmin && (
              <TabsTrigger value="permissions" className="text-xs sm:text-base">
                Permissions
              </TabsTrigger>
            )}
          </TabsList>

          <TabsContent value="products" className="space-y-6">
            {/* Add Product Button and Filters - Only show when form is closed */}
            {!isAddFormOpen && (
              <div className="space-y-4 mb-6">
                {/* Search Bar */}
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-5 h-5" />
                  <Input
                    type="text"
                    placeholder="Search products by name, description, or SKU..."
                    value={searchQuery}
                    onChange={(e) => {
                      setSearchQuery(e.target.value);
                      setCurrentPage(1); // Reset to first page on search
                    }}
                    className="pl-10 pr-10 h-12 text-base"
                  />
                  {searchQuery && (
                    <Button
                      variant="ghost"
                      size="icon"
                      className="absolute right-2 top-1/2 transform -translate-y-1/2"
                      onClick={() => {
                        setSearchQuery("");
                        setCurrentPage(1);
                      }}
                    >
                      <X className="w-4 h-4" />
                    </Button>
                  )}
                </div>

                {/* Action Buttons and Filters Row */}
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                  <div className="flex items-center gap-3">
                    <Button
                      onClick={() => window.open("/admin/products/new", "_blank")}
                      className="shadow-elegant"
                      size="lg"
                    >
                      <Plus className="w-5 h-5 mr-2" />
                      Add New Product
                    </Button>

                    {isSuperAdmin && (
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="outline" size="lg" className="shadow-sm">
                            <Download className="w-5 h-5 mr-2" />
                            Export
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="start">
                          <DropdownMenuItem onClick={exportToCSV} className="cursor-pointer">
                            <FileSpreadsheet className="w-4 h-4 mr-2" />
                            Export as CSV
                          </DropdownMenuItem>
                          <DropdownMenuItem onClick={exportToExcel} className="cursor-pointer">
                            <FileSpreadsheet className="w-4 h-4 mr-2" />
                            Export as Excel
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    )}
                  </div>

                  {/* Quick Filters */}
                  <div className="flex flex-wrap gap-2">
                    <Button
                      variant={productFilter === "all" ? "default" : "outline"}
                      size="sm"
                      onClick={() => handleProductFilterChange("all")}
                    >
                      All
                    </Button>
                    <Button
                      variant={productFilter === "active" ? "default" : "outline"}
                      size="sm"
                      onClick={() => handleProductFilterChange("active")}
                      className={productFilter === "active" ? "bg-blue-600 hover:bg-blue-700" : ""}
                    >
                      Active ({productsStats.active})
                    </Button>
                    <Button
                      variant={productFilter === "inactive" ? "default" : "outline"}
                      size="sm"
                      onClick={() => handleProductFilterChange("inactive")}
                      className={productFilter === "inactive" ? "bg-gray-600 hover:bg-gray-700" : ""}
                    >
                      Inactive ({productsStats.inactive})
                    </Button>
                    <Button
                      variant={productFilter === "low-stock" ? "default" : "outline"}
                      size="sm"
                      onClick={() => handleProductFilterChange("low-stock")}
                      className={productFilter === "low-stock" ? "bg-yellow-600 hover:bg-yellow-700" : ""}
                    >
                      <AlertTriangle className="w-4 h-4 mr-1" />
                      Low Stock ({productsStats.lowStock})
                    </Button>
                    <Button
                      variant={productFilter === "out-of-stock" ? "default" : "outline"}
                      size="sm"
                      onClick={() => handleProductFilterChange("out-of-stock")}
                      className={productFilter === "out-of-stock" ? "bg-red-600 hover:bg-red-700" : ""}
                    >
                      <AlertCircle className="w-4 h-4 mr-1" />
                      Out of Stock ({productsStats.outOfStock})
                    </Button>
                    <Button
                      variant={productFilter === "featured" ? "default" : "outline"}
                      size="sm"
                      onClick={() => handleProductFilterChange("featured")}
                      className={productFilter === "featured" ? "bg-amber-600 hover:bg-amber-700" : ""}
                    >
                      <Star className="w-4 h-4 mr-1" />
                      Featured ({productsStats.featured})
                    </Button>
                    <Button
                      variant={productFilter === "deleted" ? "default" : "outline"}
                      size="sm"
                      onClick={() => handleProductFilterChange("deleted")}
                      className={productFilter === "deleted" ? "bg-destructive hover:bg-destructive/90" : ""}
                    >
                      <Trash2 className="w-4 h-4 mr-1" />
                      Deleted ({productsStats.deleted || 0})
                    </Button>
                  </div>
                </div>

                {/* Search Results Info */}
                {debouncedSearchQuery && (
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <Search className="w-4 h-4" />
                    <span>
                      Searching for: <strong className="text-foreground">"{debouncedSearchQuery}"</strong>
                    </span>
                    <span className="text-xs">({products.length} results)</span>
                  </div>
                )}
              </div>
            )}

            {/* Add Product Form - Only show when isAddFormOpen is true */}
            {isAddFormOpen && (
              <Card className="shadow-lg">
                <CardHeader className="bg-muted/50">
                  <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                    <div className="flex items-center space-x-3">
                      <div className="p-2 rounded-lg bg-primary/20">
                        <Package className="w-6 h-6 text-primary" />
                      </div>
                      <div>
                        <CardTitle className="text-xl sm:text-2xl">Add New Product</CardTitle>
                        <CardDescription className="text-xs sm:text-sm">
                          Fill in the details to add a new watch to your collection
                        </CardDescription>
                      </div>
                    </div>
                    <div className="flex gap-2 w-full sm:w-auto">
                      <Button
                        variant="outline"
                        onClick={() => {
                          setIsAddFormOpen(false);
                          setNewProduct({
                            name: "",
                            description: "",
                            base_price: "",
                            sku: "",
                            slug: "",
                            brand_id: "",
                            parent_brand_id: "",
                            category_id: "",
                            stock_quantity: "1",
                            low_stock_threshold: "1",
                            case_size: "",
                            dial_colour: "",
                            bezel_type: "",
                            strap_size: "",
                            strap_material: "",
                            case_material: "",
                            movement_type: "",
                            water_resistance: "",
                            warranty_period: "",
                          });
                          setValidationErrors({});
                          setIsCreatingVariant(false);
                          setParentProductForVariant(null);
                        }}
                        className="w-full sm:w-auto"
                      >
                        <X className="w-4 h-4 mr-2" />
                        Cancel
                      </Button>
                      <Button
                        onClick={handleAddProduct}
                        disabled={isUploading}
                        className="shadow-elegant w-full sm:w-auto"
                        size="lg"
                      >
                        {isUploading ? (
                          <>
                            <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2" />
                            Uploading...
                          </>
                        ) : (
                          <>
                            <Save className="w-5 h-5 mr-2" />
                            Add Product
                          </>
                        )}
                      </Button>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <Label htmlFor="name" className="text-base">
                        Product Name <span className="text-destructive">*</span>
                      </Label>
                      <Input
                        id="name"
                        placeholder="e.g., Submariner Date"
                        value={newProduct.name}
                        onChange={(e) => {
                          setNewProduct({ ...newProduct, name: e.target.value });
                          if (validationErrors.name) {
                            const newErrors = { ...validationErrors };
                            delete newErrors.name;
                            setValidationErrors(newErrors);
                          }
                        }}
                        required
                        className={`mt-1.5 ${validationErrors.name ? "border-destructive" : ""}`}
                      />
                      {validationErrors.name && (
                        <p className="text-sm text-destructive flex items-center gap-1 mt-1">
                          <AlertCircle className="w-3 h-3" />
                          {validationErrors.name}
                        </p>
                      )}
                    </div>

                    <div>
                      <Label htmlFor="sku" className="text-base">
                        SKU <span className="text-destructive">*</span>
                      </Label>
                      <Input
                        id="sku"
                        placeholder="e.g., RLX-SUB-001"
                        value={newProduct.sku}
                        onChange={(e) => {
                          setNewProduct({ ...newProduct, sku: e.target.value });
                          if (validationErrors.sku) {
                            const newErrors = { ...validationErrors };
                            delete newErrors.sku;
                            setValidationErrors(newErrors);
                          }
                        }}
                        required
                        className={`mt-1.5 ${validationErrors.sku ? "border-destructive" : ""}`}
                      />
                      {validationErrors.sku && (
                        <p className="text-sm text-destructive flex items-center gap-1 mt-1">
                          <AlertCircle className="w-3 h-3" />
                          {validationErrors.sku}
                        </p>
                      )}
                    </div>

                    <div>
                      <Label htmlFor="price" className="text-base">
                        Base Price (₹) <span className="text-destructive">*</span>
                      </Label>
                      <Input
                        id="base_price"
                        type="number"
                        min="1"
                        step="0.01"
                        placeholder="e.g., 850000"
                        value={newProduct.base_price}
                        onChange={(e) => {
                          setNewProduct({ ...newProduct, base_price: e.target.value });
                          if (validationErrors.base_price) {
                            const newErrors = { ...validationErrors };
                            delete newErrors.base_price;
                            setValidationErrors(newErrors);
                          }
                        }}
                        required
                        className={`mt-1.5 ${validationErrors.base_price ? "border-destructive" : ""}`}
                      />
                      {validationErrors.base_price && (
                        <p className="text-sm text-destructive flex items-center gap-1 mt-1">
                          <AlertCircle className="w-3 h-3" />
                          {validationErrors.base_price}
                        </p>
                      )}
                    </div>

                    <div>
                      <Label htmlFor="brand" className="text-base">
                        Brand <span className="text-destructive">*</span>
                      </Label>
                      <select
                        id="brand_id"
                        className={`w-full rounded-md border ${validationErrors.brand_id ? "border-destructive" : "border-input"} bg-background px-3 py-2 mt-1.5 text-base`}
                        value={newProduct.brand_id}
                        onChange={(e) => {
                          setNewProduct({ ...newProduct, brand_id: e.target.value });
                          if (validationErrors.brand_id) {
                            const newErrors = { ...validationErrors };
                            delete newErrors.brand_id;
                            setValidationErrors(newErrors);
                          }
                        }}
                        required
                        disabled={isCreatingVariant}
                      >
                        <option value="">Select a brand</option>
                        {brands.map((brand) => (
                          <option key={brand.id} value={brand.id}>
                            {brand.name}
                          </option>
                        ))}
                      </select>
                      {validationErrors.brand_id && (
                        <p className="text-sm text-destructive flex items-center gap-1 mt-1">
                          <AlertCircle className="w-3 h-3" />
                          {validationErrors.brand_id}
                        </p>
                      )}
                    </div>

                    <div>
                      <Label htmlFor="category" className="text-base">
                        Category <span className="text-destructive">*</span>
                      </Label>
                      <select
                        id="category_id"
                        className={`w-full rounded-md border ${validationErrors.category_id ? "border-destructive" : "border-input"} bg-background px-3 py-2 mt-1.5 text-base`}
                        value={newProduct.category_id}
                        onChange={(e) => {
                          setNewProduct({ ...newProduct, category_id: e.target.value });
                          if (validationErrors.category_id) {
                            const newErrors = { ...validationErrors };
                            delete newErrors.category_id;
                            setValidationErrors(newErrors);
                          }
                        }}
                        required
                        disabled={isCreatingVariant}
                      >
                        <option value="">Select a category</option>
                        {categories.map((category) => (
                          <option key={category.id} value={category.id}>
                            {category.name}
                          </option>
                        ))}
                      </select>
                      {validationErrors.category_id && (
                        <p className="text-sm text-destructive flex items-center gap-1 mt-1">
                          <AlertCircle className="w-3 h-3" />
                          {validationErrors.category_id}
                        </p>
                      )}
                    </div>

                    <div>
                      <Label htmlFor="slug" className="text-base">
                        Slug <span className="text-muted-foreground text-sm">(auto-generated if empty)</span>
                      </Label>
                      <Input
                        id="slug"
                        placeholder="e.g., submariner-date"
                        value={newProduct.slug}
                        onChange={(e) => setNewProduct({ ...newProduct, slug: e.target.value })}
                        className="mt-1.5"
                      />
                    </div>

                    <div className="md:col-span-2">
                      <Label htmlFor="description" className="text-base">
                        Description
                      </Label>
                      <Textarea
                        id="description"
                        placeholder="Enter product description..."
                        rows={4}
                        value={newProduct.description}
                        onChange={(e) => setNewProduct({ ...newProduct, description: e.target.value })}
                        disabled={isCreatingVariant}
                        className="mt-1.5"
                      />
                    </div>

                    {/* Watch Details Section */}
                    <div className="md:col-span-2 mt-6">
                      <h3 className="text-lg font-semibold mb-4 flex items-center gap-2 text-gold">
                        <Tag className="w-5 h-5" />
                        Watch Specifications
                      </h3>
                    </div>

                    <div>
                      <Label htmlFor="case_size" className="text-base">
                        Case Size <span className="text-destructive">*</span>
                      </Label>
                      <Input
                        id="case_size"
                        placeholder="e.g., 40mm"
                        value={newProduct.case_size}
                        onChange={(e) => {
                          setNewProduct({ ...newProduct, case_size: e.target.value });
                          if (validationErrors.case_size) {
                            const newErrors = { ...validationErrors };
                            delete newErrors.case_size;
                            setValidationErrors(newErrors);
                          }
                        }}
                        required
                        disabled={isCreatingVariant}
                        className={`mt-1.5 ${validationErrors.case_size ? "border-destructive" : ""}`}
                      />
                      {validationErrors.case_size && (
                        <p className="text-sm text-destructive flex items-center gap-1 mt-1">
                          <AlertCircle className="w-3 h-3" />
                          {validationErrors.case_size}
                        </p>
                      )}
                    </div>

                    <div>
                      <Label htmlFor="dial_colour" className="text-base">
                        Dial Colour <span className="text-destructive">*</span>
                      </Label>
                      <Input
                        id="dial_colour"
                        placeholder="e.g., Black"
                        value={newProduct.dial_colour}
                        onChange={(e) => {
                          setNewProduct({ ...newProduct, dial_colour: e.target.value });
                          if (validationErrors.dial_colour) {
                            const newErrors = { ...validationErrors };
                            delete newErrors.dial_colour;
                            setValidationErrors(newErrors);
                          }
                        }}
                        required
                        className={`mt-1.5 ${validationErrors.dial_colour ? "border-destructive" : ""}`}
                      />
                      {validationErrors.dial_colour && (
                        <p className="text-sm text-destructive flex items-center gap-1 mt-1">
                          <AlertCircle className="w-3 h-3" />
                          {validationErrors.dial_colour}
                        </p>
                      )}
                    </div>

                    <div>
                      <Label htmlFor="bezel_type" className="text-base">
                        Bezel Type <span className="text-destructive">*</span>
                      </Label>
                      <Input
                        id="bezel_type"
                        placeholder="e.g., Ceramic"
                        value={newProduct.bezel_type}
                        onChange={(e) => {
                          setNewProduct({ ...newProduct, bezel_type: e.target.value });
                          if (validationErrors.bezel_type) {
                            const newErrors = { ...validationErrors };
                            delete newErrors.bezel_type;
                            setValidationErrors(newErrors);
                          }
                        }}
                        required
                        disabled={isCreatingVariant}
                        className={`mt-1.5 ${validationErrors.bezel_type ? "border-destructive" : ""}`}
                      />
                      {validationErrors.bezel_type && (
                        <p className="text-sm text-destructive flex items-center gap-1 mt-1">
                          <AlertCircle className="w-3 h-3" />
                          {validationErrors.bezel_type}
                        </p>
                      )}
                    </div>

                    <div>
                      <Label htmlFor="strap_size" className="text-base">
                        Strap Size <span className="text-destructive">*</span>
                      </Label>
                      <Input
                        id="strap_size"
                        placeholder="e.g., 20mm"
                        value={newProduct.strap_size}
                        onChange={(e) => {
                          setNewProduct({ ...newProduct, strap_size: e.target.value });
                          if (validationErrors.strap_size) {
                            const newErrors = { ...validationErrors };
                            delete newErrors.strap_size;
                            setValidationErrors(newErrors);
                          }
                        }}
                        required
                        disabled={isCreatingVariant}
                        className={`mt-1.5 ${validationErrors.strap_size ? "border-destructive" : ""}`}
                      />
                      {validationErrors.strap_size && (
                        <p className="text-sm text-destructive flex items-center gap-1 mt-1">
                          <AlertCircle className="w-3 h-3" />
                          {validationErrors.strap_size}
                        </p>
                      )}
                    </div>

                    <div>
                      <Label htmlFor="strap_material" className="text-base">
                        Strap Material <span className="text-destructive">*</span>
                      </Label>
                      <Input
                        id="strap_material"
                        placeholder="e.g., Stainless Steel"
                        value={newProduct.strap_material}
                        onChange={(e) => {
                          setNewProduct({ ...newProduct, strap_material: e.target.value });
                          if (validationErrors.strap_material) {
                            const newErrors = { ...validationErrors };
                            delete newErrors.strap_material;
                            setValidationErrors(newErrors);
                          }
                        }}
                        required
                        disabled={isCreatingVariant}
                        className={`mt-1.5 ${validationErrors.strap_material ? "border-destructive" : ""}`}
                      />
                      {validationErrors.strap_material && (
                        <p className="text-sm text-destructive flex items-center gap-1 mt-1">
                          <AlertCircle className="w-3 h-3" />
                          {validationErrors.strap_material}
                        </p>
                      )}
                    </div>

                    <div>
                      <Label htmlFor="case_material" className="text-base">
                        Case Material <span className="text-destructive">*</span>
                      </Label>
                      <Input
                        id="case_material"
                        placeholder="e.g., Stainless Steel"
                        value={newProduct.case_material}
                        onChange={(e) => {
                          setNewProduct({ ...newProduct, case_material: e.target.value });
                          if (validationErrors.case_material) {
                            const newErrors = { ...validationErrors };
                            delete newErrors.case_material;
                            setValidationErrors(newErrors);
                          }
                        }}
                        required
                        disabled={isCreatingVariant}
                        className={`mt-1.5 ${validationErrors.case_material ? "border-destructive" : ""}`}
                      />
                      {validationErrors.case_material && (
                        <p className="text-sm text-destructive flex items-center gap-1 mt-1">
                          <AlertCircle className="w-3 h-3" />
                          {validationErrors.case_material}
                        </p>
                      )}
                    </div>

                    <div>
                      <Label htmlFor="movement_type" className="text-base">
                        Movement Type <span className="text-destructive">*</span>
                      </Label>
                      <Input
                        id="movement_type"
                        placeholder="e.g., Automatic"
                        value={newProduct.movement_type}
                        onChange={(e) => {
                          setNewProduct({ ...newProduct, movement_type: e.target.value });
                          if (validationErrors.movement_type) {
                            const newErrors = { ...validationErrors };
                            delete newErrors.movement_type;
                            setValidationErrors(newErrors);
                          }
                        }}
                        required
                        disabled={isCreatingVariant}
                        className={`mt-1.5 ${validationErrors.movement_type ? "border-destructive" : ""}`}
                      />
                      {validationErrors.movement_type && (
                        <p className="text-sm text-destructive flex items-center gap-1 mt-1">
                          <AlertCircle className="w-3 h-3" />
                          {validationErrors.movement_type}
                        </p>
                      )}
                    </div>

                    <div>
                      <Label htmlFor="water_resistance" className="text-base">
                        Water Resistance <span className="text-muted-foreground text-sm">(optional)</span>
                      </Label>
                      <Input
                        id="water_resistance"
                        placeholder="e.g., 300m"
                        value={newProduct.water_resistance}
                        onChange={(e) => setNewProduct({ ...newProduct, water_resistance: e.target.value })}
                        disabled={isCreatingVariant}
                        className="mt-1.5"
                      />
                    </div>

                    <div>
                      <Label htmlFor="warranty_period" className="text-base">
                        Warranty Period <span className="text-muted-foreground text-sm">(optional)</span>
                      </Label>
                      <Input
                        id="warranty_period"
                        placeholder="e.g., 2 Years"
                        value={newProduct.warranty_period}
                        onChange={(e) => setNewProduct({ ...newProduct, warranty_period: e.target.value })}
                        disabled={isCreatingVariant}
                        className="mt-1.5"
                      />
                    </div>

                    {/* Inventory Section */}
                    <div className="md:col-span-2 mt-6">
                      <h3 className="text-lg font-semibold mb-4 flex items-center gap-2 text-gold">
                        <Package className="w-5 h-5" />
                        Inventory Management
                      </h3>
                    </div>

                    <div>
                      <Label htmlFor="stock_quantity" className="text-base">
                        Stock Quantity <span className="text-destructive">*</span>
                      </Label>
                      <Input
                        id="stock_quantity"
                        type="number"
                        min="0"
                        placeholder="e.g., 1"
                        value={newProduct.stock_quantity}
                        onChange={(e) => setNewProduct({ ...newProduct, stock_quantity: e.target.value })}
                        required
                        className="mt-1.5"
                      />
                    </div>

                    <div>
                      <Label htmlFor="low_stock_threshold" className="text-base">
                        Low Stock Alert <span className="text-destructive">*</span>
                      </Label>
                      <Input
                        id="low_stock_threshold"
                        type="number"
                        min="0"
                        placeholder="e.g., 1"
                        value={newProduct.low_stock_threshold}
                        onChange={(e) => setNewProduct({ ...newProduct, low_stock_threshold: e.target.value })}
                        required
                        className="mt-1.5"
                      />
                    </div>

                    {/* Media Upload Section */}
                    <div className="md:col-span-2 mt-6">
                      <FileUpload
                        type="image"
                        maxSize={50}
                        label="Product Images *"
                        description="Capture or upload product images (JPG, PNG, WEBP)"
                        onMediaUploaded={(urls) => {
                          console.log("Image URLs:", urls);
                          setNewImageUrls(urls);
                        }}
                        resetTrigger={resetFileUpload}
                      />
                      {validationErrors.images && (
                        <p className="text-sm text-red-500 mt-1 flex items-center gap-1">
                          <AlertCircle className="w-3 h-3" />
                          {validationErrors.images}
                        </p>
                      )}

                      <FileUpload
                        type="video"
                        maxSize={50}
                        label="Product Videos (Optional)"
                        description="Record or upload product videos (MP4, WEBM, max 60s)"
                        onMediaUploaded={(urls) => {
                          console.log("Video URLs:", urls);
                          setNewVideoUrls(urls);
                        }}
                        resetTrigger={resetFileUpload}
                      />
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}

            <Card className="shadow-lg border-gold/20">
              <CardHeader className="bg-gradient-luxury">
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                  <div>
                    <CardTitle className="text-xl sm:text-2xl">All Products</CardTitle>
                    <p className="text-xs sm:text-sm text-muted-foreground mt-1">
                      View and manage your entire product catalog
                    </p>
                  </div>
                  <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 w-full sm:w-auto">
                    {/* Bulk Actions Dropdown */}
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="outline" size="sm" className="w-full sm:w-auto">
                          <BarChart3 className="w-4 h-4 mr-2" />
                          Bulk Actions
                          <ChevronDown className="w-4 h-4 ml-2" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end" className="w-56">
                        <DropdownMenuItem
                          onClick={() => {
                            setBulkActionType("mark_all_active_inactive");
                            setBulkActionDialogOpen(true);
                          }}
                        >
                          <EyeOff className="w-4 h-4 mr-2" />
                          Mark All Active as Inactive
                        </DropdownMenuItem>
                        <DropdownMenuItem
                          onClick={() => {
                            setBulkActionType("mark_all_inactive_active");
                            setBulkActionDialogOpen(true);
                          }}
                        >
                          <Eye className="w-4 h-4 mr-2" />
                          Mark All Inactive as Active
                        </DropdownMenuItem>
                        <DropdownMenuItem
                          onClick={() => {
                            setBulkActionType("mark_all_inactive");
                            setBulkActionDialogOpen(true);
                          }}
                          className="text-orange-500"
                        >
                          <AlertTriangle className="w-4 h-4 mr-2" />
                          Mark ALL as Inactive
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>

                    {selectedProducts.size > 0 && (
                      <>
                        {productFilter === "deleted" ? (
                          <Button
                            variant="destructive"
                            size="sm"
                            onClick={() => setIsPermanentDeleteDialogOpen(true)}
                            className="w-full sm:w-auto"
                          >
                            <AlertTriangle className="w-4 h-4 mr-2" />
                            Permanent Delete ({selectedProducts.size})
                          </Button>
                        ) : (
                          <>
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => setIsBulkInactiveDialogOpen(true)}
                              className="w-full sm:w-auto border-orange-500 text-orange-500 hover:bg-orange-500/10"
                            >
                              <EyeOff className="w-4 h-4 mr-2" />
                              Mark Inactive ({selectedProducts.size})
                            </Button>
                            <Button
                              variant="destructive"
                              size="sm"
                              onClick={() => setIsBulkDeleteDialogOpen(true)}
                              className="w-full sm:w-auto"
                            >
                              <Trash2 className="w-4 h-4 mr-2" />
                              Delete ({selectedProducts.size})
                            </Button>
                          </>
                        )}
                      </>
                    )}
                    <Badge variant="outline" className="text-base sm:text-lg px-4 py-2 justify-center">
                      {totalFilteredProducts} Total
                    </Badge>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                {productsLoading ? (
                  <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-4">
                    {Array.from({ length: 4 }).map((_, i) => (
                      <ProductCardSkeleton key={i} />
                    ))}
                  </div>
                ) : (
                  <div className="space-y-4">
                    {/* Mobile Card View */}
                    {isMobile ? (
                      <div className="space-y-4">
                        {/* Select All Checkbox for Mobile */}
                        <div className="flex items-center gap-3 p-3 bg-charcoal-secondary/30 rounded-lg border border-gold/10">
                          <Checkbox
                            checked={selectedProducts.size === filteredProducts.length && filteredProducts.length > 0}
                            onCheckedChange={handleSelectAll}
                          />
                          <span className="text-sm font-medium">
                            {selectedProducts.size > 0 ? `${selectedProducts.size} selected` : "Select All"}
                          </span>
                        </div>

                        {/* Select All Products Banner */}
                        {selectedProducts.size === filteredProducts.length &&
                          filteredProducts.length > 0 &&
                          !selectAllProducts &&
                          filteredProducts.length < totalFilteredProducts && (
                            <div className="flex items-center justify-between gap-3 p-3 bg-blue-500/10 rounded-lg border border-blue-500/30">
                              <span className="text-sm">
                                All {filteredProducts.length} products on this page are selected.
                              </span>
                              <Button
                                variant="link"
                                size="sm"
                                onClick={handleSelectAllProducts}
                                className="text-blue-500 hover:text-blue-600 h-auto p-0"
                              >
                                Select all {totalFilteredProducts} products
                              </Button>
                            </div>
                          )}

                        {selectAllProducts && (
                          <div className="flex items-center justify-between gap-3 p-3 bg-blue-500/10 rounded-lg border border-blue-500/30">
                            <span className="text-sm font-medium">
                              All {totalFilteredProducts} products are selected.
                            </span>
                            <Button
                              variant="link"
                              size="sm"
                              onClick={() => {
                                setSelectAllProducts(false);
                                setSelectedProducts(new Set());
                              }}
                              className="text-blue-500 hover:text-blue-600 h-auto p-0"
                            >
                              Clear selection
                            </Button>
                          </div>
                        )}

                        {filteredProducts.map((product) => {
                          const variants = products.filter((p) => (p as any).parent_product_id === product.id);
                          return (
                            <Card key={product.id} className="border-gold/20 overflow-hidden">
                              <div className="relative">
                                <div className="absolute top-2 left-2 z-50">
                                  <Checkbox
                                    checked={selectedProducts.has(product.id)}
                                    onCheckedChange={() => handleSelectProduct(product.id)}
                                    className="bg-background border-2 border-white shadow-lg"
                                  />
                                </div>
                                <div className="absolute top-2 right-2 z-50">
                                  <DropdownMenu>
                                    <DropdownMenuTrigger asChild>
                                      <Button
                                        size="sm"
                                        variant="default"
                                        className="h-10 w-10 p-0 bg-gold-primary text-charcoal-light border-2 border-white shadow-lg hover:bg-gold-accent"
                                      >
                                        <MoreVertical className="w-5 h-5" />
                                      </Button>
                                    </DropdownMenuTrigger>
                                    <DropdownMenuContent align="end" className="w-48 bg-background border-gold/30 z-50">
                                      <DropdownMenuItem onClick={() => window.open(`/product/${product.id}`, "_blank")}>
                                        <Eye className="w-4 h-4 mr-2" />
                                        View
                                      </DropdownMenuItem>
                                      <DropdownMenuItem
                                        onClick={() => window.open(`/admin/products/edit/${product.id}`, "_blank")}
                                      >
                                        <Edit className="w-4 h-4 mr-2" />
                                        Edit
                                      </DropdownMenuItem>
                                      <DropdownMenuItem
                                        onClick={() => window.open(`/admin/products/duplicate/${product.id}`, "_blank")}
                                      >
                                        <Copy className="w-4 h-4 mr-2" />
                                        Duplicate
                                      </DropdownMenuItem>
                                      <DropdownMenuItem onClick={() => handleCreateVariant(product)}>
                                        <Plus className="w-4 h-4 mr-2" />
                                        Create Variant
                                      </DropdownMenuItem>
                                      <DropdownMenuItem
                                        onClick={() => handleDeleteProduct(product.id, product.name)}
                                        className="text-destructive"
                                      >
                                        <Trash2 className="w-4 h-4 mr-2" />
                                        Delete
                                      </DropdownMenuItem>
                                    </DropdownMenuContent>
                                  </DropdownMenu>
                                </div>
                                <div className="p-4 pt-12">
                                  <div className="flex gap-4">
                                    <div className="w-20 h-20 rounded-lg overflow-hidden bg-charcoal-secondary border border-gold/20 flex-shrink-0">
                                      <img
                                        src={product.images?.[0]?.image_url || "/placeholder.svg"}
                                        alt={product.name}
                                        className="w-full h-full object-cover"
                                      />
                                    </div>
                                    <div className="flex-1 min-w-0">
                                      <div className="flex items-start justify-between gap-2">
                                        <div className="flex-1 min-w-0">
                                          <h3 className="font-semibold text-base line-clamp-2">{product.name}</h3>
                                          <p className="text-xs text-muted-foreground mt-1">{product.sku}</p>
                                        </div>
                                      </div>
                                      <div className="flex flex-wrap gap-2 mt-2">
                                        <Badge variant="outline" className="text-xs">
                                          {(() => {
                                            const productBrand = brands.find((b) => b.id === product.brand_id);
                                            if (productBrand?.parent_id) {
                                              const parentBrand = brands.find((b) => b.id === productBrand.parent_id);
                                              return parentBrand?.name || product.brand?.name || "-";
                                            }
                                            return product.brand?.name || "-";
                                          })()}
                                        </Badge>
                                        {(() => {
                                          const productBrand = brands.find((b) => b.id === product.brand_id);
                                          if (productBrand?.parent_id) {
                                            return (
                                              <Badge variant="outline" className="text-xs bg-gold-accent/10">
                                                {productBrand.name}
                                              </Badge>
                                            );
                                          }
                                          return null;
                                        })()}
                                        <div className="flex items-center gap-2">
                                          <Badge
                                            variant={product.is_active ? "default" : "secondary"}
                                            className="text-xs"
                                          >
                                            {product.is_active ? "Active" : "Inactive"}
                                          </Badge>
                                          <Switch
                                            checked={product.is_active}
                                            onCheckedChange={() =>
                                              handleToggleProductActive(product.id, product.is_active)
                                            }
                                            className="scale-75"
                                          />
                                        </div>
                                        {(() => {
                                          const inventory = Array.isArray(product.inventory)
                                            ? product.inventory[0]
                                            : product.inventory;
                                          const availableQty = inventory
                                            ? inventory.quantity - (inventory.reserved_quantity || 0)
                                            : 0;
                                          return (
                                            inventory &&
                                            availableQty <= (inventory.low_stock_threshold || 1) && (
                                              <Badge variant="destructive" className="text-xs">
                                                Low Stock
                                              </Badge>
                                            )
                                          );
                                        })()}
                                        {variants.length > 0 && (
                                          <Badge variant="outline" className="text-xs">
                                            {variants.length} variant{variants.length !== 1 ? "s" : ""}
                                          </Badge>
                                        )}
                                      </div>
                                    </div>
                                  </div>
                                  <div className="grid grid-cols-3 gap-4 mt-4 pt-4 border-t border-gold/10">
                                    <div>
                                      <p className="text-xs text-muted-foreground">Price</p>
                                      <p className="font-semibold text-sm mt-1">
                                        ₹{product.price?.toLocaleString("en-IN") || "0"}
                                      </p>
                                    </div>
                                    <div>
                                      <p className="text-xs text-muted-foreground">Stock</p>
                                      <p className="font-semibold text-sm mt-1">
                                        {(() => {
                                          const inventory = Array.isArray(product.inventory)
                                            ? product.inventory[0]
                                            : product.inventory;
                                          return inventory
                                            ? inventory.quantity - (inventory.reserved_quantity || 0)
                                            : 0;
                                        })()}
                                      </p>
                                    </div>
                                    <div>
                                      <p className="text-xs text-muted-foreground">Category</p>
                                      <p className="font-semibold text-sm mt-1 truncate">
                                        {product.category?.name || "-"}
                                      </p>
                                    </div>
                                  </div>
                                </div>
                              </div>
                            </Card>
                          );
                        })}
                      </div>
                    ) : (
                      /* Desktop Table View */
                      <div>
                        {/* Select All Products Banner for Desktop */}
                        {selectedProducts.size === filteredProducts.length &&
                          filteredProducts.length > 0 &&
                          !selectAllProducts &&
                          filteredProducts.length < totalFilteredProducts && (
                            <div className="flex items-center justify-between gap-3 p-3 mb-4 bg-blue-500/10 rounded-lg border border-blue-500/30">
                              <span className="text-sm">
                                All {filteredProducts.length} products on this page are selected.
                              </span>
                              <Button
                                variant="link"
                                size="sm"
                                onClick={handleSelectAllProducts}
                                className="text-blue-500 hover:text-blue-600 h-auto p-0"
                              >
                                Select all {totalFilteredProducts} products
                              </Button>
                            </div>
                          )}

                        {selectAllProducts && (
                          <div className="flex items-center justify-between gap-3 p-3 mb-4 bg-blue-500/10 rounded-lg border border-blue-500/30">
                            <span className="text-sm font-medium">
                              All {totalFilteredProducts} products are selected.
                            </span>
                            <Button
                              variant="link"
                              size="sm"
                              onClick={() => {
                                setSelectAllProducts(false);
                                setSelectedProducts(new Set());
                              }}
                              className="text-blue-500 hover:text-blue-600 h-auto p-0"
                            >
                              Clear selection
                            </Button>
                          </div>
                        )}

                        <div className="overflow-x-auto">
                          <table className="w-full">
                            <thead>
                              <tr className="border-b border-platinum/20">
                                <th className="text-left p-3 w-12">
                                  <Checkbox
                                    checked={
                                      selectedProducts.size === filteredProducts.length && filteredProducts.length > 0
                                    }
                                    onCheckedChange={handleSelectAll}
                                  />
                                </th>
                                <th className="text-left p-3">Product</th>
                                <th className="text-left p-3">Brand</th>
                                <th className="text-left p-3">Sub-Brand</th>
                                <th className="text-left p-3">Category</th>
                                <th className="text-right p-3">Price</th>
                                <th className="text-center p-3">Stock</th>
                                <th className="text-center p-3">Status</th>
                                <th className="text-center p-3">Active</th>
                                <th className="text-center p-3">Actions</th>
                              </tr>
                            </thead>
                            <tbody>
                              {productsLoading ? (
                                [...Array(pageSize)].map((_, i) => (
                                  <tr key={i} className="border-b border-platinum/10">
                                    <td className="p-3" colSpan={10}>
                                      <div className="flex items-center space-x-3">
                                        <Skeleton className="h-12 w-12 rounded" />
                                        <div className="space-y-2 flex-1">
                                          <Skeleton className="h-4 w-1/3" />
                                          <Skeleton className="h-3 w-1/4" />
                                        </div>
                                      </div>
                                    </td>
                                  </tr>
                                ))
                              ) : filteredProducts.length === 0 ? (
                                <tr>
                                  <td colSpan={10} className="p-8 text-center text-muted-foreground">
                                    <Package className="w-12 h-12 mx-auto mb-4 opacity-50" />
                                    <p className="text-lg font-medium mb-1">No products found</p>
                                    <p className="text-sm">Try adjusting your filters or add a new product</p>
                                  </td>
                                </tr>
                              ) : (
                                filteredProducts.map((product) => {
                                  const variants = products.filter((p) => (p as any).parent_product_id === product.id);
                                  return (
                                    <React.Fragment key={product.id}>
                                      <tr className="border-b border-platinum/10 hover:bg-charcoal-secondary/30">
                                        <td className="p-3">
                                          <Checkbox
                                            checked={selectedProducts.has(product.id)}
                                            onCheckedChange={() => handleSelectProduct(product.id)}
                                          />
                                        </td>
                                        <td className="p-3">
                                          <div className="flex items-center space-x-3">
                                            <div className="w-12 h-12 rounded overflow-hidden bg-charcoal-secondary">
                                              <img
                                                src={product.images?.[0]?.image_url || "/placeholder.svg"}
                                                alt={product.name}
                                                className="w-full h-full object-cover"
                                              />
                                            </div>
                                            <div>
                                              <div className="font-medium">{product.name}</div>
                                              <div className="text-sm text-muted-foreground">{product.sku}</div>
                                              {variants.length > 0 && (
                                                <Badge variant="outline" className="text-xs mt-1">
                                                  {variants.length} variant{variants.length !== 1 ? "s" : ""}
                                                </Badge>
                                              )}
                                            </div>
                                          </div>
                                        </td>
                                        <td className="p-3">
                                          {(() => {
                                            const productBrand = brands.find((b) => b.id === product.brand_id);
                                            if (productBrand?.parent_id) {
                                              const parentBrand = brands.find((b) => b.id === productBrand.parent_id);
                                              return parentBrand?.name || "-";
                                            }
                                            return productBrand?.name || "-";
                                          })()}
                                        </td>
                                        <td className="p-3">
                                          {(() => {
                                            const productBrand = brands.find((b) => b.id === product.brand_id);
                                            return productBrand?.parent_id ? productBrand.name : "-";
                                          })()}
                                        </td>
                                        <td className="p-3">{product.category?.name || "-"}</td>
                                        <td className="p-3 text-right">
                                          ₹{product.price?.toLocaleString("en-IN") || "0"}
                                        </td>
                                        <td className="p-3 text-center">
                                          <div className="flex items-center justify-center space-x-2">
                                            <span className="font-medium">
                                              {(() => {
                                                const inventory = Array.isArray(product.inventory)
                                                  ? product.inventory[0]
                                                  : product.inventory;
                                                return inventory
                                                  ? inventory.quantity - (inventory.reserved_quantity || 0)
                                                  : 0;
                                              })()}
                                            </span>
                                            {(() => {
                                              const inventory = Array.isArray(product.inventory)
                                                ? product.inventory[0]
                                                : product.inventory;
                                              const availableQty = inventory
                                                ? inventory.quantity - (inventory.reserved_quantity || 0)
                                                : 0;
                                              return (
                                                inventory &&
                                                availableQty <= (inventory.low_stock_threshold || 1) && (
                                                  <Badge variant="destructive" className="text-xs">
                                                    Low
                                                  </Badge>
                                                )
                                              );
                                            })()}
                                          </div>
                                        </td>
                                        <td className="p-3 text-center">
                                          <Badge variant={product.is_active ? "default" : "secondary"}>
                                            {product.is_active ? "Active" : "Inactive"}
                                          </Badge>
                                          {(product as any).deleted_at && (
                                            <Badge variant="destructive" className="ml-2">
                                              Deleted
                                            </Badge>
                                          )}
                                        </td>
                                        <td className="p-3 text-center">
                                          <Switch
                                            checked={product.is_active}
                                            onCheckedChange={() =>
                                              handleToggleProductActive(product.id, product.is_active)
                                            }
                                            disabled={(product as any).deleted_at !== null}
                                          />
                                        </td>
                                        <td className="p-3">
                                          <div className="flex items-center justify-center space-x-1">
                                            {(product as any).deleted_at ? (
                                              <>
                                                <Button
                                                  size="sm"
                                                  variant="outline"
                                                  onClick={() => handleRestoreProduct(product.id, product.name)}
                                                >
                                                  <RefreshCw className="w-4 h-4 mr-1" />
                                                  Restore
                                                </Button>
                                                <Button
                                                  size="sm"
                                                  variant="destructive"
                                                  onClick={() => {
                                                    if (
                                                      confirm(
                                                        `Permanently delete "${product.name}"? This cannot be undone!`,
                                                      )
                                                    ) {
                                                      bulkActions.permanentlyDeleteProducts([product.id]).then(() => {
                                                        queryClient.invalidateQueries({ queryKey: ["products"] });
                                                        queryClient.invalidateQueries({
                                                          queryKey: ["admin-statistics"],
                                                        });
                                                      });
                                                    }
                                                  }}
                                                  title="Permanent Delete"
                                                >
                                                  <AlertTriangle className="w-4 h-4 mr-1" />
                                                  Delete Forever
                                                </Button>
                                              </>
                                            ) : (
                                              <>
                                                <Button
                                                  size="sm"
                                                  variant="ghost"
                                                  onClick={() => window.open(`/product/${product.id}`, "_blank")}
                                                  title="View"
                                                >
                                                  <Eye className="w-4 h-4" />
                                                </Button>
                                                <Button
                                                  size="sm"
                                                  variant="ghost"
                                                  onClick={() =>
                                                    window.open(`/admin/products/edit/${product.id}`, "_blank")
                                                  }
                                                  title="Edit"
                                                >
                                                  <Edit className="w-4 h-4" />
                                                </Button>
                                                <Button
                                                  size="sm"
                                                  variant="ghost"
                                                  className="text-blue-500"
                                                  onClick={() =>
                                                    window.open(`/admin/products/duplicate/${product.id}`, "_blank")
                                                  }
                                                  title="Duplicate"
                                                >
                                                  <Copy className="w-4 h-4" />
                                                </Button>
                                                <Button
                                                  size="sm"
                                                  variant="outline"
                                                  className="text-gold border-gold hover:bg-gold/10"
                                                  onClick={() => handleCreateVariant(product)}
                                                  title="Create Variant"
                                                >
                                                  <Plus className="w-4 h-4" />
                                                </Button>
                                                <Button
                                                  size="sm"
                                                  variant="ghost"
                                                  className="text-destructive"
                                                  onClick={() => handleDeleteProduct(product.id, product.name)}
                                                  title="Delete"
                                                >
                                                  <Trash2 className="w-4 h-4" />
                                                </Button>
                                              </>
                                            )}
                                          </div>
                                        </td>
                                      </tr>
                                      {variants.map((variant) => (
                                        <tr
                                          key={variant.id}
                                          className="border-b border-platinum/10 bg-muted/20 hover:bg-charcoal-secondary/20"
                                        >
                                          <td className="p-3 pl-12">
                                            <div className="flex items-center space-x-3">
                                              <div className="w-10 h-10 rounded overflow-hidden bg-charcoal-secondary border-2 border-gold/30">
                                                <img
                                                  src={variant.images?.[0]?.image_url || "/placeholder.svg"}
                                                  alt={variant.name}
                                                  className="w-full h-full object-cover"
                                                />
                                              </div>
                                              <div>
                                                <div className="font-medium text-sm flex items-center gap-2">
                                                  <Badge variant="secondary" className="text-xs">
                                                    Variant
                                                  </Badge>
                                                  {(variant as any).dial_colour}
                                                </div>
                                                <div className="text-xs text-muted-foreground">{variant.sku}</div>
                                              </div>
                                            </div>
                                          </td>
                                          <td className="p-3 text-sm">{variant.brand?.name || "-"}</td>
                                          <td className="p-3 text-sm">{variant.category?.name || "-"}</td>
                                          <td className="p-3 text-right text-sm">
                                            ₹{variant.price?.toLocaleString("en-IN") || "0"}
                                          </td>
                                          <td className="p-3 text-center text-sm">
                                            <span className="font-medium">{variant.inventory?.[0]?.quantity || 0}</span>
                                          </td>
                                          <td className="p-3 text-center">
                                            <Badge
                                              variant={variant.is_active ? "default" : "secondary"}
                                              className="text-xs"
                                            >
                                              {variant.is_active ? "Active" : "Inactive"}
                                            </Badge>
                                          </td>
                                          <td className="p-3">
                                            <div className="flex items-center justify-center space-x-2">
                                              <Button
                                                size="sm"
                                                variant="ghost"
                                                onClick={() => navigate(`/product/${variant.id}`)}
                                              >
                                                <Eye className="w-3 h-3" />
                                              </Button>
                                              <Button
                                                size="sm"
                                                variant="ghost"
                                                onClick={() => handleEditProduct(variant)}
                                              >
                                                <Edit className="w-3 h-3" />
                                              </Button>
                                              <Button
                                                size="sm"
                                                variant="ghost"
                                                className="text-destructive"
                                                onClick={() => handleDeleteProduct(variant.id, variant.name)}
                                              >
                                                <Trash2 className="w-3 h-3" />
                                              </Button>
                                            </div>
                                          </td>
                                        </tr>
                                      ))}
                                    </React.Fragment>
                                  );
                                })
                              )}
                            </tbody>
                          </table>
                        </div>

                        {/* Pagination Controls */}
                        <AdminPagination
                          currentPage={currentPage}
                          totalPages={totalPages}
                          totalItems={filteredProducts.length}
                          pageSize={pageSize}
                          onPageChange={setCurrentPage}
                          onPageSizeChange={(size) => {
                            setPageSize(size);
                            setCurrentPage(1);
                          }}
                        />
                      </div>
                    )}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="brands" className="space-y-6">
            <Card className="shadow-lg border-primary/20">
              <CardHeader className="bg-gradient-to-r from-primary/10 to-primary/5">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <div className="p-2 rounded-lg bg-primary/20">
                      <Tag className="w-6 h-6 text-primary" />
                    </div>
                    <div>
                      <CardTitle className="text-2xl">Brand Management</CardTitle>
                      <CardDescription>Manage your luxury watch brands</CardDescription>
                    </div>
                  </div>
                  <div className="flex items-center space-x-3">
                    <Badge variant="secondary" className="text-lg px-4 py-2">
                      {brands.length} Brands
                    </Badge>
                    {selectedBrands.size > 0 && (
                      <Button variant="destructive" size="sm" onClick={() => setIsBulkDeleteBrandDialogOpen(true)}>
                        <Trash2 className="w-4 h-4 mr-2" />
                        Delete {selectedBrands.size}
                      </Button>
                    )}
                    <Button
                      onClick={() => {
                        setNewBrand({
                          name: "",
                          description: "",
                          slug: "",
                          logo_url: "",
                          parent_id: "",
                          display_type: "default",
                          thumbnail_url: "",
                        });
                        setEditingBrand(null);
                        setSelectedBrandImageFile(null);
                        setIsBrandDialogOpen(true);
                      }}
                      className="shadow-md"
                    >
                      <Plus className="w-4 h-4 mr-2" />
                      Add Brand
                    </Button>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="pt-6">
                {/* Group brands by parent */}
                {(() => {
                  const allParentBrands = brands
                    .filter((b) => !b.parent_id)
                    .sort((a, b) => a.name.localeCompare(b.name));
                  const subBrandsByParent = brands
                    .filter((b) => b.parent_id)
                    .reduce(
                      (acc, brand) => {
                        if (!acc[brand.parent_id!]) acc[brand.parent_id!] = [];
                        acc[brand.parent_id!].push(brand);
                        return acc;
                      },
                      {} as Record<string, typeof brands>,
                    );

                  // Sort sub-brands alphabetically within each parent
                  Object.keys(subBrandsByParent).forEach((parentId) => {
                    subBrandsByParent[parentId].sort((a, b) => a.name.localeCompare(b.name));
                  });

                  // Apply pagination
                  const parentBrands = allParentBrands.slice(
                    (brandsCurrentPage - 1) * brandsPageSize,
                    brandsCurrentPage * brandsPageSize,
                  );
                  const brandsTotalPages = Math.ceil(allParentBrands.length / brandsPageSize);

                  return (
                    <div className="space-y-4">
                      {parentBrands.map((parentBrand) => {
                        const subBrands = subBrandsByParent[parentBrand.id] || [];
                        const isExpanded = expandedBrands.has(parentBrand.id);
                        const hasSubBrands = subBrands.length > 0;

                        return (
                          <Card
                            key={parentBrand.id}
                            className="border-2 border-border/50 hover:border-primary/30 transition-all shadow-sm"
                          >
                            {/* Parent Brand Header */}
                            <div className="p-4 bg-gradient-to-r from-muted/30 to-muted/10">
                              <div className="flex items-center justify-between gap-4">
                                <div className="flex items-center gap-3 flex-1 min-w-0">
                                  <Checkbox
                                    checked={selectedBrands.has(parentBrand.id)}
                                    onCheckedChange={() => handleSelectBrand(parentBrand.id)}
                                    className="shrink-0"
                                  />

                                  {hasSubBrands && (
                                    <Button
                                      variant="ghost"
                                      size="sm"
                                      onClick={() => toggleBrandExpansion(parentBrand.id)}
                                      className="p-1 h-8 w-8 hover:bg-primary/10 shrink-0"
                                    >
                                      {isExpanded ? (
                                        <ChevronDown className="w-4 h-4 text-primary" />
                                      ) : (
                                        <ChevronRight className="w-4 h-4" />
                                      )}
                                    </Button>
                                  )}

                                  <div className="flex-1 min-w-0">
                                    <div className="flex items-center gap-2 flex-wrap">
                                      <h3 className="text-xl font-bold text-foreground truncate">{parentBrand.name}</h3>
                                      <Badge variant="outline" className="shrink-0">
                                        {parentBrand.slug}
                                      </Badge>
                                      <Badge
                                        variant={parentBrand.is_active ? "default" : "secondary"}
                                        className="shrink-0"
                                      >
                                        {parentBrand.is_active ? "Active" : "Inactive"}
                                      </Badge>
                                      <div className="flex items-center gap-2">
                                        <Switch
                                          checked={parentBrand.is_active}
                                          onCheckedChange={() =>
                                            handleToggleBrandActive(parentBrand.id, parentBrand.is_active)
                                          }
                                          className="scale-90"
                                        />
                                      </div>
                                      {hasSubBrands && (
                                        <Badge variant="secondary" className="shrink-0">
                                          {subBrands.length} sub-brand{subBrands.length !== 1 ? "s" : ""}
                                        </Badge>
                                      )}
                                    </div>
                                    {parentBrand.description && (
                                      <p className="text-sm text-muted-foreground mt-1 line-clamp-1">
                                        {parentBrand.description}
                                      </p>
                                    )}
                                  </div>
                                </div>

                                <div className="flex items-center gap-2 shrink-0">
                                  <Button
                                    size="sm"
                                    variant="outline"
                                    onClick={() => handleQuickAddSubBrand(parentBrand)}
                                    className="hover:bg-primary/10 hover:text-primary hover:border-primary"
                                  >
                                    <Plus className="w-4 h-4 mr-1" />
                                    Sub-Brand
                                  </Button>
                                  <Button
                                    size="sm"
                                    variant="ghost"
                                    onClick={() => handleEditBrand(parentBrand)}
                                    className="hover:bg-primary/10"
                                  >
                                    <Edit className="w-4 h-4" />
                                  </Button>
                                  <Button
                                    size="sm"
                                    variant="ghost"
                                    className="text-destructive hover:bg-destructive/10"
                                    onClick={() => handleDeleteBrand(parentBrand.id, parentBrand.name)}
                                  >
                                    <Trash2 className="w-4 h-4" />
                                  </Button>
                                </div>
                              </div>
                            </div>

                            {/* Sub-Brands List */}
                            {hasSubBrands && isExpanded && (
                              <div className="border-t border-border/50 bg-muted/20">
                                <div className="divide-y divide-border/30">
                                  {subBrands.map((subBrand) => (
                                    <div key={subBrand.id} className="p-4 pl-16 hover:bg-muted/40 transition-colors">
                                      <div className="flex items-center justify-between gap-4">
                                        <div className="flex items-center gap-3 flex-1 min-w-0">
                                          <Checkbox
                                            checked={selectedBrands.has(subBrand.id)}
                                            onCheckedChange={() => handleSelectBrand(subBrand.id)}
                                            className="shrink-0"
                                          />

                                          <div className="flex-1 min-w-0">
                                            <div className="flex items-center gap-2 flex-wrap">
                                              <span className="text-muted-foreground text-sm shrink-0">└─</span>
                                              <h4 className="text-base font-medium text-foreground truncate">
                                                {subBrand.name}
                                              </h4>
                                              <Badge variant="outline" className="text-xs shrink-0">
                                                {subBrand.slug}
                                              </Badge>
                                              <Badge
                                                variant={subBrand.is_active ? "default" : "secondary"}
                                                className="text-xs shrink-0"
                                              >
                                                {subBrand.is_active ? "Active" : "Inactive"}
                                              </Badge>
                                              <Switch
                                                checked={subBrand.is_active}
                                                onCheckedChange={() =>
                                                  handleToggleBrandActive(subBrand.id, subBrand.is_active)
                                                }
                                                className="scale-75"
                                              />
                                            </div>
                                            <div className="flex items-center gap-2 mt-1">
                                              <Badge variant="secondary" className="text-xs">
                                                Sub-brand of {parentBrand.name}
                                              </Badge>
                                              {subBrand.description && (
                                                <p className="text-xs text-muted-foreground line-clamp-1">
                                                  {subBrand.description}
                                                </p>
                                              )}
                                            </div>
                                          </div>
                                        </div>

                                        <div className="flex items-center gap-2 shrink-0">
                                          <Button
                                            size="sm"
                                            variant="ghost"
                                            onClick={() => handleEditBrand(subBrand)}
                                            className="hover:bg-primary/10 h-8 w-8 p-0"
                                          >
                                            <Edit className="w-3.5 h-3.5" />
                                          </Button>
                                          <Button
                                            size="sm"
                                            variant="ghost"
                                            className="text-destructive hover:bg-destructive/10 h-8 w-8 p-0"
                                            onClick={() => handleDeleteBrand(subBrand.id, subBrand.name)}
                                          >
                                            <Trash2 className="w-3.5 h-3.5" />
                                          </Button>
                                        </div>
                                      </div>
                                    </div>
                                  ))}
                                </div>
                              </div>
                            )}
                          </Card>
                        );
                      })}

                      {parentBrands.length === 0 && (
                        <div className="text-center py-12 text-muted-foreground">
                          <Tag className="w-12 h-12 mx-auto mb-4 opacity-50" />
                          <p className="text-lg">No brands found</p>
                          <p className="text-sm mt-2">Click "Add Brand" to create your first brand</p>
                        </div>
                      )}

                      {/* Pagination */}
                      {allParentBrands.length > 10 && (
                        <AdminPagination
                          currentPage={brandsCurrentPage}
                          totalPages={brandsTotalPages}
                          totalItems={allParentBrands.length}
                          pageSize={brandsPageSize}
                          onPageChange={setBrandsCurrentPage}
                          onPageSizeChange={(size) => {
                            setBrandsPageSize(size);
                            setBrandsCurrentPage(1);
                          }}
                        />
                      )}
                    </div>
                  );
                })()}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="categories" className="space-y-6">
            <Card className="shadow-lg border-primary/20">
              <CardHeader className="bg-gradient-to-r from-primary/10 to-primary/5">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <div className="p-2 rounded-lg bg-primary/20">
                      <FolderTree className="w-6 h-6 text-primary" />
                    </div>
                    <div>
                      <CardTitle className="text-2xl">Category Management</CardTitle>
                      <CardDescription>Organize your product categories</CardDescription>
                    </div>
                  </div>
                  <div className="flex items-center space-x-3">
                    <Badge variant="secondary" className="text-lg px-4 py-2">
                      {categories.length} Categories
                    </Badge>
                    <Button
                      onClick={() => {
                        setNewCategory({
                          name: "",
                          description: "",
                          slug: "",
                          parent_id: "",
                          display_type: "default",
                          thumbnail_url: "",
                        });
                        setEditingCategory(null);
                        setSelectedCategoryImageFile(null);
                        setIsCategoryDialogOpen(true);
                      }}
                      className="shadow-md"
                    >
                      <Plus className="w-4 h-4 mr-2" />
                      Add Category
                    </Button>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="pt-6">
                {(() => {
                  // Apply pagination to categories
                  const paginatedCategories = categories.slice(
                    (categoriesCurrentPage - 1) * categoriesPageSize,
                    categoriesCurrentPage * categoriesPageSize,
                  );
                  const categoriesTotalPages = Math.ceil(categories.length / categoriesPageSize);

                  return (
                    <>
                      <div className="overflow-x-auto">
                        <table className="w-full">
                          <thead>
                            <tr className="border-b border-border">
                              <th className="text-left p-4 font-semibold">Category Name</th>
                              <th className="text-left p-4 font-semibold">Slug</th>
                              <th className="text-left p-4 font-semibold">Description</th>
                              <th className="text-center p-4 font-semibold">Status</th>
                              <th className="text-center p-4 font-semibold">Actions</th>
                            </tr>
                          </thead>
                          <tbody>
                            {paginatedCategories.map((category) => (
                              <tr
                                key={category.id}
                                className="border-b border-border/50 hover:bg-muted/30 transition-colors"
                              >
                                <td className="p-4">
                                  <div className="font-medium text-lg">{category.name}</div>
                                </td>
                                <td className="p-4">
                                  <Badge variant="outline">{category.slug}</Badge>
                                </td>
                                <td className="p-4">
                                  <p className="text-sm text-muted-foreground line-clamp-2 max-w-md">
                                    {category.description || "No description"}
                                  </p>
                                </td>
                                <td className="p-4 text-center">
                                  <Badge variant={category.is_active ? "default" : "secondary"}>
                                    {category.is_active ? "Active" : "Inactive"}
                                  </Badge>
                                </td>
                                <td className="p-4">
                                  <div className="flex items-center justify-center space-x-2">
                                    <Button
                                      size="sm"
                                      variant="ghost"
                                      onClick={() => handleEditCategory(category)}
                                      className="hover:bg-primary/10"
                                    >
                                      <Edit className="w-4 h-4" />
                                    </Button>
                                    <Button
                                      size="sm"
                                      variant="ghost"
                                      className="text-destructive hover:bg-destructive/10"
                                      onClick={() => handleDeleteCategory(category.id, category.name)}
                                    >
                                      <Trash2 className="w-4 h-4" />
                                    </Button>
                                  </div>
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>

                      {/* Pagination */}
                      {categories.length > 10 && (
                        <AdminPagination
                          currentPage={categoriesCurrentPage}
                          totalPages={categoriesTotalPages}
                          totalItems={categories.length}
                          pageSize={categoriesPageSize}
                          onPageChange={setCategoriesCurrentPage}
                          onPageSizeChange={(size) => {
                            setCategoriesPageSize(size);
                            setCategoriesCurrentPage(1);
                          }}
                        />
                      )}
                    </>
                  );
                })()}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="cms" className="space-y-6">
            <Card className="shadow-lg border-primary/20">
              <CardHeader className="bg-gradient-to-r from-primary/10 to-primary/5">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <div className="p-2 rounded-lg bg-primary/20">
                      <FolderTree className="w-6 h-6 text-primary" />
                    </div>
                    <div>
                      <CardTitle className="text-2xl">CMS Pages Management</CardTitle>
                      <CardDescription>Manage website content pages like Privacy Policy, Terms, etc.</CardDescription>
                    </div>
                  </div>
                  <Badge variant="secondary" className="text-lg px-4 py-2">
                    {cmsPages.length} Pages
                  </Badge>
                </div>
              </CardHeader>
              <CardContent className="pt-6">
                {(() => {
                  // Apply pagination to CMS pages
                  const paginatedCmsPages = cmsPages.slice(
                    (cmsCurrentPage - 1) * cmsPageSize,
                    cmsCurrentPage * cmsPageSize,
                  );
                  const cmsTotalPages = Math.ceil(cmsPages.length / cmsPageSize);

                  return (
                    <>
                      <div className="overflow-x-auto">
                        <table className="w-full">
                          <thead>
                            <tr className="border-b border-border">
                              <th className="text-left p-4 font-semibold">Page Title</th>
                              <th className="text-left p-4 font-semibold">Page Key</th>
                              <th className="text-left p-4 font-semibold">Meta Title</th>
                              <th className="text-center p-4 font-semibold">Status</th>
                              <th className="text-center p-4 font-semibold">Last Updated</th>
                              <th className="text-center p-4 font-semibold">Actions</th>
                            </tr>
                          </thead>
                          <tbody>
                            {paginatedCmsPages.map((page) => (
                              <tr
                                key={page.id}
                                className="border-b border-border/50 hover:bg-muted/30 transition-colors"
                              >
                                <td className="p-4">
                                  <div className="font-medium text-lg">{page.title}</div>
                                </td>
                                <td className="p-4">
                                  <Badge variant="outline">{page.page_key}</Badge>
                                </td>
                                <td className="p-4">
                                  <p className="text-sm text-muted-foreground line-clamp-1 max-w-md">
                                    {page.meta_title || "Not set"}
                                  </p>
                                </td>
                                <td className="p-4 text-center">
                                  <Button
                                    variant="ghost"
                                    size="sm"
                                    onClick={() => handleToggleCMSPageStatus(page.id, page.is_active)}
                                  >
                                    <Badge variant={page.is_active ? "default" : "secondary"}>
                                      {page.is_active ? "Active" : "Inactive"}
                                    </Badge>
                                  </Button>
                                </td>
                                <td className="p-4 text-center">
                                  <span className="text-sm text-muted-foreground">
                                    {new Date(page.updated_at).toLocaleDateString("en-IN", {
                                      day: "numeric",
                                      month: "short",
                                      year: "numeric",
                                    })}
                                  </span>
                                </td>
                                <td className="p-4">
                                  <div className="flex items-center justify-center space-x-2">
                                    <Button
                                      size="sm"
                                      variant="ghost"
                                      onClick={() => navigate(`/${page.page_key}`)}
                                      className="hover:bg-primary/10"
                                    >
                                      <Eye className="w-4 h-4" />
                                    </Button>
                                    <Button
                                      size="sm"
                                      variant="ghost"
                                      onClick={() => handleEditCMSPage(page)}
                                      className="hover:bg-primary/10"
                                    >
                                      <Edit className="w-4 h-4" />
                                    </Button>
                                  </div>
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>

                      {/* Pagination */}
                      {cmsPages.length > 10 && (
                        <AdminPagination
                          currentPage={cmsCurrentPage}
                          totalPages={cmsTotalPages}
                          totalItems={cmsPages.length}
                          pageSize={cmsPageSize}
                          onPageChange={setCmsCurrentPage}
                          onPageSizeChange={(size) => {
                            setCmsPageSize(size);
                            setCmsCurrentPage(1);
                          }}
                        />
                      )}
                    </>
                  );
                })()}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="orders">
            <AdminOrders />
          </TabsContent>

          <TabsContent value="shipping">
            <AdminShipping />
          </TabsContent>

          <TabsContent value="payment-providers">
            <AdminPaymentProviders />
          </TabsContent>

          <TabsContent value="cod-settings">
            <AdminCodSettings />
          </TabsContent>

          <TabsContent value="offers">
            <Card className="shadow-lg">
              <CardHeader className="bg-muted/50">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <div className="p-2 rounded-lg bg-primary/20">
                      <Ticket className="w-6 h-6 text-primary" />
                    </div>
                    <div>
                      <CardTitle className="text-2xl">Offers & Coupons Management</CardTitle>
                      <CardDescription className="mt-1">
                        Create and manage discount coupons for your customers
                      </CardDescription>
                    </div>
                  </div>
                  <Button size="lg" onClick={() => navigate("/admin/coupons")} className="shadow-md">
                    <Ticket className="w-4 h-4 mr-2" />
                    Manage Offers
                  </Button>
                </div>
              </CardHeader>
              <CardContent className="pt-6">
                <div className="text-center py-12">
                  <div className="inline-flex p-4 rounded-full bg-primary/10 mb-4">
                    <Ticket className="w-12 h-12 text-primary" />
                  </div>
                  <h3 className="text-xl font-semibold mb-2">Coupon Management System</h3>
                  <p className="text-muted-foreground mb-6 max-w-md mx-auto">
                    Access the full coupon management interface to create discount codes, set expiry dates, usage
                    limits, and track coupon performance.
                  </p>
                  <Button size="lg" onClick={() => navigate("/admin/coupons")} className="shadow-md">
                    <Ticket className="w-5 h-5 mr-2" />
                    Open Offers Dashboard
                  </Button>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="reviews">
            <AdminGoogleReviews />
          </TabsContent>

          <TabsContent value="customers">
            <AdminCustomers />
          </TabsContent>

          <TabsContent value="contact-messages">
            {/* Add contact messages component here when ready */}
            <Card>
              <CardHeader>
                <CardTitle>Contact Messages</CardTitle>
              </CardHeader>
              <CardContent>
                <p>Contact messages management coming soon...</p>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="csv-import">
            {/* Add CSV import component here when ready */}
            <Card>
              <CardHeader>
                <CardTitle>CSV Import</CardTitle>
              </CardHeader>
              <CardContent>
                <p>CSV import functionality coming soon...</p>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="image-migration">
            <AdminImageMigration />
          </TabsContent>

          {isSuperAdmin && (
            <TabsContent value="image-cleanup">
              <AdminImageCleanup />
            </TabsContent>
          )}

          {isSuperAdmin && (
            <TabsContent value="storage-browser">
              <AdminStorageBrowser />
            </TabsContent>
          )}

          {isSuperAdmin && (
            <TabsContent value="permissions">
              <AdminModulePermissions />
            </TabsContent>
          )}

          <TabsContent value="imageMigration">
            <AdminImageMigration />
          </TabsContent>
        </Tabs>

        {/* Brand Dialog */}
        <Dialog open={isBrandDialogOpen} onOpenChange={setIsBrandDialogOpen}>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle className="text-2xl">{editingBrand ? "Edit Brand" : "Add New Brand"}</DialogTitle>
            </DialogHeader>
            <div className="grid grid-cols-1 gap-6 py-4">
              <div>
                <Label htmlFor="brand-name" className="text-base">
                  Brand Name *
                </Label>
                <Input
                  id="brand-name"
                  placeholder="e.g., Rolex"
                  value={newBrand.name}
                  onChange={(e) => setNewBrand({ ...newBrand, name: e.target.value })}
                  className="mt-2"
                />
              </div>

              <div>
                <Label htmlFor="brand-slug" className="text-base">
                  Slug *
                </Label>
                <Input
                  id="brand-slug"
                  placeholder="e.g., rolex"
                  value={newBrand.slug}
                  onChange={(e) => setNewBrand({ ...newBrand, slug: e.target.value })}
                  className="mt-2"
                />
                <p className="text-sm text-muted-foreground mt-1">
                  The "slug" is the URL-friendly version of the name. It is usually all lowercase and contains only
                  letters, numbers, and hyphens.
                </p>
              </div>

              <div>
                <Label htmlFor="brand-parent" className="text-base">
                  Parent Brand
                </Label>
                <Select
                  value={newBrand.parent_id || "none"}
                  onValueChange={(value) => setNewBrand({ ...newBrand, parent_id: value === "none" ? "" : value })}
                >
                  <SelectTrigger id="brand-parent" className="mt-2">
                    <SelectValue placeholder="None" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="none">None (Parent Brand)</SelectItem>
                    {brands
                      .filter((b) => !b.parent_id && (!editingBrand || b.id !== editingBrand.id))
                      .map((brand) => (
                        <SelectItem key={brand.id} value={brand.id}>
                          {brand.name}
                        </SelectItem>
                      ))}
                  </SelectContent>
                </Select>
                <p className="text-sm text-muted-foreground mt-1">
                  Assign a parent brand to create a hierarchy. For example, "HMT Janata" could be a sub-brand of "HMT".
                </p>
              </div>

              <div>
                <Label htmlFor="brand-description" className="text-base">
                  Description
                </Label>
                <Textarea
                  id="brand-description"
                  placeholder="Enter brand description..."
                  rows={4}
                  value={newBrand.description}
                  onChange={(e) => setNewBrand({ ...newBrand, description: e.target.value })}
                  className="mt-2"
                />
              </div>

              <div>
                <Label htmlFor="brand-display-type" className="text-base">
                  Display Type
                </Label>
                <Select
                  value={newBrand.display_type}
                  onValueChange={(value) => setNewBrand({ ...newBrand, display_type: value })}
                >
                  <SelectTrigger id="brand-display-type" className="mt-2">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="default">Default</SelectItem>
                    <SelectItem value="featured">Featured</SelectItem>
                    <SelectItem value="premium">Premium</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label htmlFor="brand-thumbnail" className="text-base">
                  Thumbnail
                </Label>
                <div className="mt-2 space-y-2">
                  {(newBrand.thumbnail_url || selectedBrandImageFile) && (
                    <div className="relative w-32 h-32 border rounded-md overflow-hidden">
                      <img
                        src={
                          selectedBrandImageFile ? URL.createObjectURL(selectedBrandImageFile) : newBrand.thumbnail_url
                        }
                        alt="Thumbnail preview"
                        className="w-full h-full object-cover"
                      />
                    </div>
                  )}
                  <div className="flex items-center gap-2">
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => document.getElementById("brand-thumbnail-upload")?.click()}
                    >
                      <Upload className="w-4 h-4 mr-2" />
                      {selectedBrandImageFile || newBrand.thumbnail_url ? "Change Image" : "Upload Image"}
                    </Button>
                    {(selectedBrandImageFile || newBrand.thumbnail_url) && (
                      <Button
                        type="button"
                        variant="destructive"
                        size="sm"
                        onClick={() => {
                          setSelectedBrandImageFile(null);
                          setNewBrand({ ...newBrand, thumbnail_url: "" });
                        }}
                      >
                        <X className="w-4 h-4 mr-2" />
                        Remove
                      </Button>
                    )}
                  </div>
                  <input
                    id="brand-thumbnail-upload"
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) setSelectedBrandImageFile(file);
                    }}
                  />
                </div>
              </div>

              <div>
                <Label htmlFor="brand-logo" className="text-base">
                  Logo URL
                </Label>
                <Input
                  id="brand-logo"
                  placeholder="https://..."
                  value={newBrand.logo_url}
                  onChange={(e) => setNewBrand({ ...newBrand, logo_url: e.target.value })}
                  className="mt-2"
                />
              </div>

              <div className="flex justify-end space-x-2 pt-4">
                <Button
                  variant="outline"
                  onClick={() => {
                    setIsBrandDialogOpen(false);
                    setEditingBrand(null);
                    setSelectedBrandImageFile(null);
                    setNewBrand({
                      name: "",
                      description: "",
                      slug: "",
                      logo_url: "",
                      parent_id: "",
                      display_type: "default",
                      thumbnail_url: "",
                    });
                  }}
                >
                  <X className="w-4 h-4 mr-2" />
                  Cancel
                </Button>
                <Button onClick={editingBrand ? handleUpdateBrand : handleAddBrand} disabled={isUploading}>
                  <Save className="w-4 h-4 mr-2" />
                  {editingBrand ? "Update Brand" : "Add Brand"}
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>

        {/* Bulk Delete Brand Dialog */}
        <AlertDialog open={isBulkDeleteBrandDialogOpen} onOpenChange={setIsBulkDeleteBrandDialogOpen}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Delete {selectedBrands.size} Brand(s)</AlertDialogTitle>
              <AlertDialogDescription>
                Are you sure you want to delete {selectedBrands.size} selected brand(s)? This action cannot be undone.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Cancel</AlertDialogCancel>
              <AlertDialogAction
                onClick={handleBulkDeleteBrands}
                className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              >
                Delete
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>

        {/* Category Dialog */}
        <Dialog open={isCategoryDialogOpen} onOpenChange={setIsCategoryDialogOpen}>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle className="text-2xl">{editingCategory ? "Edit Category" : "Add New Category"}</DialogTitle>
            </DialogHeader>
            <div className="grid grid-cols-1 gap-6 py-4">
              <div>
                <Label htmlFor="category-name" className="text-base">
                  Name *
                </Label>
                <Input
                  id="category-name"
                  placeholder="e.g., Men's Watches"
                  value={newCategory.name}
                  onChange={(e) => setNewCategory({ ...newCategory, name: e.target.value })}
                  className="mt-2"
                />
                <p className="text-sm text-muted-foreground mt-1">The name is how it appears on your site.</p>
              </div>

              <div>
                <Label htmlFor="category-slug" className="text-base">
                  Slug *
                </Label>
                <Input
                  id="category-slug"
                  placeholder="e.g., mens-watches"
                  value={newCategory.slug}
                  onChange={(e) => setNewCategory({ ...newCategory, slug: e.target.value })}
                  className="mt-2"
                />
                <p className="text-sm text-muted-foreground mt-1">
                  The "slug" is the URL-friendly version of the name. It is usually all lowercase and contains only
                  letters, numbers, and hyphens.
                </p>
              </div>

              <div>
                <Label htmlFor="category-parent" className="text-base">
                  Parent category
                </Label>
                <Select
                  value={newCategory.parent_id || "none"}
                  onValueChange={(value) =>
                    setNewCategory({ ...newCategory, parent_id: value === "none" ? "" : value })
                  }
                >
                  <SelectTrigger id="category-parent" className="mt-2">
                    <SelectValue placeholder="None" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="none">None</SelectItem>
                    {categories
                      .filter((cat) => !editingCategory || cat.id !== editingCategory.id)
                      .map((category) => (
                        <SelectItem key={category.id} value={category.id}>
                          {category.name}
                        </SelectItem>
                      ))}
                  </SelectContent>
                </Select>
                <p className="text-sm text-muted-foreground mt-1">
                  Assign a parent term to create a hierarchy. The term Jazz, for example, would be the parent of Bebop
                  and Big Band.
                </p>
              </div>

              <div>
                <Label htmlFor="category-description" className="text-base">
                  Description
                </Label>
                <Textarea
                  id="category-description"
                  placeholder="Enter category description..."
                  rows={4}
                  value={newCategory.description}
                  onChange={(e) => setNewCategory({ ...newCategory, description: e.target.value })}
                  className="mt-2"
                />
              </div>

              <div>
                <Label htmlFor="category-display-type" className="text-base">
                  Display type
                </Label>
                <Select
                  value={newCategory.display_type}
                  onValueChange={(value) => setNewCategory({ ...newCategory, display_type: value })}
                >
                  <SelectTrigger id="category-display-type" className="mt-2">
                    <SelectValue placeholder="Default" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="default">Default</SelectItem>
                    <SelectItem value="products">Products</SelectItem>
                    <SelectItem value="subcategories">Subcategories</SelectItem>
                    <SelectItem value="both">Both</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label className="text-base">Thumbnail</Label>
                <div className="mt-2">
                  {(newCategory.thumbnail_url || selectedCategoryImageFile) && (
                    <div className="mb-4">
                      <img
                        src={
                          selectedCategoryImageFile
                            ? URL.createObjectURL(selectedCategoryImageFile)
                            : newCategory.thumbnail_url
                        }
                        alt="Category thumbnail"
                        className="w-20 h-20 object-cover rounded border"
                      />
                    </div>
                  )}
                  <div className="flex gap-2">
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        const input = document.createElement("input");
                        input.type = "file";
                        input.accept = "image/*";
                        input.onchange = (e) => {
                          const file = (e.target as HTMLInputElement).files?.[0];
                          if (file) {
                            setSelectedCategoryImageFile(file);
                          }
                        };
                        input.click();
                      }}
                    >
                      <Upload className="w-4 h-4 mr-2" />
                      Upload/Add image
                    </Button>
                    {(newCategory.thumbnail_url || selectedCategoryImageFile) && (
                      <Button
                        type="button"
                        variant="destructive"
                        size="sm"
                        onClick={() => {
                          setSelectedCategoryImageFile(null);
                          setNewCategory({ ...newCategory, thumbnail_url: "" });
                        }}
                      >
                        <Trash2 className="w-4 h-4 mr-2" />
                        Remove image
                      </Button>
                    )}
                  </div>
                </div>
              </div>

              <div className="flex justify-end space-x-2 pt-4">
                <Button
                  variant="outline"
                  onClick={() => {
                    setIsCategoryDialogOpen(false);
                    setEditingCategory(null);
                    setNewCategory({
                      name: "",
                      description: "",
                      slug: "",
                      parent_id: "",
                      display_type: "default",
                      thumbnail_url: "",
                    });
                    setSelectedCategoryImageFile(null);
                  }}
                >
                  <X className="w-4 h-4 mr-2" />
                  Cancel
                </Button>
                <Button onClick={editingCategory ? handleUpdateCategory : handleAddCategory} disabled={isUploading}>
                  <Save className="w-4 h-4 mr-2" />
                  {editingCategory ? "Update Category" : "Add Category"}
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>

        {/* Edit Product Dialog */}
        <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
          <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Edit Product</DialogTitle>
            </DialogHeader>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 py-4">
              <div>
                <Label htmlFor="edit-name">Product Name *</Label>
                <Input
                  id="edit-name"
                  value={newProduct.name}
                  onChange={(e) => setNewProduct({ ...newProduct, name: e.target.value })}
                />
              </div>

              <div>
                <Label htmlFor="edit-sku">SKU *</Label>
                <Input
                  id="edit-sku"
                  value={newProduct.sku}
                  onChange={(e) => setNewProduct({ ...newProduct, sku: e.target.value })}
                />
              </div>

              <div>
                <Label htmlFor="edit-price">Base Price (₹) *</Label>
                <Input
                  id="edit-price"
                  type="number"
                  value={newProduct.base_price}
                  onChange={(e) => setNewProduct({ ...newProduct, base_price: e.target.value })}
                />
              </div>

              <div>
                <Label htmlFor="edit-parent-brand">Brand *</Label>
                <select
                  id="edit-parent-brand"
                  className="w-full rounded-md border border-input bg-background px-3 py-2"
                  value={newProduct.parent_brand_id}
                  onChange={(e) => setNewProduct({ ...newProduct, parent_brand_id: e.target.value, brand_id: "" })}
                >
                  <option value="">Select a brand</option>
                  {brands
                    .filter((brand) => !brand.parent_id)
                    .map((brand) => (
                      <option key={brand.id} value={brand.id}>
                        {brand.name}
                      </option>
                    ))}
                </select>
              </div>

              <div>
                <Label htmlFor="edit-sub-brand">Sub-Brand *</Label>
                <select
                  id="edit-sub-brand"
                  className="w-full rounded-md border border-input bg-background px-3 py-2"
                  value={newProduct.brand_id}
                  onChange={(e) => setNewProduct({ ...newProduct, brand_id: e.target.value })}
                  disabled={!newProduct.parent_brand_id}
                >
                  <option value="">Select a sub-brand</option>
                  {brands
                    .filter((brand) => brand.parent_id === newProduct.parent_brand_id)
                    .map((brand) => (
                      <option key={brand.id} value={brand.id}>
                        {brand.name}
                      </option>
                    ))}
                </select>
              </div>

              <div>
                <Label htmlFor="edit-category">Category *</Label>
                <select
                  id="edit-category"
                  className="w-full rounded-md border border-input bg-background px-3 py-2"
                  value={newProduct.category_id}
                  onChange={(e) => setNewProduct({ ...newProduct, category_id: e.target.value })}
                >
                  <option value="">Select a category</option>
                  {categories.map((category) => (
                    <option key={category.id} value={category.id}>
                      {category.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <Label htmlFor="edit-slug">Slug</Label>
                <Input
                  id="edit-slug"
                  value={newProduct.slug}
                  onChange={(e) => setNewProduct({ ...newProduct, slug: e.target.value })}
                />
              </div>

              <div className="md:col-span-2">
                <Label htmlFor="edit-description">Description</Label>
                <Textarea
                  id="edit-description"
                  rows={4}
                  value={newProduct.description}
                  onChange={(e) => setNewProduct({ ...newProduct, description: e.target.value })}
                />
              </div>

              {/* Watch Specifications Section */}
              <div className="md:col-span-2 mt-6">
                <h3 className="text-lg font-semibold mb-4 flex items-center gap-2 text-gold">
                  <Tag className="w-5 h-5" />
                  Watch Specifications
                </h3>
              </div>

              <div>
                <Label htmlFor="edit-case-size">Case Size *</Label>
                <Input
                  id="edit-case-size"
                  placeholder="e.g., 40mm"
                  value={newProduct.case_size}
                  onChange={(e) => setNewProduct({ ...newProduct, case_size: e.target.value })}
                />
              </div>

              <div>
                <Label htmlFor="edit-dial-colour">Dial Colour *</Label>
                <Input
                  id="edit-dial-colour"
                  placeholder="e.g., Black"
                  value={newProduct.dial_colour}
                  onChange={(e) => setNewProduct({ ...newProduct, dial_colour: e.target.value })}
                />
              </div>

              <div>
                <Label htmlFor="edit-bezel-type">Bezel Type *</Label>
                <Input
                  id="edit-bezel-type"
                  placeholder="e.g., Ceramic"
                  value={newProduct.bezel_type}
                  onChange={(e) => setNewProduct({ ...newProduct, bezel_type: e.target.value })}
                />
              </div>

              <div>
                <Label htmlFor="edit-strap-size">Strap Size *</Label>
                <Input
                  id="edit-strap-size"
                  placeholder="e.g., 20mm"
                  value={newProduct.strap_size}
                  onChange={(e) => setNewProduct({ ...newProduct, strap_size: e.target.value })}
                />
              </div>

              <div>
                <Label htmlFor="edit-strap-material">Strap Material *</Label>
                <Input
                  id="edit-strap-material"
                  placeholder="e.g., Stainless Steel"
                  value={newProduct.strap_material}
                  onChange={(e) => setNewProduct({ ...newProduct, strap_material: e.target.value })}
                />
              </div>

              <div>
                <Label htmlFor="edit-case-material">Case Material *</Label>
                <Input
                  id="edit-case-material"
                  placeholder="e.g., Stainless Steel"
                  value={newProduct.case_material}
                  onChange={(e) => setNewProduct({ ...newProduct, case_material: e.target.value })}
                />
              </div>

              <div>
                <Label htmlFor="edit-movement-type">Movement Type *</Label>
                <Input
                  id="edit-movement-type"
                  placeholder="e.g., Automatic"
                  value={newProduct.movement_type}
                  onChange={(e) => setNewProduct({ ...newProduct, movement_type: e.target.value })}
                />
              </div>

              <div>
                <Label htmlFor="edit-water-resistance">Water Resistance (optional)</Label>
                <Input
                  id="edit-water-resistance"
                  placeholder="e.g., 300m"
                  value={newProduct.water_resistance}
                  onChange={(e) => setNewProduct({ ...newProduct, water_resistance: e.target.value })}
                />
              </div>

              <div>
                <Label htmlFor="edit-warranty-period">Warranty Period (optional)</Label>
                <Input
                  id="edit-warranty-period"
                  placeholder="e.g., 2 Years"
                  value={newProduct.warranty_period}
                  onChange={(e) => setNewProduct({ ...newProduct, warranty_period: e.target.value })}
                />
              </div>

              {/* Inventory Management Section */}
              <div className="md:col-span-2 mt-6">
                <h3 className="text-lg font-semibold mb-4 flex items-center gap-2 text-gold">
                  <Package className="w-5 h-5" />
                  Inventory Management
                </h3>
              </div>

              <div>
                <Label htmlFor="edit-stock">Stock Quantity *</Label>
                <Input
                  id="edit-stock"
                  type="number"
                  min="0"
                  value={newProduct.stock_quantity}
                  onChange={(e) => setNewProduct({ ...newProduct, stock_quantity: e.target.value })}
                />
              </div>

              <div>
                <Label htmlFor="edit-threshold">Low Stock Alert *</Label>
                <Input
                  id="edit-threshold"
                  type="number"
                  min="0"
                  value={newProduct.low_stock_threshold}
                  onChange={(e) => setNewProduct({ ...newProduct, low_stock_threshold: e.target.value })}
                />
              </div>

              <div className="md:col-span-2">
                <FileUpload
                  type="image"
                  maxSize={50}
                  label="Add More Images (Optional)"
                  description="Capture or upload additional product images"
                  existingMedia={editingProduct?.images?.map((img) => img.image_url) || []}
                  onMediaUploaded={(urls) => {
                    // Store ALL current URLs (existing + new - deleted)
                    setNewImageUrls(urls);
                  }}
                  resetTrigger={resetFileUpload}
                />
                {newImageUrls.length > 0 && (
                  <p className="text-sm text-muted-foreground mt-2">📸 {newImageUrls.length} image(s) ready to save</p>
                )}
              </div>

              <div className="md:col-span-2">
                <FileUpload
                  type="video"
                  maxSize={50}
                  label="Add More Videos (Optional)"
                  description="Record or upload additional product videos (max 60s)"
                  onMediaUploaded={(urls) => {
                    setNewVideoUrls(urls);
                  }}
                  resetTrigger={resetFileUpload}
                />
              </div>

              <div className="md:col-span-2 flex justify-end space-x-2">
                <Button
                  variant="outline"
                  onClick={() => {
                    setIsEditDialogOpen(false);
                    setEditingProduct(null);
                    setSelectedImageFiles([]);
                    setSelectedVideoFiles([]);
                    setNewImageUrls([]);
                    setNewVideoUrls([]);
                    setResetFileUpload((prev) => prev + 1);
                  }}
                >
                  Cancel
                </Button>
                <Button onClick={handleUpdateProduct} disabled={isUploading} className="bg-gold-accent">
                  {isUploading ? (
                    <>
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                      Updating...
                    </>
                  ) : (
                    "Update Product"
                  )}
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>

        {/* CMS Page Edit Dialog */}
        <Dialog open={isCMSDialogOpen} onOpenChange={setIsCMSDialogOpen}>
          <DialogContent className="max-w-5xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle className="text-2xl">Edit CMS Page</DialogTitle>
            </DialogHeader>
            <div className="grid grid-cols-1 gap-6 py-4">
              <div>
                <Label htmlFor="cms-title" className="text-base">
                  Page Title *
                </Label>
                <Input
                  id="cms-title"
                  placeholder="e.g., Privacy Policy"
                  value={cmsFormData.title}
                  onChange={(e) => setCmsFormData({ ...cmsFormData, title: e.target.value })}
                  className="mt-2"
                />
              </div>

              <div>
                <Label htmlFor="cms-meta-title" className="text-base">
                  Meta Title (SEO)
                </Label>
                <Input
                  id="cms-meta-title"
                  placeholder="e.g., Privacy Policy - Tawakkal Watches"
                  value={cmsFormData.meta_title}
                  onChange={(e) => setCmsFormData({ ...cmsFormData, meta_title: e.target.value })}
                  className="mt-2"
                />
                <p className="text-xs text-muted-foreground mt-1">Recommended: 50-60 characters</p>
              </div>

              <div>
                <Label htmlFor="cms-meta-description" className="text-base">
                  Meta Description (SEO)
                </Label>
                <Textarea
                  id="cms-meta-description"
                  placeholder="Brief description for search engines..."
                  rows={2}
                  value={cmsFormData.meta_description}
                  onChange={(e) => setCmsFormData({ ...cmsFormData, meta_description: e.target.value })}
                  className="mt-2"
                />
                <p className="text-xs text-muted-foreground mt-1">Recommended: 150-160 characters</p>
              </div>

              <div>
                <Label htmlFor="cms-content" className="text-base">
                  Page Content *
                </Label>
                <Textarea
                  id="cms-content"
                  placeholder="Enter page content in plain text format..."
                  rows={20}
                  value={cmsFormData.content}
                  onChange={(e) => setCmsFormData({ ...cmsFormData, content: e.target.value })}
                  className="mt-2 font-mono text-sm"
                />
                <p className="text-xs text-muted-foreground mt-1">
                  Format tips: Use double line breaks for sections. Number sections as "1.", "2.", etc.
                </p>
              </div>

              <div className="flex justify-end space-x-2 pt-4 border-t">
                <Button
                  variant="outline"
                  onClick={() => {
                    setIsCMSDialogOpen(false);
                    setEditingCMSPage(null);
                    setCmsFormData({ title: "", meta_title: "", meta_description: "", content: "" });
                  }}
                >
                  <X className="w-4 h-4 mr-2" />
                  Cancel
                </Button>
                <Button onClick={handleUpdateCMSPage} disabled={isUploading}>
                  <Save className="w-4 h-4 mr-2" />
                  Save Changes
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {/* Bulk Delete Confirmation Dialog */}
      <AlertDialog open={isBulkDeleteDialogOpen} onOpenChange={setIsBulkDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              Delete {selectedProducts.size} product{selectedProducts.size > 1 ? "s" : ""}?
            </AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone. This will permanently delete the selected products and all associated data.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleBulkDelete} className="bg-destructive hover:bg-destructive/90">
              Delete Products
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Permanent Delete Confirmation Dialog */}
      <AlertDialog open={isPermanentDeleteDialogOpen} onOpenChange={setIsPermanentDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle className="flex items-center gap-2 text-destructive">
              <AlertTriangle className="w-5 h-5" />
              Permanently Delete {selectedProducts.size} Product{selectedProducts.size > 1 ? "s" : ""}?
            </AlertDialogTitle>
            <AlertDialogDescription className="space-y-3">
              <p className="font-semibold text-destructive">⚠️ WARNING: This action is IRREVERSIBLE!</p>
              <p>
                This will <strong>permanently delete</strong> the selected products and ALL associated data:
              </p>
              <ul className="list-disc list-inside space-y-1 text-sm">
                <li>Product information</li>
                <li>All product images</li>
                <li>Inventory records</li>
                <li>Product relationships</li>
                <li>Cart items</li>
                <li>Wishlist entries</li>
              </ul>
              <p className="font-semibold">
                {selectedProducts.size} product{selectedProducts.size > 1 ? "s" : ""} will be permanently removed from
                the database.
              </p>
              <p className="text-xs text-muted-foreground">
                Note: Only soft-deleted products (in Deleted tab) can be permanently deleted.
              </p>
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handlePermanentDeleteProducts}
              className="bg-destructive hover:bg-destructive/90"
            >
              <AlertTriangle className="w-4 h-4 mr-2" />
              Yes, Permanently Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Bulk Inactive Confirmation Dialog */}
      <AlertDialog open={isBulkInactiveDialogOpen} onOpenChange={setIsBulkInactiveDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              Mark {selectedProducts.size} product{selectedProducts.size > 1 ? "s" : ""} as inactive?
            </AlertDialogTitle>
            <AlertDialogDescription>
              The selected products will be marked as inactive and will not be visible to customers. You can reactivate
              them later.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleBulkInactive} className="bg-orange-500 hover:bg-orange-600">
              Mark Inactive
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Bulk Action Confirmation Dialog */}
      <AlertDialog open={bulkActionDialogOpen} onOpenChange={setBulkActionDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              {bulkActionType === "mark_all_active_inactive" && "Mark All Active Products as Inactive?"}
              {bulkActionType === "mark_all_inactive_active" && "Mark All Inactive Products as Active?"}
              {bulkActionType === "mark_all_inactive" && "Mark ALL Products as Inactive?"}
            </AlertDialogTitle>
            <AlertDialogDescription>
              {bulkActionType === "mark_all_active_inactive" &&
                "This will mark ALL currently active products as inactive. They will no longer be visible to customers."}
              {bulkActionType === "mark_all_inactive_active" &&
                "This will mark ALL currently inactive products as active. They will become visible to customers."}
              {bulkActionType === "mark_all_inactive" &&
                "This will mark ALL products (both active and inactive) as inactive. This action affects your entire product catalog."}
              {debouncedSearchQuery && (
                <div className="mt-2 text-sm">Current filter: searching for "{debouncedSearchQuery}"</div>
              )}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={bulkActions.isProcessing}>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleBulkAction}
              disabled={bulkActions.isProcessing}
              className={bulkActionType === "mark_all_inactive" ? "bg-orange-500 hover:bg-orange-600" : ""}
            >
              {bulkActions.isProcessing ? "Processing..." : "Confirm"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Duplicate Product Dialog */}
      <Dialog
        open={isDuplicateDialogOpen}
        onOpenChange={(open) => {
          setIsDuplicateDialogOpen(open);
          if (!open) {
            setSourceProductForDuplicate(null);
            setMarkAsVariant(false);
            setValidationErrors({});
          }
        }}
      >
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Duplicate Product - All fields are editable</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            {sourceProductForDuplicate && (
              <div className="flex items-center gap-3 p-3 bg-muted rounded-lg">
                <Checkbox
                  id="mark-variant"
                  checked={markAsVariant}
                  onCheckedChange={(checked) => setMarkAsVariant(!!checked)}
                />
                <Label htmlFor="mark-variant" className="cursor-pointer">
                  Mark as variant of <strong>{sourceProductForDuplicate.name}</strong>
                </Label>
              </div>
            )}
            <p className="text-sm text-muted-foreground">
              All fields are pre-filled. Scroll up to the form to modify any field before saving.
            </p>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsDuplicateDialogOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleAddProduct} disabled={isUploading}>
              {isUploading ? "Saving..." : "Save Duplicate"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default Admin;
