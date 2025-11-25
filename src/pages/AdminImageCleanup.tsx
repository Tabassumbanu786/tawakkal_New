import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { useUserRole } from '@/hooks/useUserRole';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Progress } from '@/components/ui/progress';
import { useToast } from '@/hooks/use-toast';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@/components/ui/alert-dialog';
import { Loader2, Trash2, AlertTriangle } from 'lucide-react';

interface ImagePreview {
  id: string;
  image_url: string;
  created_at: string;
}

interface OrphanedFile {
  name: string;
  size: number;
  created_at: string;
  url: string;
}

export default function AdminImageCleanup() {
  const navigate = useNavigate();
  const { toast } = useToast();
  const { isSuperAdmin, isLoading: roleLoading } = useUserRole();
  
  const [startDate, setStartDate] = useState<string>('');
  const [endDate, setEndDate] = useState<string>('');
  const [images, setImages] = useState<ImagePreview[]>([]);
  const [orphanedFiles, setOrphanedFiles] = useState<OrphanedFile[]>([]);
  const [isPreviewLoading, setIsPreviewLoading] = useState(false);
  const [isOrphanedLoading, setIsOrphanedLoading] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [isDeletingOrphaned, setIsDeletingOrphaned] = useState(false);
  const [showConfirmDialog, setShowConfirmDialog] = useState(false);
  const [showOrphanedConfirmDialog, setShowOrphanedConfirmDialog] = useState(false);
  const [deleteProgress, setDeleteProgress] = useState(0);
  const [orphanedDeleteProgress, setOrphanedDeleteProgress] = useState(0);

  if (roleLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    );
  }

  if (!isSuperAdmin) {
    navigate('/admin');
    return null;
  }

  const handlePreview = async () => {
    if (!startDate || !endDate) {
      toast({
        title: 'Error',
        description: 'Please select both start and end dates',
        variant: 'destructive',
      });
      return;
    }

    setIsPreviewLoading(true);
    try {
      const startDateTime = new Date(startDate);
      startDateTime.setHours(0, 0, 0, 0);
      
      const endDateTime = new Date(endDate);
      endDateTime.setHours(23, 59, 59, 999);

      const { data, error } = await supabase
        .from('product_images')
        .select('id, image_url, created_at')
        .gte('created_at', startDateTime.toISOString())
        .lte('created_at', endDateTime.toISOString())
        .order('created_at', { ascending: false });

      if (error) throw error;

      setImages(data || []);
      toast({
        title: 'Preview Ready',
        description: `Found ${data?.length || 0} images`,
      });
    } catch (error) {
      console.error('Preview error:', error);
      toast({
        title: 'Error',
        description: 'Failed to fetch images',
        variant: 'destructive',
      });
    } finally {
      setIsPreviewLoading(false);
    }
  };

  const handleDelete = async () => {
    if (images.length === 0) return;

    setIsDeleting(true);
    setDeleteProgress(0);
    setShowConfirmDialog(false);

    const BATCH_SIZE = 500;
    const imageIds = images.map(img => img.id);
    const totalBatches = Math.ceil(imageIds.length / BATCH_SIZE);
    let processedBatches = 0;
    let totalDeleted = 0;
    let errors = 0;

    try {
      for (let i = 0; i < imageIds.length; i += BATCH_SIZE) {
        const batch = imageIds.slice(i, i + BATCH_SIZE);
        
        try {
          const { data, error } = await supabase.functions.invoke('bulk-delete-images', {
            body: { imageIds: batch }
          });

          if (error) throw error;

          if (data?.deleted) {
            totalDeleted += data.deleted.database || 0;
          }
        } catch (batchError) {
          console.error(`Batch ${processedBatches + 1} error:`, batchError);
          errors++;
        }

        processedBatches++;
        setDeleteProgress((processedBatches / totalBatches) * 100);
      }

      toast({
        title: 'Deletion Complete',
        description: `Successfully deleted ${totalDeleted} images${errors > 0 ? ` with ${errors} batch errors` : ''}`,
      });

      // Reset state
      setImages([]);
      setStartDate('');
      setEndDate('');
      setDeleteProgress(0);
    } catch (error) {
      console.error('Delete error:', error);
      toast({
        title: 'Error',
        description: 'Failed to delete images',
        variant: 'destructive',
      });
    } finally {
      setIsDeleting(false);
    }
  };

  const handleFindOrphaned = async () => {
    setIsOrphanedLoading(true);
    try {
      const { data, error } = await supabase.functions.invoke('find-orphaned-images');
      
      if (error) throw error;

      setOrphanedFiles(data.orphanedFiles || []);
      toast({
        title: 'Orphaned Files Found',
        description: `Found ${data.count} orphaned files (${(data.totalSize / 1024 / 1024).toFixed(2)} MB)`,
      });
    } catch (error: any) {
      console.error('Find orphaned error:', error);
      toast({
        title: 'Error',
        description: error.message || 'Failed to find orphaned files',
        variant: 'destructive',
      });
    } finally {
      setIsOrphanedLoading(false);
    }
  };

  const handleDeleteOrphaned = async () => {
    if (orphanedFiles.length === 0) return;

    setIsDeletingOrphaned(true);
    setOrphanedDeleteProgress(0);
    setShowOrphanedConfirmDialog(false);

    const BATCH_SIZE = 500;
    const fileNames = orphanedFiles.map(f => f.name);
    const totalBatches = Math.ceil(fileNames.length / BATCH_SIZE);
    let processedBatches = 0;
    let totalDeleted = 0;
    let errors = 0;

    try {
      for (let i = 0; i < fileNames.length; i += BATCH_SIZE) {
        const batch = fileNames.slice(i, i + BATCH_SIZE);
        
        try {
          const { data, error } = await supabase.functions.invoke('delete-orphaned-images', {
            body: { fileNames: batch }
          });

          if (error) throw error;

          if (data?.deleted) {
            totalDeleted += data.deleted;
          }
        } catch (batchError) {
          console.error(`Batch ${processedBatches + 1} error:`, batchError);
          errors++;
        }

        processedBatches++;
        setOrphanedDeleteProgress((processedBatches / totalBatches) * 100);
      }

      toast({
        title: 'Deletion Complete',
        description: `Successfully deleted ${totalDeleted} orphaned files${errors > 0 ? ` with ${errors} batch errors` : ''}`,
      });

      setOrphanedFiles([]);
      setOrphanedDeleteProgress(0);
    } catch (error) {
      console.error('Delete orphaned error:', error);
      toast({
        title: 'Error',
        description: 'Failed to delete orphaned files',
        variant: 'destructive',
      });
    } finally {
      setIsDeletingOrphaned(false);
    }
  };

  const storageImages = images.filter(img => 
    img.image_url.includes('supabase.co/storage')
  );
  const externalImages = images.filter(img => 
    !img.image_url.includes('supabase.co/storage')
  );

  return (
    <div className="container mx-auto py-8 px-4 max-w-6xl">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Trash2 className="h-6 w-6" />
            Image Cleanup Tool
          </CardTitle>
          <CardDescription>
            Delete images from database and storage by date range
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Date Range Selection */}
          <div className="grid md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-sm font-medium">Start Date</label>
              <Input
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="w-full"
              />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium">End Date</label>
              <Input
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                className="w-full"
              />
            </div>
          </div>

          <Button 
            onClick={handlePreview}
            disabled={!startDate || !endDate || isPreviewLoading}
            className="w-full"
          >
            {isPreviewLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            Preview Images
          </Button>

          {/* Results */}
          {images.length > 0 && (
            <>
              <div className="grid md:grid-cols-4 gap-4 p-4 bg-muted rounded-lg">
                <div className="text-center">
                  <div className="text-2xl font-bold">{images.length}</div>
                  <div className="text-sm text-muted-foreground">Total Images</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-blue-600">{storageImages.length}</div>
                  <div className="text-sm text-muted-foreground">Storage Images</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-amber-600">{externalImages.length}</div>
                  <div className="text-sm text-muted-foreground">External URLs</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-green-600">
                    {Math.round((storageImages.length * 20) / 1024)} MB
                  </div>
                  <div className="text-sm text-muted-foreground">Est. Size</div>
                </div>
              </div>

              {/* Image Preview Grid */}
              <div>
                <h3 className="text-sm font-medium mb-3">Preview (First 20 images)</h3>
                <div className="grid grid-cols-5 md:grid-cols-10 gap-2">
                  {images.slice(0, 20).map((img) => (
                    <div key={img.id} className="aspect-square rounded border overflow-hidden bg-muted">
                      <img 
                        src={img.image_url} 
                        alt="Preview" 
                        className="w-full h-full object-cover"
                        loading="lazy"
                      />
                    </div>
                  ))}
                </div>
              </div>

              {/* Delete Progress */}
              {isDeleting && (
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span>Deleting images...</span>
                    <span>{Math.round(deleteProgress)}%</span>
                  </div>
                  <Progress value={deleteProgress} />
                </div>
              )}

              {/* Delete Button */}
              <Button 
                onClick={() => setShowConfirmDialog(true)}
                disabled={isDeleting}
                variant="destructive"
                className="w-full"
              >
                {isDeleting ? (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                ) : (
                  <Trash2 className="mr-2 h-4 w-4" />
                )}
                Delete All {images.length} Images
              </Button>
            </>
          )}
        </CardContent>
      </Card>

      {/* Orphaned Files Section */}
      <Card className="mt-6">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <AlertTriangle className="h-6 w-6 text-amber-600" />
            Orphaned Files Cleanup
          </CardTitle>
          <CardDescription>
            Find and delete files in storage that don't have database records
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <Button 
            onClick={handleFindOrphaned}
            disabled={isOrphanedLoading}
            className="w-full"
          >
            {isOrphanedLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            Find Orphaned Files
          </Button>

          {/* Orphaned Files Results */}
          {orphanedFiles.length > 0 && (
            <>
              <div className="grid md:grid-cols-3 gap-4 p-4 bg-muted rounded-lg">
                <div className="text-center">
                  <div className="text-2xl font-bold text-amber-600">{orphanedFiles.length}</div>
                  <div className="text-sm text-muted-foreground">Orphaned Files</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-red-600">
                    {(orphanedFiles.reduce((sum, f) => sum + f.size, 0) / 1024 / 1024).toFixed(2)} MB
                  </div>
                  <div className="text-sm text-muted-foreground">Total Size</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-blue-600">
                    {(orphanedFiles.reduce((sum, f) => sum + f.size, 0) / orphanedFiles.length / 1024).toFixed(2)} KB
                  </div>
                  <div className="text-sm text-muted-foreground">Avg. File Size</div>
                </div>
              </div>

              {/* Orphaned Files Preview Grid */}
              <div>
                <h3 className="text-sm font-medium mb-3">Preview (First 20 files)</h3>
                <div className="grid grid-cols-5 md:grid-cols-10 gap-2">
                  {orphanedFiles.slice(0, 20).map((file) => (
                    <div key={file.name} className="aspect-square rounded border overflow-hidden bg-muted group relative">
                      <img 
                        src={file.url} 
                        alt={file.name} 
                        className="w-full h-full object-cover"
                        loading="lazy"
                      />
                      <div className="absolute inset-0 bg-black/70 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center p-1">
                        <p className="text-white text-[8px] text-center break-all line-clamp-3">
                          {file.name}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Orphaned Delete Progress */}
              {isDeletingOrphaned && (
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span>Deleting orphaned files...</span>
                    <span>{Math.round(orphanedDeleteProgress)}%</span>
                  </div>
                  <Progress value={orphanedDeleteProgress} />
                </div>
              )}

              {/* Delete Orphaned Button */}
              <Button 
                onClick={() => setShowOrphanedConfirmDialog(true)}
                disabled={isDeletingOrphaned}
                variant="destructive"
                className="w-full"
              >
                {isDeletingOrphaned ? (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                ) : (
                  <Trash2 className="mr-2 h-4 w-4" />
                )}
                Delete All {orphanedFiles.length} Orphaned Files
              </Button>
            </>
          )}
        </CardContent>
      </Card>

      {/* Date Range Confirmation Dialog */}
      <AlertDialog open={showConfirmDialog} onOpenChange={setShowConfirmDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle className="flex items-center gap-2">
              <AlertTriangle className="h-5 w-5 text-destructive" />
              Confirm Deletion
            </AlertDialogTitle>
            <AlertDialogDescription className="space-y-2">
              <p>You are about to delete:</p>
              <ul className="list-disc list-inside space-y-1 text-foreground">
                <li><strong>{images.length}</strong> database records</li>
                <li><strong>{storageImages.length}</strong> files from storage</li>
                <li><strong>{externalImages.length}</strong> external URL references</li>
              </ul>
              <p className="text-destructive font-semibold mt-4">
                This action cannot be undone!
              </p>
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleDelete} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
              Delete All
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Orphaned Files Confirmation Dialog */}
      <AlertDialog open={showOrphanedConfirmDialog} onOpenChange={setShowOrphanedConfirmDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle className="flex items-center gap-2">
              <AlertTriangle className="h-5 w-5 text-destructive" />
              Confirm Orphaned Files Deletion
            </AlertDialogTitle>
            <AlertDialogDescription className="space-y-2">
              <p>You are about to delete:</p>
              <ul className="list-disc list-inside space-y-1 text-foreground">
                <li><strong>{orphanedFiles.length}</strong> orphaned files from storage</li>
                <li><strong>{(orphanedFiles.reduce((sum, f) => sum + f.size, 0) / 1024 / 1024).toFixed(2)} MB</strong> of storage space</li>
              </ul>
              <p className="text-muted-foreground mt-2">
                These files exist in storage but have no corresponding database records.
              </p>
              <p className="text-destructive font-semibold mt-4">
                This action cannot be undone!
              </p>
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleDeleteOrphaned} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
              Delete All Orphaned Files
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
