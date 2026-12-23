import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  // Can still be changed freely until the first upload to a store. After that it is permanent.
  appId: 'com.wilywilds.game',
  appName: 'Wily Wilds',
  webDir: 'dist',
  backgroundColor: '#14122b',
};
export default config;
