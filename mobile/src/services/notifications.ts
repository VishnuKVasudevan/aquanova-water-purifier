import Constants from 'expo-constants';
import * as Device from 'expo-device';
import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: true,
    shouldSetBadge: true,
  }),
});

/**
 * Registers device for FCM / Expo Push alerts and returns the token string.
 * Skips remote push token lookup inside Expo Go (SDK 53+ requires a dev build for remote FCM).
 */
export async function registerForPushNotificationsAsync(): Promise<string | undefined> {
  if (!Device.isDevice || Constants.appOwnership === 'expo') {
    return undefined;
  }
  const { status: existingStatus } = await Notifications.getPermissionsAsync();
  let finalStatus = existingStatus;
  if (existingStatus !== 'granted') {
    const { status } = await Notifications.requestPermissionsAsync();
    finalStatus = status;
  }
  if (finalStatus !== 'granted') return undefined;

  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync('orders', {
      name: 'Order & Service Updates',
      importance: Notifications.AndroidImportance.HIGH,
      vibrationPattern: [0, 250, 250, 250],
      lightColor: '#0284c7',
    });
  }

  try {
    const token = await Notifications.getDevicePushTokenAsync();
    return String(token.data);
  } catch {
    try {
      const expoToken = await Notifications.getExpoPushTokenAsync();
      return expoToken.data;
    } catch {
      return undefined;
    }
  }
}

export async function triggerLocalOrderNotification(title: string, body: string) {
  try {
    await Notifications.scheduleNotificationAsync({
      content: { title, body, sound: true },
      trigger: null,
    });
  } catch {
    // Ignored on unsupported simulators
  }
}

/**
 * Free email notification via EmailJS REST API (optional env vars).
 */
export async function sendOrderEmailViaEmailJS(params: {
  toEmail: string;
  toName: string;
  orderNumber: string;
  totalAmount: string;
}): Promise<boolean> {
  const serviceId = process.env.EXPO_PUBLIC_EMAILJS_SERVICE_ID;
  const templateId = process.env.EXPO_PUBLIC_EMAILJS_TEMPLATE_ID;
  const publicKey = process.env.EXPO_PUBLIC_EMAILJS_PUBLIC_KEY;
  if (!serviceId || !templateId || !publicKey) return false;

  const res = await fetch('https://api.emailjs.com/api/v1.0/email/send', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      service_id: serviceId,
      template_id: templateId,
      user_id: publicKey,
      template_params: {
        to_email: params.toEmail,
        to_name: params.toName,
        order_number: params.orderNumber,
        total_amount: params.totalAmount,
      },
    }),
  });
  return res.ok;
}

/**
 * Free SMS notification via TextBee Android gateway (optional env vars).
 */
export async function sendOrderSmsViaTextBee(params: {
  phone: string;
  message: string;
}): Promise<boolean> {
  const apiKey = process.env.EXPO_PUBLIC_TEXTBEE_API_KEY;
  const deviceId = process.env.EXPO_PUBLIC_TEXTBEE_DEVICE_ID;
  if (!apiKey || !deviceId) return false;

  const res = await fetch(`https://api.textbee.dev/api/v1/gateway/devices/${deviceId}/send-sms`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-api-key': apiKey,
    },
    body: JSON.stringify({
      recipients: [params.phone],
      message: params.message,
    }),
  });
  return res.ok;
}
