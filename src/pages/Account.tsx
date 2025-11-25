import React, { useState, useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { User, Package, Heart, MapPin, Settings, LogOut, Edit, Trash2, Plus, Download, ExternalLink } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import { useAddresses, type Address } from "@/hooks/useAddresses";
import { AddressDialog } from "@/components/AddressDialog";
import { DeleteAddressDialog } from "@/components/DeleteAddressDialog";
import { useWishlist } from "@/hooks/useWishlist";
import { useCart } from "@/hooks/useCart";
import { useCartSidebar } from "@/contexts/CartSidebarContext";
import { useOrders } from "@/hooks/useOrders";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import TrackingDialog from "@/components/TrackingDialog";
import { generateInvoicePDF } from "@/utils/generateInvoice";

const Account = () => {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const { user: authUser, signOut, profile, updateProfile, loading } = useAuth();
  const { addresses, isLoading, addAddress, updateAddress, deleteAddress, setDefaultAddress } = useAddresses();
  const { data: wishlistItems = [], removeFromWishlist, isLoading: wishlistLoading } = useWishlist();
  const { data: orders = [], isLoading: ordersLoading } = useOrders();
  const { addToCart } = useCart();
  const { openCart } = useCartSidebar();
  const [addressDialogOpen, setAddressDialogOpen] = useState(false);
  const [editingAddress, setEditingAddress] = useState<Address | undefined>();
  const [dialogMode, setDialogMode] = useState<"add" | "edit">("add");
  const [isSaving, setIsSaving] = useState(false);
  const [trackingDialogOpen, setTrackingDialogOpen] = useState(false);
  const [selectedTracking, setSelectedTracking] = useState<any>(null);
  const [selectedOrder, setSelectedOrder] = useState<any>(null);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [addressToDelete, setAddressToDelete] = useState<Address | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const activeTab = searchParams.get("tab") || "orders";
  const orderId = searchParams.get("orderId");

  const [userData, setUserData] = useState({
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
  });

  useEffect(() => {
    if (!loading && !authUser) {
      navigate("/login");
    }
  }, [authUser, loading, navigate]);

  useEffect(() => {
    if (profile) {
      const nameParts = profile.full_name?.split(" ") || [];
      setUserData({
        firstName: nameParts[0] || "",
        lastName: nameParts.slice(1).join(" ") || "",
        email: profile.email || "",
        phone: profile.phone || "",
      });
    }
  }, [profile]);

  const handleTabChange = (tab: string) => {
    setSearchParams({ tab });
  };

  const handleLogout = async () => {
    try {
      await signOut();
      navigate("/");
      toast.success("Logged out successfully");
    } catch (error) {
      console.error("Error logging out:", error);
      toast.error("Failed to log out");
    }
  };

  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);

    try {
      const fullName = `${userData.firstName} ${userData.lastName}`.trim();
      await updateProfile({
        full_name: fullName,
        phone: userData.phone,
      });
      toast.success("Profile updated successfully");
    } catch (error) {
      console.error("Error updating profile:", error);
      toast.error("Failed to update profile");
    } finally {
      setIsSaving(false);
    }
  };

  const handleAddToCartFromWishlist = async (productId: string, productName: string) => {
    try {
      await addToCart(productId, 1);
      toast.success(`${productName} added to cart!`);
      openCart();
    } catch (error) {
      console.error("Error adding to cart:", error);
      toast.error("Failed to add to cart");
    }
  };

  const handleRemoveFromWishlist = async (productId: string, productName: string) => {
    try {
      await removeFromWishlist.mutateAsync(productId);
      toast.success(`${productName} removed from wishlist`);
    } catch (error) {
      console.error("Error removing from wishlist:", error);
      toast.error("Failed to remove from wishlist");
    }
  };

  const handleAddAddress = () => {
    setDialogMode("add");
    setEditingAddress(undefined);
    setAddressDialogOpen(true);
  };

  const handleEditAddress = (address: Address) => {
    setDialogMode("edit");
    setEditingAddress(address);
    setAddressDialogOpen(true);
  };

  const handleDeleteAddress = (address: Address) => {
    setAddressToDelete(address);
    setDeleteDialogOpen(true);
  };

  const handleConfirmDelete = async () => {
    if (!addressToDelete) return;
    
    setIsDeleting(true);
    try {
      await deleteAddress(addressToDelete.id);
      setDeleteDialogOpen(false);
      setAddressToDelete(null);
    } finally {
      setIsDeleting(false);
    }
  };

  const handleSaveAddress = async (addressData: Partial<Address>) => {
    if (dialogMode === "add") {
      await addAddress(addressData as any);
    } else if (editingAddress) {
      await updateAddress(editingAddress.id, addressData);
    }
  };

  const handleTrackOrder = async (order: any) => {
    const shipment = order.shipment_tracking?.[0];
    if (!shipment?.awb_number) {
      toast.error("No tracking information available");
      return;
    }

    setSelectedOrder(order);
    setIsRefreshing(true);

    try {
      const { data, error } = await supabase.functions.invoke("velocity-track-shipment", {
        body: { awbs: [shipment.awb_number] },
      });

      if (error) throw error;

      if (data.success && data.tracking) {
        setSelectedTracking(data.tracking);
        setTrackingDialogOpen(true);
      } else {
        toast.error("Failed to fetch tracking information");
      }
    } catch (error) {
      console.error("Error tracking order:", error);
      toast.error("Failed to track order");
    } finally {
      setIsRefreshing(false);
    }
  };

  const handleRefreshTracking = async () => {
    if (!selectedOrder) return;

    const shipment = selectedOrder.shipment_tracking?.[0];
    if (!shipment?.awb_number) return;

    setIsRefreshing(true);

    try {
      const { data, error } = await supabase.functions.invoke("velocity-track-shipment", {
        body: { awbs: [shipment.awb_number] },
      });

      if (error) throw error;

      if (data.success && data.tracking) {
        setSelectedTracking(data.tracking);
        toast.success("Tracking updated");
      }
    } catch (error) {
      console.error("Error refreshing tracking:", error);
      toast.error("Failed to refresh tracking");
    } finally {
      setIsRefreshing(false);
    }
  };

  const getOrderStatusLabel = (order: any) => {
    // Check for failed payment FIRST
    if (order.payment_status === 'failed') {
      return "Payment Failed";
    }
    // Check advance_amount to detect partial payments
    if ((order.advance_amount && order.advance_amount > 0) || order.payment_method === "advance_cod") {
      return "Partial Payment - Order Confirmed";
    } else if (order.payment_method === "online" || order.payment_status === "paid") {
      return "Paid - Order Confirmed";
    }
    // Fallback for old orders
    return "Order Confirmed";
  };

  const getOrderStatusColor = (order: any) => {
    // Check for failed payment FIRST
    if (order.payment_status === 'failed') {
      return "bg-destructive";
    }
    // Check advance_amount to detect partial payments
    if ((order.advance_amount && order.advance_amount > 0) || order.payment_method === "advance_cod") {
      return "bg-amber-500";
    } else if (order.payment_method === "online" || order.payment_status === "paid") {
      return "bg-green-500";
    }
    return "bg-cyan-500";
  };

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 pt-28 pb-8">
        <div className="flex flex-col lg:flex-row gap-8">
          {/* Sidebar */}
          <div className="lg:w-64">
            <Card>
              <CardHeader>
                <div className="flex items-center space-x-3">
                  <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center">
                    <User className="w-6 h-6 text-primary" />
                  </div>
                  <div>
                    <h3 className="font-semibold">
                      {userData.firstName} {userData.lastName}
                    </h3>
                    <p className="text-sm text-muted-foreground">{userData.email}</p>
                  </div>
                </div>
              </CardHeader>
            </Card>

            <div className="mt-4 space-y-2">
              {[
                { id: "orders", label: "My Orders", icon: Package },
                { id: "wishlist", label: "Wishlist", icon: Heart },
                { id: "addresses", label: "Addresses", icon: MapPin },
                { id: "profile", label: "Profile Settings", icon: Settings },
              ].map((item) => (
                <button
                  key={item.id}
                  onClick={() => handleTabChange(item.id)}
                  className={`flex items-center space-x-3 px-4 py-3 rounded-lg hover:bg-muted transition-colors w-full text-left ${
                    activeTab === item.id ? "bg-muted text-primary font-medium border-l-2 border-primary" : ""
                  }`}
                >
                  <item.icon
                    className={`w-5 h-5 ${activeTab === item.id ? "text-primary" : "text-muted-foreground"}`}
                  />
                  <span>{item.label}</span>
                </button>
              ))}
              <Separator className="my-2" />
              <button
                onClick={handleLogout}
                className="flex items-center space-x-3 px-4 py-3 rounded-lg hover:bg-muted transition-colors text-destructive w-full text-left"
              >
                <LogOut className="w-5 h-5" />
                <span>Logout</span>
              </button>
            </div>
          </div>

          {/* Main Content */}
          <div className="flex-1">
            <Tabs value={activeTab} onValueChange={handleTabChange} className="w-full">
              <TabsList className="grid w-full grid-cols-4">
                <TabsTrigger value="orders">Orders</TabsTrigger>
                <TabsTrigger value="wishlist">Wishlist</TabsTrigger>
                <TabsTrigger value="addresses">Addresses</TabsTrigger>
                <TabsTrigger value="profile">Profile</TabsTrigger>
              </TabsList>

              <TabsContent value="orders" className="mt-6">
                <Card>
                  <CardHeader>
                    {orderId && (
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => setSearchParams({ tab: "orders" })}
                        className="mb-2"
                      >
                        ← Back to Orders
                      </Button>
                    )}
                    <CardTitle>{orderId ? "Order Details" : "My Orders"}</CardTitle>
                  </CardHeader>
                  <CardContent>
                    {ordersLoading ? (
                      <div className="text-center py-8 text-muted-foreground">Loading orders...</div>
                    ) : orders.length === 0 ? (
                      <div className="text-center py-8">
                        <Package className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                        <p className="text-muted-foreground mb-4">No orders yet</p>
                        <Button onClick={() => navigate("/mens-watches")}>Start Shopping</Button>
                      </div>
                    ) : orderId ? (
                      // Show detailed view for specific order
                      (() => {
                        const order = orders.find((o) => o.id === orderId);
                        if (!order) {
                          return (
                            <div className="text-center py-8">
                              <p className="text-muted-foreground">Order not found</p>
                              <Button onClick={() => setSearchParams({ tab: "orders" })} className="mt-4">
                                Back to Orders
                              </Button>
                            </div>
                          );
                        }

                        const orderDate = new Date(order.created_at).toLocaleDateString("en-IN", {
                          year: "numeric",
                          month: "long",
                          day: "numeric",
                          hour: "2-digit",
                          minute: "2-digit",
                        });

                        return (
                          <div className="space-y-6">
                            {/* Order Summary */}
                            <div className="border border-border rounded-lg p-6">
                              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div>
                                  <h3 className="text-sm font-medium text-muted-foreground mb-1">Order Number</h3>
                                  <p className="font-semibold text-lg">{order.order_number}</p>
                                </div>
                                <div>
                                  <h3 className="text-sm font-medium text-muted-foreground mb-1">Order Date</h3>
                                  <p className="font-semibold">{orderDate}</p>
                                </div>
                                <div>
                                  <h3 className="text-sm font-medium text-muted-foreground mb-1">Order Status</h3>
                                  <Badge className={`${getOrderStatusColor(order)} text-white`}>
                                    {getOrderStatusLabel(order)}
                                  </Badge>
                                 </div>
                                 <div>
                                   <Button
                                     onClick={() => generateInvoicePDF(order)}
                                     variant="outline"
                                     className="flex items-center gap-2"
                                   >
                                     <Download className="w-4 h-4" />
                                     Download Invoice
                                   </Button>
                                 </div>
                              </div>
                            </div>

                            {/* Order Items */}
                            <div className="border border-border rounded-lg p-6">
                              <h3 className="font-semibold text-lg mb-4">Order Items</h3>
                              <div className="space-y-4">
                                {order.order_items?.map((item) => {
                                  const product = item.product;
                                  if (!product) return null;

                                  const primaryImage =
                                    product.images?.find((img: any) => img.is_primary)?.image_url ||
                                    product.images?.[0]?.image_url ||
                                    "/placeholder.svg";

                                  return (
                                    <div
                                      key={item.id}
                                      className="flex flex-col sm:flex-row sm:items-center gap-4 pb-4 border-b last:border-b-0"
                                    >
                                      <div className="w-24 h-24 sm:w-20 sm:h-20 bg-neutral-50 rounded-lg overflow-hidden flex-shrink-0">
                                        <img
                                          src={primaryImage}
                                          alt={product.name}
                                          className="w-full h-full object-cover"
                                        />
                                      </div>
                                      <div className="flex-1 min-w-0">
                                        <h4 className="font-medium text-base mb-1">{product.name}</h4>
                                        <p className="text-sm text-muted-foreground mb-1">
                                          Brand: {product.brand?.name || "N/A"}
                                        </p>
                                        <p className="text-sm text-muted-foreground">Quantity: {item.quantity}</p>
                                      </div>
                                      <div className="sm:text-right">
                                        <p className="font-semibold text-lg">
                                          ₹{item.price?.toLocaleString("en-IN") || "0"}
                                        </p>
                                        <p className="text-sm text-muted-foreground">
                                          Total: ₹{((item.price || 0) * item.quantity).toLocaleString("en-IN")}
                                        </p>
                                      </div>
                                    </div>
                                  );
                                })}
                              </div>
                            </div>

                            {/* Pricing Details */}
                            <div className="border border-border rounded-lg p-6">
                              <h3 className="font-semibold text-lg mb-4">Pricing Details</h3>
                              <div className="space-y-2">
                                <div className="flex justify-between">
                                  <span className="text-muted-foreground">Subtotal</span>
                                  <span>₹{order.subtotal?.toLocaleString("en-IN") || "0"}</span>
                                </div>
                                
                                {/* Show Shipping for all orders */}
                                {order.shipping_cost !== undefined && order.shipping_cost > 0 && (
                                  <div className="flex justify-between">
                                    <span className="text-muted-foreground">Shipping</span>
                                    <span>₹{order.shipping_cost.toLocaleString("en-IN")}</span>
                                  </div>
                                )}
                                
                                {order.discount_amount && order.discount_amount > 0 && (
                                  <div className="flex justify-between text-green-600">
                                    <span>Discount</span>
                                    <span>-₹{order.discount_amount.toLocaleString("en-IN")}</span>
                                  </div>
                                )}
                                
                                <Separator className="my-2" />
                                <div className="flex justify-between font-semibold text-lg">
                                  <span>Total</span>
                                  <span>₹{order.total?.toLocaleString("en-IN") || "0"}</span>
                                </div>

                                {/* Payment Breakdown - Only show for partial payment orders AND successful payments */}
                                {order.cod_amount &&
                                  order.cod_amount > 0 &&
                                  order.advance_amount &&
                                  order.advance_amount > 0 &&
                                  order.payment_status !== 'failed' && (
                                    <>
                                      <Separator className="my-4" />
                                      <div className="space-y-3 pt-2">
                                        <h4 className="font-semibold text-sm">💳 Payment Breakdown</h4>
                                        <div className="flex justify-between items-center bg-green-50 dark:bg-green-950/20 p-3 rounded-md">
                                          <div className="flex items-center gap-2">
                                            <span className="text-green-600 dark:text-green-400">✓</span>
                                            <div>
                                              <span className="font-medium">Paid Online</span>
                                              <p className="text-xs text-muted-foreground">Advance Payment</p>
                                            </div>
                                          </div>
                                          <span className="font-semibold text-green-600 dark:text-green-400">
                                            ₹{order.advance_amount.toLocaleString("en-IN")}
                                          </span>
                                        </div>
                                        <div className="flex justify-between items-center bg-orange-50 dark:bg-orange-950/20 p-3 rounded-md">
                                          <div className="flex items-center gap-2">
                                            <span className="text-orange-600 dark:text-orange-400">⏳</span>
                                            <div>
                                              <span className="font-medium">Pay on Delivery</span>
                                              <p className="text-xs text-muted-foreground">Remaining Amount</p>
                                            </div>
                                          </div>
                                          <span className="font-semibold text-orange-600 dark:text-orange-400">
                                            ₹{order.cod_amount.toLocaleString("en-IN")}
                                          </span>
                                        </div>
                                      </div>
                                    </>
                                  )}
                              </div>
                            </div>

                            {/* Shipping Address */}
                            <div className="border border-border rounded-lg p-6">
                              <h3 className="font-semibold text-lg mb-4">Shipping Address</h3>
                              <div className="text-sm">
                                <p className="font-medium">{order.shipping_address?.full_name}</p>
                                <p className="text-muted-foreground">
                                  {order.shipping_address?.address_line1}
                                  {order.shipping_address?.address_line2 && `, ${order.shipping_address.address_line2}`}
                                </p>
                                <p className="text-muted-foreground">
                                  {order.shipping_address?.city}, {order.shipping_address?.state} -{" "}
                                  {order.shipping_address?.postal_code}
                                </p>
                                <p className="text-muted-foreground">Phone: {order.shipping_address?.phone}</p>
                              </div>
                            </div>

                            {/* Action Buttons */}
                            <div className="flex space-x-3">
                              {order.manual_tracking_url && (
                                <Button 
                                  onClick={() => window.open(order.manual_tracking_url, '_blank')}
                                  className="flex items-center gap-2"
                                >
                                  <ExternalLink className="w-4 h-4" />
                                  View Tracking
                                </Button>
                              )}
                              {order.shipment_tracking?.[0]?.awb_number && !order.manual_tracking_url && (
                                <Button onClick={() => handleTrackOrder(order)} disabled={isRefreshing}>
                                  Track Order
                                </Button>
                              )}
                              {(order.status.toLowerCase() === "delivered" ||
                                order.status.toLowerCase() === "completed") && (
                                <Button variant="outline">Write Review</Button>
                              )}
                            </div>
                          </div>
                        );
                      })()
                    ) : (
                      // Show list of all orders
                      <div className="space-y-6">
                        {orders.map((order) => {
                          const orderDate = new Date(order.created_at).toLocaleDateString("en-IN", {
                            year: "numeric",
                            month: "short",
                            day: "numeric",
                          });

                          return (
                            <div key={order.id} className="border border-border rounded-lg p-4">
                              <div className="flex justify-between items-start mb-4">
                                <div>
                                  <h3 className="font-semibold">Order #{order.order_number}</h3>
                                  <p className="text-sm text-muted-foreground">Placed on {orderDate}</p>
                                </div>
                                <div className="text-right">
                                  <Badge className={`${getOrderStatusColor(order)} text-white`}>
                                    {getOrderStatusLabel(order)}
                                  </Badge>
                                  <p className="text-sm font-semibold mt-1">
                                    ₹{order.total?.toLocaleString("en-IN") || "0"}
                                  </p>
                                </div>
                              </div>

                              <div className="space-y-3">
                                {order.order_items?.map((item) => {
                                  const product = item.product;
                                  if (!product) return null;

                                  const primaryImage =
                                    product.images?.find((img: any) => img.is_primary)?.image_url ||
                                    product.images?.[0]?.image_url ||
                                    "/placeholder.svg";

                                  return (
                                    <div key={item.id} className="flex items-center space-x-3">
                                      <div className="w-16 h-16 bg-neutral-50 rounded-lg overflow-hidden">
                                        <img
                                          src={primaryImage}
                                          alt={product.name}
                                          className="w-full h-full object-cover"
                                        />
                                      </div>
                                      <div className="flex-1">
                                        <h4 className="font-medium">{product.name}</h4>
                                        <p className="text-sm text-muted-foreground">
                                          Qty: {item.quantity} × ₹{item.price?.toLocaleString("en-IN") || "0"}
                                        </p>
                                      </div>
                                    </div>
                                  );
                                })}
                              </div>

                              <div className="flex flex-wrap gap-3 mt-4">
                                {order.manual_tracking_url && (
                                  <Button
                                    size="sm"
                                    variant="outline"
                                    onClick={() => window.open(order.manual_tracking_url, '_blank')}
                                    className="flex items-center gap-2"
                                  >
                                    <ExternalLink className="w-4 h-4" />
                                    View Tracking
                                  </Button>
                                )}
                                {order.shipment_tracking?.[0]?.awb_number && !order.manual_tracking_url && (
                                  <Button
                                    size="sm"
                                    variant="outline"
                                    onClick={() => handleTrackOrder(order)}
                                    disabled={isRefreshing}
                                  >
                                    Track Order
                                  </Button>
                                )}
                                <Button
                                  size="sm"
                                  variant="outline"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    navigate(`/account?tab=orders&orderId=${order.id}`);
                                  }}
                                >
                                  View Details
                                </Button>
                                <Button
                                  size="sm"
                                  variant="outline"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    generateInvoicePDF(order);
                                  }}
                                  className="flex items-center gap-2"
                                >
                                  <Download className="w-4 h-4" />
                                  Invoice
                                </Button>
                                {(order.status.toLowerCase() === "delivered" ||
                                  order.status.toLowerCase() === "completed") && (
                                  <Button size="sm" variant="outline">
                                    Write Review
                                  </Button>
                                )}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="wishlist" className="mt-6">
                <div className="relative bg-gradient-to-br from-background via-muted/30 to-muted/50 rounded-xl p-8 overflow-hidden">
                  {/* Subtle Texture Overlay */}
                  <div className="absolute inset-0 opacity-[0.03] pointer-events-none">
                    <svg width="100%" height="100%">
                      <pattern id="wishlist-texture" x="0" y="0" width="100" height="100" patternUnits="userSpaceOnUse">
                        <circle cx="25" cy="25" r="1" fill="currentColor" />
                        <circle cx="75" cy="75" r="1" fill="currentColor" />
                      </pattern>
                      <rect x="0" y="0" width="100%" height="100%" fill="url(#wishlist-texture)" />
                    </svg>
                  </div>

                  <div className="relative z-10">
                    <div className="flex items-center gap-3 mb-6">
                      <Heart className="w-8 h-8 text-[#ef4444] fill-[#ef4444]" />
                      <h2 className="text-3xl font-bold bg-gradient-to-br from-foreground via-foreground to-primary bg-clip-text text-transparent">
                        My Wishlist
                      </h2>
                    </div>

                    {wishlistLoading ? (
                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {[1, 2, 3].map((i) => (
                          <Card key={i} className="overflow-hidden">
                            <Skeleton className="aspect-square w-full" />
                            <CardContent className="p-6">
                              <Skeleton className="h-5 w-20 mb-2" />
                              <Skeleton className="h-6 w-full mb-3" />
                              <Skeleton className="h-6 w-3/4 mb-4" />
                              <Skeleton className="h-10 w-full" />
                            </CardContent>
                          </Card>
                        ))}
                      </div>
                    ) : wishlistItems.length === 0 ? (
                      <div className="text-center py-16 bg-card/80 backdrop-blur-sm rounded-xl border border-border/50">
                        <Heart className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
                        <p className="text-muted-foreground text-lg mb-6">Your wishlist is empty</p>
                        <Button onClick={() => navigate("/mens-watches")} className="bg-primary hover:bg-primary/90">
                          Browse Watches
                        </Button>
                      </div>
                    ) : (
                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {wishlistItems.map((item) => {
                          const product = item.product;
                          if (!product) return null;

                          const primaryImage =
                            product.images?.find((img: any) => img.is_primary)?.image_url ||
                            product.images?.[0]?.image_url ||
                            "/placeholder.svg";

                          const inventoryData = product.inventory?.[0];
                          const inStock = inventoryData && inventoryData.quantity > 0;

                          return (
                            <div
                              key={item.id}
                              className="group bg-card backdrop-blur-sm border-2 border-border shadow-[0_2px_15px_rgba(0,0,0,0.08)] rounded-xl overflow-hidden transition-all duration-500 hover:shadow-[0_8px_30px_rgb(0,0,0,0.15)] hover:border-primary/40 hover:-translate-y-2"
                            >
                              {/* Product Image */}
                              <div 
                                className="relative aspect-square overflow-hidden bg-gradient-to-br from-primary/5 to-primary/10 cursor-pointer"
                                onClick={() => navigate(`/product/${product.id}`)}
                              >
                                <img 
                                  src={primaryImage} 
                                  alt={product.name} 
                                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110" 
                                />
                                
                                {/* Heart Icon Overlay */}
                                <div className="absolute top-4 right-4 w-10 h-10 bg-card/90 backdrop-blur-sm rounded-full flex items-center justify-center shadow-lg border border-primary/20">
                                  <Heart className="w-5 h-5 text-[#ef4444] fill-[#ef4444]" />
                                </div>

                                {/* Stock Badge */}
                                <div className="absolute bottom-4 left-4">
                                  <Badge 
                                    variant={inStock ? "secondary" : "destructive"} 
                                    className={inStock ? "bg-primary/90 text-primary-foreground border-0" : ""}
                                  >
                                    {inStock ? "In Stock" : "Out of Stock"}
                                  </Badge>
                                </div>
                              </div>

                              {/* Product Details */}
                              <div className="p-6">
                                <Badge variant="outline" className="text-xs mb-2 border-primary/30 text-primary">
                                  {product.brand?.name || "Brand"}
                                </Badge>
                                
                                <h3 
                                  className="font-semibold text-lg mb-3 line-clamp-2 cursor-pointer hover:text-primary transition-colors"
                                  onClick={() => navigate(`/product/${product.id}`)}
                                >
                                  {product.name}
                                </h3>
                                
                                <p className="text-2xl font-bold text-primary mb-4">
                                  ₹{product.price?.toLocaleString("en-IN") || "0"}
                                </p>

                                {/* Action Buttons */}
                                <div className="flex gap-2">
                                  <Button
                                    className="flex-1 bg-primary hover:bg-primary/90"
                                    disabled={!inStock}
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      handleAddToCartFromWishlist(product.id, product.name);
                                    }}
                                  >
                                    Add to Cart
                                  </Button>
                                  <Button
                                    size="icon"
                                    variant="outline"
                                    className="hover:bg-destructive/10 hover:text-destructive hover:border-destructive/30"
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      handleRemoveFromWishlist(product.id, product.name);
                                    }}
                                  >
                                    <Trash2 className="w-4 h-4" />
                                  </Button>
                                </div>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                </div>
              </TabsContent>

              <TabsContent value="addresses" className="mt-6">
                <Card>
                  <CardHeader>
                    <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4">
                      <CardTitle>Saved Addresses</CardTitle>
                      <Button size="sm" onClick={handleAddAddress} className="w-full sm:w-auto">
                        <Plus className="w-4 h-4 mr-2" />
                        Add New Address
                      </Button>
                    </div>
                  </CardHeader>
                  <CardContent>
                    {isLoading ? (
                      <p className="text-center text-muted-foreground py-8">Loading addresses...</p>
                    ) : addresses.length === 0 ? (
                      <div className="text-center py-8">
                        <MapPin className="w-12 h-12 mx-auto text-muted-foreground mb-4" />
                        <p className="text-muted-foreground mb-4">No saved addresses yet</p>
                        <Button onClick={handleAddAddress}>Add Your First Address</Button>
                      </div>
                    ) : (
                      <div className="grid gap-4">
                        {addresses.map((address) => (
                          <div key={address.id} className="border border-border rounded-lg p-4">
                            <div className="flex justify-between items-start mb-2">
                              <div className="flex items-center space-x-2">
                                <Badge variant={address.is_default ? "default" : "secondary"}>
                                  {address.address_type}
                                </Badge>
                                {address.is_default && <Badge variant="outline">Default</Badge>}
                              </div>
                              <div className="flex space-x-2">
                                <Button size="sm" variant="ghost" onClick={() => handleEditAddress(address)}>
                                  <Edit className="w-4 h-4" />
                                </Button>
                                <Button
                                  size="sm"
                                  variant="ghost"
                                  className="text-destructive"
                                  onClick={() => handleDeleteAddress(address)}
                                >
                                  <Trash2 className="w-4 h-4" />
                                </Button>
                              </div>
                            </div>

                            <div className="text-sm">
                              <p className="font-medium">{address.full_name}</p>
                              <p className="text-muted-foreground">
                                {address.address_line1}
                                {address.address_line2 && `, ${address.address_line2}`}
                              </p>
                              <p className="text-muted-foreground">
                                {address.city}, {address.state} - {address.postal_code}
                              </p>
                              <p className="text-muted-foreground">{address.phone}</p>
                            </div>

                            {!address.is_default && (
                              <Button
                                size="sm"
                                variant="outline"
                                className="mt-3"
                                onClick={() => setDefaultAddress(address.id)}
                              >
                                Set as Default
                              </Button>
                            )}
                          </div>
                        ))}
                      </div>
                    )}
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="profile" className="mt-6">
                <Card>
                  <CardHeader>
                    <CardTitle>Profile Settings</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <form onSubmit={handleUpdateProfile} className="space-y-4">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <Label htmlFor="firstName">First Name</Label>
                          <Input
                            id="firstName"
                            value={userData.firstName}
                            onChange={(e) => setUserData((prev) => ({ ...prev, firstName: e.target.value }))}
                            required
                          />
                        </div>
                        <div>
                          <Label htmlFor="lastName">Last Name</Label>
                          <Input
                            id="lastName"
                            value={userData.lastName}
                            onChange={(e) => setUserData((prev) => ({ ...prev, lastName: e.target.value }))}
                          />
                        </div>
                      </div>

                      <div>
                        <Label htmlFor="email">Email Address</Label>
                        <Input
                          id="email"
                          type="email"
                          value={userData.email}
                          disabled
                          className="bg-muted cursor-not-allowed"
                        />
                        <p className="text-xs text-muted-foreground mt-1">Email cannot be changed</p>
                      </div>

                      <div>
                        <Label htmlFor="phone">Phone Number</Label>
                        <Input
                          id="phone"
                          value={userData.phone}
                          onChange={(e) => setUserData((prev) => ({ ...prev, phone: e.target.value }))}
                        />
                      </div>

                      <div className="flex space-x-4">
                        <Button type="submit" disabled={isSaving}>
                          {isSaving ? "Updating..." : "Update Profile"}
                        </Button>
                        <Button
                          type="button"
                          variant="outline"
                          onClick={() => {
                            if (profile) {
                              const nameParts = profile.full_name?.split(" ") || [];
                              setUserData({
                                firstName: nameParts[0] || "",
                                lastName: nameParts.slice(1).join(" ") || "",
                                email: profile.email || "",
                                phone: profile.phone || "",
                              });
                            }
                          }}
                        >
                          Cancel
                        </Button>
                      </div>
                    </form>
                  </CardContent>
                </Card>
              </TabsContent>
            </Tabs>
          </div>
        </div>
      </div>

      <AddressDialog
        open={addressDialogOpen}
        onOpenChange={setAddressDialogOpen}
        onSave={handleSaveAddress}
        address={editingAddress}
        mode={dialogMode}
      />

      {selectedTracking && selectedOrder && (
        <TrackingDialog
          open={trackingDialogOpen}
          onOpenChange={setTrackingDialogOpen}
          trackingData={selectedTracking}
          awbNumber={selectedOrder.shipment_tracking?.[0]?.awb_number || ""}
          orderNumber={selectedOrder.order_number}
          onRefresh={handleRefreshTracking}
          isRefreshing={isRefreshing}
        />
      )}

      <DeleteAddressDialog
        open={deleteDialogOpen}
        onOpenChange={setDeleteDialogOpen}
        onConfirm={handleConfirmDelete}
        address={addressToDelete}
        isDeleting={isDeleting}
      />
    </div>
  );
};

export default Account;
