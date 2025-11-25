export interface CheckoutConfig {
  advanceCodEnabled: boolean;
  paymentMode: "percentage" | "fixed" | "both";
  defaultPercentages: number[];
  minAdvanceAmount: number;
  minAdvancePercentage: number;
  maxAdvancePercentage: number;
  currency: string;
  locale: string;
  showMicrocopy: boolean;
  allowFullCod: boolean;
  paymentProvider: "razorpay" | "stripe" | "phonepe" | "generic";
  legalText: string;
}

export interface CartItem {
  id: string;
  name: string;
  brand?: string;
  price: number;
  quantity: number;
  image: string;
  productId: string;
}

export interface CheckoutCalculation {
  subtotal: number;
  shipping: number;
  discount: number;
  total: number;
  advanceAmount: number;
  codRemaining: number;
  codSurcharge?: number;
}

export interface CodSurchargeRange {
  id: string;
  min_cart_value: number;
  max_cart_value: number;
  surcharge_amount: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface PaymentIntent {
  amount: number;
  currency: string;
  orderId: string;
  metadata?: Record<string, any>;
}

export interface OrderPayload {
  orderId: string;
  items: CartItem[];
  paymentMethod: "full_online" | "advance_cod" | "full_cod";
  advancePaid: number;
  codRemaining: number;
  total: number;
  paymentProviderId?: string;
  status: "advance_paid" | "paid" | "cod_pending";
}

export const DEFAULT_CHECKOUT_CONFIG: CheckoutConfig = {
  advanceCodEnabled: false,
  paymentMode: "percentage",
  defaultPercentages: [],
  minAdvanceAmount: 0,
  minAdvancePercentage: 0,
  maxAdvancePercentage: 0,
  currency: "INR",
  locale: "en-IN",
  showMicrocopy: false,
  allowFullCod: true,
  paymentProvider: "phonepe",
  legalText: "COD orders are subject to a surcharge based on order value. Orders above ₹50,000 require online payment.",
};
