import { StyleSheet } from 'react-native';
import { WebView } from 'react-native-webview';

const WEBSITE_URL = 'https://upsetly-nonspurious-elaina.ngrok-free.dev/FIERCE_APP-cron/index.php';

export function YoutubeViewer() {
  return (
    <WebView
      source={{ uri: WEBSITE_URL }}
      style={styles.webview}
      allowsFullscreenVideo
      javaScriptEnabled
      domStorageEnabled
    />
  );
}

const styles = StyleSheet.create({
  webview: {
    flex: 1,
    backgroundColor: '#000000',
  },
});
