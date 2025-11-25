import React, { useState, useEffect, useMemo } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import {
  Check,
  CreditCard,
  MapPin,
  Truck,
  Shield,
  Info,
  Plus,
  Minus,
  Percent,
  DollarSign,
  AlertCircle,
  Edit2,
  Trash2,
  Loader2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { Alert, AlertDescription } from "@/components/ui/alert";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { useCart } from "@/hooks/useCart";
import { useCodSurcharge } from "@/hooks/useCodSurcharge";
import { DEFAULT_CHECKOUT_CONFIG } from "@/types/checkout";
import type { CheckoutConfig, CheckoutCalculation, OrderPayload } from "@/types/checkout";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import type { PhonePePaymentRequest, PhonePePaymentResponse } from "@/types/phonepe";
import { toast } from "sonner";
import { useAddresses, type Address } from "@/hooks/useAddresses";
import { AddressDialog } from "@/components/AddressDialog";
import { useInternationalPricingContext } from "@/contexts/InternationalPricingContext";
import { PriceDisplay } from "@/components/PriceDisplay";
import { formatIndianPrice, formatPhoneNumber } from "@/lib/formatters";

interface AppliedCoupon {
  id: string;
  code: string;
  discount_amount: number;
  description: string | null;
}

const Checkout = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { cart, updateCartItem, removeFromCart } = useCart();
  const { user } = useAuth();
  const { addresses, addAddress, updateAddress, deleteAddress } = useAddresses();
  const { isInternational, convertPrice, getShippingFee, selectedCountryCode, exchangeRate } =
    useInternationalPricingContext();
  const [currentStep, setCurrentStep] = useState(1);
  const [config] = useState<CheckoutConfig>(DEFAULT_CHECKOUT_CONFIG);
  const [appliedCoupons, setAppliedCoupons] = useState<AppliedCoupon[]>((location.state as any)?.appliedCoupons || []);
  const [selectedAddressId, setSelectedAddressId] = useState<string>("");
  const [addressDialogOpen, setAddressDialogOpen] = useState(false);
  const [editingAddress, setEditingAddress] = useState<Address | undefined>(undefined);
  const [dialogMode, setDialogMode] = useState<"add" | "edit">("add");
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);
  const [addressToDelete, setAddressToDelete] = useState<string>("");
  const [createdOrderId, setCreatedOrderId] = useState<string | null>(null);

  // Redirect to login if not authenticated
  useEffect(() => {
    if (!user) {
      toast.error("Please sign in to continue to checkout");
      navigate("/login", { state: { from: "/checkout", appliedCoupons } });
    }
  }, [user, navigate]);

  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    email: user?.email || "",
    phone: "",
    address: "",
    city: "",
    state: "",
    pincode: "",
  });

  // Load default address on mount
  useEffect(() => {
    if (addresses.length > 0 && !selectedAddressId) {
      const defaultAddr = addresses.find((a) => a.is_default) || addresses[0];
      setSelectedAddressId(defaultAddr.id);
      loadAddressToForm(defaultAddr);
    }
  }, [addresses]);

  const loadAddressToForm = (address: Address) => {
    const [firstName, ...lastNameParts] = address.full_name.split(" ");
    setFormData({
      firstName: firstName || "",
      lastName: lastNameParts.join(" ") || "",
      email: user?.email || "",
      phone: address.phone,
      address: `${address.address_line1}${address.address_line2 ? ", " + address.address_line2 : ""}`,
      city: address.city,
      state: address.state,
      pincode: address.postal_code,
    });
  };

  const handleAddressSelect = (addressId: string) => {
    setSelectedAddressId(addressId);
    const address = addresses.find((a) => a.id === addressId);
    if (address) {
      loadAddressToForm(address);
    }
  };

  const handleAddNewAddress = () => {
    setDialogMode("add");
    setEditingAddress(undefined);
    setAddressDialogOpen(true);
  };

  const handleEditAddress = (address: Address) => {
    setDialogMode("edit");
    setEditingAddress(address);
    setAddressDialogOpen(true);
  };

  const handleDeleteAddress = (addressId: string) => {
    setAddressToDelete(addressId);
    setDeleteConfirmOpen(true);
  };

  const confirmDeleteAddress = async () => {
    const success = await deleteAddress(addressToDelete);
    if (success && selectedAddressId === addressToDelete) {
      setSelectedAddressId("");
    }
    setDeleteConfirmOpen(false);
    setAddressToDelete("");
  };

  const handleSaveAddress = async (addressData: Omit<Address, "id" | "user_id" | "created_at" | "updated_at">) => {
    if (dialogMode === "add") {
      const newAddress = await addAddress(addressData);
      if (newAddress) {
        setSelectedAddressId(newAddress.id);
        loadAddressToForm(newAddress);
      }
    } else if (editingAddress) {
      await updateAddress(editingAddress.id, addressData);
      if (selectedAddressId === editingAddress.id) {
        const updatedAddr = addresses.find((a) => a.id === editingAddress.id);
        if (updatedAddr) {
          loadAddressToForm({ ...updatedAddr, ...addressData });
        }
      }
    }
  };

  const [paymentOption, setPaymentOption] = useState<"full_online" | "advance_cod">("full_online");
  const [isProcessing, setIsProcessing] = useState(false);

  // COD Surcharge Hook
  const { surcharge: codSurcharge, isCodAvailable, maxCodLimit } = useCodSurcharge(cart.subtotal);

  const calculation: CheckoutCalculation = useMemo(() => {
    const subtotal = cart.subtotal; // Always in INR
    const couponDiscount = appliedCoupons.reduce((sum, c) => sum + c.discount_amount, 0);

    // Shipping logic - always calculate in INR for consistency
    const shipping = 0; // Free for domestic, will add USD shipping separately for international
    const shippingUSD = isInternational ? 20 : 0; // $20 for international

    // COD surcharge only for domestic orders with advance_cod payment AND only when on payment step (step 2)
    const applicableCodSurcharge = !isInternational && paymentOption === "advance_cod" && currentStep >= 2 ? codSurcharge : 0;

    // Always calculate total in INR first
    const totalINR = subtotal - couponDiscount + shipping + applicableCodSurcharge;

    let advanceAmount = 0;
    let codRemaining = 0;

    if (paymentOption === "advance_cod") {
      // Advance = COD surcharge only
      advanceAmount = applicableCodSurcharge;
      // COD on delivery = product amount after discount
      codRemaining = subtotal - couponDiscount;
    } else if (paymentOption === "full_online") {
      advanceAmount = totalINR;
      codRemaining = 0;
    }

    return {
      subtotal: Math.round(subtotal * 100) / 100,
      shipping: shippingUSD, // Store USD shipping for international
      discount: Math.round(couponDiscount * 100) / 100,
      total: Math.round(totalINR * 100) / 100, // Always store in INR
      advanceAmount,
      codRemaining,
      codSurcharge: Math.round(applicableCodSurcharge * 100) / 100,
    };
  }, [cart.subtotal, appliedCoupons, paymentOption, isInternational, codSurcharge, currentStep]);

  const validationError = useMemo(() => {
    if (paymentOption === "advance_cod") {
      if (codSurcharge <= 0) {
        return "COD surcharge must be greater than zero";
      }
    }
    return null;
  }, [paymentOption, codSurcharge]);

  const formatCurrency = (amount: number): string => {
    if (isInternational && exchangeRate > 0) {
      // For international, convert INR to USD
      // exchangeRate is INR->USD rate (e.g., 0.012), so multiply
      const usdAmount = amount * exchangeRate;
      return `$${usdAmount.toFixed(2)}`;
    }
    // For domestic, use Indian price format
    return formatIndianPrice(amount);
  };

  // Get localized shipping message
  const getShippingMessage = () => {
    if (isInternational) {
      return "Flat $20 worldwide shipping";
    }
    return "Free delivery on orders above ₹2,000";
  };

  const handleQuantityChange = async (itemId: string, currentQuantity: number, delta: number) => {
    const newQuantity = currentQuantity + delta;
    if (newQuantity < 1) return;

    try {
      await updateCartItem(itemId, newQuantity);
    } catch (error) {
      toast.error("Failed to update quantity");
    }
  };

  const handleRemoveItem = async (itemId: string, productName: string) => {
    try {
      await removeFromCart(itemId);
      toast.success(`${productName} removed from cart`);
    } catch (error) {
      toast.error("Failed to remove item");
    }
  };

  const initiatePhonePePayment = async (orderId: string, amount: number): Promise<string> => {
    if (!user) {
      throw new Error("User not authenticated");
    }

    const paymentRequest: PhonePePaymentRequest = {
      orderId,
      amount,
      customerPhone: formData.phone,
      customerName: `${formData.firstName} ${formData.lastName}`.trim(),
      userId: user.id,
      paymentType: paymentOption === "full_online" ? "full_online" : "advance_cod",
      advanceAmount: calculation.advanceAmount,
      codAmount: calculation.codRemaining,
    };

    const { data, error } = (await supabase.functions.invoke("phonepe-initiate-payment", { body: paymentRequest })) as {
      data: PhonePePaymentResponse | null;
      error: any;
    };

    if (error) {
      console.error("PhonePe payment error:", error);
      throw new Error(error.message || "Failed to initiate payment");
    }

    if (!data?.success || !data.data?.redirectUrl) {
      throw new Error("Invalid payment response");
    }

    return data.data.redirectUrl;
  };

  const handlePlaceOrder = async () => {
    if (!formData.firstName || !formData.email || !formData.phone || !formData.address) {
      toast.error("Please fill in all required fields");
      return;
    }

    if (!user) {
      toast.error("Please login to place order");
      navigate("/login");
      return;
    }

    if (validationError) {
      toast.error(validationError);
      return;
    }

    setIsProcessing(true);

    try {
      // Pre-order inventory check
      console.log("Checking inventory availability before placing order...");
      for (const item of cart.items) {
        const { data: inventory, error: invError } = await supabase
          .from("inventory")
          .select("quantity, reserved_quantity")
          .eq("product_id", item.product_id)
          .maybeSingle();

        if (invError) {
          console.error("Inventory check error:", invError);
          throw new Error("Failed to check product availability");
        }

        if (!inventory) {
          throw new Error(`${item.product?.name || "Product"} is no longer available`);
        }

        const available = inventory.quantity - (inventory.reserved_quantity || 0);
        if (available < item.quantity) {
          const errorMsg = available === 0 
            ? `Sorry! "${item.product?.name}" is currently out of stock.`
            : `Only ${available} unit(s) available for "${item.product?.name}". Please reduce quantity.`;
          toast.error(errorMsg, { duration: 6000 });
          throw new Error(errorMsg);
        }
      }
      console.log("Inventory check passed");

      // Save address if it's new and get the address ID
      let shippingAddressId = selectedAddressId;

      if (selectedAddressId === "new" || !selectedAddressId) {
        const newAddress = await addAddress({
          full_name: `${formData.firstName} ${formData.lastName}`.trim(),
          address_line1: formData.address,
          address_line2: "",
          city: formData.city,
          state: formData.state,
          postal_code: formData.pincode,
          country: isInternational ? selectedCountryCode : "India",
          phone: formData.phone,
          address_type: "home",
          is_default: addresses.length === 0, // Set as default if it's the first address
        });

        if (!newAddress) {
          throw new Error("Failed to create shipping address");
        }

        shippingAddressId = newAddress.id;
      }

      // Validate we have an address ID
      if (!shippingAddressId) {
        throw new Error("Please select or add a shipping address");
      }

      // Determine payment provider
      const paymentProvider = isInternational ? "paypal" : "phonepe";

      // Create order in database first with linked address
      const { data: orderData, error: orderError } = await supabase
        .from("orders")
        .insert({
          user_id: user.id,
          shipping_address_id: shippingAddressId,
          billing_address_id: shippingAddressId, // Use same for both
          subtotal: calculation.subtotal,
          shipping_cost: calculation.shipping,
          discount_amount: calculation.discount,
          coupon_discount: calculation.discount,
          coupon_code: appliedCoupons.length > 0 ? appliedCoupons.map((c) => c.code).join(", ") : null,
          total: calculation.total,
          payment_method: paymentOption,
          payment_provider: paymentProvider,
          status: "pending",
          payment_status: "pending",
          advance_amount: 0, // Will be updated after payment confirmation
          cod_amount: 0, // Will be updated after payment confirmation
          is_international: isInternational,
          shipping_country_code: isInternational ? selectedCountryCode : "IN",
          currency: isInternational ? "USD" : "INR",
          exchange_rate: isInternational ? convertPrice(1).amount : 1,
          original_currency_total: isInternational ? calculation.subtotal : null,
        })
        .select()
        .single();

      if (orderError || !orderData) {
        throw new Error("Failed to create order");
      }

      // Create order items
      const orderItems = cart.items.map((item) => ({
        order_id: orderData.id,
        product_id: item.product_id,
        variant_id: item.variant_id,
        quantity: item.quantity,
        price: item.product?.price || 0,
        total: (item.product?.price || 0) * item.quantity,
      }));

      const { error: itemsError } = await supabase.from("order_items").insert(orderItems);

      if (itemsError) {
        throw new Error("Failed to create order items");
      }

      // Inventory will be decremented only after successful payment confirmation
      console.log("Order created, inventory will be updated after payment confirmation");

      // Record coupon usage
      if (appliedCoupons.length > 0) {
        const couponUsageRecords = appliedCoupons.map((coupon) => ({
          coupon_id: coupon.id,
          user_id: user.id,
          order_id: orderData.id,
          discount_applied: coupon.discount_amount,
        }));

        const { error: usageError } = await supabase.from("coupon_usage").insert(couponUsageRecords);

        if (usageError) {
          console.error("Failed to record coupon usage:", usageError);
        }

        // Update coupon usage counts
        for (const coupon of appliedCoupons) {
          await supabase.rpc("increment", {
            row_id: coupon.id,
            table_name: "coupons",
            column_name: "usage_count",
          });
        }
      }

      // Handle payment based on provider and option
      if (isInternational && paymentProvider === "paypal") {
        // Save order ID and show PayPal payment UI in step 3
        setCreatedOrderId(orderData.id);
        setIsProcessing(false); // Reset processing state so PayPal button is enabled
        setCurrentStep(3); // Move to review step which will show PayPal button
      } else {
        // Initiate PhonePe payment for domestic full_online or advance_cod
        const redirectUrl = await initiatePhonePePayment(orderData.id, calculation.advanceAmount);

        // Redirect to PhonePe payment page
        window.location.href = redirectUrl;
      }
    } catch (error: any) {
      console.error("Order placement error:", error);
      // Don't show duplicate toast if stock error already showed one
      if (!error.message?.includes('out of stock') && !error.message?.includes('available')) {
        toast.error(error.message || "Failed to place order");
      }
      setIsProcessing(false);
    }
  };

  const handlePayPalPayment = async () => {
    if (!createdOrderId) {
      toast.error("Order not found. Please try again.");
      return;
    }

    setIsProcessing(true);

    try {
      // PayPal ONLY accepts international currencies (USD, EUR, etc.)
      // For Indian customers, PayPal is NOT available - they use PhonePe
      let amount: number;
      let currency: string;

      if (isInternational) {
        // International customer - send USD (PayPal supports this)
        const priceInUSD = convertPrice(calculation.total);
        amount = priceInUSD.amount;
        currency = "USD";
      } else {
        // Indian customer - This shouldn't happen as PayPal is hidden for India
        // But as fallback, send USD (though they should use PhonePe)
        const priceInUSD = convertPrice(calculation.total);
        amount = priceInUSD.amount;
        currency = "USD";
      }

      const requestBody = {
        orderId: createdOrderId,
        amount,
        currency,
      };

      console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
      console.log("🚀 PAYPAL API REQUEST:");
      console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
      console.log("📦 Request Body:", JSON.stringify(requestBody, null, 2));
      console.log("🌍 Is International:", isInternational);
      console.log("💰 Original Total (INR):", calculation.total);
      console.log("💵 Converted to:", `${amount} ${currency}`);
      console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");

      // Call backend to create PayPal order
      const { data, error } = await supabase.functions.invoke("paypal-create-order", {
        body: requestBody,
      });

      console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
      console.log("📥 PAYPAL API RESPONSE:");
      console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
      console.log("✅ Response Data:", JSON.stringify(data, null, 2));
      console.log("❌ Response Error:", JSON.stringify(error, null, 2));
      console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");

      if (error) {
        console.error("Supabase function error:", error);
        throw new Error(error.message || "Failed to create PayPal order");
      }

      if (!data) {
        throw new Error("No response data from PayPal");
      }

      if (!data.success) {
        console.error("PayPal order creation failed:", data);
        throw new Error(data.error || "Failed to create PayPal order");
      }

      // Redirect to PayPal approval URL
      const approveUrl = data.approveUrl;
      console.log("PayPal approve URL:", approveUrl);

      if (!approveUrl) {
        console.error("Missing approveUrl in response:", data);
        throw new Error("No approval URL received from PayPal");
      }

      console.log("Redirecting to PayPal:", approveUrl);
      window.location.href = approveUrl;
    } catch (error: any) {
      console.error("PayPal payment error:", error);
      toast.error(error.message || "Failed to initiate PayPal payment");
      setIsProcessing(false);
    }
  };

  const steps = [
    { id: 1, name: "Shipping Address", icon: MapPin },
    { id: 2, name: "Payment Method", icon: CreditCard },
    { id: 3, name: "Order Review", icon: Check },
  ];

  const handleNext = () => {
    if (currentStep === 1) {
      // Check if user has any addresses first
      if (addresses.length === 0) {
        toast.error("Please add a delivery address first");
        return;
      }
      if (!selectedAddressId) {
        toast.error("Please select a delivery address");
        return;
      }
      if (!formData.firstName || !formData.email || !formData.phone) {
        toast.error("Please fill in all required fields");
        return;
      }
      // Validate email format
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(formData.email)) {
        toast.error("Please enter a valid email address");
        return;
      }
      // Validate phone (10 digits, allow country code +91)
      let phoneDigits = formData.phone.replace(/\D/g, "");
      // Remove country code 91 if present
      if (phoneDigits.startsWith("91") && phoneDigits.length === 12) {
        phoneDigits = phoneDigits.substring(2);
      }
      if (phoneDigits.length !== 10) {
        toast.error("Please enter a valid 10-digit phone number");
        return;
      }
    }
    if (currentStep < 3) {
      setCurrentStep(currentStep + 1);
    }
  };

  const handlePrevious = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    }
  };

  const handleInputChange = (field: string, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  if (cart.items.length === 0) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-semibold mb-4">Your cart is empty</h2>
          <Button onClick={() => navigate("/")}>Continue Shopping</Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-8">
        <h1 className="text-3xl font-display font-bold mb-8">Checkout</h1>

        <div className="flex items-center justify-center mb-8 overflow-x-auto">
          {steps.map((step, index) => (
            <div key={step.id} className="flex items-center">
              <div
                className={`flex items-center justify-center w-10 h-10 rounded-full border-2 transition-colors ${
                  currentStep >= step.id
                    ? "bg-gold-primary border-gold-primary text-white"
                    : "border-muted-foreground text-muted-foreground"
                }`}
              >
                <step.icon className="w-5 h-5" />
              </div>
              <span
                className={`ml-2 text-sm font-medium hidden sm:inline ${
                  currentStep >= step.id ? "text-gold-primary" : "text-muted-foreground"
                }`}
              >
                {step.name}
              </span>
              {index < steps.length - 1 && (
                <div className={`w-16 h-0.5 mx-4 ${currentStep > step.id ? "bg-gold-primary" : "bg-muted"}`} />
              )}
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2">
            {currentStep === 1 && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <MapPin className="h-5 w-5 text-primary" />
                    Select Delivery Address
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-6">
                  {/* No Address Alert */}
                  {addresses.length === 0 && (
                    <Alert className="bg-amber-50 border-amber-200">
                      <AlertCircle className="h-4 w-4 text-amber-600" />
                      <AlertDescription className="text-sm text-amber-800">
                        You don't have any saved addresses. Please add a delivery address to continue.
                      </AlertDescription>
                    </Alert>
                  )}
                  
                  {/* Address Cards Grid */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {addresses.map((addr) => (
                      <div
                        key={addr.id}
                        className={`group relative p-4 rounded-lg border-2 transition-all duration-300 cursor-pointer hover:shadow-lg min-h-[220px] flex flex-col ${
                          selectedAddressId === addr.id
                            ? "border-gold-primary bg-gold-primary/5 shadow-md"
                            : "border-border bg-card hover:border-gold-primary/50"
                        }`}
                        onClick={() => handleAddressSelect(addr.id)}
                      >
                        {/* Default Badge */}
                        {addr.is_default && (
                          <Badge className="absolute -top-2 -right-2 bg-gold-primary text-white shadow-md px-3 py-1">
                            Default
                          </Badge>
                        )}

                        {/* Address Content */}
                        <div className="space-y-2 mb-3 flex-1">
                          <div className="flex items-start justify-between">
                            <h4 className="font-semibold text-sm uppercase tracking-wide text-gold-primary">
                              {addr.address_type}
                            </h4>
                          </div>
                          <p className="font-medium text-foreground">{addr.full_name}</p>
                          <p className="text-sm text-muted-foreground leading-relaxed">
                            {addr.address_line1}
                            {addr.address_line2 && `, ${addr.address_line2}`}
                            <br />
                            {addr.city}, {addr.state} {addr.postal_code}
                            <br />
                            {addr.country}
                          </p>
                          <p className="text-sm font-medium text-foreground">Phone: {formatPhoneNumber(addr.phone)}</p>
                        </div>

                        {/* Action Buttons */}
                        <div className="flex items-center gap-2 pt-3 border-t">
                          {selectedAddressId === addr.id ? (
                            <Button
                              size="sm"
                              className="flex-1 bg-gold-primary hover:bg-gold-secondary text-white"
                              disabled
                            >
                              <Check className="h-4 w-4 mr-1" />
                              Selected
                            </Button>
                          ) : (
                            <Button
                              size="sm"
                              variant="outline"
                              className="flex-1 border-2 border-gray-300 text-gray-700 hover:bg-gray-50 hover:border-gray-400"
                              onClick={(e) => {
                                e.stopPropagation();
                                handleAddressSelect(addr.id);
                              }}
                            >
                              Deliver Here
                            </Button>
                          )}
                          <Button
                            size="sm"
                            variant="ghost"
                            className="h-8 w-8 p-0 hover:bg-gray-100"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleEditAddress(addr);
                            }}
                          >
                            <Edit2 className="h-4 w-4" />
                          </Button>
                          <Button
                            size="sm"
                            variant="ghost"
                            className="h-8 w-8 p-0 text-destructive hover:text-destructive hover:bg-red-50"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleDeleteAddress(addr.id);
                            }}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                    ))}

                    {/* Add New Address Card */}
                    <button
                      onClick={handleAddNewAddress}
                      className="group relative p-6 rounded-lg border-2 border-dashed border-muted-foreground/30 hover:border-gold-primary transition-all duration-300 bg-card hover:bg-gold-primary/5 flex flex-col items-center justify-center gap-3 min-h-[220px]"
                    >
                      <div className="h-12 w-12 rounded-full bg-gold-primary/10 group-hover:bg-gold-primary/20 flex items-center justify-center transition-colors">
                        <Plus className="h-6 w-6 text-gold-primary" />
                      </div>
                      <span className="text-sm font-medium text-muted-foreground group-hover:text-gold-primary transition-colors">
                        Add New Address
                      </span>
                    </button>
                  </div>
                </CardContent>
              </Card>
            )}

            {/* International Payment Options - PayPal Only (No COD) */}
            {currentStep === 2 && isInternational && (
              <div className="space-y-6">
                <Card>
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <CardTitle>Payment Option</CardTitle>
                      <Badge variant="secondary" className="bg-blue-500/10 text-blue-600">
                        International Orders
                      </Badge>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    <RadioGroup
                      value={paymentOption}
                      onValueChange={(value: any) => setPaymentOption(value)}
                      aria-label="Payment options"
                    >
                      <div className="flex items-center space-x-3 p-4 border-2 border-border rounded-lg hover:border-blue-500 transition-colors cursor-pointer">
                        <RadioGroupItem value="full_online" id="full_online_intl" />
                        <Label htmlFor="full_online_intl" className="flex-1 cursor-pointer">
                          <div className="font-semibold">Pay with PayPal</div>
                          <div className="text-sm text-muted-foreground">
                            Secure payment with PayPal - {formatCurrency(calculation.total)}
                          </div>
                          <div className="text-xs text-blue-600 mt-1">Includes $20 international shipping</div>
                        </Label>
                        <CreditCard className="w-5 h-5 text-blue-600" />
                      </div>
                    </RadioGroup>

                    <Alert className="bg-blue-50 border-blue-200">
                      <AlertCircle className="h-4 w-4 text-blue-600" />
                      <AlertDescription className="text-sm text-blue-800">
                        You will be redirected to PayPal to complete your payment securely. All international orders are
                        processed in USD with $20 shipping included.
                      </AlertDescription>
                    </Alert>
                  </CardContent>
                </Card>
              </div>
            )}

            {/* Domestic Payment Options - PhonePe + COD */}
            {currentStep === 2 && !isInternational && (
              <div className="space-y-6">
                <Card>
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <CardTitle>Payment Option</CardTitle>
                      <Badge variant="secondary" className="bg-gold-primary/10 text-gold-dark">
                        Only for India
                      </Badge>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    <RadioGroup
                      value={paymentOption}
                      onValueChange={(value: any) => setPaymentOption(value)}
                      aria-label="Payment options"
                    >
                      {/* Pay Full Amount Online */}
                      <div className="flex items-center space-x-3 p-4 border-2 border-border rounded-lg hover:border-gold-primary transition-colors cursor-pointer">
                        <RadioGroupItem value="full_online" id="full_online" />
                        <Label htmlFor="full_online" className="flex-1 cursor-pointer">
                          <div className="font-semibold">Pay Full Amount Online</div>
                          <div className="text-sm text-muted-foreground">
                            Secure payment via PhonePe - {formatCurrency(calculation.total)}
                          </div>
                        </Label>
                        <CreditCard className="w-5 h-5 text-gold-primary" />
                      </div>

                      {/* Advance COD - Pay surcharge now, product amount on delivery */}
                      {codSurcharge > 0 && calculation.subtotal <= maxCodLimit && (
                        <div className="flex items-start space-x-3 p-4 border-2 border-border rounded-lg hover:border-gold-primary transition-colors cursor-pointer">
                          <RadioGroupItem value="advance_cod" id="advance_cod" className="mt-1" />
                          <Label htmlFor="advance_cod" className="flex-1 cursor-pointer">
                            <div className="font-semibold">Advance COD</div>
                            <div className="text-sm text-muted-foreground mt-1">
                              Pay {formatCurrency(codSurcharge)} online + {formatCurrency(calculation.codRemaining)} on
                              delivery
                            </div>
                            <div className="text-xs text-green-600 mt-1">Pay COD charge now, rest at delivery</div>
                          </Label>
                          <Truck className="w-5 h-5 text-green-600 mt-1" />
                        </div>
                      )}
                    </RadioGroup>

                    {paymentOption === "advance_cod" && codSurcharge > 0 && (
                      <div className="text-xs text-muted-foreground bg-muted rounded p-3 border border-amber-500/20">
                        <p className="font-medium mb-1">Advance COD Policy:</p>
                        <p>
                          Pay the COD surcharge online now, and the remaining product amount on delivery.{" "}
                          {config.legalText}
                        </p>
                      </div>
                    )}
                  </CardContent>
                </Card>
              </div>
            )}

            {currentStep === 3 && (
              <Card>
                <CardHeader>
                  <CardTitle>Order Review</CardTitle>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div>
                    <h3 className="font-semibold mb-3">Shipping Address</h3>
                    <div className="p-4 bg-muted rounded-lg">
                      <p className="font-medium">
                        {formData.firstName} {formData.lastName}
                      </p>
                      <p>{formData.address}</p>
                      <p>
                        {formData.city}
                        {formData.city && formData.state && ", "}
                        {formData.state}
                        {formData.pincode && ` - ${formData.pincode}`}
                      </p>
                      <p className="mt-2">
                        <span className="font-medium">Phone:</span> {formData.phone}
                      </p>
                      <p>
                        <span className="font-medium">Email:</span> {formData.email}
                      </p>
                    </div>
                  </div>

                  <div>
                    <h3 className="font-semibold mb-3">Payment Details</h3>
                    <div className="p-4 bg-muted rounded-lg space-y-2">
                      <div className="flex justify-between">
                        <span className="font-medium">Payment Method:</span>
                        <span className="capitalize">
                          {paymentOption === "full_online" ? "Full Online Payment" : "Advance COD"}
                        </span>
                      </div>

                      {paymentOption === "advance_cod" && (
                        <>
                          <Separator />
                          <div className="flex justify-between text-sm">
                            <span>Advance (Online):</span>
                            <span className="font-bold text-gold-primary">
                              {formatCurrency(calculation.advanceAmount)}{" "}
                              <span className="text-xs text-muted-foreground">(COD charge)</span>
                            </span>
                          </div>
                          <div className="flex justify-between text-sm">
                            <span>On Delivery:</span>
                            <span className="font-bold text-green-600">
                              {formatCurrency(calculation.codRemaining)}{" "}
                              <span className="text-xs text-muted-foreground">(Product amount)</span>
                            </span>
                          </div>
                        </>
                      )}

                      {paymentOption === "full_online" && (
                        <>
                          <Separator />
                          <div className="flex justify-between">
                            <span>Amount to Pay:</span>
                            <span className="font-bold text-gold-primary">{formatCurrency(calculation.total)}</span>
                          </div>
                        </>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center space-x-4 p-4 bg-green-50 border border-green-200 rounded-lg">
                    <Shield className="w-5 h-5 text-green-600" />
                    <div>
                      <p className="text-sm font-medium text-green-800">100% Secure Payment</p>
                      <p className="text-xs text-green-600">Your payment information is encrypted and secure</p>
                    </div>
                  </div>

                  {/* Debug info */}
                  

                  {/* PayPal Button for International Orders */}
                  {isInternational && paymentOption === "full_online" && createdOrderId && currentStep === 3 && (
                    <div className="space-y-4">
                      <Separator />
                      <div>
                        <h3 className="font-semibold mb-3">Complete Payment with PayPal</h3>
                        <Alert className="mb-4 bg-blue-50 border-blue-200">
                          <AlertCircle className="h-4 w-4 text-blue-600" />
                          <AlertDescription className="text-sm text-blue-800">
                            Your order has been created. Click below to complete payment.
                            <div className="mt-2 font-semibold">
                              Order: {createdOrderId}
                              <br />
                              Amount:{" "}
                              {isInternational
                                ? `$${convertPrice(calculation.total).amount.toFixed(2)} USD`
                                : `₹${calculation.total.toFixed(2)}`}
                            </div>
                          </AlertDescription>
                        </Alert>
                        <Button
                          type="button"
                          size="lg"
                          onClick={(e) => {
                            e.preventDefault();
                            console.log("🔵 PayPal button clicked!");
                            console.log("📊 State:", { createdOrderId, isProcessing, total: calculation.total });
                            handlePayPalPayment();
                          }}
                          disabled={isProcessing || !createdOrderId}
                          className="w-full bg-[#0070ba] hover:bg-[#003087] text-white font-semibold"
                        >
                          {isProcessing ? (
                            <>
                              <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                              Connecting to PayPal...
                            </>
                          ) : isInternational ? (
                            `Pay $${convertPrice(calculation.total).amount.toFixed(2)} with PayPal`
                          ) : (
                            `Pay ₹${calculation.total.toFixed(2)} with PayPal`
                          )}
                        </Button>
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>
            )}

            <div className="flex justify-between mt-8 pt-4">
              <Button variant="outline" onClick={handlePrevious} disabled={currentStep === 1 || isProcessing}>
                Previous
              </Button>

              {currentStep < 3 ? (
                <Button onClick={handleNext} className="bg-gold-primary hover:bg-gold-secondary">
                  Next
                </Button>
              ) : (
                // Hide Place Order button for international PayPal orders (they use PayPal button instead)
                !(isInternational && paymentOption === "full_online" && createdOrderId) && (
                  <Button
                    size="lg"
                    onClick={handlePlaceOrder}
                    disabled={!!validationError || isProcessing}
                    className="bg-green-600 hover:bg-green-700"
                  >
                    {isProcessing ? "Processing..." : "Place Order"}
                  </Button>
                )
              )}
            </div>
          </div>

          <div className="lg:sticky lg:top-4 lg:self-start">
            <Card>
              <CardHeader>
                <CardTitle>Order Summary</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-3 max-h-96 overflow-y-auto">
                  {cart.items.map((item) => {
                    const product = item.product;
                    if (!product) return null;

                    const price = product.price || 0;
                    const primaryImage =
                      product.product_images?.find((img) => img.is_primary)?.image_url ||
                      product.product_images?.[0]?.image_url ||
                      "/placeholder.svg";

                    return (
                      <div key={item.id} className="flex items-start space-x-3 pb-3 border-b border-gray-100">
                        <div className="w-16 h-16 bg-neutral-50 rounded-lg overflow-hidden flex-shrink-0 border border-gray-200">
                          <img
                            src={primaryImage}
                            alt={product.name}
                            className="w-full h-full object-cover"
                            onError={(e) => {
                              e.currentTarget.src = "/placeholder.svg";
                            }}
                          />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium line-clamp-2">{product.name}</p>
                          {product.brand?.name && <p className="text-xs text-muted-foreground">{product.brand.name}</p>}
                          <div className="flex items-center justify-between mt-2">
                            <div className="flex items-center space-x-2 border border-gray-200 rounded">
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => handleQuantityChange(item.id, item.quantity, -1)}
                                disabled={item.quantity <= 1}
                                className="h-7 w-7 p-0"
                              >
                                <Minus className="w-3 h-3" />
                              </Button>
                              <span className="text-xs font-medium w-6 text-center">{item.quantity}</span>
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => handleQuantityChange(item.id, item.quantity, 1)}
                                className="h-7 w-7 p-0"
                              >
                                <Plus className="w-3 h-3" />
                              </Button>
                            </div>
                            <span className="text-sm font-bold">{formatCurrency(price * item.quantity)}</span>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>

                <Separator />

                {isInternational && exchangeRate === 0 && (
                  <Alert className="bg-amber-50 border-amber-200 mb-4">
                    <AlertCircle className="h-4 w-4 text-amber-600" />
                    <AlertDescription className="text-sm text-amber-800">
                      Fetching current exchange rates... Please wait.
                    </AlertDescription>
                  </Alert>
                )}

                <div className="space-y-2 text-sm">
                  <div className="flex justify-between py-1">
                    <span>Subtotal</span>
                    <div className="text-right">
                      <span>{formatCurrency(calculation.subtotal)}</span>
                      <div className="text-xs text-muted-foreground">Price including GST</div>
                    </div>
                  </div>
                  {currentStep >= 2 && (
                    <>
                      <div className="flex justify-between py-1">
                        <span>Shipping</span>
                        <span>{isInternational ? `$${calculation.shipping.toFixed(2)}` : "Free"}</span>
                      </div>
                      {!isInternational && paymentOption === "advance_cod" && calculation.codSurcharge > 0 && (
                        <div className="flex justify-between text-amber-600 py-1">
                          <span>COD Charge</span>
                          <span>+{formatCurrency(calculation.codSurcharge)}</span>
                        </div>
                      )}
                    </>
                  )}
                  {calculation.discount > 0 && (
                    <div className="flex justify-between text-green-600 py-1">
                      <span>Discount</span>
                      <span>-{formatCurrency(calculation.discount)}</span>
                    </div>
                  )}
                  <Separator />
                  <div className="flex justify-between text-lg font-bold py-1">
                    <span>Total</span>
                    <span className="text-gold-primary">
                      {isInternational && exchangeRate > 0
                        ? `$${(calculation.total * exchangeRate + calculation.shipping).toFixed(2)}`
                        : formatCurrency(calculation.total)}
                    </span>
                  </div>
                </div>

                {!isInternational && paymentOption === "advance_cod" && (
                  <div className="bg-green-50 rounded-lg p-3 space-y-2 border border-green-200">
                    <div className="flex justify-between text-sm">
                      <span className="font-medium">Pay on Delivery</span>
                      <span className="font-bold text-green-700">{formatCurrency(calculation.codRemaining)}</span>
                    </div>
                    <div className="text-xs text-muted-foreground">Product amount only</div>
                  </div>
                )}

                {/* <div className="flex items-center space-x-2 text-xs text-muted-foreground pt-2 bg-muted/30 rounded p-2">
                  <Truck className="w-4 h-4 flex-shrink-0" />
                  <span>{getShippingMessage()}</span>
                </div> */}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>

      {/* Address Dialog */}
      <AddressDialog
        open={addressDialogOpen}
        onOpenChange={setAddressDialogOpen}
        onSave={handleSaveAddress}
        address={editingAddress}
        mode={dialogMode}
      />

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={deleteConfirmOpen} onOpenChange={setDeleteConfirmOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Address?</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete this address? This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={confirmDeleteAddress}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};

export default Checkout;
