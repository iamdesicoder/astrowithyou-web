import { io } from 'socket.io-client';
import { APP_CONFIG } from '../config/appConfig';
import { getAccessToken } from './supabaseClient';

let socket = null;

export async function connectUnifiedSocket(userId, role) {
  if (APP_CONFIG.demoMode) return null;
  if (socket && socket.connected) return socket;

  const token = await getAccessToken();
  socket = io(APP_CONFIG.backendUrl, {
    transports: ['websocket', 'polling'],
    auth: { token, clientPlatform: 'web', userId, role },
    reconnection: true,
    reconnectionAttempts: 10,
    reconnectionDelay: 1200,
  });

  socket.on('connect', () => {
    socket.emit('register_device_sync', { userId, role, platform: 'web' });
  });

  return socket;
}

export function getSocket() {
  return socket;
}

export function disconnectUnifiedSocket() {
  if (socket) {
    socket.disconnect();
    socket = null;
  }
}
