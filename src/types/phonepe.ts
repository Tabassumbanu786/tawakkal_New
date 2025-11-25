export interface PhonePePaymentRequest {
  orderId: string;
  amount: number;
  customerPhone: string;
  customerName: string;
  userId: string;
  paymentType: 'full_online' | 'advance_cod';
  advanceAmount?: number;
  codAmount?: number;
}

export interface PhonePePaymentResponse {
  success: boolean;
  data: {
    transactionId: string;
    redirectUrl: string;
    phonepeTransactionId: string;
  };
}

export interface PhonePeVerifyResponse {
  success: boolean;
  data: {
    transactionId: string;
    status: 'PENDING' | 'SUCCESS' | 'FAILED' | 'EXPIRED';
    paymentStatus: string;
    orderNumber: string;
    amount: number;
    responseData: any;
  };
}
