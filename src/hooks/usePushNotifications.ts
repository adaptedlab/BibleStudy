import { useState, useEffect } from "react";
import { apiRequest } from "@/lib/queryClient";

export function usePushNotifications() {
  const [isSupported, setIsSupported] = useState(false);
  const [isSubscribed, setIsSubscribed] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    const checkSupport = async () => {
      if ('serviceWorker' in navigator && 'PushManager' in window) {
        setIsSupported(true);
        
        // Check if already subscribed
        const registration = await navigator.serviceWorker.ready;
        const subscription = await registration.pushManager.getSubscription();
        setIsSubscribed(!!subscription);
      }
    };

    checkSupport();
  }, []);

  const subscribe = async (): Promise<{ success: boolean; error?: string }> => {
    console.log('[SUBSCRIBE] Starting subscription process...');
    
    if (!isSupported) {
      console.error('[SUBSCRIBE] Push notifications not supported');
      return { success: false, error: 'not_supported' };
    }

    try {
      setIsLoading(true);
      console.log('[SUBSCRIBE] Requesting notification permission...');

      const permission = await Notification.requestPermission();
      console.log('[SUBSCRIBE] Permission result:', permission);
      
      if (permission !== 'granted') {
        console.log('[SUBSCRIBE] Notification permission denied');
        return { success: false, error: 'permission_denied' };
      }

      console.log('[SUBSCRIBE] Waiting for service worker...');
      const registration = await navigator.serviceWorker.ready;
      console.log('[SUBSCRIBE] Service worker ready');
      
      // Get VAPID public key from server
      console.log('[SUBSCRIBE] Fetching VAPID public key from server...');
      const response = await apiRequest('GET', '/api/push/vapid-public-key');
      const data = await response.json();
      const publicKey = data.publicKey as string;

      console.log('[SUBSCRIBE] Public key received:', publicKey ? `Set (length: ${publicKey.length})` : 'EMPTY or UNDEFINED');

      if (!publicKey) {
        console.error('[SUBSCRIBE] VAPID public key not available');
        return { success: false, error: 'vapid_key_missing' };
      }

      // Subscribe to push notifications
      console.log('[SUBSCRIBE] Subscribing to push manager...');
      const subscription = await registration.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: urlBase64ToUint8Array(publicKey),
      });
      console.log('[SUBSCRIBE] Push manager subscription successful');

      // Send subscription to server
      console.log('[SUBSCRIBE] Sending subscription to server...');
      const subscriptionJSON = subscription.toJSON();
      await apiRequest('POST', '/api/push/subscribe', {
        endpoint: subscription.endpoint,
        keys: {
          p256dh: subscriptionJSON.keys?.p256dh,
          auth: subscriptionJSON.keys?.auth,
        },
      });
      console.log('[SUBSCRIBE] Server subscription successful');

      setIsSubscribed(true);
      console.log('[SUBSCRIBE] Subscription complete!');
      return { success: true };
    } catch (error) {
      console.error('[SUBSCRIBE] Error subscribing to push notifications:', error);
      console.error('[SUBSCRIBE] Error details:', JSON.stringify(error, Object.getOwnPropertyNames(error)));
      return { success: false, error: 'subscription_failed' };
    } finally {
      setIsLoading(false);
    }
  };

  const unsubscribe = async (): Promise<boolean> => {
    try {
      setIsLoading(true);

      const registration = await navigator.serviceWorker.ready;
      const subscription = await registration.pushManager.getSubscription();

      if (subscription) {
        await subscription.unsubscribe();
        
        // Remove subscription from server
        await apiRequest('POST', '/api/push/unsubscribe', {
          endpoint: subscription.endpoint,
        });
      }

      setIsSubscribed(false);
      return true;
    } catch (error) {
      console.error('Error unsubscribing from push notifications:', error);
      return false;
    } finally {
      setIsLoading(false);
    }
  };

  return {
    isSupported,
    isSubscribed,
    isLoading,
    subscribe,
    unsubscribe,
  };
}

function urlBase64ToUint8Array(base64String: string): Uint8Array {
  const padding = '='.repeat((4 - (base64String.length % 4)) % 4);
  const base64 = (base64String + padding).replace(/-/g, '+').replace(/_/g, '/');

  const rawData = window.atob(base64);
  const outputArray = new Uint8Array(rawData.length);

  for (let i = 0; i < rawData.length; ++i) {
    outputArray[i] = rawData.charCodeAt(i);
  }
  return outputArray;
}
