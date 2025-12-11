import { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.stundenplaner.app',
  appName: 'Stundenplaner',
  webDir: 'www',
  server: {
    androidScheme: 'https'
  }
};

export default config;

