import { getMessaging, getToken } from '@react-native-firebase/messaging';
import { PermissionsAndroid, Platform } from 'react-native';
import axios from 'axios';

const API_URL = process.env.EXPO_PUBLIC_API_URL;

export async function requestPushPermission(): Promise<boolean> {
  if (Platform.OS !== 'android') return false;
  if (Platform.Version >= 33) {
    const result = await PermissionsAndroid.request(
      PermissionsAndroid.PERMISSIONS.POST_NOTIFICATIONS
    );
    return result === PermissionsAndroid.RESULTS.GRANTED;
  }
  return true;
}

export async function getFcmToken(): Promise<string | null> {
  const granted = await requestPushPermission();
  if (!granted) return null;
  return getToken(getMessaging());
}

export async function registerDeviceToken(token: string, authToken?: string | null) {
  await axios.post(
    `${API_URL}/api/push/register`,
    { token, platform: 'android' },
    { headers: authToken ? { Authorization: `Bearer ${authToken}` } : undefined }
  );
}

export async function unregisterDeviceToken(token: string, authToken?: string | null) {
  await axios.post(
    `${API_URL}/api/push/unregister`,
    { token },
    { headers: authToken ? { Authorization: `Bearer ${authToken}` } : undefined }
  );
}