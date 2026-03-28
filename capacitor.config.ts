import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.gather.app',
  appName: 'Gather',
  webDir: 'dist',
  plugins: {
    App: {
      // Allow checking/opening gather:// scheme
      launchUrl: true,
    },
  },
  // iOS requires LSApplicationQueriesSchemes in Info.plist
  // to check if other apps can be opened via URL schemes
};

export default config;

