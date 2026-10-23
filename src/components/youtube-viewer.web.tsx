import { createElement } from 'react';
import { StyleSheet, View } from 'react-native';

const WEBSITE_URL = 'https://upsetly-nonspurious-elaina.ngrok-free.dev/FIERCE_APP-Cron/index.php';

export function YoutubeViewer() {
  return (
    <View style={styles.container}>
      {createElement(
        'a',
        {
          href: WEBSITE_URL,
          style: styles.link,
        },
        'Open App',
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#0f0f0f',
  },
  link: {
    color: '#ffffff',
    backgroundColor: '#ff0033',
    borderRadius: 8,
    paddingHorizontal: 20,
    paddingVertical: 12,
    fontSize: 16,
    fontWeight: '700',
  },
});
