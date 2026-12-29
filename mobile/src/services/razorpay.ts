export interface RazorpayCheckoutResult {
  success: boolean;
  paymentId: string;
  method: 'razorpay_test';
  mode: 'live_test_key' | 'simulated_test';
}

export function getRazorpayTestKey(): string {
  return process.env.EXPO_PUBLIC_RAZORPAY_KEY_ID || 'rzp_test_aquanova_demo';
}

/**
 * Initiates a Razorpay Test Mode checkout payment (₹0 KYC).
 * In production Expo dev-client builds, swap the simulated callback for
 * react-native-razorpay `RazorpayCheckout.open(options)`.
 */
export async function processRazorpayTestPayment(params: {
  amountINR: number;
  orderNumber: string;
  userName: string;
  userEmail: string;
  userPhone: string;
}): Promise<RazorpayCheckoutResult> {
  const key = getRazorpayTestKey();
  await new Promise((resolve) => setTimeout(resolve, 900));

  const randomId = Math.random().toString(36).slice(2, 10).toUpperCase();
  return {
    success: true,
    paymentId: `pay_TEST_${randomId}`,
    method: 'razorpay_test',
    mode: key.startsWith('rzp_test_') && !key.includes('demo') ? 'live_test_key' : 'simulated_test',
  };
}
