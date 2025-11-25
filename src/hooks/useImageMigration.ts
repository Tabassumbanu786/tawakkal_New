import { useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import JSZip from 'jszip';

interface ImageToMigrate {
  id: string;
  product_id: string;
  image_url: string;
  product_name?: string;
  alt_text?: string;
  is_primary?: boolean;
}

interface MigrationResult {
  image_id: string;
  old_url: string;
  new_url?: string;
  status: 'pending' | 'processing' | 'success' | 'failed';
  error?: string;
  product_name?: string;
}

interface MigrationStats {
  total: number;
  pending: number;
  success: number;
  failed: number;
  inProgress: number;
}

export function useImageMigration() {
  const [migrationQueue, setMigrationQueue] = useState<ImageToMigrate[]>([]);
  const [results, setResults] = useState<MigrationResult[]>([]);
  const [isRunning, setIsRunning] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [stats, setStats] = useState<MigrationStats>({
    total: 0,
    pending: 0,
    success: 0,
    failed: 0,
    inProgress: 0,
  });
  const { toast } = useToast();

  const loadMigrationQueue = async () => {
    try {
      // Fetch all images from tawakkalwatches.com with product names
      const { data, error } = await supabase
        .from('product_images')
        .select(`
          id,
          product_id,
          image_url,
          alt_text,
          is_primary,
          products!inner(name)
        `)
        .limit(10000);

      if (error) throw error;

      const images: ImageToMigrate[] = data.map((item: any) => ({
        id: item.id,
        product_id: item.product_id,
        image_url: item.image_url,
        product_name: item.products?.name || 'Unknown',
        alt_text: item.alt_text,
        is_primary: item.is_primary,
      }));

      setMigrationQueue(images);
      
      // Initialize results with pending status
      const initialResults: MigrationResult[] = images.map(img => ({
        image_id: img.id,
        old_url: img.image_url,
        status: 'pending',
        product_name: img.product_name,
      }));
      setResults(initialResults);

      // Update stats
      setStats({
        total: images.length,
        pending: images.length,
        success: 0,
        failed: 0,
        inProgress: 0,
      });

      toast({
        title: 'Images Loaded',
        description: `Found ${images.length} images to migrate`,
      });

      return images;
    } catch (error) {
      console.error('Error loading migration queue:', error);
      toast({
        title: 'Error',
        description: 'Failed to load images',
        variant: 'destructive',
      });
      return [];
    }
  };

  const updateResult = (imageId: string, updates: Partial<MigrationResult>) => {
    setResults(prev => prev.map(r => 
      r.image_id === imageId ? { ...r, ...updates } : r
    ));
  };

  const updateStats = (statusChanges: { from: string; to: string }) => {
    setStats(prev => {
      const newStats = { ...prev };
      if (statusChanges.from === 'pending') newStats.pending--;
      if (statusChanges.from === 'processing') newStats.inProgress--;
      if (statusChanges.to === 'processing') newStats.inProgress++;
      if (statusChanges.to === 'success') newStats.success++;
      if (statusChanges.to === 'failed') newStats.failed++;
      return newStats;
    });
  };

  const migrateImage = async (image: ImageToMigrate): Promise<MigrationResult> => {
    updateResult(image.id, { status: 'processing' });
    updateStats({ from: 'pending', to: 'processing' });

    try {
      const { data, error } = await supabase.functions.invoke('migrate-external-images', {
        body: {
          image_id: image.id,
          external_url: image.image_url,
        },
      });

      if (error) throw error;

      if (data.success) {
        const result: MigrationResult = {
          image_id: image.id,
          old_url: image.image_url,
          new_url: data.new_url,
          status: 'success',
          product_name: image.product_name,
        };
        updateResult(image.id, result);
        updateStats({ from: 'processing', to: 'success' });
        return result;
      } else {
        throw new Error(data.error || 'Migration failed');
      }
    } catch (error) {
      const result: MigrationResult = {
        image_id: image.id,
        old_url: image.image_url,
        status: 'failed',
        error: error instanceof Error ? error.message : 'Unknown error',
        product_name: image.product_name,
      };
      updateResult(image.id, result);
      updateStats({ from: 'processing', to: 'failed' });
      return result;
    }
  };

  const processBatch = async (batch: ImageToMigrate[]) => {
    const promises = batch.map(img => migrateImage(img));
    await Promise.allSettled(promises);
  };

  const startMigration = async () => {
    if (migrationQueue.length === 0) {
      toast({
        title: 'No Images',
        description: 'Please load images first',
        variant: 'destructive',
      });
      return;
    }

    setIsRunning(true);
    setIsPaused(false);

    const BATCH_SIZE = 5;
    const queue = [...migrationQueue];

    while (queue.length > 0 && !isPaused) {
      const batch = queue.splice(0, BATCH_SIZE);
      await processBatch(batch);
      
      // Rate limiting: wait 1 second between batches
      if (queue.length > 0) {
        await new Promise(resolve => setTimeout(resolve, 1000));
      }
    }

    setIsRunning(false);
    
    if (!isPaused) {
      toast({
        title: 'Migration Complete',
        description: `Successfully migrated ${stats.success} images`,
      });
    }
  };

  const pauseMigration = () => {
    setIsPaused(true);
    setIsRunning(false);
    toast({
      title: 'Migration Paused',
      description: 'You can resume anytime',
    });
  };

  const resumeMigration = async () => {
    const remainingImages = migrationQueue.filter(img => {
      const result = results.find(r => r.image_id === img.id);
      return result?.status === 'pending';
    });

    if (remainingImages.length === 0) {
      toast({
        title: 'No Images',
        description: 'All images have been processed',
      });
      return;
    }

    setMigrationQueue(remainingImages);
    await startMigration();
  };

  const retryFailed = async () => {
    const failedImages = migrationQueue.filter(img => {
      const result = results.find(r => r.image_id === img.id);
      return result?.status === 'failed';
    });

    if (failedImages.length === 0) {
      toast({
        title: 'No Failed Images',
        description: 'There are no failed images to retry',
      });
      return;
    }

    // Reset failed images to pending
    failedImages.forEach(img => {
      updateResult(img.id, { status: 'pending', error: undefined });
      setStats(prev => ({
        ...prev,
        failed: prev.failed - 1,
        pending: prev.pending + 1,
      }));
    });

    setMigrationQueue(failedImages);
    await startMigration();
  };

  const exportResults = () => {
    const csv = [
      ['Image ID', 'Product Name', 'Old URL', 'New URL', 'Status', 'Error'].join(','),
      ...results.map(r => [
        r.image_id,
        r.product_name || '',
        r.old_url,
        r.new_url || '',
        r.status,
        r.error || '',
      ].map(field => `"${field}"`).join(','))
    ].join('\n');

    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `image-migration-${Date.now()}.csv`;
    a.click();
    URL.revokeObjectURL(url);

    toast({
      title: 'Exported',
      description: 'Results exported to CSV',
    });
  };

  const downloadSingleImage = async (imageUrl: string, productName: string) => {
    try {
      const response = await fetch(imageUrl);
      if (!response.ok) throw new Error('Failed to fetch image');
      
      const blob = await response.blob();
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      
      const ext = imageUrl.split('.').pop()?.split('?')[0] || 'jpg';
      const filename = `${productName.replace(/[^a-z0-9]/gi, '-').toLowerCase()}.${ext}`;
      link.download = filename;
      
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
      
      toast({
        title: 'Downloaded',
        description: 'Image downloaded successfully',
      });
    } catch (error) {
      console.error('Download error:', error);
      toast({
        title: 'Error',
        description: 'Failed to download image',
        variant: 'destructive',
      });
    }
  };

  const downloadAllImages = async () => {
    if (results.length === 0) {
      toast({
        title: 'No Images',
        description: 'Please load images first',
        variant: 'destructive',
      });
      return;
    }

    try {
      const MAX_IMAGES_PER_ZIP = 100;
      const total = results.length;
      const totalBatches = Math.ceil(total / MAX_IMAGES_PER_ZIP);
      let overallDownloaded = 0;

      toast({
        title: 'Starting Download',
        description: `Preparing ${totalBatches} ZIP file(s) for ${total} images...`,
      });

      for (let batchIndex = 0; batchIndex < totalBatches; batchIndex++) {
        const start = batchIndex * MAX_IMAGES_PER_ZIP;
        const end = Math.min(start + MAX_IMAGES_PER_ZIP, total);
        const batchResults = results.slice(start, end);

        const zip = new JSZip();
        let downloadedInBatch = 0;

        toast({
          title: 'Starting ZIP',
          description: `Preparing ZIP ${batchIndex + 1} of ${totalBatches}...`,
        });

        for (const result of batchResults) {
          try {
            const imageUrl = result.old_url;
            if (!imageUrl) continue;

            const response = await fetch(imageUrl);
            if (!response.ok) {
              console.warn(`Failed to fetch: ${imageUrl}`);
              continue;
            }

            const blob = await response.blob();
            const ext = imageUrl.split('.').pop()?.split('?')[0] || 'jpg';

            // Extract original filename from storage URL
            const urlPath = new URL(imageUrl).pathname;
            const filename = urlPath.split('/').pop() || `image-${result.image_id}.${ext}`;

            zip.file(filename, blob);
            downloadedInBatch++;
            overallDownloaded++;
          } catch (error) {
            console.error(`Failed to download ${result.old_url}:`, error);
          }
        }

        if (downloadedInBatch === 0) {
          continue;
        }

        toast({
          title: 'Creating ZIP',
          description: `Generating ZIP ${batchIndex + 1} of ${totalBatches}...`,
        });

        const zipBlob = await zip.generateAsync({ type: 'blob' });
        const url = URL.createObjectURL(zipBlob);
        const link = document.createElement('a');
        const date = new Date().toISOString().split('T')[0];

        link.href = url;
        link.download = `product-images-backup-${date}-part-${batchIndex + 1}-of-${totalBatches}.zip`;

        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);

        toast({
          title: 'ZIP Ready',
          description: `Downloaded ZIP ${batchIndex + 1}/${totalBatches} (${downloadedInBatch} images)`,
        });
      }

      if (overallDownloaded === 0) {
        toast({
          title: 'Error',
          description: 'No images could be downloaded',
          variant: 'destructive',
        });
        return;
      }

      toast({
        title: 'Completed',
        description: `Downloaded ${overallDownloaded}/${total} images in ${totalBatches} ZIP file(s)`,
      });
    } catch (error) {
      console.error('Download error:', error);
      toast({
        title: 'Error',
        description: `Failed to create ZIP files: ${error instanceof Error ? error.message : 'Unknown error'}`,
        variant: 'destructive',
      });
    }
  };

  return {
    migrationQueue,
    results,
    stats,
    isRunning,
    isPaused,
    loadMigrationQueue,
    startMigration,
    pauseMigration,
    resumeMigration,
    retryFailed,
    exportResults,
    downloadSingleImage,
    downloadAllImages,
  };
}
