import { useEffect } from 'react';
import {
  getMessaging,
  onMessage,
  onNotificationOpenedApp,
  onTokenRefresh,
  getInitialNotification,
} from '@react-native-firebase/messaging';
import Toast from 'react-native-toast-message';
import { useRouter } from 'expo-router';
import { getFcmToken, registerDeviceToken } from '@/lib/push';

type Options = {
  authToken?: string | null;
};

export function usePushNotifications({ authToken }: Options = {}) {
  const router = useRouter();

  useEffect(() => {
    let mounted = true;
    const messaging = getMessaging();

    const openUrl = (url: unknown) => {
      if (typeof url === 'string') router.push(url as never);
    };

    const setup = async () => {
      const token = await getFcmToken();
      console.log('FCM_TOKEN', token);
      if (token && mounted) {
        await registerDeviceToken(token, authToken).catch(() => {});
      }
    };

    setup();

    const unsubscribeToken = onTokenRefresh(messaging, (token) => {
      registerDeviceToken(token, authToken).catch(() => {});
    });

    const unsubscribeForeground = onMessage(messaging, async (message) => {
      Toast.show({
        type: 'info',
        text1: message.notification?.title ?? '',
        text2: message.notification?.body ?? '',
        onPress: () => openUrl(message.data?.url),
      });
    });

    const unsubscribeOpened = onNotificationOpenedApp(messaging, (message) => {
      openUrl(message.data?.url);
    });

    getInitialNotification(messaging).then((message) => {
      if (message) openUrl(message.data?.url);
    });

    return () => {
      mounted = false;
      unsubscribeToken();
      unsubscribeForeground();
      unsubscribeOpened();
    };
  }, [authToken]);
}