import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { toast } from 'sonner';
import { Edit2, Trash2, Plus, DollarSign } from 'lucide-react';
import { formatIndianPrice } from '@/lib/formatters';
import type { CodSurchargeRange } from '@/types/checkout';

const AdminCodSettings = () => {
  const queryClient = useQueryClient();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingRange, setEditingRange] = useState<CodSurchargeRange | null>(null);
  const [formData, setFormData] = useState({
    min_cart_value: '',
    max_cart_value: '',
    surcharge_amount: '',
  });

  // Fetch COD surcharge ranges
  const { data: ranges, isLoading } = useQuery({
    queryKey: ['admin-cod-ranges'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('cod_surcharge_ranges')
        .select('*')
        .order('min_cart_value', { ascending: true });

      if (error) throw error;
      return data as CodSurchargeRange[];
    },
  });

  // Create/Update mutation
  const saveMutation = useMutation({
    mutationFn: async (rangeData: Partial<CodSurchargeRange>) => {
      if (editingRange) {
        const { error } = await supabase
          .from('cod_surcharge_ranges')
          .update(rangeData)
          .eq('id', editingRange.id);
        if (error) throw error;
      } else {
        const { error } = await supabase
          .from('cod_surcharge_ranges')
          .insert(rangeData);
        if (error) throw error;
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-cod-ranges'] });
      queryClient.invalidateQueries({ queryKey: ['cod-surcharge-ranges'] });
      toast.success(editingRange ? 'Range updated successfully' : 'Range created successfully');
      handleCloseDialog();
    },
    onError: (error) => {
      toast.error('Failed to save range: ' + error.message);
    },
  });

  // Delete mutation
  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase
        .from('cod_surcharge_ranges')
        .delete()
        .eq('id', id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-cod-ranges'] });
      queryClient.invalidateQueries({ queryKey: ['cod-surcharge-ranges'] });
      toast.success('Range deleted successfully');
    },
    onError: (error) => {
      toast.error('Failed to delete range: ' + error.message);
    },
  });

  // Toggle active status mutation
  const toggleActiveMutation = useMutation({
    mutationFn: async ({ id, is_active }: { id: string; is_active: boolean }) => {
      const { error } = await supabase
        .from('cod_surcharge_ranges')
        .update({ is_active })
        .eq('id', id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-cod-ranges'] });
      queryClient.invalidateQueries({ queryKey: ['cod-surcharge-ranges'] });
      toast.success('Status updated successfully');
    },
    onError: (error) => {
      toast.error('Failed to update status: ' + error.message);
    },
  });

  const handleOpenDialog = (range?: CodSurchargeRange) => {
    if (range) {
      setEditingRange(range);
      setFormData({
        min_cart_value: range.min_cart_value.toString(),
        max_cart_value: range.max_cart_value.toString(),
        surcharge_amount: range.surcharge_amount.toString(),
      });
    } else {
      setEditingRange(null);
      setFormData({
        min_cart_value: '',
        max_cart_value: '',
        surcharge_amount: '',
      });
    }
    setIsDialogOpen(true);
  };

  const handleCloseDialog = () => {
    setIsDialogOpen(false);
    setEditingRange(null);
    setFormData({
      min_cart_value: '',
      max_cart_value: '',
      surcharge_amount: '',
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    const rangeData = {
      min_cart_value: parseFloat(formData.min_cart_value),
      max_cart_value: parseFloat(formData.max_cart_value),
      surcharge_amount: parseFloat(formData.surcharge_amount),
      is_active: true,
    };

    saveMutation.mutate(rangeData);
  };

  return (
    <div className="container mx-auto py-8 px-4">
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="text-2xl">COD Surcharge Settings</CardTitle>
              <CardDescription className="mt-2">
                Manage Cash on Delivery surcharge ranges based on cart value. COD is limited to ₹50,000 maximum.
              </CardDescription>
            </div>
            <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
              <DialogTrigger asChild>
                <Button onClick={() => handleOpenDialog()} className="bg-gold-primary hover:bg-gold-secondary">
                  <Plus className="w-4 h-4 mr-2" />
                  Add Range
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>{editingRange ? 'Edit COD Range' : 'Add New COD Range'}</DialogTitle>
                </DialogHeader>
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="min_cart_value">Minimum Cart Value (₹)</Label>
                    <Input
                      id="min_cart_value"
                      type="number"
                      value={formData.min_cart_value}
                      onChange={(e) => setFormData({ ...formData, min_cart_value: e.target.value })}
                      required
                      min="0"
                      step="0.01"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="max_cart_value">Maximum Cart Value (₹)</Label>
                    <Input
                      id="max_cart_value"
                      type="number"
                      value={formData.max_cart_value}
                      onChange={(e) => setFormData({ ...formData, max_cart_value: e.target.value })}
                      required
                      min="0"
                      max="50000"
                      step="0.01"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="surcharge_amount">Surcharge Amount (₹)</Label>
                    <Input
                      id="surcharge_amount"
                      type="number"
                      value={formData.surcharge_amount}
                      onChange={(e) => setFormData({ ...formData, surcharge_amount: e.target.value })}
                      required
                      min="0"
                      step="0.01"
                    />
                  </div>
                  <DialogFooter>
                    <Button type="button" variant="outline" onClick={handleCloseDialog}>
                      Cancel
                    </Button>
                    <Button type="submit" disabled={saveMutation.isPending} className="bg-gold-primary hover:bg-gold-secondary">
                      {saveMutation.isPending ? 'Saving...' : 'Save Range'}
                    </Button>
                  </DialogFooter>
                </form>
              </DialogContent>
            </Dialog>
          </div>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="flex items-center justify-center py-8">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-gold-primary"></div>
            </div>
          ) : ranges && ranges.length > 0 ? (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Cart Range</TableHead>
                    <TableHead>Surcharge</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {ranges.map((range) => (
                    <TableRow key={range.id}>
                      <TableCell>
                        <div className="font-medium">
                          {formatIndianPrice(range.min_cart_value)} - {formatIndianPrice(range.max_cart_value)}
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center space-x-1">
                          <DollarSign className="w-4 h-4 text-amber-600" />
                          <span className="font-semibold text-amber-700">
                            {formatIndianPrice(range.surcharge_amount)}
                          </span>
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge
                          variant={range.is_active ? 'default' : 'secondary'}
                          className={range.is_active ? 'bg-green-600 hover:bg-green-700' : ''}
                          onClick={() =>
                            toggleActiveMutation.mutate({ id: range.id, is_active: !range.is_active })
                          }
                          style={{ cursor: 'pointer' }}
                        >
                          {range.is_active ? 'Active' : 'Inactive'}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex items-center justify-end space-x-2">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleOpenDialog(range)}
                          >
                            <Edit2 className="w-4 h-4" />
                          </Button>
                          <Button
                            variant="destructive"
                            size="sm"
                            onClick={() => {
                              if (confirm('Are you sure you want to delete this range?')) {
                                deleteMutation.mutate(range.id);
                              }
                            }}
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          ) : (
            <div className="text-center py-8 text-muted-foreground">
              No COD surcharge ranges configured. Click "Add Range" to create one.
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default AdminCodSettings;
