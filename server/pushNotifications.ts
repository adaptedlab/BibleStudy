import webpush from "web-push";
import { storage } from "./storage";

// VAPID keys must be configured as environment variables
// Generate new keys using: npx web-push generate-vapid-keys
const vapidPublicKey = process.env.VAPID_PUBLIC_KEY;
const vapidPrivateKey = process.env.VAPID_PRIVATE_KEY;

if (!vapidPublicKey || !vapidPrivateKey) {
  console.warn("⚠️ VAPID keys not configured. Push notifications will not work.");
  console.warn("Generate keys with: npx web-push generate-vapid-keys");
  console.warn("Then add VAPID_PUBLIC_KEY and VAPID_PRIVATE_KEY to Secrets");
}

if (vapidPublicKey && vapidPrivateKey) {
  webpush.setVapidDetails(
    "mailto:goodnewsbsc@example.com",
    vapidPublicKey,
    vapidPrivateKey
  );
}

export interface NotificationPayload {
  title: string;
  body: string;
  icon?: string;
  data?: {
    url?: string;
    [key: string]: any;
  };
}

export class PushNotificationService {
  async sendToUser(userId: string, payload: NotificationPayload): Promise<void> {
    try {
      const subscriptions = await storage.getPushSubscriptions(userId);
      
      const notificationData = JSON.stringify({
        title: payload.title,
        body: payload.body,
        icon: payload.icon || "/icons/icon-192.png",
        badge: "/icons/icon-192.png",
        data: payload.data || {}
      });

      const sendPromises = subscriptions.map(async (sub) => {
        try {
          await webpush.sendNotification(
            {
              endpoint: sub.endpoint,
              keys: {
                p256dh: sub.p256dh,
                auth: sub.auth,
              },
            },
            notificationData
          );
        } catch (error: any) {
          // If subscription is no longer valid (410 Gone), remove it
          if (error.statusCode === 410) {
            await storage.deletePushSubscription(sub.id);
          }
          console.error(`Failed to send notification to subscription ${sub.id}:`, error);
        }
      });

      await Promise.allSettled(sendPromises);
    } catch (error) {
      console.error(`Failed to send notification to user ${userId}:`, error);
    }
  }

  async sendToAllUsers(payload: NotificationPayload, excludeUserId?: string): Promise<void> {
    try {
      const allUsers = await storage.getAllUsersWithPushSubscriptions();
      
      const sendPromises = allUsers
        .filter(userId => userId !== excludeUserId)
        .map(userId => this.sendToUser(userId, payload));

      await Promise.allSettled(sendPromises);
    } catch (error) {
      console.error("Failed to send notifications to all users:", error);
    }
  }
}

export const pushNotificationService = new PushNotificationService();
export const VAPID_PUBLIC_KEY = vapidPublicKey || "";

// Log VAPID configuration status at startup
console.log('='.repeat(60));
console.log('PUSH NOTIFICATIONS CONFIGURATION:');
console.log(`VAPID Public Key: ${vapidPublicKey ? `SET (length: ${vapidPublicKey.length})` : 'NOT SET'}`);
console.log(`VAPID Private Key: ${vapidPrivateKey ? `SET (length: ${vapidPrivateKey.length})` : 'NOT SET'}`);
console.log(`Exported VAPID_PUBLIC_KEY: ${VAPID_PUBLIC_KEY ? `SET (length: ${VAPID_PUBLIC_KEY.length})` : 'EMPTY STRING'}`);
console.log('='.repeat(60));
