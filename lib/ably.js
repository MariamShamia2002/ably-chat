import Ably from 'ably';

let realtimePromise = null;

export function getAbly(options = {}) {
  if (typeof window === 'undefined') {
    throw new Error('getAbly() must be called on the client');
  }
  if (!realtimePromise) {
    realtimePromise = new Promise((resolve, reject) => {
      const client = new Ably.Realtime({
        authUrl: '/api/auth',
        autoConnect: true,
        ...options,
      });
      client.connection.once('connected', () => resolve(client));
      client.connection.once('failed', (err) => reject(err));
    });
  }
  return realtimePromise;
}
