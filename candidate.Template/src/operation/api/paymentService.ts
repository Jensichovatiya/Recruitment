import axios from 'axios';

const candidateApiClient = axios.create({
  baseURL: `${import.meta.env.VITE_CANDIDATE_API_URL}/api/`,
  headers: {
    'Content-Type': 'application/json',
  },
});

export interface PaymentGateway {
  keyId: string;
  gatewayName: string;
  isActive: boolean;
}

export interface RazorpayMethods {
  card: boolean;
  netbanking: any;
  wallet: any;
  upi: boolean;
  emi: boolean;
  paylater: boolean;
}

const paymentService = {
  getActiveGateway: async (): Promise<PaymentGateway> => {
    // If your backend wraps responses in { data, success, ... } change this accordingly
    const response = await candidateApiClient.get<any>('Payment/GetActiveGateway');
    return response.data?.data || response.data;
  },

  getRazorpayMethods: async (keyId: string): Promise<RazorpayMethods> => {
    const response = await candidateApiClient.get<any>(`Payment/GetRazorpayMethods?keyId=${keyId}`);
    return response.data?.data || response.data;
  }
};

export default paymentService;
