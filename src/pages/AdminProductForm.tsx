import { useState, useEffect } from "react";
import { useNavigate, useParams, useLocation } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ArrowLeft, Save, Loader2 } from "lucide-react";
import { FileUpload } from "@/components/FileUpload";
import { useBrands } from "@/hooks/useBrands";
import { useCategories } from "@/hooks/useCategories";
import { useProduct } from "@/hooks/useProducts";
import { deleteFile } from "@/lib/storage";

type FormMode = "new" | "edit" | "duplicate";

export default function AdminProductForm() {
  const navigate = useNavigate();
  const { productId } = useParams<{ productId: string }>();
  const location = useLocation();
  const mode: FormMode = location.pathname.includes("/edit/")
    ? "edit"
    : location.pathname.includes("/duplicate/")
      ? "duplicate"
      : "new";
  const queryClient = useQueryClient();

  // Hooks
  const { data: brands = [] } = useBrands();
  const { data: categories = [] } = useCategories();
  const { data: existingProduct, isLoading: productLoading } = useProduct(productId || "");

  // Form state
  const [formData, setFormData] = useState({
    name: "",
    description: "",
    base_price: "",
    compare_at_price: "",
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
    gender: "",
    strap_colour: "",
    strap_type: "",
  });

  const [newImageUrls, setNewImageUrls] = useState<string[]>([]);
  const [imageOrder, setImageOrder] = useState<string[]>([]);
  const [isUploading, setIsUploading] = useState(false);
  const [resetFileUpload, setResetFileUpload] = useState(0);

  // Helper function to generate slug from name and SKU
  const generateSlug = (name: string, sku: string): string => {
    if (!name) return "";

    // Convert to lowercase and replace spaces with hyphens
    let slug = name
      .toLowerCase()
      .trim()
      .replace(/[^\w\s-]/g, "") // Remove special characters
      .replace(/\s+/g, "-") // Replace spaces with hyphens
      .replace(/-+/g, "-"); // Replace multiple hyphens with single

    // Add SKU at the end if provided
    if (sku) {
      const skuSlug = sku.toLowerCase().trim();
      slug = `${slug}-${skuSlug}`;
    }

    return slug;
  };

  // Parent brands (brands without parent_id)
  const parentBrands = brands.filter((b) => !b.parent_id);

  // Sub-brands of selected parent brand
  const subBrands = formData.parent_brand_id ? brands.filter((b) => b.parent_id === formData.parent_brand_id) : [];

  // Ensure sub-brand value is valid when parent changes
  useEffect(() => {
    if (formData.brand_id && formData.parent_brand_id) {
      const isValidSubBrand = subBrands.some((b) => b.id === formData.brand_id);
      if (!isValidSubBrand && subBrands.length > 0) {
        // If current brand_id is not in the subBrands list, check if it needs to remain
        const currentBrand = brands.find((b) => b.id === formData.brand_id);
        if (currentBrand?.parent_id !== formData.parent_brand_id) {
          // The brand doesn't belong to current parent, don't clear it yet
          // (this handles the initial load case)
        }
      }
    }
  }, [formData.parent_brand_id, subBrands, formData.brand_id, brands]);

  // Auto-generate slug from name and SKU
  useEffect(() => {
    // Only auto-generate in 'new' or 'duplicate' mode
    // In 'edit' mode, user ko manually control karne dena chahiye
    if (mode === "new" || mode === "duplicate") {
      const autoSlug = generateSlug(formData.name, formData.sku);
      if (autoSlug && autoSlug !== formData.slug) {
        setFormData((prev) => ({ ...prev, slug: autoSlug }));
      }
    }
  }, [formData.name, formData.sku, mode]);

  // Load existing product data for edit/duplicate mode
  useEffect(() => {
    // Wait until brands are loaded
    if (!brands || brands.length === 0) return;

    if (existingProduct && (mode === "edit" || mode === "duplicate")) {
      const productBrand = brands.find((b) => b.id === existingProduct.brand_id);

      // Add safety check
      if (!productBrand) {
        console.warn("Brand not found for product:", existingProduct.brand_id);
        return;
      }

      const parentBrandId = productBrand.parent_id || existingProduct.brand_id || "";
      const subBrandId = productBrand.parent_id ? existingProduct.brand_id : "";

      const inventoryData = Array.isArray(existingProduct.inventory)
        ? existingProduct.inventory[0]
        : existingProduct.inventory;

      const baseData = {
        name: mode === "duplicate" ? `${existingProduct.name}` : existingProduct.name,
        description: existingProduct.description || "",
        base_price: existingProduct.price.toString(),
        compare_at_price: existingProduct.compare_at_price?.toString() || "",
        sku: mode === "duplicate" ? `${existingProduct.sku}-${Date.now()}` : existingProduct.sku,
        slug: mode === "duplicate" ? `${existingProduct.slug}-${Date.now()}` : existingProduct.slug || "",
        brand_id: subBrandId,
        parent_brand_id: parentBrandId,
        category_id: existingProduct.category_id || "",
        stock_quantity: (inventoryData?.quantity ?? 1).toString(),
        low_stock_threshold: (inventoryData?.low_stock_threshold ?? 1).toString(),
        case_size: existingProduct.case_size || "",
        dial_colour: existingProduct.dial_colour || "",
        bezel_type: existingProduct.bezel_type || "",
        strap_size: existingProduct.strap_size || "",
        strap_material: existingProduct.strap_material || "",
        case_material: existingProduct.case_material || "",
        movement_type: existingProduct.movement_type || "",
        water_resistance: existingProduct.water_resistance || "",
        warranty_period: existingProduct.warranty_period || "",
        gender: existingProduct.gender || "",
        strap_colour: existingProduct.strap_colour || "",
        strap_type: existingProduct.strap_type || "",
      };

      setFormData(baseData);

      // For edit and duplicate mode, load existing images sorted by sort_order
      if ((mode === "edit" || mode === "duplicate") && existingProduct.images) {
        const sortedImages = [...existingProduct.images]
          .sort((a, b) => (a.sort_order || 0) - (b.sort_order || 0))
          .map((img) => img.image_url);
        setNewImageUrls(sortedImages);
        setImageOrder(sortedImages);
        setResetFileUpload((prev) => prev + 1); // Trigger FileUpload to re-sync
      }
    }
  }, [existingProduct, mode, brands]);

  const handleImageUrlsChange = (urls: string[]) => {
    setNewImageUrls(urls);
    setImageOrder(urls);
  };

  const handleImageReorder = (urls: string[]) => {
    setImageOrder(urls);
    setNewImageUrls(urls);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // Validation
    if (!formData.name || !formData.sku || !formData.base_price || !formData.brand_id || !formData.category_id) {
      toast.error("Please fill in all required fields (including Sub-Brand)");
      return;
    }

    setIsUploading(true);

    try {
      if (mode === "edit" && existingProduct) {
        // Update existing product
        const { error: productError } = await supabase
          .from("products")
          .update({
            name: formData.name,
            description: formData.description,
            price: parseFloat(formData.base_price),
            compare_at_price: formData.compare_at_price ? parseFloat(formData.compare_at_price) : null,
            sku: formData.sku,
            slug: formData.slug,
            brand_id: formData.brand_id,
            category_id: formData.category_id,
            case_size: formData.case_size,
            dial_colour: formData.dial_colour,
            bezel_type: formData.bezel_type,
            strap_size: formData.strap_size,
            strap_material: formData.strap_material,
            case_material: formData.case_material,
            movement_type: formData.movement_type,
            water_resistance: formData.water_resistance,
            warranty_period: formData.warranty_period,
            gender: formData.gender,
            strap_colour: formData.strap_colour,
            strap_type: formData.strap_type,
          })
          .eq("id", existingProduct.id);

        if (productError) throw productError;

        // Handle image updates
        const originalImageUrls = existingProduct.images?.map((img) => img.image_url) || [];
        const deletedImageUrls = originalImageUrls.filter((url) => !newImageUrls.includes(url));
        const trulyNewUrls = newImageUrls.filter((url) => !originalImageUrls.includes(url));

        // Delete removed images
        if (deletedImageUrls.length > 0) {
          await supabase
            .from("product_images")
            .delete()
            .in("image_url", deletedImageUrls)
            .eq("product_id", existingProduct.id);

          for (const url of deletedImageUrls) {
            try {
              await deleteFile(url);
            } catch (err) {
              console.error("Failed to delete file:", err);
            }
          }
        }

        // Update all image sort orders based on current order using UPSERT
        if (newImageUrls.length > 0) {
          console.log("Upserting images for product:", existingProduct.id);

          // Use UPSERT to insert new images or update existing ones
          const imageUpserts = newImageUrls.map((url, index) => ({
            product_id: existingProduct.id,
            image_url: url,
            alt_text: `${formData.name} - Image ${index + 1}`,
            sort_order: index,
            is_primary: index === 0,
          }));

          const { error: upsertError } = await supabase.from("product_images").upsert(imageUpserts, {
            onConflict: "product_id,image_url",
            ignoreDuplicates: false,
          });

          if (upsertError) {
            console.error("Image upsert error:", upsertError);
            throw upsertError;
          }

          console.log("Successfully upserted", imageUpserts.length, "images");
        }

        // Update inventory with better error handling
        const inventoryData = Array.isArray(existingProduct.inventory)
          ? existingProduct.inventory[0]
          : existingProduct.inventory;

        if (inventoryData) {
          console.log("Updating inventory:", {
            id: inventoryData.id,
            oldQuantity: inventoryData.quantity,
            newQuantity: parseInt(formData.stock_quantity) || 1,
          });

          const { error: inventoryError } = await supabase
            .from("inventory")
            .update({
              quantity: parseInt(formData.stock_quantity) || 1,
              low_stock_threshold: parseInt(formData.low_stock_threshold) || 1,
            })
            .eq("id", inventoryData.id);

          if (inventoryError) {
            console.error("Inventory update error:", inventoryError);
            throw new Error(`Failed to update inventory: ${inventoryError.message}`);
          }

          console.log("✅ Inventory updated successfully");
        } else {
          console.warn("No inventory record found for product, creating new inventory row");

          const { error: inventoryInsertError } = await supabase.from("inventory").insert({
            product_id: existingProduct.id,
            quantity: parseInt(formData.stock_quantity) || 1,
            low_stock_threshold: parseInt(formData.low_stock_threshold) || 1,
          });

          if (inventoryInsertError) {
            console.error("Inventory insert error:", inventoryInsertError);
            throw new Error(`Failed to create inventory: ${inventoryInsertError.message}`);
          }

          console.log("✅ Inventory created successfully");
        }

        // Invalidate inventory cache for this product
        queryClient.invalidateQueries({
          queryKey: ["inventory", existingProduct.id],
        });

        toast.success("Product updated successfully!");

        // Add delay so user can see the toast before redirect
        await new Promise((resolve) => setTimeout(resolve, 1000));
      } else {
        // Create new product (for 'new' and 'duplicate' modes)
        // Note: In duplicate mode, we don't delete the original product's images
        // The new product will use only the newImageUrls (which may include new uploads)
        const { data: product, error: productError } = await supabase
          .from("products")
          .insert({
            name: formData.name,
            description: formData.description,
            price: parseFloat(formData.base_price),
            compare_at_price: formData.compare_at_price ? parseFloat(formData.compare_at_price) : null,
            sku: formData.sku,
            slug: formData.slug,
            brand_id: formData.brand_id,
            category_id: formData.category_id,
            case_size: formData.case_size,
            dial_colour: formData.dial_colour,
            bezel_type: formData.bezel_type,
            strap_size: formData.strap_size,
            strap_material: formData.strap_material,
            case_material: formData.case_material,
            movement_type: formData.movement_type,
            water_resistance: formData.water_resistance,
            warranty_period: formData.warranty_period,
            gender: formData.gender,
            strap_colour: formData.strap_colour,
            strap_type: formData.strap_type,
          })
          .select()
          .single();

        if (productError) throw productError;

        // Insert images
        if (newImageUrls.length > 0) {
          const imageInserts = newImageUrls.map((url, index) => ({
            product_id: product.id,
            image_url: url,
            alt_text: `${formData.name} - Image ${index + 1}`,
            sort_order: index,
            is_primary: index === 0,
          }));

          await supabase.from("product_images").insert(imageInserts);
        }

        // Create inventory
        await supabase.from("inventory").insert({
          product_id: product.id,
          quantity: parseInt(formData.stock_quantity) || 1,
          low_stock_threshold: parseInt(formData.low_stock_threshold) || 1,
        });

        toast.success("New product added successfully!");

        // Add delay so user can see the toast before redirect
        await new Promise((resolve) => setTimeout(resolve, 1000));
      }

      // Invalidate queries and navigate back
      console.log("✅ Product operation successful, invalidating and refetching cache...");

      queryClient.invalidateQueries({ queryKey: ["products"] });
      queryClient.invalidateQueries({ queryKey: ["admin-statistics"] });

      // If editing, also invalidate the specific product and inventory
      if (mode === "edit" && existingProduct) {
        queryClient.invalidateQueries({ queryKey: ["product", existingProduct.id] });
        queryClient.invalidateQueries({ queryKey: ["inventory", existingProduct.id] });
      }

      // Force immediate refetch to ensure fresh data
      await queryClient.refetchQueries({
        queryKey: ["products"],
        type: "active",
      });

      console.log("✅ Cache refreshed successfully");

      navigate("/admin");
    } catch (error: any) {
      console.error("Error saving product:", error);

      // Handle specific error cases
      if (error?.code === "23505" || error?.message?.includes("duplicate") || error?.message?.includes("unique")) {
        toast.error("A product with this SKU or Slug already exists. Please use a different value.");
      } else {
        toast.error(error?.message || "Failed to save product. Please try again.");
      }
    } finally {
      setIsUploading(false);
    }
  };

  if (productLoading && productId) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  const pageTitle = mode === "edit" ? "Edit Product" : mode === "duplicate" ? "Duplicate Product" : "Add New Product";

  return (
    <div className="container mx-auto py-8 px-4 max-w-4xl">
      <div className="mb-6 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="sm" onClick={() => navigate("/admin")}>
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Admin
          </Button>
          <h1 className="text-3xl font-bold">{pageTitle}</h1>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Basic Information */}
        <div className="bg-card p-6 rounded-lg border space-y-4">
          <h2 className="text-xl font-semibold mb-4">Basic Information</h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="name">Product Name *</Label>
              <Input
                id="name"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                placeholder="Enter product name"
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="sku">SKU *</Label>
              <Input
                id="sku"
                value={formData.sku}
                onChange={(e) => setFormData({ ...formData, sku: e.target.value })}
                placeholder="Enter SKU"
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="slug">Slug *</Label>
              <Input
                id="slug"
                value={formData.slug}
                onChange={(e) => setFormData({ ...formData, slug: e.target.value })}
                placeholder="product-slug"
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="base_price">Base Price (INR) *</Label>
              <Input
                id="base_price"
                type="number"
                step="0.01"
                value={formData.base_price}
                onChange={(e) => setFormData({ ...formData, base_price: e.target.value })}
                placeholder="0.00"
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="compare_at_price">Compare At Price (INR)</Label>
              <Input
                id="compare_at_price"
                type="number"
                step="0.01"
                value={formData.compare_at_price}
                onChange={(e) => setFormData({ ...formData, compare_at_price: e.target.value })}
                placeholder="Original price (optional)"
              />
              <p className="text-sm text-muted-foreground">
                Set a higher price to show discount (e.g., ₹5000 → shows as strikethrough)
              </p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="parent_brand_id">Parent Brand *</Label>
              <Select
                value={formData.parent_brand_id}
                onValueChange={(value) => {
                  // Find the brands under the new parent
                  const newSubBrands = brands.filter((b) => b.parent_id === value);
                  // Check if current brand_id belongs to the new parent
                  const isBrandIdValid = newSubBrands.some((b) => b.id === formData.brand_id);

                  setFormData({
                    ...formData,
                    parent_brand_id: value,
                    // Keep brand_id only if it's valid for the new parent
                    brand_id: isBrandIdValid ? formData.brand_id : "",
                  });
                }}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select parent brand" />
                </SelectTrigger>
                <SelectContent>
                  {parentBrands.map((brand) => (
                    <SelectItem key={brand.id} value={brand.id}>
                      {brand.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="brand_id">Sub-Brand *</Label>
              <Select
                key={`sub-brand-${formData.parent_brand_id}-${formData.brand_id}`}
                value={formData.brand_id}
                onValueChange={(value) => setFormData({ ...formData, brand_id: value })}
                disabled={!formData.parent_brand_id}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select sub-brand" />
                </SelectTrigger>
                <SelectContent>
                  {subBrands.map((brand) => (
                    <SelectItem key={brand.id} value={brand.id}>
                      {brand.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="category_id">Category *</Label>
              <Select
                value={formData.category_id}
                onValueChange={(value) => setFormData({ ...formData, category_id: value })}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select category" />
                </SelectTrigger>
                <SelectContent>
                  {categories.map((category) => (
                    <SelectItem key={category.id} value={category.id}>
                      {category.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="gender">Gender</Label>
              <Select value={formData.gender} onValueChange={(value) => setFormData({ ...formData, gender: value })}>
                <SelectTrigger>
                  <SelectValue placeholder="Select gender" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Men">Men</SelectItem>
                  <SelectItem value="Women">Women</SelectItem>
                  <SelectItem value="Unisex">Unisex</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">Description</Label>
            <Textarea
              id="description"
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              placeholder="Enter product description"
              rows={4}
            />
          </div>
        </div>

        {/* Inventory */}
        <div className="bg-card p-6 rounded-lg border space-y-4">
          <h2 className="text-xl font-semibold mb-4">Inventory</h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="stock_quantity">Stock Quantity *</Label>
              <Input
                id="stock_quantity"
                type="number"
                value={formData.stock_quantity}
                onChange={(e) => setFormData({ ...formData, stock_quantity: e.target.value })}
                placeholder="1"
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="low_stock_threshold">Low Stock Threshold *</Label>
              <Input
                id="low_stock_threshold"
                type="number"
                value={formData.low_stock_threshold}
                onChange={(e) => setFormData({ ...formData, low_stock_threshold: e.target.value })}
                placeholder="1"
                required
              />
            </div>
          </div>
        </div>

        {/* Watch Specifications */}
        <div className="bg-card p-6 rounded-lg border space-y-4">
          <h2 className="text-xl font-semibold mb-4">Watch Specifications</h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="case_size">Case Size</Label>
              <Input
                id="case_size"
                value={formData.case_size}
                onChange={(e) => setFormData({ ...formData, case_size: e.target.value })}
                placeholder="e.g., 42mm"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="dial_colour">Dial Colour</Label>
              <Input
                id="dial_colour"
                value={formData.dial_colour}
                onChange={(e) => setFormData({ ...formData, dial_colour: e.target.value })}
                placeholder="e.g., Black"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="case_material">Case Material</Label>
              <Input
                id="case_material"
                value={formData.case_material}
                onChange={(e) => setFormData({ ...formData, case_material: e.target.value })}
                placeholder="e.g., Stainless Steel"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="bezel_type">Bezel Type</Label>
              <Input
                id="bezel_type"
                value={formData.bezel_type}
                onChange={(e) => setFormData({ ...formData, bezel_type: e.target.value })}
                placeholder="e.g., Fixed"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="strap_type">Strap Type</Label>
              <Input
                id="strap_type"
                value={formData.strap_type}
                onChange={(e) => setFormData({ ...formData, strap_type: e.target.value })}
                placeholder="e.g., Metal"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="strap_material">Strap Material</Label>
              <Input
                id="strap_material"
                value={formData.strap_material}
                onChange={(e) => setFormData({ ...formData, strap_material: e.target.value })}
                placeholder="e.g., Leather"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="strap_colour">Strap Colour</Label>
              <Input
                id="strap_colour"
                value={formData.strap_colour}
                onChange={(e) => setFormData({ ...formData, strap_colour: e.target.value })}
                placeholder="e.g., Brown"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="strap_size">Strap Size</Label>
              <Input
                id="strap_size"
                value={formData.strap_size}
                onChange={(e) => setFormData({ ...formData, strap_size: e.target.value })}
                placeholder="e.g., 20mm"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="movement_type">Movement Type</Label>
              <Input
                id="movement_type"
                value={formData.movement_type}
                onChange={(e) => setFormData({ ...formData, movement_type: e.target.value })}
                placeholder="e.g., Automatic"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="water_resistance">Water Resistance</Label>
              <Input
                id="water_resistance"
                value={formData.water_resistance}
                onChange={(e) => setFormData({ ...formData, water_resistance: e.target.value })}
                placeholder="e.g., 50m"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="warranty_period">Warranty Period</Label>
              <Input
                id="warranty_period"
                value={formData.warranty_period}
                onChange={(e) => setFormData({ ...formData, warranty_period: e.target.value })}
                placeholder="e.g., 2 years"
              />
            </div>
          </div>
        </div>

        {/* Images */}
        <div className="bg-card p-6 rounded-lg border space-y-4">
          <h2 className="text-xl font-semibold mb-4">Product Images</h2>
          <FileUpload
            key={resetFileUpload}
            type="image"
            onMediaUploaded={handleImageUrlsChange}
            onMediaReordered={handleImageReorder}
            existingMedia={newImageUrls}
            resetTrigger={resetFileUpload}
          />
        </div>

        {/* Actions */}
        <div className="flex justify-end gap-4">
          <Button type="button" variant="outline" onClick={() => navigate("/admin")} disabled={isUploading}>
            Cancel
          </Button>
          <Button type="submit" disabled={isUploading}>
            {isUploading ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                Saving...
              </>
            ) : (
              <>
                <Save className="w-4 h-4 mr-2" />
                {mode === "edit" ? "Update Product" : "Create Product"}
              </>
            )}
          </Button>
        </div>
      </form>
    </div>
  );
}
