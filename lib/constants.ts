const key = process.env.NEXT_PUBLIC_RAZORPAY_KEY ?? '';

// Payments are not checked on the server, so only test keys may open the payment window.
export const RAZORPAY_TEST_KEY = key.startsWith('rzp_test_') ? key : '';
