import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';
import { Loader2, AlertCircle, CheckCircle2 } from 'lucide-react';
import { Alert, AlertDescription } from '@/components/ui/alert';

export default function AdminBrandFix() {
  const { toast } = useToast();
  const [analyzing, setAnalyzing] = useState(false);
  const [fixing, setFixing] = useState(false);
  const [analysis, setAnalysis] = useState<any>(null);

  const runAnalysis = async () => {
    setAnalyzing(true);
    try {
      const { data, error } = await supabase.functions.invoke('fix-product-brands', {
        body: { dryRun: true }
      });

      if (error) throw error;

      setAnalysis(data);
      toast({
        title: 'Analysis Complete',
        description: `Found ${data.analysis.matchedProducts} products to update`,
      });
    } catch (error: any) {
      console.error('Analysis error:', error);
      toast({
        title: 'Analysis Failed',
        description: error.message,
        variant: 'destructive',
      });
    } finally {
      setAnalyzing(false);
    }
  };

  const executeFix = async () => {
    setFixing(true);
    try {
      const { data, error } = await supabase.functions.invoke('fix-product-brands', {
        body: { dryRun: false }
      });

      if (error) throw error;

      setAnalysis(data);
      toast({
        title: 'Fix Complete',
        description: `Successfully updated ${data.updateResults.successCount} products`,
      });
    } catch (error: any) {
      console.error('Fix error:', error);
      toast({
        title: 'Fix Failed',
        description: error.message,
        variant: 'destructive',
      });
    } finally {
      setFixing(false);
    }
  };

  return (
    <div className="container mx-auto p-6 max-w-4xl">
      <Card>
        <CardHeader>
          <CardTitle>Brand Assignment Fix</CardTitle>
          <CardDescription>
            Automatically reassign products to correct sub-brands based on product names
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <Alert>
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>
              This tool will analyze all products and match them to appropriate sub-brands.
              Run analysis first to preview changes before applying them.
            </AlertDescription>
          </Alert>

          <div className="flex gap-4">
            <Button
              onClick={runAnalysis}
              disabled={analyzing || fixing}
              variant="outline"
            >
              {analyzing && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Run Analysis
            </Button>

            {analysis && !analysis.dryRun && (
              <Alert className="flex-1">
                <CheckCircle2 className="h-4 w-4" />
                <AlertDescription>
                  Fix completed! Refresh your brand pages to see the changes.
                </AlertDescription>
              </Alert>
            )}
          </div>

          {analysis && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <Card>
                  <CardHeader className="pb-2">
                    <CardDescription>Total Products</CardDescription>
                    <CardTitle className="text-2xl">
                      {analysis.analysis.totalProducts}
                    </CardTitle>
                  </CardHeader>
                </Card>
                <Card>
                  <CardHeader className="pb-2">
                    <CardDescription>Sub-Brands Found</CardDescription>
                    <CardTitle className="text-2xl">
                      {analysis.analysis.totalSubBrands}
                    </CardTitle>
                  </CardHeader>
                </Card>
                <Card>
                  <CardHeader className="pb-2">
                    <CardDescription>To Update</CardDescription>
                    <CardTitle className="text-2xl text-primary">
                      {analysis.analysis.matchedProducts}
                    </CardTitle>
                  </CardHeader>
                </Card>
                <Card>
                  <CardHeader className="pb-2">
                    <CardDescription>Remain Same</CardDescription>
                    <CardTitle className="text-2xl">
                      {analysis.analysis.unmatchedProducts}
                    </CardTitle>
                  </CardHeader>
                </Card>
              </div>

              {analysis.analysis.updatesByBrand && (
                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg">Updates by Sub-Brand</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-2 gap-2 text-sm">
                      {Object.entries(analysis.analysis.updatesByBrand).map(([brand, count]) => (
                        <div key={brand} className="flex justify-between">
                          <span>{brand}</span>
                          <span className="font-semibold">{count as number}</span>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              )}

              {analysis.dryRun && analysis.analysis.matchedProducts > 0 && (
                <Button
                  onClick={executeFix}
                  disabled={fixing}
                  className="w-full"
                >
                  {fixing && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                  Apply Fix - Update {analysis.analysis.matchedProducts} Products
                </Button>
              )}

              {analysis.updateResults && (
                <Alert>
                  <CheckCircle2 className="h-4 w-4" />
                  <AlertDescription>
                    <strong>Update Complete:</strong><br />
                    ✓ {analysis.updateResults.successCount} products updated<br />
                    {analysis.updateResults.errorCount > 0 && (
                      <>✗ {analysis.updateResults.errorCount} errors</>
                    )}
                  </AlertDescription>
                </Alert>
              )}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
