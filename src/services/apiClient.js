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
  if (!res.ok) {
    throw new Error(data.error || data.message || `Request failed (${res.status})`);
  }
  return data;
}

export const apiClient = {
  syncBootstrap: () => request('/api/sync/bootstrap'),
  createWalletOrder: (amountInr) => request('/api/wallet/create-order', { method: 'POST', body: { amountInr } }),
  verifyWalletPayment: (payload) => request('/api/wallet/verify-payment', { method: 'POST', body: payload }),
  computeKundli: (birthDetails) => request('/api/astrology/kundli', { method: 'POST', body: birthDetails }),
  recordConsent: (payload) => request('/api/user/consent', { method: 'POST', body: payload }),
  requestAccountDeletion: (reason) => request('/api/user/delete-request', { method: 'POST', body: { reason } }),
  submitSafetyReport: (payload) => request('/api/safety/report', { method: 'POST', body: payload }),
  submitKyc: (payload) => request('/api/astrologer/register-kyc', { method: 'POST', body: payload }),
  listKycAdmin: () => request('/api/admin/kyc-applications'),
  reviewKycAdmin: (id, payload) => request(`/api/admin/kyc-applications/${id}/review`, { method: 'POST', body: payload }),
  linkProxyAstrologer: (payload) => request('/api/admin/proxy-astrologers/link', { method: 'POST', body: payload }),
  listAuditLogs: () => request('/api/admin/audit-logs'),
  listAllChats: () => request('/api/admin/all-chats'),
  listAssistantThreads: () => request('/api/assistant/threads'),
  sendAssistantMessage: (threadId, body) => request(`/api/assistant/threads/${threadId}/messages`, { method: 'POST', body }),
  listOutboundInvites: () => request('/api/outbound-invites'),
  createOutboundInvite: (body) => request('/api/outbound-invites', { method: 'POST', body }),
  respondOutboundInvite: (id, action) => request(`/api/outbound-invites/${id}/${action}`, { method: 'POST' }),
};

export function loadRazorpayScript() {
  return new Promise((resolve) => {
    if (window.Razorpay) return resolve(true);
    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.async = true;
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
}

export async function openRazorpayWebCheckout({ amountInr, user, onSuccess, onFailure }) {
  try {
    const loaded = await loadRazorpayScript();
    if (!loaded) throw new Error('Razorpay Checkout SDK could not be loaded.');

    const order = await apiClient.createWalletOrder(amountInr);
    const rzp = new window.Razorpay({
      key: APP_CONFIG.razorpayKeyId || order.keyId,
      amount: order.amountPaise || amountInr * 100,
      currency: 'INR',
      name: APP_CONFIG.appName,
      description: `Unified Wallet Recharge (₹${amountInr}) — Synced on Web & Android`,
      order_id: order.orderId,
      prefill: {
        name: user?.name || '',
        email: user?.email || '',
        contact: user?.phone || '',
      },
      theme: { color: '#E5B23E' },
      handler: async (response) => {
        try {
          const verified = await apiClient.verifyWalletPayment({
            razorpay_order_id: response.razorpay_order_id,
            razorpay_payment_id: response.razorpay_payment_id,
            razorpay_signature: response.razorpay_signature,
            amountInr,
          });
          onSuccess?.(verified);
        } catch (err) {
          onFailure?.(err.message);
        }
      },
    });
    rzp.on('payment.failed', (resp) => onFailure?.(resp.error?.description || 'Payment failed'));
    rzp.open();
  } catch (err) {
    onFailure?.(err.message);
  }
}
