import Constants from 'expo-constants';
import * as Notifications from 'expo-notifications';
import { useEffect, useRef, useState } from 'react';
import { Modal, Platform, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { WebView, type WebViewMessageEvent } from 'react-native-webview';

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

const WEBSITE_URL = 'https://bfp-fierce.site';
const EMERGENCY_CHANNEL_ID = 'emergency-alerts';

type EmergencyData = {
  macAddress?: string;
  mac_address?: string;
  mac?: string;
  device_mac?: string;
  temperature?: string | number;
  smoke_reading?: string | number;
};

export function YoutubeViewer() {
  const webView = useRef<WebView | null>(null);
  const [emergency, setEmergency] = useState<EmergencyData | null>(null);

  useEffect(() => {
    if (Platform.OS !== 'android') return;

    void Notifications.setNotificationChannelAsync(EMERGENCY_CHANNEL_ID, {
      name: 'emergency-alerts',
      importance: Notifications.AndroidImportance.MAX,
      bypassDnd: true,
      vibrationPattern: [0, 500, 200, 500, 200, 1000],
      enableVibrate: true,
      enableLights: true,
      lightColor: '#FF0000',
      lockscreenVisibility: Notifications.AndroidNotificationVisibility.PUBLIC,
      showBadge: true,
      sound: 'default',
    });

    const showEmergencyData = (data: Record<string, unknown> | undefined) => {
      if (!data || (!('smoke_reading' in data) && !('temperature' in data))) return;
      setEmergency({
        macAddress: String(data.macAddress ?? data.mac_address ?? data.mac ?? data.device_mac ?? 'Hindi makilala'),
        temperature: typeof data.temperature === 'number' || typeof data.temperature === 'string'
          ? data.temperature
          : 'Hindi makilala',
        smoke_reading: typeof data.smoke_reading === 'number' || typeof data.smoke_reading === 'string'
          ? data.smoke_reading
          : 'Hindi makilala',
      });
    };

    const receivedSubscription = Notifications.addNotificationReceivedListener((notification) => {
      showEmergencyData(notification.request.content.data);
    });

    const responseSubscription = Notifications.addNotificationResponseReceivedListener((response) => {
      showEmergencyData(response.notification.request.content.data);
    });

    void Notifications.getLastNotificationResponseAsync().then((response) => {
      if (response) showEmergencyData(response.notification.request.content.data);
    });

    return () => {
      receivedSubscription.remove();
      responseSubscription.remove();
    };
  }, []);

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

      await Notifications.setNotificationChannelAsync(EMERGENCY_CHANNEL_ID, {
        name: 'emergency-alerts',
        importance: Notifications.AndroidImportance.MAX,
        bypassDnd: true,
        vibrationPattern: [0, 500, 200, 500, 200, 1000],
        enableVibrate: true,
        enableLights: true,
        lightColor: '#FF0000',
        lockscreenVisibility: Notifications.AndroidNotificationVisibility.PUBLIC,
        showBadge: true,
        sound: 'default',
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
    <>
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

      <Modal
        visible={emergency !== null}
        transparent={false}
        animationType="fade"
        presentationStyle="fullScreen"
        statusBarTranslucent
        navigationBarTranslucent
        onRequestClose={() => false}
      >
        <View style={styles.emergencyBackdrop}>
          <View style={styles.emergencyDialog}>
            <View style={styles.alertIcon}>
              <Text style={styles.alertIconText}>!</Text>
            </View>
            <Text style={styles.emergencyTitle}>Emergency alert: Severe</Text>
            <View style={styles.divider} />

            <Text style={styles.emergencyMessage}>
              Mag-ingat! Natukoy ang isang malubhang emergency alert mula sa FIERCE monitoring system.{`\n\n`}
              Agad na mag-ingat at sundin ang mga tagubilin ng lokal na awtoridad.
            </Text>

            <View style={styles.sensorBox}>
              <Text style={styles.sensorRow}>MAC Address: {emergency?.macAddress ?? 'Hindi makilala'}</Text>
              <Text style={styles.sensorRow}>Temperature: {String(emergency?.temperature ?? 'Hindi makilala')}</Text>
              <Text style={styles.sensorRow}>Smoke Reading: {String(emergency?.smoke_reading ?? 'Hindi makilala')}</Text>
            </View>

            <TouchableOpacity
              style={styles.okButton}
              activeOpacity={0.8}
              onPress={() => setEmergency(null)}
            >
              <Text style={styles.okButtonText}>OK</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  webview: {
    flex: 1,
    backgroundColor: '#000000',
  },
  emergencyBackdrop: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#090909',
    paddingHorizontal: 18,
    paddingVertical: 24,
  },
  emergencyDialog: {
    width: '100%',
    maxWidth: 430,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#343434',
    backgroundColor: '#262626',
    paddingHorizontal: 22,
    paddingTop: 20,
    paddingBottom: 16,
    elevation: 12,
    shadowColor: '#000000',
    shadowOpacity: 0.45,
    shadowRadius: 14,
  },
  alertIcon: {
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: 'center',
    justifyContent: 'center',
    alignSelf: 'center',
    backgroundColor: '#FFC107',
    marginBottom: 10,
  },
  alertIconText: {
    color: '#111111',
    fontSize: 25,
    lineHeight: 29,
    fontWeight: '900',
  },
  emergencyTitle: {
    color: '#FFFFFF',
    fontSize: 22,
    lineHeight: 28,
    textAlign: 'center',
    fontWeight: '800',
  },
  divider: {
    height: 1,
    backgroundColor: '#3A3A3A',
    marginVertical: 14,
  },
  emergencyMessage: {
    color: '#F2F2F2',
    fontSize: 15,
    lineHeight: 22,
  },
  sensorBox: {
    borderWidth: 1,
    borderColor: '#4B4B4B',
    borderRadius: 6,
    backgroundColor: '#171717',
    marginTop: 14,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  sensorRow: {
    color: '#D8FDD8',
    fontFamily: Platform.OS === 'android' ? 'monospace' : undefined,
    fontSize: 13,
    lineHeight: 21,
  },
  okButton: {
    height: 44,
    borderRadius: 6,
    alignItems: 'center',
    justifyContent: 'center',
    alignSelf: 'flex-end',
    backgroundColor: '#2E7D32',
    marginTop: 16,
    minWidth: 110,
    paddingHorizontal: 18,
  },
  okButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '800',
  },
});
