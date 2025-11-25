import React, { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from '@/components/ui/table';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { 
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Package, Search, DollarSign, CheckCircle, Clock, Truck, ExternalLink, RefreshCw, Download, Shield } from 'lucide-react';
import { toast } from 'sonner';
import { useAuth } from '@/contexts/AuthContext';
import { generateInvoicePDF } from '@/utils/generateInvoice';
import { Label } from '@/components/ui/label';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import ShipmentTimeline from '@/components/ShipmentTimeline';

interface Order {
  id: string;
  order_number: string;
  created_at: string;
  status: string;
  payment_status: string;
  payment_method: string;
  total: number;
  subtotal: number;
  shipping_cost: number;
  discount_amount?: number;
  coupon_discount?: number;
  advance_amount: number;
  cod_amount: number;
  currency: string;
  user_id: string;
  manual_tracking_status?: string;
  manual_tracking_url?: string;
  profiles?: {
    full_name: string;
    email: string;
    phone: string;
  };
  addresses?: {
    full_name: string;
    address_line1: string;
    address_line2?: string;
    city: string;
    state: string;
    postal_code: string;
    country: string;
    phone?: string;
  };
  shipment_tracking?: Array<{
    id: string;
    awb_number: string;
    tracking_url: string;
    current_status: string;
    tracking_events: any[];
  }>;
  order_items?: Array<{
    id: string;
    quantity: number;
    price: number;
    total: number;
    product_snapshot?: any;
    products?: {
      id: string;
      name: string;
      sku: string;
      price: number;
      brand?: {
        id: string;
        name: string;
      };
      product_images?: Array<{
        image_url: string;
        is_primary: boolean;
      }>;
    };
  }>;
}

const AdminOrders = () => {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [paymentFilter, setPaymentFilter] = useState<string>('all');
  const [awbFilter, setAwbFilter] = useState<string>('all');
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [isCollectedDialogOpen, setIsCollectedDialogOpen] = useState(false);
  const [isTrackingDialogOpen, setIsTrackingDialogOpen] = useState(false);
  const [isCreatingShipment, setIsCreatingShipment] = useState<string | null>(null);
  const [expandedOrderId, setExpandedOrderId] = useState<string | null>(null);
  const [manualStatus, setManualStatus] = useState<string>('');
  const [manualTrackingUrl, setManualTrackingUrl] = useState<string>('');
  const [manualAwbNumber, setManualAwbNumber] = useState<string>('');
  const [verifyingPayment, setVerifyingPayment] = useState<string | null>(null);

  const { data: orders = [], isLoading } = useQuery({
    queryKey: ['admin-orders', statusFilter, paymentFilter, awbFilter],
    queryFn: async () => {
      let query = supabase
        .from('orders')
        .select(`
          *,
          profiles!inner (
            full_name,
            email,
            phone
          ),
          addresses:addresses!orders_shipping_address_id_fkey (
            full_name,
            address_line1,
            address_line2,
            city,
            state,
            postal_code,
            country,
            phone
          ),
          shipment_tracking (
            id,
            awb_number,
            tracking_url,
            current_status,
            tracking_events
          ),
          order_items (
            id,
            quantity,
            price,
            total,
            product_snapshot,
            products (
              id,
              name,
              sku,
              price,
              brand:brands (
                id,
                name
              ),
              product_images (
                image_url,
                is_primary
              )
            )
          )
        `)
        .order('created_at', { ascending: false })
        .neq('payment_status', 'pending'); // Hide abandoned/pending payment orders

      if (statusFilter !== 'all') {
        query = query.eq('status', statusFilter);
      }

      if (paymentFilter !== 'all') {
        query = query.eq('payment_status', paymentFilter);
      }

      const { data, error } = await query;
      if (error) throw error;
      return data as Order[];
    },
  });

  const filteredOrders = orders.filter(order => {
    // Apply search filter
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      const matchesSearch = (
        order.order_number.toLowerCase().includes(query) ||
        order.profiles?.email?.toLowerCase().includes(query) ||
        order.profiles?.full_name?.toLowerCase().includes(query)
      );
      if (!matchesSearch) return false;
    }

    // Apply AWB filter
    if (awbFilter === 'pending_awb') {
      const hasShipment = order.shipment_tracking && order.shipment_tracking.length > 0;
      const hasAwb = hasShipment && order.shipment_tracking[0]?.awb_number;
      // Show only paid orders without AWB
      return order.payment_status === 'paid' && !hasAwb;
    }

    return true;
  });

  const handleMarkAsCollected = (order: Order) => {
    setSelectedOrder(order);
    setIsCollectedDialogOpen(true);
  };

  const confirmMarkAsCollected = async () => {
    if (!selectedOrder || !user) return;

    try {
      const { error: updateError } = await supabase
        .from('orders')
        .update({
          payment_status: 'paid',
          notes: `Cash collected on ${new Date().toLocaleString('en-IN')} by admin`,
        })
        .eq('id', selectedOrder.id);

      if (updateError) throw updateError;

      toast.success(`Order #${selectedOrder.order_number} marked as collected`);
      queryClient.invalidateQueries({ queryKey: ['admin-orders'] });
      setIsCollectedDialogOpen(false);
      setSelectedOrder(null);
    } catch (error) {
      console.error('Error marking order as collected:', error);
      toast.error('Failed to mark order as collected');
    }
  };

  const handleCreateShipment = async (order: Order) => {
    setIsCreatingShipment(order.id);
    try {
      const { data, error } = await supabase.functions.invoke('velocity-create-shipment', {
        body: { orderId: order.id },
      });

      if (error) throw error;

      toast.success(`Shipment created! AWB: ${data.awb_number}`);
      queryClient.invalidateQueries({ queryKey: ['admin-orders'] });
    } catch (error: any) {
      console.error('Error creating shipment:', error);
      toast.error(error.message || 'Failed to create shipment');
    } finally {
      setIsCreatingShipment(null);
    }
  };

  const handleViewTracking = (order: Order) => {
    setSelectedOrder(order);
    setIsTrackingDialogOpen(true);
  };

  const handleRefreshTracking = async () => {
    if (!selectedOrder?.shipment_tracking?.[0]?.awb_number) return;

    try {
      const { error } = await supabase.functions.invoke('velocity-track-shipment', {
        body: { awbNumber: selectedOrder.shipment_tracking[0].awb_number },
      });

      if (error) throw error;

      toast.success('Tracking updated');
      queryClient.invalidateQueries({ queryKey: ['admin-orders'] });
    } catch (error: any) {
      toast.error(error.message || 'Failed to update tracking');
    }
  };

  const handleSaveManualTracking = async (orderId: string) => {
    try {
      // Step 1: Update manual tracking fields in orders table
      const { error: orderError } = await supabase
        .from('orders')
        .update({
          manual_tracking_status: manualStatus,
          manual_tracking_url: manualTrackingUrl
        })
        .eq('id', orderId);
        
      if (orderError) throw orderError;

      // Step 2: If AWB number provided, create/update shipment_tracking
      if (manualAwbNumber.trim()) {
        const { data: existingTracking } = await supabase
          .from('shipment_tracking')
          .select('id')
          .eq('order_id', orderId)
          .maybeSingle();

        if (existingTracking) {
          // Update existing tracking
          const { error: updateError } = await supabase
            .from('shipment_tracking')
            .update({
              awb_number: manualAwbNumber.trim(),
              provider: 'velocity',
              current_status: 'pending',
              updated_at: new Date().toISOString()
            })
            .eq('order_id', orderId);
            
          if (updateError) throw updateError;
        } else {
          // Create new tracking entry
          const { error: insertError } = await supabase
            .from('shipment_tracking')
            .insert({
              order_id: orderId,
              awb_number: manualAwbNumber.trim(),
              provider: 'velocity',
              current_status: 'pending'
            });
            
          if (insertError) throw insertError;
        }
      }
      
      toast.success('Tracking information updated successfully');
      queryClient.invalidateQueries({ queryKey: ['admin-orders'] });
      setManualStatus('');
      setManualTrackingUrl('');
      setManualAwbNumber('');
    } catch (error) {
      console.error('Error updating manual tracking:', error);
      toast.error('Failed to update tracking');
    }
  };

  const handleDownloadInvoice = (order: Order) => {
    try {
      const invoiceOrder = {
        ...order,
        shipping_address: order.addresses,
      };
      
      generateInvoicePDF(invoiceOrder as any);
      toast.success('Invoice downloaded successfully');
    } catch (error) {
      console.error('Error generating invoice:', error);
      toast.error('Failed to generate invoice');
    }
  };

  const handleVerifyPayment = async (order: Order) => {
    if (!order.id) return;

    setVerifyingPayment(order.id);
    try {
      // First, get the transaction ID from transactions table
      const { data: transaction, error: txError } = await supabase
        .from('transactions')
        .select('id')
        .eq('order_id', order.id)
        .single();

      if (txError || !transaction) {
        toast.error('No transaction found for this order');
        return;
      }

      const { data, error } = await supabase.functions.invoke('phonepe-verify-payment', {
        body: { transactionId: transaction.id },
      });

      if (error) throw error;

      if (data.success) {
        toast.success('Payment verified successfully! Order updated.');
        queryClient.invalidateQueries({ queryKey: ['admin-orders'] });
      } else {
        toast.error('Payment verification failed: ' + (data.error || 'Unknown error'));
      }
    } catch (error: any) {
      console.error('Error verifying payment:', error);
      toast.error(error.message || 'Failed to verify payment');
    } finally {
      setVerifyingPayment(null);
    }
  };

  const getStatusBadge = (status: string) => {
    const variants: Record<string, string> = {
      pending: 'bg-orange-500 text-white',
      confirmed: 'bg-cyan-500 text-white',
      paid_pending_shipment: 'bg-amber-600 text-white animate-pulse',
      processing: 'bg-blue-500 text-white',
      shipped: 'bg-purple-500 text-white',
      delivered: 'bg-green-500 text-white',
      cancelled: 'bg-red-500 text-white',
    };
    
    const labels: Record<string, string> = {
      paid_pending_shipment: 'Paid - Pending Shipment',
    };
    
    return (
      <Badge className={variants[status.toLowerCase()] || 'bg-gray-500 text-white'}>
        {labels[status.toLowerCase()] || status}
      </Badge>
    );
  };

  const getPaymentStatusBadge = (status: string, paymentMethod: string) => {
    const isCOD = paymentMethod === 'full_cod';
    
    if (status === 'paid') {
      return <Badge className="bg-green-500 text-white">Paid</Badge>;
    } else if (status === 'pending' && isCOD) {
      return <Badge className="bg-orange-500 text-white">COD - Pending Collection</Badge>;
    } else if (status === 'pending') {
      return <Badge className="bg-yellow-500 text-white">Pending</Badge>;
    }
    return <Badge className="bg-gray-500 text-white">{status}</Badge>;
  };

  const formatCurrency = (amount: number, currency: string = 'INR') => {
    return currency === 'USD' 
      ? `$${amount.toFixed(2)}`
      : `₹${amount.toLocaleString('en-IN')}`;
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleString('en-IN', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Package className="h-5 w-5" />
            Orders Management
          </CardTitle>
        </CardHeader>
        <CardContent>
          {/* Filters */}
          <div className="flex flex-col md:flex-row gap-4 mb-6">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search by order number, email, or name..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-[180px]">
                <SelectValue placeholder="Order Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="pending">Pending</SelectItem>
                <SelectItem value="confirmed">Confirmed</SelectItem>
                <SelectItem value="paid_pending_shipment">Paid - Pending Shipment</SelectItem>
                <SelectItem value="processing">Processing</SelectItem>
                <SelectItem value="shipped">Shipped</SelectItem>
                <SelectItem value="delivered">Delivered</SelectItem>
                <SelectItem value="cancelled">Cancelled</SelectItem>
              </SelectContent>
            </Select>
            <Select value={paymentFilter} onValueChange={setPaymentFilter}>
              <SelectTrigger className="w-[180px]">
                <SelectValue placeholder="Payment Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Payments</SelectItem>
                <SelectItem value="paid">Paid</SelectItem>
                <SelectItem value="pending">Pending</SelectItem>
              </SelectContent>
            </Select>
            <Select value={awbFilter} onValueChange={setAwbFilter}>
              <SelectTrigger className="w-[180px]">
                <SelectValue placeholder="AWB Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Orders</SelectItem>
                <SelectItem value="pending_awb">Pending AWB</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Orders Table */}
          {isLoading ? (
            <div className="text-center py-8 text-muted-foreground">Loading orders...</div>
          ) : filteredOrders.length === 0 ? (
            <div className="text-center py-8">
              <Package className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
              <p className="text-muted-foreground">No orders found</p>
            </div>
          ) : (
            <div className="rounded-md border overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Order #</TableHead>
                    <TableHead>Date</TableHead>
                    <TableHead>Product Image</TableHead>
                    <TableHead>SKU</TableHead>
                    <TableHead>Title</TableHead>
                    <TableHead>Customer</TableHead>
                    <TableHead>Shipment</TableHead>
                    <TableHead>Payment Method</TableHead>
                    <TableHead>Amount</TableHead>
                    <TableHead>Payment Status</TableHead>
                    <TableHead>Order Status</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredOrders.map((order) => {
                    const isCOD = order.payment_method === 'full_cod';
                    const isAdvanceCOD = order.payment_method === 'advance_cod';
                    const canMarkCollected = isCOD && order.payment_status === 'pending';
                    const hasShipment = order.shipment_tracking && order.shipment_tracking.length > 0;
                    const shipment = hasShipment ? order.shipment_tracking[0] : null;
                    const needsManualShipment = order.status === 'paid_pending_shipment' && !hasShipment;
                    
                    const orderItems = order.order_items || [];
                    const hasMultipleItems = orderItems.length > 1;
                    const isExpanded = expandedOrderId === order.id;
                    const firstProduct = orderItems[0]?.products;
                    const firstProductImage = firstProduct?.product_images?.find(img => img.is_primary)?.image_url || 
                                            firstProduct?.product_images?.[0]?.image_url;

                    return (
                      <React.Fragment key={order.id}>
                        <TableRow 
                          className="cursor-pointer hover:bg-muted/50"
                          onClick={() => setExpandedOrderId(isExpanded ? null : order.id)}
                        >
                          <TableCell className="font-medium">{order.order_number}</TableCell>
                          <TableCell className="text-sm">{formatDate(order.created_at)}</TableCell>
                          <TableCell>
                            <div className="flex items-center gap-2">
                              {firstProductImage ? (
                                <img
                                  src={firstProductImage}
                                  alt={firstProduct?.name || 'Product'}
                                  className="w-10 h-10 object-cover rounded border border-border"
                                />
                              ) : (
                                <div className="w-10 h-10 bg-muted rounded border border-border flex items-center justify-center">
                                  <Package className="h-5 w-5 text-muted-foreground" />
                                </div>
                              )}
                              {hasMultipleItems && (
                                <Badge variant="secondary" className="text-xs">
                                  {orderItems.length} items
                                </Badge>
                              )}
                            </div>
                          </TableCell>
                          <TableCell className="text-sm font-mono">
                            {firstProduct?.sku || 'N/A'}
                            {hasMultipleItems && <span className="text-muted-foreground ml-1">+ more</span>}
                          </TableCell>
                          <TableCell className="text-sm max-w-[200px] truncate">
                            {firstProduct?.name || 'N/A'}
                            {hasMultipleItems && (
                              <span className="text-xs text-muted-foreground ml-1">
                                +{orderItems.length - 1} more
                              </span>
                            )}
                          </TableCell>
                        <TableCell>
                          <div className="text-sm">
                            <div className="font-medium">{order.profiles?.full_name || 'N/A'}</div>
                            <div className="text-muted-foreground text-xs">
                              {order.profiles?.email || 'N/A'}
                            </div>
                          </div>
                        </TableCell>
                        <TableCell>
                          {hasShipment ? (
                            <div className="text-sm space-y-1">
                              <div className="font-mono text-xs">{shipment.awb_number}</div>
                              <Badge variant="outline" className="text-xs capitalize">
                                {shipment.current_status.replace(/_/g, ' ')}
                              </Badge>
                            </div>
                          ) : (
                            <span className="text-xs text-muted-foreground">No shipment</span>
                          )}
                        </TableCell>
                        <TableCell>
                          {isCOD && (
                            <Badge variant="outline" className="gap-1">
                              <Truck className="h-3 w-3" />
                              Full COD
                            </Badge>
                          )}
                          {isAdvanceCOD && (
                            <Badge variant="outline" className="gap-1">
                              <DollarSign className="h-3 w-3" />
                              Advance + COD
                            </Badge>
                          )}
                          {!isCOD && !isAdvanceCOD && (
                            <Badge variant="outline" className="gap-1">
                              <DollarSign className="h-3 w-3" />
                              Online
                            </Badge>
                          )}
                        </TableCell>
                        <TableCell>
                          <div className="text-sm">
                            <div className="font-semibold">
                              {formatCurrency(order.total, order.currency)}
                            </div>
                            {isAdvanceCOD && (
                              <div className="text-xs text-muted-foreground space-y-1">
                                <div className="flex items-center gap-1">
                                  <span className="text-green-600">✓</span>
                                  <span>Paid: {formatCurrency(order.advance_amount, order.currency)} (Charge)</span>
                                </div>
                                <div className="flex items-center gap-1">
                                  <span className="text-orange-600">⏳</span>
                                  <span>Due: {formatCurrency(order.cod_amount, order.currency)} (Product)</span>
                                </div>
                              </div>
                            )}
                          </div>
                        </TableCell>
                        <TableCell>
                          {getPaymentStatusBadge(order.payment_status, order.payment_method)}
                        </TableCell>
                        <TableCell>{getStatusBadge(order.status)}</TableCell>
                          <TableCell>
                           <div className="flex gap-2 flex-wrap" onClick={(e) => e.stopPropagation()}>
                             <Button
                               size="sm"
                               variant="outline"
                               onClick={() => handleDownloadInvoice(order)}
                               className="gap-1"
                             >
                               <Download className="h-3 w-3" />
                               Invoice
                             </Button>
                             
                             {order.payment_status === 'pending' && !isCOD && (
                               <Button
                                 size="sm"
                                 variant="default"
                                 onClick={() => handleVerifyPayment(order)}
                                 disabled={verifyingPayment === order.id}
                                 className="gap-1 bg-green-600 hover:bg-green-700"
                               >
                                 <Shield className="h-3 w-3" />
                                 {verifyingPayment === order.id ? 'Verifying...' : 'Verify Payment'}
                               </Button>
                             )}

                             {hasShipment ? (
                               <Button
                                 size="sm"
                                 variant="outline"
                                 onClick={() => handleViewTracking(order)}
                                 className="gap-1"
                               >
                                 <Truck className="h-3 w-3" />
                                 Track
                               </Button>
                             ) : needsManualShipment ? (
                               <Button
                                 size="sm"
                                 variant="default"
                                 onClick={() => handleCreateShipment(order)}
                                 disabled={isCreatingShipment === order.id}
                                 className="gap-1 bg-amber-600 hover:bg-amber-700"
                               >
                                 <Package className="h-3 w-3" />
                                 {isCreatingShipment === order.id ? 'Creating...' : 'Create Shipment Now'}
                               </Button>
                             ) : (
                               <Button
                                 size="sm"
                                 variant="outline"
                                 onClick={() => handleCreateShipment(order)}
                                 disabled={isCreatingShipment === order.id}
                                 className="gap-1"
                               >
                                 <Package className="h-3 w-3" />
                                 {isCreatingShipment === order.id ? 'Creating...' : 'Create Shipment'}
                               </Button>
                             )}
                             {canMarkCollected && (
                               <Button
                                 size="sm"
                                 onClick={() => handleMarkAsCollected(order)}
                                 className="gap-1"
                               >
                                 <CheckCircle className="h-3 w-3" />
                                 Mark Collected
                               </Button>
                             )}
                           </div>
                         </TableCell>
                       </TableRow>

                       {/* Expandable Product Details Row */}
                       {isExpanded && (
                         <TableRow>
                           <TableCell colSpan={12} className="p-0 bg-muted/30">
                             <div className="p-4">
                               <h4 className="font-semibold mb-3 text-sm">Order Items</h4>
                               <div className="rounded-md border bg-background">
                                 <Table>
                                   <TableHeader>
                                     <TableRow>
                                       <TableHead className="w-[80px]">Image</TableHead>
                                       <TableHead>Product Name</TableHead>
                                       <TableHead className="w-[120px]">SKU</TableHead>
                                       <TableHead className="w-[100px] text-right">Price</TableHead>
                                       <TableHead className="w-[80px] text-center">Qty</TableHead>
                                       <TableHead className="w-[120px] text-right">Total</TableHead>
                                     </TableRow>
                                   </TableHeader>
                                   <TableBody>
                                     {orderItems.map((item) => {
                                       const product = item.products;
                                       const productImage = product?.product_images?.find(img => img.is_primary)?.image_url || 
                                                          product?.product_images?.[0]?.image_url;
                                       const itemPrice = order.currency === 'INR' ? item.price || product?.price || 0 : (item.price || product?.price || 0);
                                       const itemTotal = itemPrice * item.quantity;

                                       return (
                                         <TableRow key={item.id}>
                                           <TableCell>
                                             {productImage ? (
                                               <img
                                                 src={productImage}
                                                 alt={product?.name || 'Product'}
                                                 className="w-16 h-16 object-cover rounded border"
                                               />
                                             ) : (
                                               <div className="w-16 h-16 bg-muted rounded flex items-center justify-center border">
                                                 <Package className="h-8 w-8 text-muted-foreground" />
                                               </div>
                                             )}
                                           </TableCell>
                                           <TableCell>
                                             <div className="font-medium">{product?.name || 'Unknown Product'}</div>
                                           </TableCell>
                                           <TableCell className="font-mono text-sm">
                                             {product?.sku || 'N/A'}
                                           </TableCell>
                                           <TableCell className="text-right">
                                             {formatCurrency(itemPrice, order.currency)}
                                           </TableCell>
                                           <TableCell className="text-center">
                                             <Badge variant="secondary">{item.quantity}</Badge>
                                           </TableCell>
                                           <TableCell className="text-right font-semibold">
                                             {formatCurrency(itemTotal, order.currency)}
                                           </TableCell>
                                         </TableRow>
                                       );
                                     })}
                                   </TableBody>
                                 </Table>
                                </div>

                                 {/* Shipping Address Section */}
                                 <div className="mt-6 border rounded-lg p-4 bg-background">
                                   <h4 className="font-semibold mb-3 flex items-center gap-2">
                                     <Truck className="h-4 w-4" />
                                     Shipping Address
                                   </h4>
                                   {order.addresses ? (
                                     <div className="text-sm space-y-1">
                                       <div className="font-medium">{order.addresses.full_name}</div>
                                       <div className="text-muted-foreground">{order.addresses.address_line1}</div>
                                       {order.addresses.address_line2 && (
                                         <div className="text-muted-foreground">{order.addresses.address_line2}</div>
                                       )}
                                       <div className="text-muted-foreground">
                                         {order.addresses.city}, {order.addresses.state} - {order.addresses.postal_code}
                                       </div>
                                       <div className="text-muted-foreground">{order.addresses.country}</div>
                                       {order.addresses.phone && (
                                         <div className="text-muted-foreground font-medium mt-2">
                                           Phone: {order.addresses.phone}
                                         </div>
                                       )}
                                       {/* Copy to Clipboard Button */}
                                       <Button
                                         size="sm"
                                         variant="outline"
                                         className="mt-3"
                                         onClick={() => {
                                           const addressText = `${order.addresses.full_name}\n${order.addresses.address_line1}\n${order.addresses.address_line2 || ''}\n${order.addresses.city}, ${order.addresses.state} - ${order.addresses.postal_code}\n${order.addresses.country}\nPhone: ${order.addresses.phone}`;
                                           navigator.clipboard.writeText(addressText);
                                           toast.success('Address copied to clipboard!');
                                         }}
                                       >
                                         Copy Address
                                       </Button>
                                     </div>
                                   ) : (
                                     <div className="text-sm text-muted-foreground">No shipping address found</div>
                                   )}
                                 </div>

                                  {/* Manual Tracking Update Section */}
                                 {order.payment_status === 'paid' && (
                                   <div className="mt-6 border rounded-lg p-4 bg-muted/50">
                                     <h4 className="font-semibold mb-4">Manual Tracking Update</h4>
                                     
                                     {order.shipment_tracking?.[0]?.awb_number && (
                                       <div className="text-sm p-3 bg-background rounded border mb-4">
                                         <div className="font-medium">Current AWB Number:</div>
                                         <div className="text-muted-foreground font-mono">
                                           {order.shipment_tracking[0].awb_number}
                                         </div>
                                       </div>
                                     )}
                                     
                                     <div className="space-y-4">
                                       <div>
                                         <Label>Tracking Status</Label>
                                         <Input 
                                           placeholder="e.g., Ready to Shipment, Out for Delivery"
                                           value={manualStatus}
                                           onChange={(e) => setManualStatus(e.target.value)}
                                         />
                                       </div>
                                       
                                       <div>
                                         <Label>Tracking Link</Label>
                                         <Input 
                                           placeholder="https://velocity.com/track/..."
                                           value={manualTrackingUrl}
                                           onChange={(e) => setManualTrackingUrl(e.target.value)}
                                         />
                                       </div>

                                       <div>
                                         <Label>AWB Number (for Automatic Tracking)</Label>
                                         <Input 
                                           placeholder="e.g., VEL123456789"
                                           value={manualAwbNumber}
                                           onChange={(e) => setManualAwbNumber(e.target.value)}
                                         />
                                         <p className="text-xs text-muted-foreground mt-1">
                                           Enter AWB to enable automatic tracking via Velocity API
                                         </p>
                                       </div>

                                       {(order.manual_tracking_status || order.manual_tracking_url) && (
                                         <div className="text-sm space-y-1 p-3 bg-background rounded border">
                                           <div className="font-medium">Current Manual Tracking:</div>
                                           {order.manual_tracking_status && (
                                             <div className="text-muted-foreground">Status: {order.manual_tracking_status}</div>
                                           )}
                                           {order.manual_tracking_url && (
                                             <div className="text-muted-foreground">URL: {order.manual_tracking_url}</div>
                                           )}
                                         </div>
                                       )}
                                       
                                       <Button 
                                         onClick={() => handleSaveManualTracking(order.id)}
                                         disabled={!manualStatus && !manualTrackingUrl && !manualAwbNumber}
                                       >
                                         Save Manual Tracking
                                       </Button>
                                     </div>
                                   </div>
                                 )}
                              </div>
                            </TableCell>
                          </TableRow>
                        )}
                     </React.Fragment>
                   );
                 })}
               </TableBody>
             </Table>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Mark as Collected Confirmation Dialog */}
      <AlertDialog open={isCollectedDialogOpen} onOpenChange={setIsCollectedDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Mark Cash as Collected?</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to mark order <strong>#{selectedOrder?.order_number}</strong> as collected?
              <br /><br />
              <strong>Amount to collect:</strong> {selectedOrder && formatCurrency(selectedOrder.total, selectedOrder.currency)}
              <br /><br />
              This will update the payment status to "Paid" and add a note with the collection timestamp.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={confirmMarkAsCollected}>
              Confirm Collection
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Tracking Details Dialog */}
      <Dialog open={isTrackingDialogOpen} onOpenChange={setIsTrackingDialogOpen}>
        <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center justify-between">
              <span>Shipment Tracking</span>
              <Button
                size="sm"
                variant="outline"
                onClick={handleRefreshTracking}
                className="gap-2"
              >
                <RefreshCw className="h-3 w-3" />
                Refresh
              </Button>
            </DialogTitle>
            <DialogDescription>
              Order #{selectedOrder?.order_number} • AWB: {selectedOrder?.shipment_tracking?.[0]?.awb_number}
            </DialogDescription>
          </DialogHeader>
          {selectedOrder?.shipment_tracking?.[0] && (
            <div className="space-y-6">
              {selectedOrder.shipment_tracking[0].tracking_url && (
                <a
                  href={selectedOrder.shipment_tracking[0].tracking_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2 text-sm text-primary hover:underline"
                >
                  View on Velocity website
                  <ExternalLink className="w-4 h-4" />
                </a>
              )}
              <ShipmentTimeline
                events={selectedOrder.shipment_tracking[0].tracking_events || []}
                currentStatus={selectedOrder.shipment_tracking[0].current_status}
              />
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default AdminOrders;
