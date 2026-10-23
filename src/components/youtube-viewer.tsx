import Constants from 'expo-constants';
import * as Notifications from 'expo-notifications';
import { useRef } from 'react';
import { Platform, StyleSheet } from 'react-native';
import { WebView, type WebViewMessageEvent } from 'react-native-webview';

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

const WEBSITE_URL = 'https://upsetly-nonspurious-elaina.ngrok-free.dev/FIERCE_APP-Cron/index.php';

export function YoutubeViewer() {
  const webView = useRef<WebView | null>(null);

  const onMessage = async (event: WebViewMessageEvent) => {
    let message: { type?: string };
    try {
      message = JSON.parse(event.nativeEvent.data);
    } catch {
      return;
    }
    if (message.type !== 'fierce-request-push-token') return;

    const dispatchToPage = (name: string, detail: string) => {
      webView.current?.injectJavaScript(
        `window.dispatchEvent(new CustomEvent(${JSON.stringify(name)}, { detail: ${JSON.stringify(detail)} })); true;`,
      );
    };

    try {
      if (Platform.OS !== 'android') {
        throw new Error('Phone push alerts are currently configured for Android.');
      }
      const projectId = Constants.expoConfig?.extra?.eas?.projectId;
      if (!projectId) {
        throw new Error('Expo push notifications are not configured for this app.');
      }

      await Notifications.setNotificationChannelAsync('fire-alerts-v2', {
        name: 'Fire alerts',
        importance: Notifications.AndroidImportance.MAX,
        vibrationPattern: [0, 400, 200, 400],
      });
      let permission = await Notifications.getPermissionsAsync();
      if (!permission.granted) permission = await Notifications.requestPermissionsAsync();
      if (!permission.granted) {
        throw new Error('Allow notifications for FIERCE in Android settings to receive fire alerts.');
      }

      const token = await Notifications.getExpoPushTokenAsync({ projectId });
      dispatchToPage('fierce-native-push-token', token.data);
    } catch (error) {
      dispatchToPage(
        'fierce-native-push-error',
        error instanceof Error ? error.message : 'Could not enable phone alerts.',
      );
    }
  };

  return (
    <WebView
      ref={webView}
      source={{ uri: WEBSITE_URL }}
      style={styles.webview}
      allowsFullscreenVideo
      javaScriptEnabled
      domStorageEnabled
      sharedCookiesEnabled
      thirdPartyCookiesEnabled
      onMessage={onMessage}
    />
  );
}

const styles = StyleSheet.create({
  webview: {
    flex: 1,
    backgroundColor: '#000000',
  },
});
