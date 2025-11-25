import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { supabase } from '@/integrations/supabase/client';
import { Upload, CheckCircle, XCircle, AlertCircle, Pause, Play } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

export default function AdminCSVImport() {
  const [file, setFile] = useState<File | null>(null);
  const [importing, setImporting] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [progress, setProgress] = useState(0);
  const [totalChunks, setTotalChunks] = useState(0);
  const [currentChunk, setCurrentChunk] = useState(0);
  const [totalProducts, setTotalProducts] = useState(0);
  const [productsProcessed, setProductsProcessed] = useState(0);
  const [startTime, setStartTime] = useState<number | null>(null);
  const [eta, setEta] = useState<number | null>(null);
  const [stats, setStats] = useState<{
    successful: number;
    failed: number;
    skipped: number;
    errors: Array<{ sku: string; name: string; error: string }>;
    skippedDetails?: Array<{ sku: string; name: string; reason: string }>;
  } | null>(null);
  const { toast } = useToast();

  const CHUNK_SIZE = 100;

  const parseCSV = (text: string): any[] => {
    const lines = text.split('\n');
    const headers = lines[0].split(',').map(h => h.replace(/^"/, '').replace(/"$/, '').trim());
    
    const data = [];
    for (let i = 1; i < lines.length; i++) {
      if (!lines[i].trim()) continue;
      
      const values: string[] = [];
      let current = '';
      let inQuotes = false;
      
      for (let char of lines[i]) {
        if (char === '"') {
          inQuotes = !inQuotes;
        } else if (char === ',' && !inQuotes) {
          values.push(current.trim());
          current = '';
        } else {
          current += char;
        }
      }
      values.push(current.trim());
      
      const row: any = {};
      headers.forEach((header, index) => {
        row[header] = values[index] || '';
      });
      data.push(row);
    }
    
    return data;
  };

  const handleImport = async () => {
    if (!file) return;

    setImporting(true);
    setIsPaused(false);
    setProgress(0);
    setStats(null);
    setCurrentChunk(0);
    setStartTime(Date.now());

    try {
      const text = await file.text();
      const csvData = parseCSV(text);
      const totalProds = csvData.length;
      setTotalProducts(totalProds);

      // Split into chunks
      const chunks: any[][] = [];
      for (let i = 0; i < csvData.length; i += CHUNK_SIZE) {
        chunks.push(csvData.slice(i, i + CHUNK_SIZE));
      }
      
      const numChunks = chunks.length;
      setTotalChunks(numChunks);

      toast({
        title: 'Import Started',
        description: `Processing ${totalProds} products in ${numChunks} chunks of ${CHUNK_SIZE}...`,
      });

      // Accumulated stats
      const overallStats = {
        successful: 0,
        failed: 0,
        skipped: 0,
        errors: [] as Array<{ sku: string; name: string; error: string }>,
        skippedDetails: [] as Array<{ sku: string; name: string; reason: string }>,
      };

      // Process chunks sequentially
      for (let i = 0; i < chunks.length; i++) {
        if (isPaused) {
          toast({
            title: 'Import Paused',
            description: 'You can resume anytime',
          });
          break;
        }

        const chunk = chunks[i];
        const chunkStartTime = Date.now();
        
        setCurrentChunk(i + 1);

        const { data, error } = await supabase.functions.invoke('import-csv-products', {
          body: { csvData: chunk, batchSize: 10 },
        });

        if (error) {
          console.error(`Chunk ${i + 1} error:`, error);
          overallStats.failed += chunk.length;
        } else {
          overallStats.successful += data.stats.successful || 0;
          overallStats.failed += data.stats.failed || 0;
          overallStats.skipped += data.stats.skipped || 0;
          overallStats.errors.push(...(data.stats.errors || []));
          overallStats.skippedDetails.push(...(data.stats.skippedDetails || []));
        }

        // Update progress
        const prodsProcessedSoFar = (i + 1) * CHUNK_SIZE;
        setProductsProcessed(Math.min(prodsProcessedSoFar, totalProds));
        const progressPercent = ((i + 1) / numChunks) * 100;
        setProgress(progressPercent);

        // Calculate ETA
        const elapsedTime = (Date.now() - (startTime || Date.now())) / 1000;
        const chunksRemaining = numChunks - (i + 1);
        const avgTimePerChunk = elapsedTime / (i + 1);
        const estimatedRemainingTime = chunksRemaining * avgTimePerChunk;
        setEta(estimatedRemainingTime);

        // Update stats in real-time
        setStats({ ...overallStats });

        // Delay between chunks
        await new Promise(resolve => setTimeout(resolve, 500));
      }

      if (!isPaused) {
        setProgress(100);
        toast({
          title: 'Import Complete',
          description: `${overallStats.successful} products imported successfully!`,
        });
      }
    } catch (error: any) {
      console.error('Import error:', error);
      toast({
        title: 'Import Failed',
        description: error.message,
        variant: 'destructive',
      });
    } finally {
      if (!isPaused) {
        setImporting(false);
      }
    }
  };

  const togglePause = () => {
    setIsPaused(!isPaused);
    if (isPaused) {
      toast({
        title: 'Import Resumed',
        description: 'Continuing from where we left off...',
      });
    }
  };

  const formatTime = (seconds: number) => {
    if (!seconds || seconds < 0) return '--';
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}m ${secs}s`;
  };

  const downloadSampleCSV = () => {
    const sampleData = [
      ['SKU', 'Name', 'Sale price', 'Regular price', 'Stock', 'Categories', 'Short description', 'Description', 'Images', 'Is featured?', 'Attribute 1 name', 'Attribute 1 value(s)', 'Attribute 2 name', 'Attribute 2 value(s)', 'Attribute 3 name', 'Attribute 3 value(s)', 'Attribute 4 name', 'Attribute 4 value(s)', 'Attribute 5 name', 'Attribute 5 value(s)', 'Attribute 6 name', 'Attribute 6 value(s)', 'Attribute 7 name', 'Attribute 7 value(s)', 'Attribute 8 name', 'Attribute 8 value(s)', 'Attribute 9 name', 'Attribute 9 value(s)'],
      ['HMT-KOHINOOR-001', 'HMT Kohinoor Automatic Gold', '3499', '4999', '12', "HMT > HMT Kohinoor > Men's Watch", 'Classic HMT Kohinoor with automatic movement', 'The HMT Kohinoor is a legendary Indian watch with automatic movement, known for its durability and traditional craftsmanship.', 'https://images.unsplash.com/photo-1523170335258-f5ed11844a49?w=800', '1', 'Case Size', '38mm', 'Dial Colour', 'Black', 'Bezel Type', 'Fixed', 'Strap Size', '20mm', 'Strap Material', 'Metal', 'Case Material', 'Stainless Steel', 'Movement Type', 'Automatic', 'Water Resistance', '30m', 'Warranty Period', '2 Years'],
      ['HMT-JANATA-002', 'HMT Janata Hand-Wind', '1999', '2499', '20', "HMT > HMT Janata > Men's Watch", 'Affordable hand-wind watch from HMT', 'The HMT Janata is a classic hand-wind watch that represents Indian watchmaking heritage with reliable timekeeping.', 'https://images.unsplash.com/photo-1614164185128-e4ec99c436d7?w=800', '0', 'Case Size', '36mm', 'Dial Colour', 'White', 'Bezel Type', 'Fixed', 'Strap Size', '18mm', 'Strap Material', 'Leather', 'Case Material', 'Steel', 'Movement Type', 'Manual', 'Water Resistance', '20m', 'Warranty Period', '1 Year'],
      ['ROLEX-SUB-001', 'Rolex Submariner Inspired', '12999', '15999', '5', "Rolex > Submariner > Men's Watch", 'Premium automatic dive watch', 'Professional diving watch with automatic movement, featuring superior water resistance and elegant design.', 'https://images.unsplash.com/photo-1622434641406-a158123450f9?w=800', '1', 'Case Size', '41mm', 'Dial Colour', 'Blue', 'Bezel Type', 'Ceramic', 'Strap Size', '20mm', 'Strap Material', 'Metal', 'Case Material', 'Stainless Steel', 'Movement Type', 'Automatic', 'Water Resistance', '300m', 'Warranty Period', '5 Years'],
    ];

    const csvContent = sampleData
      .map(row => row.map(cell => `"${cell}"`).join(','))
      .join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'sample-watches-import.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  const downloadErrorLog = () => {
    if (!stats || stats.errors.length === 0) return;

    const csvContent = [
      ['SKU', 'Product Name', 'Error'],
      ...stats.errors.map(e => [e.sku, e.name, e.error]),
    ]
      .map(row => row.map(cell => `"${cell}"`).join(','))
      .join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `import-errors-${new Date().toISOString()}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const downloadSkippedLog = () => {
    if (!stats || !stats.skippedDetails || stats.skippedDetails.length === 0) return;

    const csvContent = [
      ['SKU', 'Product Name', 'Reason'],
      ...stats.skippedDetails.map(e => [e.sku, e.name, e.reason]),
    ]
      .map(row => row.map(cell => `"${cell}"`).join(','))
      .join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `import-skipped-${new Date().toISOString()}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="container mx-auto py-8 px-4">
      <Card>
        <CardHeader>
          <CardTitle>Direct CSV Import</CardTitle>
          <CardDescription>
            Import products directly from WooCommerce CSV export
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="flex justify-end mb-4">
            <Button onClick={downloadSampleCSV} variant="outline" size="sm">
              Download Sample CSV (3 Records)
            </Button>
          </div>

          <div className="border-2 border-dashed rounded-lg p-8 text-center">
            <Upload className="mx-auto h-12 w-12 text-muted-foreground mb-4" />
            <input
              type="file"
              accept=".csv"
              onChange={(e) => setFile(e.target.files?.[0] || null)}
              className="hidden"
              id="csv-upload"
            />
            <label
              htmlFor="csv-upload"
              className="cursor-pointer text-primary hover:underline"
            >
              {file ? file.name : 'Click to select CSV file'}
            </label>
          </div>

          {file && !importing && (
            <Button onClick={handleImport} className="w-full" size="lg">
              Start Import
            </Button>
          )}

          {importing && (
            <div className="space-y-4">
              <div className="space-y-2">
                <Progress value={progress} />
                <div className="flex justify-between items-center text-sm">
                  <span className="text-muted-foreground">
                    Processing chunk {currentChunk} of {totalChunks}
                  </span>
                  <span className="font-medium">{Math.round(progress)}%</span>
                </div>
                <p className="text-sm text-center text-muted-foreground">
                  Products: {productsProcessed} / {totalProducts}
                </p>
                {eta !== null && (
                  <p className="text-sm text-center text-muted-foreground">
                    ETA: {formatTime(eta)}
                  </p>
                )}
              </div>
              
              <div className="flex justify-center">
                <Button onClick={togglePause} variant="outline" size="sm">
                  {isPaused ? <Play className="h-4 w-4 mr-2" /> : <Pause className="h-4 w-4 mr-2" />}
                  {isPaused ? 'Resume' : 'Pause'}
                </Button>
              </div>
            </div>
          )}

          {stats && (
            <div className="space-y-4">
              <div className="grid grid-cols-3 gap-4">
                <Card>
                  <CardContent className="pt-6">
                    <div className="flex items-center space-x-2">
                      <CheckCircle className="h-5 w-5 text-green-600" />
                      <div>
                        <p className="text-2xl font-bold">{stats.successful}</p>
                        <p className="text-sm text-muted-foreground">Successful</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardContent className="pt-6">
                    <div className="flex items-center space-x-2">
                      <XCircle className="h-5 w-5 text-red-600" />
                      <div>
                        <p className="text-2xl font-bold">{stats.failed}</p>
                        <p className="text-sm text-muted-foreground">Failed</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardContent className="pt-6">
                    <div className="flex items-center space-x-2">
                      <AlertCircle className="h-5 w-5 text-yellow-600" />
                      <div>
                        <p className="text-2xl font-bold">{stats.skipped}</p>
                        <p className="text-sm text-muted-foreground">Skipped</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>

              <div className="grid grid-cols-2 gap-4">
                {stats.errors.length > 0 && (
                  <Button onClick={downloadErrorLog} variant="outline">
                    Download Error Log ({stats.errors.length} errors)
                  </Button>
                )}
                {stats.skippedDetails && stats.skippedDetails.length > 0 && (
                  <Button onClick={downloadSkippedLog} variant="outline">
                    Download Skipped Log ({stats.skippedDetails.length} skipped)
                  </Button>
                )}
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
