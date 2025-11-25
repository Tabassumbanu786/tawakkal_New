import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { useImageMigration } from '@/hooks/useImageMigration';
import { ImageMigrationStats } from '@/components/ImageMigrationStats';
import { Download, Play, Pause, RotateCcw, RefreshCw, Archive } from 'lucide-react';

export default function AdminImageMigration() {
  const {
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
  } = useImageMigration();

  const [isLoading, setIsLoading] = useState(false);

  const handleLoadImages = async () => {
    setIsLoading(true);
    await loadMigrationQueue();
    setIsLoading(false);
  };

  const getStatusBadge = (status: string) => {
    const variants: Record<string, { variant: any; label: string }> = {
      pending: { variant: 'secondary', label: 'Pending' },
      processing: { variant: 'default', label: 'Processing' },
      success: { variant: 'success', label: 'Success' },
      failed: { variant: 'destructive', label: 'Failed' },
    };
    const config = variants[status] || variants.pending;
    return <Badge variant={config.variant}>{config.label}</Badge>;
  };

  const truncateUrl = (url: string, maxLength = 50) => {
    if (!url) return '-';
    return url.length > maxLength ? url.substring(0, maxLength) + '...' : url;
  };

  const progressPercentage = stats.total > 0 
    ? ((stats.success + stats.failed) / stats.total) * 100 
    : 0;

  return (
    <div className="container mx-auto py-8 space-y-8">
      <div>
        <h1 className="text-3xl font-bold">Image Migration Tool</h1>
        <p className="text-muted-foreground mt-2">
          Migrate product images from tawakkalwatches.com to Lovable Cloud storage
        </p>
      </div>

      <ImageMigrationStats {...stats} />

      <Card>
        <CardHeader>
          <CardTitle>Migration Controls</CardTitle>
          <CardDescription>
            Load, start, pause, or export your image migration
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex flex-wrap gap-3">
            <Button
              onClick={handleLoadImages}
              disabled={isLoading || isRunning}
              variant="outline"
            >
              <RefreshCw className="mr-2 h-4 w-4" />
              {isLoading ? 'Loading...' : 'Load Images'}
            </Button>

            <Button
              onClick={startMigration}
              disabled={stats.total === 0 || isRunning || stats.pending === 0}
            >
              <Play className="mr-2 h-4 w-4" />
              Start Migration
            </Button>

            <Button
              onClick={pauseMigration}
              disabled={!isRunning}
              variant="outline"
            >
              <Pause className="mr-2 h-4 w-4" />
              Pause
            </Button>

            <Button
              onClick={resumeMigration}
              disabled={!isPaused || stats.pending === 0}
              variant="outline"
            >
              <Play className="mr-2 h-4 w-4" />
              Resume
            </Button>

            <Button
              onClick={retryFailed}
              disabled={isRunning || stats.failed === 0}
              variant="outline"
            >
              <RotateCcw className="mr-2 h-4 w-4" />
              Retry Failed ({stats.failed})
            </Button>

            <Button
              onClick={exportResults}
              disabled={results.length === 0}
              variant="outline"
            >
              <Download className="mr-2 h-4 w-4" />
              Export CSV
            </Button>

            <Button
              onClick={downloadAllImages}
              disabled={results.length === 0 || isRunning}
              variant="outline"
            >
              <Archive className="mr-2 h-4 w-4" />
              Download All Images (ZIP)
            </Button>
          </div>

          {stats.total > 0 && (
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span>Progress: {stats.success + stats.failed} / {stats.total}</span>
                <span>{progressPercentage.toFixed(1)}%</span>
              </div>
              <Progress value={progressPercentage} />
            </div>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Migration Results</CardTitle>
          <CardDescription>
            View the status of each image migration
          </CardDescription>
        </CardHeader>
        <CardContent>
          {results.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              No images loaded. Click "Load Images" to begin.
            </div>
          ) : (
            <div className="rounded-md border">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Product</TableHead>
                    <TableHead>Old URL</TableHead>
                    <TableHead>New URL</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Error</TableHead>
                    <TableHead className="w-[100px]">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {results.map((result) => (
                    <TableRow key={result.image_id}>
                      <TableCell className="font-medium">
                        {result.product_name || 'Unknown'}
                      </TableCell>
                      <TableCell className="text-xs text-muted-foreground">
                        {truncateUrl(result.old_url)}
                      </TableCell>
                      <TableCell className="text-xs text-muted-foreground">
                        {truncateUrl(result.new_url || '-')}
                      </TableCell>
                      <TableCell>{getStatusBadge(result.status)}</TableCell>
                      <TableCell className="text-xs text-red-500">
                        {result.error || '-'}
                      </TableCell>
                      <TableCell>
                        <Button
                          onClick={() => downloadSingleImage(result.old_url, result.product_name || 'image')}
                          variant="ghost"
                          size="sm"
                          disabled={!result.old_url}
                        >
                          <Download className="h-4 w-4" />
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
