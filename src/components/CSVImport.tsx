import React, { useState } from 'react';
import { Upload, CheckCircle, XCircle, AlertTriangle, Download, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import { useQueryClient } from '@tanstack/react-query';

// WooCommerce CSV format
interface CSVRow {
  ID: string;
  Type: string;
  SKU: string;
  Name: string;
  Published: string;
  'Is featured?': string;
  'In stock?': string;
  Stock: string;
  'Sale price': string;
  'Regular price': string;
  'Short description'?: string;
  Description?: string;
  Categories?: string;
  Tags?: string;
  Images?: string;
  Brands?: string;
  Upsells?: string;
  'Cross-sells'?: string;
  'Attribute 1 name'?: string;
  'Attribute 1 value(s)'?: string;
  'Attribute 2 name'?: string;
  'Attribute 2 value(s)'?: string;
  'Attribute 3 name'?: string;
  'Attribute 3 value(s)'?: string;
  'Attribute 4 name'?: string;
  'Attribute 4 value(s)'?: string;
  'Attribute 5 name'?: string;
  'Attribute 5 value(s)'?: string;
  'Attribute 6 name'?: string;
  'Attribute 6 value(s)'?: string;
}

interface ValidationError {
  row: number;
  field: string;
  message: string;
}

interface ImportStats {
  total: number;
  successful: number;
  failed: number;
  skipped: number;
}

export const CSVImport = () => {
  const queryClient = useQueryClient();
  const [file, setFile] = useState<File | null>(null);
  const [parsedData, setParsedData] = useState<CSVRow[]>([]);
  const [validationErrors, setValidationErrors] = useState<ValidationError[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [importProgress, setImportProgress] = useState(0);
  const [currentBatch, setCurrentBatch] = useState(0);
  const [importStats, setImportStats] = useState<ImportStats>({
    total: 0,
    successful: 0,
    failed: 0,
    skipped: 0
  });
  const [errorLog, setErrorLog] = useState<string[]>([]);

  // Clean HTML from descriptions
  const stripHtml = (html: string): string => {
    const tmp = document.createElement('DIV');
    tmp.innerHTML = html;
    return tmp.textContent || tmp.innerText || '';
  };

  // Parse category hierarchy (e.g., "HMT, HMT > HMT Sainik" -> "HMT Sainik")
  const parseCategory = (categories: string): string => {
    if (!categories) return '';
    const parts = categories.split(',').map(c => c.trim());
    const hierarchy = parts[0].split('>').map(c => c.trim());
    return hierarchy[hierarchy.length - 1] || parts[0];
  };

  // Map WooCommerce attributes to database fields
  const mapAttributes = (row: CSVRow): Record<string, string> => {
    const attributes: Record<string, string> = {};
    
    for (let i = 1; i <= 6; i++) {
      const nameKey = `Attribute ${i} name` as keyof CSVRow;
      const valueKey = `Attribute ${i} value(s)` as keyof CSVRow;
      const name = row[nameKey];
      const value = row[valueKey];
      
      if (name && value) {
        const mapping: Record<string, string> = {
          'Case Material': 'case_material',
          'Case Size': 'case_size',
          'Band Material': 'strap_material',
          'Movement Type': 'movement_type',
          'For Gender': 'gender',
          'Dial Color': 'dial_colour',
          'Dial Colour': 'dial_colour',
          'Water Resistance': 'water_resistance',
        };
        
        const dbField = mapping[name];
        if (dbField) {
          attributes[dbField] = String(value);
        }
      }
    }
    
    return attributes;
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (selectedFile && selectedFile.type === 'text/csv') {
      setFile(selectedFile);
      parseCSV(selectedFile);
    } else {
      toast.error('Please select a valid CSV file');
    }
  };

  const parseCSV = async (file: File) => {
    try {
      const text = await file.text();
      const lines = text.split('\n');
      const headers = lines[0].split(',').map(h => h.trim().replace(/^"|"$/g, '').replace(/^\ufeff/, ''));
      
      const rows: CSVRow[] = [];
      for (let i = 1; i < lines.length; i++) {
        if (!lines[i].trim()) continue;
        
        // Handle CSV parsing with quoted fields
        const values: string[] = [];
        let currentValue = '';
        let insideQuotes = false;
        
        for (let char of lines[i]) {
          if (char === '"') {
            insideQuotes = !insideQuotes;
          } else if (char === ',' && !insideQuotes) {
            values.push(currentValue.trim());
            currentValue = '';
          } else {
            currentValue += char;
          }
        }
        values.push(currentValue.trim());
        
        const row: any = {};
        headers.forEach((header, index) => {
          row[header] = values[index] || '';
        });
        
        // Only process simple products
        if (row.Type === 'simple' && row.SKU) {
          rows.push(row as CSVRow);
        }
      }
      
      setParsedData(rows);
      validateData(rows);
      toast.success(`Parsed ${rows.length} products from CSV`);
    } catch (error) {
      console.error('Error parsing CSV:', error);
      toast.error('Error parsing CSV file. Please check the format.');
    }
  };

  const validateData = (data: CSVRow[]) => {
    const errors: ValidationError[] = [];
    const skuSet = new Set<string>();

    data.forEach((row, index) => {
      if (!row.SKU) {
        errors.push({ row: index + 2, field: 'SKU', message: 'SKU is required' });
      } else if (skuSet.has(row.SKU)) {
        errors.push({ row: index + 2, field: 'SKU', message: 'Duplicate SKU' });
      } else {
        skuSet.add(row.SKU);
      }

      if (!row.Name) {
        errors.push({ row: index + 2, field: 'Name', message: 'Name is required' });
      }

      const salePrice = row['Sale price'];
      const regularPrice = row['Regular price'];
      
      if (!salePrice && !regularPrice) {
        errors.push({ row: index + 2, field: 'Price', message: 'Price is required' });
      }
    });

    setValidationErrors(errors);
  };

  const createBrandIfNotExists = async (brandName: string): Promise<string> => {
    if (!supabase || !brandName) return '';

    const slug = brandName.toLowerCase().replace(/[^a-z0-9]+/g, '-');
    
    const { data: existing } = await supabase
      .from('brands')
      .select('id')
      .eq('slug', slug)
      .maybeSingle();

    if (existing) return existing.id;

    const { data: newBrand, error } = await supabase
      .from('brands')
      .insert({ name: brandName, slug })
      .select('id')
      .single();

    if (error) throw error;
    return newBrand.id;
  };

  const createCategoryIfNotExists = async (categoryName: string): Promise<string> => {
    if (!supabase || !categoryName) return '';

    const slug = categoryName.toLowerCase().replace(/[^a-z0-9]+/g, '-');
    
    const { data: existing } = await supabase
      .from('categories')
      .select('id')
      .eq('slug', slug)
      .maybeSingle();

    if (existing) return existing.id;

    const { data: newCategory, error } = await supabase
      .from('categories')
      .insert({ name: categoryName, slug })
      .select('id')
      .single();

    if (error) throw error;
    return newCategory.id;
  };

  const downloadImageToStorage = async (imageUrl: string, productSku: string, index: number = 0): Promise<string | null> => {
    try {
      if (!imageUrl || !imageUrl.startsWith('http')) return null;

      const response = await fetch(imageUrl);
      if (!response.ok) return null;

      const blob = await response.blob();
      const extension = imageUrl.split('.').pop()?.split('?')[0] || 'jpg';
      const fileName = `${productSku}-${index}.${extension}`;
      const filePath = `images/${fileName}`;

      const { data, error } = await supabase!.storage
        .from('product-media')
        .upload(filePath, blob, {
          contentType: blob.type,
          upsert: true
        });

      if (error) throw error;

      const { data: { publicUrl } } = supabase!.storage
        .from('product-media')
        .getPublicUrl(filePath);

      return publicUrl;
    } catch (error) {
      console.error('Error downloading image:', error);
      return null;
    }
  };

  const handleImport = async () => {
    if (validationErrors.length > 0) {
      toast.error('Please fix validation errors before importing');
      return;
    }

    // Check if user is admin
    const { data: { user } } = await supabase!.auth.getUser();
    if (!user) {
      toast.error('You must be logged in to import products');
      return;
    }

    const { data: userRoles } = await supabase!
      .from('user_roles')
      .select('role')
      .eq('user_id', user.id)
      .eq('role', 'admin')
      .maybeSingle();

    if (!userRoles) {
      toast.error('You must be an admin to import products. Please contact support.');
      return;
    }

    if (!confirm(`Import ${parsedData.length} products? This may take several minutes.`)) {
      return;
    }

    setIsProcessing(true);
    setImportProgress(0);
    setErrorLog([]);

    const BATCH_SIZE = 50;
    const stats: ImportStats = {
      total: parsedData.length,
      successful: 0,
      failed: 0,
      skipped: 0
    };

    const errors: string[] = [];

    try {
      // Check existing SKUs to skip duplicates
      const { data: existingProducts } = await supabase!
        .from('products')
        .select('sku');
      
      const existingSkus = new Set(existingProducts?.map(p => p.sku) || []);

      for (let batchStart = 0; batchStart < parsedData.length; batchStart += BATCH_SIZE) {
        const batch = parsedData.slice(batchStart, Math.min(batchStart + BATCH_SIZE, parsedData.length));
        setCurrentBatch(Math.floor(batchStart / BATCH_SIZE) + 1);

        for (const row of batch) {
          try {
            // Skip if already exists
            if (existingSkus.has(row.SKU)) {
              stats.skipped++;
              errors.push(`Row ${parsedData.indexOf(row) + 2}: SKU ${row.SKU} already exists - skipped`);
              continue;
            }

            // Extract brand from Categories or use 'HMT' as default
            const categoryStr = row.Categories || '';
            const brandName = row.Brands || categoryStr.split(',')[0]?.trim() || 'HMT';
            const categoryName = parseCategory(categoryStr);

            // Create brand and category
            const brandId = await createBrandIfNotExists(brandName);
            const categoryId = categoryName ? await createCategoryIfNotExists(categoryName) : null;

            // Parse prices
            const salePrice = parseFloat(row['Sale price']) || 0;
            const regularPrice = parseFloat(row['Regular price']) || 0;
            const price = salePrice || regularPrice;
            const compareAtPrice = regularPrice > price ? regularPrice : null;

            // Map attributes
            const attributes = mapAttributes(row);

            // Clean descriptions
            const shortDesc = row['Short description'] ? stripHtml(row['Short description']) : '';
            const longDesc = row.Description ? stripHtml(row.Description) : '';

            // Create slug
            const slug = row.Name.toLowerCase()
              .replace(/[^a-z0-9]+/g, '-')
              .replace(/^-|-$/g, '');

            // Insert product
            const { data: product, error: productError } = await supabase!
              .from('products')
              .insert({
                sku: row.SKU,
                name: row.Name,
                slug,
                description: shortDesc,
                long_description: longDesc,
                price,
                compare_at_price: compareAtPrice,
                brand_id: brandId || null,
                category_id: categoryId || null,
                is_featured: row['Is featured?'] === '1',
                is_active: row.Published === '1',
                ...attributes
              })
              .select('id')
              .single();

            if (productError) throw productError;

            // Handle images
            if (row.Images) {
              const imageUrls = row.Images.split(',').map(url => url.trim()).filter(Boolean);
              
              for (let imgIndex = 0; imgIndex < Math.min(imageUrls.length, 5); imgIndex++) {
                const publicUrl = await downloadImageToStorage(imageUrls[imgIndex], row.SKU, imgIndex);
                
                if (publicUrl) {
                  await supabase!.from('product_images').insert({
                    product_id: product.id,
                    image_url: publicUrl,
                    is_primary: imgIndex === 0,
                    sort_order: imgIndex,
                    alt_text: row.Name
                  });
                }
              }
            }

            // Create inventory
            const stock = parseInt(row.Stock) || 0;
            await supabase!.from('inventory').insert({
              product_id: product.id,
              quantity: stock,
              low_stock_threshold: 5
            });

            stats.successful++;
          } catch (error: any) {
            stats.failed++;
            errors.push(`Row ${parsedData.indexOf(row) + 2} (${row.SKU}): ${error.message}`);
            console.error('Error importing row:', row, error);
          }

          setImportProgress(((stats.successful + stats.failed + stats.skipped) / stats.total) * 100);
          setImportStats(stats);
        }

        // Small delay between batches
        await new Promise(resolve => setTimeout(resolve, 500));
      }

      setErrorLog(errors);
      setImportStats(stats);
      
      queryClient.invalidateQueries({ queryKey: ['products'] });
      queryClient.invalidateQueries({ queryKey: ['brands'] });
      queryClient.invalidateQueries({ queryKey: ['categories'] });

      toast.success(`Import complete! ${stats.successful} successful, ${stats.failed} failed, ${stats.skipped} skipped`);
    } catch (error) {
      console.error('Import error:', error);
      toast.error('An error occurred during import');
    } finally {
      setIsProcessing(false);
    }
  };

  const downloadErrorLog = () => {
    if (errorLog.length === 0) return;
    
    const csv = ['Error Log', '', ...errorLog].join('\n');
    const blob = new Blob([csv], { type: 'text/plain' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'import-errors.txt';
    a.click();
    window.URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>WooCommerce CSV Import</CardTitle>
          <CardDescription>
            Import products from WooCommerce export. Supports batch processing of large files (4000+ products).
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex-1">
            <label htmlFor="csv-upload" className="cursor-pointer">
              <div className="border-2 border-dashed rounded-lg p-6 hover:border-primary transition-colors text-center">
                <Upload className="w-8 h-8 mx-auto mb-2 text-muted-foreground" />
                <p className="text-sm text-muted-foreground">
                  {file ? file.name : 'Click to upload CSV file'}
                </p>
              </div>
              <input
                id="csv-upload"
                type="file"
                accept=".csv"
                onChange={handleFileSelect}
                disabled={isProcessing}
                className="hidden"
              />
            </label>
          </div>

          {file && !isProcessing && (
            <Alert>
              <AlertDescription>
                <div className="space-y-2">
                  <div>File: <strong>{file.name}</strong></div>
                  <div className="flex gap-4 text-sm">
                    <Badge variant="secondary">Total: {parsedData.length}</Badge>
                    {validationErrors.length > 0 && (
                      <Badge variant="destructive">Errors: {validationErrors.length}</Badge>
                    )}
                  </div>
                </div>
              </AlertDescription>
            </Alert>
          )}

          {validationErrors.length > 0 && !isProcessing && (
            <Alert variant="destructive">
              <AlertTriangle className="h-4 w-4" />
              <AlertDescription>
                <div className="font-medium mb-2">Validation Errors ({validationErrors.length}):</div>
                <ul className="list-disc list-inside space-y-1 max-h-40 overflow-y-auto">
                  {validationErrors.slice(0, 10).map((error, idx) => (
                    <li key={idx} className="text-sm">
                      Row {error.row}, {error.field}: {error.message}
                    </li>
                  ))}
                  {validationErrors.length > 10 && (
                    <li className="text-sm font-medium">
                      ...and {validationErrors.length - 10} more errors
                    </li>
                  )}
                </ul>
              </AlertDescription>
            </Alert>
          )}

          {isProcessing && (
            <div className="space-y-3">
              <Progress value={importProgress} />
              <div className="flex items-center justify-center gap-2 text-sm text-muted-foreground">
                <Loader2 className="h-4 w-4 animate-spin" />
                <span>
                  Batch {currentBatch} • {Math.round(importProgress)}% • 
                  {importStats.successful} succeeded, {importStats.failed} failed, {importStats.skipped} skipped
                </span>
              </div>
            </div>
          )}

          {importStats.total > 0 && !isProcessing && (
            <Alert>
              <CheckCircle className="h-4 w-4" />
              <AlertDescription>
                <div className="space-y-3">
                  <div className="font-medium">Import Complete!</div>
                  <div className="flex gap-3 flex-wrap">
                    <Badge variant="default" className="text-sm">✓ Success: {importStats.successful}</Badge>
                    <Badge variant="destructive" className="text-sm">✗ Failed: {importStats.failed}</Badge>
                    <Badge variant="secondary" className="text-sm">○ Skipped: {importStats.skipped}</Badge>
                  </div>
                  {errorLog.length > 0 && (
                    <Button 
                      onClick={downloadErrorLog} 
                      variant="outline" 
                      size="sm"
                      className="mt-2"
                    >
                      <Download className="mr-2 h-4 w-4" />
                      Download Error Log
                    </Button>
                  )}
                </div>
              </AlertDescription>
            </Alert>
          )}

          <div className="flex gap-3">
            <Button
              onClick={handleImport}
              disabled={!file || validationErrors.length > 0 || isProcessing || parsedData.length === 0}
              className="flex-1"
            >
              {isProcessing ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Importing...
                </>
              ) : (
                <>
                  <Upload className="mr-2 h-4 w-4" />
                  Import {parsedData.length} Products
                </>
              )}
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};
