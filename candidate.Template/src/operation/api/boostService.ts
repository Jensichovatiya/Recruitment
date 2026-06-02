import axios from 'axios';

const candidateApiClient = axios.create({
  baseURL: `${import.meta.env.VITE_CANDIDATE_API_URL}/api/`,
  headers: {
    'Content-Type': 'application/json',
  },
});

export interface CreateBoostOrderRequest {
  jobId: number | string;
  packageId: number;
  amount: number;
  packageLimit: number;
}

export interface BoostOrderResponse {
  orderId: string;
  amount: number;
  currency: string;
  keyId: string;
}

export interface VerifyBoostPaymentRequest {
  razorpay_order_id: string;
  razorpay_payment_id: string;
  razorpay_signature: string;
  jobId: number | string;
  packageId: number;
  packageLimit: number;
}

export interface VerifyBoostPaymentResponse {
  success: boolean;
  message: string;
}

const boostService = {
  createOrder: async (data: CreateBoostOrderRequest): Promise<BoostOrderResponse> => {
    // Calling POST /api/Payment/CreateOrder
    const response = await candidateApiClient.post<any>(`Payment/CreateOrder?amount=${data.amount / 100}`, {});
    return response.data?.data || response.data;
  },

  verifyPayment: async (data: VerifyBoostPaymentRequest): Promise<VerifyBoostPaymentResponse> => {
    // Calling POST /api/Payment/VerifyPayment
    const payload = {
        razorpayOrderId: data.razorpay_order_id,
        razorpayPaymentId: data.razorpay_payment_id,
        razorpaySignature: data.razorpay_signature
    };
    const response = await candidateApiClient.post<any>(`Payment/VerifyPayment`, payload);
    return response.data?.data || response.data;
  }
};

export default boostService;
