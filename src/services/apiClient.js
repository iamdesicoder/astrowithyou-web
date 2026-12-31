import { APP_CONFIG } from '../config/appConfig';
import { getAccessToken } from './supabaseClient';

async function request(path, { method = 'GET', body, headers = {} } = {}) {
  const token = await getAccessToken();
  const res = await fetch(`${APP_CONFIG.backendUrl}${path}`, {
    method,
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...headers,
    },
    ...(body !== undefined ? { body: JSON.stringify(body) } : {}),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || data.message || `Request failed (${res.status})`);
  return data;
}

export const apiClient = {
  syncBootstrap: () => request('/api/sync/bootstrap'),
  createWalletOrder: (amountInr) => request('/api/wallet/create-order', { method: 'POST', body: { amountInr } }),
  verifyWalletPayment: (payload) => request('/api/wallet/verify-payment', { method: 'POST', body: payload }),
  computeKundli: (birthDetails) => request('/api/astrology/kundli', { method: 'POST', body: birthDetails }),
};

export function loadRazorpayScript() {
  return new Promise((resolve) => {
    if (window.Razorpay) return resolve(true);
    const s = document.createElement('script');
    s.src = 'https://checkout.razorpay.com/v1/checkout.js';
    s.async = true;
    s.onload = () => resolve(true);
    s.onerror = () => resolve(false);
    document.body.appendChild(s);
  });
}

export async function openRazorpayWebCheckout({ amountInr, user, onSuccess, onFailure }) {
  try {
    const ok = await loadRazorpayScript();
    if (!ok) throw new Error('Razorpay SDK unavailable.');
    const order = await apiClient.createWalletOrder(amountInr);
    const rzp = new window.Razorpay({
      key: APP_CONFIG.razorpayKeyId || order.keyId,
      amount: order.amountPaise || amountInr * 100,
      currency: 'INR',
      name: APP_CONFIG.appName,
      description: `Unified Wallet Recharge (₹${amountInr})`,
      order_id: order.orderId,
      prefill: { name: user?.name || '', email: user?.email || '', contact: user?.phone || '' },
      theme: { color: '#E5B23E' },
      handler: async (resp) => {
        try {
          const verified = await apiClient.verifyWalletPayment({ ...resp, amountInr });
          onSuccess?.(verified);
        } catch (err) {
          onFailure?.(err.message);
        }
      },
    });
    rzp.on('payment.failed', (r) => onFailure?.(r.error?.description || 'Payment failed'));
    rzp.open();
  } catch (err) {
    onFailure?.(err.message);
  }
}
